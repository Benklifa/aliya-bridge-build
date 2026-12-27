import { CONSULTATION_DURATION_MINUTES } from "./consultationSlots.js";

function icsStamp(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcs(value) {
  return String(value || "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

export function appointmentEnd(slotStart) {
  return new Date(new Date(slotStart).getTime() + CONSULTATION_DURATION_MINUTES * 60 * 1000);
}

export function buildAppointmentIcs(appointment) {
  const start = new Date(appointment.slotStart);
  const end = appointmentEnd(appointment.slotStart);
  const zoom = typeof appointment.zoomJoinUrl === "string" ? appointment.zoomJoinUrl.trim() : "";
  const description = [
    appointment.topic ? `Topic: ${appointment.topic}` : "",
    zoom ? `Zoom: ${zoom}` : "",
    appointment.timeZone ? `Time zone entered: ${appointment.timeZone}` : "",
  ].filter(Boolean).join("\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Aliya Financial//Appointment//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${escapeIcs(appointment.eventId || appointment.slotStart)}@aliyafinancial.com`,
    `DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART:${icsStamp(start)}`,
    `DTEND:${icsStamp(end)}`,
    `SUMMARY:${escapeIcs(appointment.summary || "Aliya Financial appointment")}`,
    description ? `DESCRIPTION:${escapeIcs(description)}` : "",
    zoom ? `LOCATION:${escapeIcs(zoom)}` : "",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].filter((line) => line !== "").join("\r\n");
}
