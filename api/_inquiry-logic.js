// Shared inquiry handler: forwards website forms to Formspree, then records
// the inquiry in the Aliya Financial CRM. The CRM ingest key stays on the
// server. A CRM failure never changes the visitor-facing Formspree result.

import { parseInPersonPreference } from "../shared/meetingRequest.js";
import { isValidTimeZone } from "../shared/timeZones.js";
import { timeZoneFromLocationField } from "../shared/locationTimeZone.js";
import {
  buildBookingConfirmationEmail,
  buildInquiryConfirmationEmail,
  publicSiteUrl,
  sendVisitorConfirmation,
} from "./_confirmation-email.js";
import { appointmentManageSecret } from "../shared/appointmentToken.js";
import { reserveConsultationSlot } from "./_calendar-logic.js";
import { issueManageToken } from "./_appointment-logic.js";
import { BOOKING_CALENDAR_OWNER, BOOKING_COHOST } from "../shared/bookingCalendar.js";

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
  "Consultation Request": "Consultation Request",
  "Free BlueView Plan Request": "Free BlueView Plan Request",
};

const PREFERRED_CONTACT_METHODS = new Set(["Email", "Phone", "WhatsApp", "Text"]);
const INQUIRY_ACTIONS = new Set(["inquiry", "booking"]);
const SHARED_CONTACT_FORMS = new Set([
  "Contact",
  "Aliya Plan",
  "Portfolio Lending",
  "Consultation Request",
  "Free BlueView Plan Request",
]);

const FORMSPREE_FIELDS = [
  "name",
  "email",
  "phone",
  "whatsapp",
  "preferredContactMethod",
  "location",
  "timeZone",
  "meetingPreference",
  "inPersonPreference",
  "preferredTime",
  "slotStart",
  "calendarEventId",
  "zoomJoinUrl",
  "action",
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

function notesWithCurrentLocation(existingNotes, location, timeZone) {
  const locationText = String(location || "");
  const zone = String(timeZone || "");
  const hasZoneAlready = Boolean(zone) && locationText.includes(zone);
  const line = `Current location: ${locationText}${zone && !hasZoneAlready ? ` (${zone})` : ""}`;
  const kept = String(existingNotes || "")
    .split("\n")
    .filter((row) => !/^Current location:/i.test(row.trim()))
    .join("\n")
    .trim();
  return kept ? `${kept}\n${line}` : line;
}

function inquirySummary(payload, formName) {
  const lines = [
    `Form: ${formName}`,
    payload.topic ? `Topic: ${payload.topic}` : "",
    payload.phone ? `Phone: ${payload.phone}` : "",
    payload.whatsapp ? `WhatsApp: ${payload.whatsapp}` : "",
    payload.preferredContactMethod ? `Preferred contact method: ${payload.preferredContactMethod}` : "",
    payload.location ? `Current location: ${payload.location}` : "",
    payload.timeZone ? `Time zone: ${payload.timeZone}` : "",
    payload.action ? `Action: ${payload.action}` : "",
    payload.preferredTime ? `Preferred time: ${payload.preferredTime}` : "",
    payload.calendarEventId ? `Calendar event: ${payload.calendarEventId}` : "",
    payload.inPersonPreference ? `In-person requested: ${payload.inPersonPreference}` : "",
    payload.meetingPreference ? `Meeting preference: ${payload.meetingPreference}` : "",
    payload.signatureHost ? `Signature link: ${payload.signatureHost}` : "",
    payload.zoomJoinUrl ? `Zoom: ${payload.zoomJoinUrl}` : "",
    payload.countryState ? `Country/State: ${payload.countryState}` : "",
    payload.livesNow ? `Lives now: ${payload.livesNow}` : "",
    payload.referralSource ? `Heard about us: ${payload.referralSource}` : "",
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
  if (payload.whatsapp) contactBody.whatsapp = payload.whatsapp;

  // The CRM contact record has no dedicated location field. The closest stored
  // field is notes. New contacts get a Current location line. Existing contacts
  // keep their other notes, and only that Current location line is replaced.
  if (payload.location) {
    contactBody.notes = notesWithCurrentLocation(existing?.notes, payload.location, payload.timeZone);
  }

  // Existing contacts keep their pipeline stage, type, owner, and lead source.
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

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inquiryEmailRows(payload, formName) {
  const rows = [
    ["Form", formName],
    ["Name", payload.name],
    ["Email", payload.email],
    ["Phone", payload.phone],
    ["WhatsApp", payload.whatsapp],
    ["Preferred contact method", payload.preferredContactMethod],
    ["Current location", payload.location],
    ["Time zone", payload.timeZone],
    ["Action", payload.action],
    ["Preferred time", payload.preferredTime],
    ["Calendar event", payload.calendarEventId],
    ["In-person requested", payload.inPersonPreference],
    ["Meeting preference", payload.meetingPreference],
    ["Zoom", payload.zoomJoinUrl],
    ["Country/State", payload.countryState],
    ["Topic", payload.topic],
    ["Heard about us", payload.referralSource],
    ["Message", payload.message],
    ["Lives now", payload.livesNow],
    ["Plan help", payload.helpWith],
    ["Campaign source", payload.utm_source],
    ["Campaign medium", payload.utm_medium],
    ["Campaign name", payload.utm_campaign],
    ["Campaign content", payload.utm_content],
    ["Submission ID", payload.submissionId],
  ];
  return rows.filter(([, value]) => value);
}

async function defaultSendMail(env, message) {
  const gmailUser = (env.GMAIL_USER || "michael@aliyafinancial.com").trim();
  const gmailPassword = (env.GMAIL_APP_PASSWORD || "").trim();
  if (!gmailPassword) {
    throw new Error("GMAIL_APP_PASSWORD is not set");
  }
  const nodemailer = await import("nodemailer");
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: gmailUser, pass: gmailPassword },
  });
  await transporter.sendMail({
    from: `"Aliya Financial Website" <${gmailUser}>`,
    ...message,
  });
}

// Formspree notifications are addressed to michael@ only. A copy can appear in
// lisa@'s inbox, but that copy is still addressed to michael@, so Lisa is not a
// confirmed Formspree recipient. Send Lisa a dedicated notification. Do not also
// email michael@ from this route, because Formspree already delivers to him.
export async function notifyLisaOfInquiry({
  payload,
  formName,
  env = process.env,
  sendMail,
}) {
  const rows = inquiryEmailRows(payload, formName);
  const text = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
  const htmlRows = rows
    .map(
      ([label, value]) =>
        `<div style="margin:10px 0;padding:10px;border-bottom:1px solid #e5e7eb;"><strong style="color:#1e3a8a;">${escapeHtml(label)}:</strong> ${escapeHtml(value)}</div>`,
    )
    .join("");
  const message = {
    to: "lisa@aliyafinancial.com",
    replyTo: payload.email,
    subject: `Website inquiry - ${formName}`,
    text,
    html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#333;"><h2 style="color:#1e3a8a;">New website inquiry</h2>${htmlRows}</div>`,
  };

  if (typeof sendMail === "function") {
    await sendMail(message);
    return { ok: true, skipped: false };
  }
  if (!(env.GMAIL_APP_PASSWORD || "").trim()) {
    return { ok: false, skipped: true, reason: "GMAIL_APP_PASSWORD is not set" };
  }
  await defaultSendMail(env, message);
  return { ok: true, skipped: false };
}

function inquiryAction(body) {
  const action = trimField(body?.action, 20).toLowerCase();
  return INQUIRY_ACTIONS.has(action) ? action : "inquiry";
}

function validateSharedContactFields(body, formName) {
  if (!SHARED_CONTACT_FORMS.has(formName)) return null;
  const phone = trimField(body?.phone, 40);
  const preferredContactMethod = trimField(body?.preferredContactMethod, 40);
  const location = trimField(body?.location, 200);
  const timeZone = trimField(body?.timeZone, 80);
  if (!phone) return "Please provide your phone number";
  if (!PREFERRED_CONTACT_METHODS.has(preferredContactMethod)) {
    return "Please choose a preferred contact method";
  }
  const contactInquiry = formName === "Contact" && inquiryAction(body) !== "booking";
  if (!contactInquiry) {
    if (!location) return "Please provide your location (time zone)";
    const parsedZone = timeZoneFromLocationField(location) || (isValidTimeZone(timeZone) ? timeZone : "");
    if (!parsedZone) return "Please include the time zone, for example America/New_York";
  }
  if (inquiryAction(body) === "booking" && !parseInPersonPreference(body?.inPersonPreference)) {
    return "Please say whether you would prefer an in-person meeting if possible";
  }
  return null;
}

function withMeetingPreference(body) {
  if (inquiryAction(body) !== "booking") {
    const { meetingPreference, preferredTime, inPersonPreference, ...rest } = body || {};
    return { ...rest, action: "inquiry" };
  }
  const inPersonPreference = parseInPersonPreference(body?.inPersonPreference);
  return {
    ...body,
    action: "booking",
    inPersonPreference,
    meetingPreference: inPersonPreference === "yes" ? "In-person requested" : "Zoom",
  };
}

export async function submitInquiry({
  body,
  headers = {},
  env = process.env,
  fetchImpl = fetch,
  sendMail,
  now,
  calendarClient,
  zoomClient,
}) {
  const name = trimField(body?.name, 200);
  const email = trimField(body?.email, 200).toLowerCase();
  if (!name || name.length < 2) {
    return { status: 400, json: { error: "Please provide your name" } };
  }
  if (!email || !EMAIL_RE.test(email)) {
    return { status: 400, json: { error: "Please provide a valid email address" } };
  }
  const formNameForValidation = formNameFromPayload(body || {});
  const sharedFieldError = validateSharedContactFields(body || {}, formNameForValidation);
  if (sharedFieldError) {
    return { status: 400, json: { error: sharedFieldError } };
  }

  const submissionId = sanitizeSubmissionId(body?.submissionId) || `web-${Date.now()}`;
  const formName = formNameFromPayload(body || {});
  let bookingBody = withMeetingPreference(body);
  let manageToken = "";
  const bookingTimeZone =
    timeZoneFromLocationField(trimField(body?.location, 200)) ||
    (isValidTimeZone(trimField(body?.timeZone, 80)) ? trimField(body?.timeZone, 80) : "");
  if (inquiryAction(bookingBody) === "booking") {
    const reservation = await reserveConsultationSlot({
      slotStart: trimField(body?.slotStart, 40),
      visitorTimeZone: bookingTimeZone,
      name,
      email,
      meetingPreference: bookingBody.meetingPreference,
      inPersonPreference: bookingBody.inPersonPreference,
      topic: trimField(body?.topic, 200),
      now: now ? now() : new Date(),
      env,
      fetchImpl,
      calendarClient,
      zoomClient,
    });
    if (!reservation.ok) {
      return { status: reservation.status, json: { error: reservation.error } };
    }
    bookingBody = {
      ...bookingBody,
      slotStart: reservation.slot.start,
      preferredTime: `${reservation.slot.visitorLabel} (${bookingTimeZone}); Israel time ${reservation.slot.israelLabel}`,
      calendarEventId: reservation.eventId,
      zoomJoinUrl: reservation.zoomJoinUrl || "",
    };
    manageToken = appointmentManageSecret(env) ? issueManageToken({
      eventId: reservation.eventId,
      calendarOwner: BOOKING_CALENDAR_OWNER,
      cohost: BOOKING_COHOST,
      slotStart: reservation.slot.start,
      visitorLabel: reservation.slot.visitorLabel,
      timeZone: bookingTimeZone,
      name,
      email,
      topic: trimField(body?.topic, 200),
      summary: "Free consultation with Aliya Financial",
      inPersonPreference: bookingBody.inPersonPreference,
      zoomJoinUrl: reservation.zoomJoinUrl || "",
      zoomMeetingId: reservation.zoomMeetingId || "",
      host: "",
      cancelled: false,
    }, env) : "";
  }
  const payload = buildFormspreePayload({ ...bookingBody, name, email }, submissionId);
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

  try {
    const notice = await notifyLisaOfInquiry({ payload, formName, env, sendMail });
    if (!notice.ok) {
      console.error("Lisa inquiry email skipped:", notice.reason);
    }
  } catch (error) {
    console.error("Lisa inquiry email failed:", error);
  }

  try {
    const confirmation = inquiryAction(bookingBody) === "booking"
      ? buildBookingConfirmationEmail({
          name,
          whenLabel: bookingBody.preferredTime,
          timeZone: "",
          zoomJoinUrl: bookingBody.zoomJoinUrl || "",
          manageUrl: `${publicSiteUrl(headers, env)}/appointment/${encodeURIComponent(manageToken)}`,
        })
      : buildInquiryConfirmationEmail({ name });
    const sent = await sendVisitorConfirmation({
      to: email,
      email: confirmation,
      env,
      sendMail,
    });
    if (!sent.ok) {
      console.error("Visitor confirmation email skipped:", sent.reason);
    }
  } catch (error) {
    console.error("Visitor confirmation email failed:", error);
  }

  return {
    status: 200,
    json: {
      ok: true,
      zoomJoinUrl: bookingBody.zoomJoinUrl || "",
      inPersonPreference: bookingBody.inPersonPreference || "",
      manageToken,
      slotStart: bookingBody.slotStart || "",
      timeZone: bookingTimeZone || trimField(body?.timeZone, 80),
    },
  };
}

export function parseJsonBody(raw) {
  if (raw && typeof raw === "object" && !Buffer.isBuffer(raw)) return raw;
  if (typeof raw === "string" && raw.trim()) return JSON.parse(raw);
  return {};
}
