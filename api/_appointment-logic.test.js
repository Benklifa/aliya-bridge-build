import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createAppointmentToken, readAppointmentToken } from "../shared/appointmentToken.js";
import { buildAppointmentIcs } from "../shared/appointmentIcs.js";
import { cancelAppointment, changeAppointment, getAppointment, getAppointmentIcs } from "./_appointment-logic.js";

const env = { BOOKING_MANAGE_SECRET: "test-manage-secret" };

const sample = {
  eventId: "aliya-test-event",
  calendarOwner: "michael@aliyafinancial.com",
  slotStart: "2026-12-28T08:00:00.000Z",
  visitorLabel: "Mon, Dec 28, 3:00 AM",
  timeZone: "America/New_York",
  name: "Test Visitor",
  email: "visitor@example.com",
  topic: "Free Financial Plan",
  summary: "Free consultation with Aliya Financial",
  zoomJoinUrl: "https://zoom.example/j/123",
  zoomMeetingId: "123",
  cancelled: false,
};

describe("appointment manage links", () => {
  it("rejects a tampered token", () => {
    const token = createAppointmentToken(sample, env);
    assert.equal(readAppointmentToken(`${token}x`, env), null);
    assert.equal(readAppointmentToken(token, { BOOKING_MANAGE_SECRET: "other" }), null);
  });

  it("includes the appointment time and Zoom link in the calendar file", async () => {
    const token = createAppointmentToken(sample, env);
    const result = await getAppointmentIcs({ token, env });
    assert.equal(result.status, 200);
    assert.match(result.body, /DTSTART:20261228T080000Z/);
    assert.match(result.body, /Zoom: https:\/\/zoom.example\/j\/123/);
  });

  it("does not invent a Zoom link when none exists", () => {
    const ics = buildAppointmentIcs({ ...sample, zoomJoinUrl: "" });
    assert.equal(ics.includes("Zoom:"), false);
  });

  it("loads an appointment from a valid token", async () => {
    const token = createAppointmentToken(sample, env);
    const result = await getAppointment({ token, env });
    assert.equal(result.status, 200);
    assert.equal(result.json.appointment.timeZone, "America/New_York");
    assert.equal(result.json.appointment.zoomJoinUrl, "https://zoom.example/j/123");
  });

  it("does not fake a change or cancel when calendar credentials are missing", async () => {
    const token = createAppointmentToken(sample, env);
    const changed = await changeAppointment({
      body: { token, slotStart: "2026-12-28T09:00:00.000Z" },
      env,
    });
    const cancelled = await cancelAppointment({ body: { token }, env });
    assert.equal(changed.status, 503);
    assert.match(changed.json.error, /cannot complete until calendar credentials are connected/);
    assert.equal(cancelled.status, 503);
    assert.match(cancelled.json.error, /cannot complete until calendar credentials are connected/);
  });
});
