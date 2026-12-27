import { cancelCalendarEvent, calendarCredentialsStatus, reserveConsultationSlot } from "./_calendar-logic.js";
import { deleteZoomMeeting } from "./_zoom-logic.js";
import { createAppointmentToken, readAppointmentToken } from "../shared/appointmentToken.js";
import { buildAppointmentIcs } from "../shared/appointmentIcs.js";
import { findOfferedSlot } from "../shared/consultationSlots.js";
import { isValidTimeZone } from "../shared/timeZones.js";

const CREDENTIALS_MESSAGE =
  "Live calendar change or cancel cannot complete until calendar credentials are connected.";

function publicAppointment(appointment) {
  const slot = findOfferedSlot(appointment.slotStart, { visitorTimeZone: appointment.timeZone }) || null;
  return {
    slotStart: appointment.slotStart,
    timeZone: appointment.timeZone,
    visitorLabel: slot?.visitorLabel || appointment.visitorLabel || "",
    topic: appointment.topic || "",
    summary: appointment.summary || "Aliya Financial appointment",
    zoomJoinUrl: appointment.zoomJoinUrl || "",
    host: appointment.host || "",
    cancelled: Boolean(appointment.cancelled),
  };
}

export function issueManageToken(appointment, env = process.env) {
  return createAppointmentToken(appointment, env);
}

export async function getAppointment({ token, env = process.env }) {
  const appointment = readAppointmentToken(token, env);
  if (!appointment) {
    return { status: 404, json: { error: "This appointment link is not valid" } };
  }
  return {
    status: 200,
    json: {
      ok: true,
      calendarReady: calendarCredentialsStatus(env).ready,
      appointment: publicAppointment(appointment),
      manageToken: token,
    },
  };
}

export async function getAppointmentIcs({ token, env = process.env }) {
  const appointment = readAppointmentToken(token, env);
  if (!appointment || appointment.cancelled) {
    return { status: 404, body: "This appointment link is not valid", contentType: "text/plain" };
  }
  return {
    status: 200,
    body: buildAppointmentIcs(appointment),
    contentType: "text/calendar; charset=utf-8",
    filename: "aliya-financial-appointment.ics",
  };
}

export async function changeAppointment({
  body,
  env = process.env,
  fetchImpl = fetch,
  now,
  calendarClient,
  zoomClient,
}) {
  const appointment = readAppointmentToken(body?.token, env);
  if (!appointment || appointment.cancelled) {
    return { status: 404, json: { error: "This appointment link is not valid" } };
  }
  if (!calendarCredentialsStatus(env).ready && !calendarClient) {
    return { status: 503, json: { error: CREDENTIALS_MESSAGE } };
  }
  const timeZone = appointment.timeZone;
  if (!isValidTimeZone(timeZone)) {
    return { status: 400, json: { error: "Please choose the time zone for the meeting" } };
  }
  const reservation = await reserveConsultationSlot({
    slotStart: typeof body?.slotStart === "string" ? body.slotStart : "",
    visitorTimeZone: timeZone,
    name: appointment.name,
    email: appointment.email,
    inPersonPreference: appointment.inPersonPreference,
    topic: appointment.topic,
    calendarOwner: appointment.calendarOwner,
    cohost: appointment.cohost || "",
    summary: appointment.summary,
    now: now ? now() : new Date(),
    env,
    fetchImpl,
    calendarClient,
    zoomClient,
  });
  if (!reservation.ok) {
    return { status: reservation.status, json: { error: reservation.error } };
  }
  await cancelCalendarEvent({
    calendarOwner: appointment.calendarOwner,
    eventId: appointment.eventId,
    env,
    fetchImpl,
    calendarClient,
  });
  await deleteZoomMeeting({
    meetingId: appointment.zoomMeetingId,
    env,
    fetchImpl,
    zoomClient,
  });
  const next = {
    ...appointment,
    eventId: reservation.eventId,
    slotStart: reservation.slot.start,
    visitorLabel: reservation.slot.visitorLabel,
    zoomJoinUrl: reservation.zoomJoinUrl || "",
    zoomMeetingId: reservation.zoomMeetingId || "",
    cancelled: false,
  };
  const manageToken = createAppointmentToken(next, env);
  return {
    status: 200,
    json: {
      ok: true,
      manageToken,
      appointment: publicAppointment(next),
    },
  };
}

export async function cancelAppointment({
  body,
  env = process.env,
  fetchImpl = fetch,
  calendarClient,
  zoomClient,
}) {
  const appointment = readAppointmentToken(body?.token, env);
  if (!appointment) {
    return { status: 404, json: { error: "This appointment link is not valid" } };
  }
  if (appointment.cancelled) {
    return { status: 200, json: { ok: true, cancelled: true } };
  }
  if (!calendarCredentialsStatus(env).ready && !calendarClient) {
    return { status: 503, json: { error: CREDENTIALS_MESSAGE } };
  }
  const cancelled = await cancelCalendarEvent({
    calendarOwner: appointment.calendarOwner,
    eventId: appointment.eventId,
    env,
    fetchImpl,
    calendarClient,
  });
  if (!cancelled.ok) {
    return { status: cancelled.status, json: { error: cancelled.error } };
  }
  await deleteZoomMeeting({
    meetingId: appointment.zoomMeetingId,
    env,
    fetchImpl,
    zoomClient,
  });
  return { status: 200, json: { ok: true, cancelled: true } };
}
