import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { slotConflictsWithBusy, listConsultationSlots } from "../shared/consultationSlots.js";
import { calendarCredentialsStatus, eventIdForSlot, listAvailableSlots, reserveConsultationSlot } from "./_calendar-logic.js";

describe("consultation availability", () => {
  it("treats a busy block as conflicting when it falls inside the 30-minute gap", () => {
    const slotStart = "2026-12-24T09:00:00.000Z"; // 11:00 AM Israel
    assert.equal(
      slotConflictsWithBusy(slotStart, [{ start: "2026-12-24T09:45:00.000Z", end: "2026-12-24T10:00:00.000Z" }]),
      true,
    );
    assert.equal(
      slotConflictsWithBusy(slotStart, [{ start: "2026-12-24T10:00:00.000Z", end: "2026-12-24T10:30:00.000Z" }]),
      false,
    );
  });

  it("does not offer Friday or Saturday slots", () => {
    const slots = listConsultationSlots({
      visitorTimeZone: "America/New_York",
      now: new Date("2026-12-23T12:00:00.000Z"),
      days: 10,
    });
    assert.equal(slots.some((slot) => /Fri|Sat/.test(slot.israelLabel)), false);
  });

  it("shows Israel availability slots in the entered New York time zone", () => {
    const slots = listConsultationSlots({
      visitorTimeZone: "America/New_York",
      now: new Date("2026-12-23T12:00:00.000Z"),
      days: 3,
    });
    const morning = slots.find((slot) => slot.start === "2026-12-24T08:00:00.000Z");
    assert.ok(morning);
    assert.match(morning.israelLabel, /10:00 AM/);
    assert.match(morning.visitorLabel, /3:00 AM/);
    assert.equal(morning.dayKey, "2026-12-24");
  });

  it("reports that calendar credentials are missing", () => {
    assert.equal(calendarCredentialsStatus({}).ready, false);
  });

  it("still lists offered slots when calendar credentials are missing", async () => {
    const result = await listAvailableSlots({
      visitorTimeZone: "America/New_York",
      now: new Date("2026-12-23T12:00:00.000Z"),
      env: {},
    });
    assert.equal(result.calendarReady, false);
    assert.ok(result.slots.length > 0);
    assert.match(result.slots[0].visitorLabel, /AM|PM/);
  });

  it("does not fall back to a default time zone when none is entered", async () => {
    const result = await listAvailableSlots({
      visitorTimeZone: "",
      now: new Date("2026-12-23T12:00:00.000Z"),
      env: {},
    });
    assert.equal(result.calendarReady, false);
    assert.deepEqual(result.slots, []);
    assert.match(result.reason, /time zone/i);
  });

  it("refuses to reserve a slot when calendar credentials are missing", async () => {
    const result = await reserveConsultationSlot({
      slotStart: "2026-12-24T09:00:00.000Z",
      visitorTimeZone: "Asia/Jerusalem",
      name: "Test Visitor",
      email: "visitor@example.com",
      now: new Date("2026-12-23T12:00:00.000Z"),
      env: {},
    });
    assert.equal(result.ok, false);
    assert.equal(result.status, 503);
  });

  it("refuses to reserve a slot when Zoom credentials are missing", async () => {
    const result = await reserveConsultationSlot({
      slotStart: "2026-12-24T08:00:00.000Z",
      visitorTimeZone: "America/New_York",
      name: "Test Visitor",
      email: "visitor@example.com",
      now: new Date("2026-12-23T12:00:00.000Z"),
      env: {
        GOOGLE_CALENDAR_CLIENT_ID: "id",
        GOOGLE_CALENDAR_CLIENT_SECRET: "secret",
        GOOGLE_CALENDAR_REFRESH_TOKEN: "refresh",
      },
    });
    assert.equal(result.ok, false);
    assert.equal(result.status, 503);
    assert.match(result.error, /cannot be booked right now/);
  });

  it("builds Google Calendar event IDs from allowed base32hex characters", () => {
    const id = eventIdForSlot("2026-12-24T08:00:00.000Z");
    assert.match(id, /^[0-9a-v]{5,1024}$/);
    assert.equal(id.includes("y"), false);
  });
});
