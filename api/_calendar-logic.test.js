import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { slotConflictsWithBusy, listConsultationSlots } from "../shared/consultationSlots.js";
import { calendarCredentialsStatus, listAvailableSlots, reserveConsultationSlot } from "./_calendar-logic.js";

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

  it("reports that calendar credentials are missing", () => {
    assert.equal(calendarCredentialsStatus({}).ready, false);
  });

  it("returns no reservable slots when calendar credentials are missing", async () => {
    const result = await listAvailableSlots({
      visitorTimeZone: "America/New_York",
      now: new Date("2026-12-23T12:00:00.000Z"),
      env: {},
    });
    assert.equal(result.calendarReady, false);
    assert.deepEqual(result.slots, []);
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
});
