// Shared inquiry handler: forwards website forms to Formspree, then records
// the inquiry in the Aliya Financial CRM. The CRM ingest key stays on the
// server. A CRM failure never changes the visitor-facing Formspree result.

const DEFAULT_FORMSPREE_ENDPOINT = "https://formspree.io/f/mjgkwkaz";
const DEFAULT_CRM_BASE_URL = "https://aliya-financial-crm.vercel.app";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_FIELD = 4000;
const CRM_TIMEOUT_MS = 8000;
const FORMSPREE_TIMEOUT_MS = 12000;

const FORM_NAMES = {
  Contact: "Contact",
  "Aliya Plan": "Aliya Plan",
  "Portfolio Lending": "Portfolio Lending",
  "Free BlueView Plan Request": "Free BlueView Plan Request",
};

const FORMSPREE_FIELDS = [
  "name",
  "email",
  "phone",
  "countryState",
  "topic",
  "referralSource",
  "message",
  "livesNow",
  "helpWith",
  "formSource",
  "content_name",
  "_replyto",
  "_subject",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "submissionId",
];

function trimField(value, max = MAX_FIELD) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function formNameFromPayload(body) {
  const raw = trimField(body.formSource || body.content_name || "", 120);
  if (FORM_NAMES[raw]) return FORM_NAMES[raw];
  if (!raw && trimField(body._subject).startsWith("New Contact Form Submission")) return "Contact";
  return raw || "Contact";
}

function sanitizeSubmissionId(value) {
  const id = trimField(value, 80);
  if (/^[A-Za-z0-9._:-]{8,80}$/.test(id)) return id;
  return "";
}

export function buildFormspreePayload(body, submissionId) {
  const payload = {};
  for (const key of FORMSPREE_FIELDS) {
    if (body[key] == null) continue;
    payload[key] = trimField(String(body[key]));
  }
  payload.email = trimField(body.email, 200).toLowerCase();
  payload.name = trimField(body.name, 200);
  payload._replyto = payload.email;
  payload.submissionId = submissionId;
  if (!payload.formSource) payload.formSource = formNameFromPayload(body);
  return payload;
}

function inquirySummary(payload, formName) {
  const lines = [
    `Form: ${formName}`,
    payload.topic ? `Topic: ${payload.topic}` : "",
    payload.countryState ? `Country/State: ${payload.countryState}` : "",
    payload.livesNow ? `Lives now: ${payload.livesNow}` : "",
    payload.referralSource ? `Heard about us: ${payload.referralSource}` : "",
    payload.phone ? `Phone: ${payload.phone}` : "",
    payload.utm_source || payload.utm_medium || payload.utm_campaign
      ? `Campaign: ${[payload.utm_source, payload.utm_medium, payload.utm_campaign, payload.utm_content].filter(Boolean).join(" / ")}`
      : "",
    payload.message ? `Message: ${payload.message}` : "",
    payload.helpWith ? `Plan help: ${payload.helpWith}` : "",
    `Submission ID: ${payload.submissionId}`,
  ];
  return lines.filter(Boolean).join("\n");
}

async function fetchWithTimeout(fetchImpl, url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function readJsonSafe(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function crmHeaders(apiKey) {
  return {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
}

async function findExistingContact({ fetchImpl, crmBaseUrl, apiKey, email }) {
  const url = `${crmBaseUrl.replace(/\/$/, "")}/api/contacts?q=${encodeURIComponent(email)}`;
  const response = await fetchWithTimeout(
    fetchImpl,
    url,
    { method: "GET", headers: crmHeaders(apiKey) },
    CRM_TIMEOUT_MS,
  );
  if (!response.ok) {
    throw new Error(`CRM contact lookup failed (${response.status})`);
  }
  const data = await readJsonSafe(response);
  const contacts = Array.isArray(data?.contacts) ? data.contacts : [];
  const needle = email.toLowerCase();
  return (
    contacts.find((contact) =>
      Array.isArray(contact?.emails) && contact.emails.some((item) => String(item).toLowerCase() === needle),
    ) || null
  );
}

async function postCrm({ fetchImpl, crmBaseUrl, apiKey, path, body }) {
  const url = `${crmBaseUrl.replace(/\/$/, "")}${path}`;
  let lastError;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetchWithTimeout(
        fetchImpl,
        url,
        { method: "POST", headers: crmHeaders(apiKey), body: JSON.stringify(body) },
        CRM_TIMEOUT_MS,
      );
      const data = await readJsonSafe(response);
      if (response.ok) return data;
      const detail = data?.error ? `: ${data.error}` : "";
      lastError = new Error(`CRM ${path} failed (${response.status})${detail}`);
      if (response.status < 500) throw lastError;
    } catch (error) {
      lastError = error;
      if (attempt === 1) throw error;
    }
  }
  throw lastError;
}

export async function recordInquiryInCrm({
  payload,
  formName,
  env = process.env,
  fetchImpl = fetch,
  now = () => new Date(),
}) {
  const apiKey = (env.CRM_INGEST_API_KEY || "").trim();
  const crmBaseUrl = (env.CRM_BASE_URL || DEFAULT_CRM_BASE_URL).trim();
  if (!apiKey) {
    return { ok: false, skipped: true, reason: "CRM_INGEST_API_KEY is not set" };
  }

  const email = payload.email;
  const existing = await findExistingContact({ fetchImpl, crmBaseUrl, apiKey, email });

  const contactBody = {
    name: payload.name,
    email,
    source: "Website Booking",
  };
  if (payload.phone) contactBody.phone = payload.phone;

  // Existing contacts keep their pipeline stage, type, owner, lead source, and notes.
  // New website inquiries match the firm's imported website leads.
  if (!existing) {
    contactBody.type = "Prospect";
    contactBody.pipelineStage = "New";
    contactBody.leadSource = "Website Contact Form";
    contactBody.owner = "Both";
  }

  const contactResult = await postCrm({
    fetchImpl,
    crmBaseUrl,
    apiKey,
    path: "/api/ingest/contact",
    body: contactBody,
  });

  const contactId = contactResult?.contact?.id;
  const summary = inquirySummary(payload, formName);
  const interactionBody = {
    contactId,
    email,
    name: payload.name,
    phone: payload.phone || undefined,
    occurredAt: now().toISOString(),
    source: "Website Booking",
    direction: "Inbound",
    subject: `Website contact form - ${formName}`,
    summary: summary.slice(0, 500),
    body: summary,
    participants: email,
    externalId: `website:${payload.submissionId}`,
  };

  const interactionResult = await postCrm({
    fetchImpl,
    crmBaseUrl,
    apiKey,
    path: "/api/ingest/interaction",
    body: interactionBody,
  });

  return {
    ok: true,
    skipped: false,
    contactId: interactionResult?.contact?.id || contactId || null,
    createdContact: Boolean(contactResult?.created),
    createdInteraction: Boolean(interactionResult?.created),
  };
}

export async function submitInquiry({
  body,
  headers = {},
  env = process.env,
  fetchImpl = fetch,
  now,
}) {
  const name = trimField(body?.name, 200);
  const email = trimField(body?.email, 200).toLowerCase();
  if (!name || name.length < 2) {
    return { status: 400, json: { error: "Please provide your name" } };
  }
  if (!email || !EMAIL_RE.test(email)) {
    return { status: 400, json: { error: "Please provide a valid email address" } };
  }

  const submissionId = sanitizeSubmissionId(body?.submissionId) || `web-${Date.now()}`;
  const formName = formNameFromPayload(body || {});
  const payload = buildFormspreePayload({ ...body, name, email }, submissionId);
  const formspreeEndpoint = (env.FORMSPREE_ENDPOINT || DEFAULT_FORMSPREE_ENDPOINT).trim();

  const formspreeHeaders = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (headers.origin) formspreeHeaders.Origin = headers.origin;
  if (headers.referer) formspreeHeaders.Referer = headers.referer;

  let formspreeResponse;
  try {
    formspreeResponse = await fetchWithTimeout(
      fetchImpl,
      formspreeEndpoint,
      { method: "POST", headers: formspreeHeaders, body: JSON.stringify(payload) },
      FORMSPREE_TIMEOUT_MS,
    );
  } catch (error) {
    console.error("Formspree request failed:", error);
    return { status: 502, json: { error: "Form submission failed" } };
  }

  if (!formspreeResponse.ok) {
    console.error("Formspree rejected inquiry:", formspreeResponse.status);
    return { status: 502, json: { error: "Form submission failed" } };
  }

  try {
    const crm = await recordInquiryInCrm({ payload, formName, env, fetchImpl, now });
    if (!crm.ok) {
      console.error("CRM inquiry ingest skipped:", crm.reason);
    }
  } catch (error) {
    console.error("CRM inquiry ingest failed:", error);
  }

  return { status: 200, json: { ok: true } };
}

export function parseJsonBody(raw) {
  if (raw && typeof raw === "object" && !Buffer.isBuffer(raw)) return raw;
  if (typeof raw === "string" && raw.trim()) return JSON.parse(raw);
  return {};
}
