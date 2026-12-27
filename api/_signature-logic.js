// Calendar-only signature bookings for existing clients.
// Lisa's link writes to lisa@. Michael's link writes to michael@.

import { reserveConsultationSlot } from "./_calendar-logic.js";
import { appointmentManageSecret } from "../shared/appointmentToken.js";
import { issueManageToken } from "./_appointment-logic.js";
import {
  normalizeMeetingTopic,
  parseInPersonPreference,
  signatureHost,
} from "../shared/meetingRequest.js";
import { isValidTimeZone } from "../shared/timeZones.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function trimField(value, max = 400) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export async function submitSignatureBooking({
  body,
  env = process.env,
  fetchImpl = fetch,
  now,
  calendarClient,
  zoomClient,
}) {
  const host = signatureHost(body?.host);
  if (!host) {
    return { status: 400, json: { error: "Please use a valid scheduling link" } };
  }

  const name = trimField(body?.name, 200);
  const email = trimField(body?.email, 200).toLowerCase();
  const location = trimField(body?.location, 200);
  const timeZone = trimField(body?.timeZone, 80);
  const inPersonPreference = parseInPersonPreference(body?.inPersonPreference);
  const topicResult = normalizeMeetingTopic(body?.topic);

  if (!name || name.length < 2) {
    return { status: 400, json: { error: "Please provide your name" } };
  }
  if (!email || !EMAIL_RE.test(email)) {
    return { status: 400, json: { error: "Please provide a valid email address" } };
  }
  if (!location) {
    return { status: 400, json: { error: "Please provide your current location" } };
  }
  if (!isValidTimeZone(timeZone)) {
    return { status: 400, json: { error: "Please choose the time zone for the meeting" } };
  }
  if (!topicResult.ok) {
    return { status: 400, json: { error: topicResult.error } };
  }
  if (!inPersonPreference) {
    return { status: 400, json: { error: "Please say whether you would prefer an in-person meeting if possible" } };
  }

  const reservation = await reserveConsultationSlot({
    slotStart: trimField(body?.slotStart, 40),
    visitorTimeZone: timeZone,
    name,
    email,
    inPersonPreference,
    topic: topicResult.topic,
    calendarOwner: host.calendarId,
    cohost: "",
    summary: `${topicResult.topic} with ${host.displayName}`,
    now: now ? now() : new Date(),
    env,
    fetchImpl,
    calendarClient,
    zoomClient,
  });

  if (!reservation.ok) {
    return { status: reservation.status, json: { error: reservation.error } };
  }

  return {
    status: 200,
    json: {
      ok: true,
      host: host.id,
      calendarId: host.calendarId,
      zoomJoinUrl: reservation.zoomJoinUrl || "",
      slotStart: reservation.slot.start,
      preferredTime: `${reservation.slot.visitorLabel} (${timeZone})`,
      timeZone,
      manageToken: appointmentManageSecret(env) ? issueManageToken({
        eventId: reservation.eventId,
        calendarOwner: host.calendarId,
        cohost: "",
        slotStart: reservation.slot.start,
        visitorLabel: reservation.slot.visitorLabel,
        timeZone,
        name,
        email,
        topic: topicResult.topic,
        summary: `${topicResult.topic} with ${host.displayName}`,
        inPersonPreference,
        zoomJoinUrl: reservation.zoomJoinUrl || "",
        zoomMeetingId: reservation.zoomMeetingId || "",
        host: host.id,
        cancelled: false,
      }, env) : "",
    },
  };
}
