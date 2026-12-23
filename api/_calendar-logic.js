// Google Calendar access for on-site consultation booking.
// Credentials are server-only. Gmail app passwords cannot read or write calendars.

import crypto from "node:crypto";
import {
  BOOKING_CALENDAR_OWNER,
  BOOKING_COHOST,
  BUSY_CALENDARS,
} from "../shared/bookingCalendar.js";
import {
  CONSULTATION_DURATION_MINUTES,
  CONSULTATION_TIME_ZONE,
  findOfferedSlot,
  listConsultationSlots,
  slotConflictsWithBusy,
  slotWindow,
} from "../shared/consultationSlots.js";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const CALENDAR_SCOPE = "https://www.googleapis.com/auth/calendar";

function trim(value) {
  return typeof value === "string" ? value.trim() : "";
}

function privateKeyFromEnv(env) {
  return trim(env.GOOGLE_CALENDAR_PRIVATE_KEY).replace(/\\n/g, "\n");
}

export function calendarCredentialsStatus(env = process.env) {
  const serviceEmail = trim(env.GOOGLE_CALENDAR_CLIENT_EMAIL);
  const privateKey = privateKeyFromEnv(env);
  const clientId = trim(env.GOOGLE_CALENDAR_CLIENT_ID);
  const clientSecret = trim(env.GOOGLE_CALENDAR_CLIENT_SECRET);
  const refreshToken = trim(env.GOOGLE_CALENDAR_REFRESH_TOKEN);
  if (serviceEmail && privateKey) {
    return { ready: true, mode: "service_account" };
  }
  if (clientId && clientSecret && refreshToken) {
    return { ready: true, mode: "oauth" };
  }
  return {
    ready: false,
    mode: "missing",
    reason: "Google Calendar API credentials are not set",
  };
}

function base64url(value) {
  return Buffer.from(value).toString("base64url");
}

async function serviceAccountAccessToken(env, fetchImpl) {
  const email = trim(env.GOOGLE_CALENDAR_CLIENT_EMAIL);
  const key = privateKeyFromEnv(env);
  const impersonate = trim(env.GOOGLE_CALENDAR_IMPERSONATE) || BOOKING_CALENDAR_OWNER;
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = {
    iss: email,
    scope: CALENDAR_SCOPE,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  };
  if (impersonate) claim.sub = impersonate;
  const unsigned = `${header}.${base64url(JSON.stringify(claim))}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(unsigned);
  const signature = signer.sign(key, "base64url");
  const assertion = `${unsigned}.${signature}`;
  const response = await fetchImpl(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    throw new Error("Google Calendar service-account token request failed");
  }
  return data.access_token;
}

async function oauthAccessToken(env, fetchImpl) {
  const response = await fetchImpl(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: trim(env.GOOGLE_CALENDAR_CLIENT_ID),
      client_secret: trim(env.GOOGLE_CALENDAR_CLIENT_SECRET),
      refresh_token: trim(env.GOOGLE_CALENDAR_REFRESH_TOKEN),
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.access_token) {
    throw new Error("Google Calendar OAuth token request failed");
  }
  return data.access_token;
}

export async function getCalendarAccessToken(env = process.env, fetchImpl = fetch) {
  const status = calendarCredentialsStatus(env);
  if (!status.ready) {
    const error = new Error(status.reason);
    error.code = "CALENDAR_CREDENTIALS_MISSING";
    throw error;
  }
  if (status.mode === "service_account") return serviceAccountAccessToken(env, fetchImpl);
  return oauthAccessToken(env, fetchImpl);
}

async function calendarFetch(fetchImpl, token, url, options = {}) {
  const response = await fetchImpl(url, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

export async function fetchBusyIntervals({
  timeMin,
  timeMax,
  env = process.env,
  fetchImpl = fetch,
  token,
}) {
  const accessToken = token || (await getCalendarAccessToken(env, fetchImpl));
  const { response, data } = await calendarFetch(
    fetchImpl,
    accessToken,
    "https://www.googleapis.com/calendar/v3/freeBusy",
    {
      method: "POST",
      body: JSON.stringify({
        timeMin,
        timeMax,
        items: BUSY_CALENDARS.map((id) => ({ id })),
      }),
    },
  );
  if (!response.ok) {
    throw new Error(`Google Calendar free/busy lookup failed (${response.status})`);
  }

  const busy = [];
  const unreadable = [];
  for (const calendarId of BUSY_CALENDARS) {
    const calendar = data?.calendars?.[calendarId];
    if (!calendar || (Array.isArray(calendar.errors) && calendar.errors.length > 0)) {
      unreadable.push(calendarId);
      continue;
    }
    for (const interval of calendar.busy || []) {
      busy.push({ calendarId, start: interval.start, end: interval.end });
    }
  }
  if (unreadable.length > 0) {
    const error = new Error(`Cannot read busy times for: ${unreadable.join(", ")}`);
    error.code = "CALENDAR_UNREADABLE";
    error.unreadable = unreadable;
    throw error;
  }
  return busy;
}

export async function listAvailableSlots({
  visitorTimeZone,
  now = new Date(),
  env = process.env,
  fetchImpl = fetch,
  calendarClient,
}) {
  const offered = listConsultationSlots({ visitorTimeZone, now });
  if (calendarClient?.listAvailableSlots) {
    return calendarClient.listAvailableSlots({ visitorTimeZone, now, offered });
  }
  const status = calendarCredentialsStatus(env);
  if (!status.ready) {
    return {
      calendarReady: false,
      reason: status.reason,
      slots: [],
    };
  }
  if (offered.length === 0) {
    return { calendarReady: true, slots: [] };
  }
  const busy = await fetchBusyIntervals({
    timeMin: slotWindow(offered[0].start).busyFrom.toISOString(),
    timeMax: slotWindow(offered[offered.length - 1].start).busyUntil.toISOString(),
    env,
    fetchImpl,
  });
  return {
    calendarReady: true,
    slots: offered.filter((slot) => !slotConflictsWithBusy(slot.start, busy)),
  };
}

function eventIdForSlot(startIso) {
  return `aliya${new Date(startIso).getTime()}`;
}

export async function reserveConsultationSlot({
  slotStart,
  visitorTimeZone,
  name,
  email,
  meetingPreference,
  now = new Date(),
  env = process.env,
  fetchImpl = fetch,
  calendarClient,
}) {
  if (calendarClient?.reserveConsultationSlot) {
    return calendarClient.reserveConsultationSlot({
      slotStart,
      visitorTimeZone,
      name,
      email,
      meetingPreference,
      now,
    });
  }

  const status = calendarCredentialsStatus(env);
  if (!status.ready) {
    return { ok: false, status: 503, error: "Calendar reservation is not connected yet" };
  }

  const slot = findOfferedSlot(slotStart, { visitorTimeZone, now });
  if (!slot) {
    return { ok: false, status: 400, error: "Please choose an available consultation time" };
  }

  const window = slotWindow(slot.start);
  const busy = await fetchBusyIntervals({
    timeMin: window.busyFrom.toISOString(),
    timeMax: window.busyUntil.toISOString(),
    env,
    fetchImpl,
  });
  if (slotConflictsWithBusy(slot.start, busy)) {
    return { ok: false, status: 409, error: "That time is no longer available" };
  }

  const token = await getCalendarAccessToken(env, fetchImpl);
  const end = new Date(window.start.getTime() + CONSULTATION_DURATION_MINUTES * 60 * 1000);
  const { response, data } = await calendarFetch(
    fetchImpl,
    token,
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(BOOKING_CALENDAR_OWNER)}/events?sendUpdates=all`,
    {
      method: "POST",
      body: JSON.stringify({
        id: eventIdForSlot(slot.start),
        summary: "Free consultation with Aliya Financial",
        description: [
          `Visitor: ${name}`,
          `Email: ${email}`,
          meetingPreference ? `Meeting preference: ${meetingPreference}` : "",
          `Visitor time zone: ${visitorTimeZone}`,
        ].filter(Boolean).join("\n"),
        start: { dateTime: window.start.toISOString(), timeZone: CONSULTATION_TIME_ZONE },
        end: { dateTime: end.toISOString(), timeZone: CONSULTATION_TIME_ZONE },
        attendees: [
          { email },
          { email: BOOKING_COHOST },
        ],
      }),
    },
  );

  if (response.status === 409) {
    return { ok: false, status: 409, error: "That time is no longer available" };
  }
  if (!response.ok) {
    return { ok: false, status: 502, error: "Could not reserve that consultation time" };
  }

  return {
    ok: true,
    eventId: data.id || eventIdForSlot(slot.start),
    htmlLink: data.htmlLink || "",
    slot,
  };
}
