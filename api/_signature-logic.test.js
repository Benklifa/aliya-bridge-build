import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { submitSignatureBooking } from "./_signature-logic.js";

describe("signature booking", () => {
  it("rejects a topic longer than 5 words", async () => {
    const result = await submitSignatureBooking({
      body: {
        host: "lisa",
        name: "Existing Client",
        email: "client@example.com",
        location: "New York, USA",
        timeZone: "America/New_York",
        topic: "one two three four five six",
        inPersonPreference: "no",
        slotStart: "2026-12-24T08:00:00.000Z",
      },
    });
    assert.equal(result.status, 400);
  });

  it("places a Lisa signature booking on Lisa's calendar", async () => {
    let reserved;
    const result = await submitSignatureBooking({
      body: {
        host: "lisa",
        name: "Existing Client",
        email: "client@example.com",
        location: "New York, USA",
        timeZone: "America/New_York",
        topic: "Portfolio review",
        inPersonPreference: "no",
        slotStart: "2026-12-24T08:00:00.000Z",
      },
      calendarClient: {
        async reserveConsultationSlot(args) {
          reserved = args;
          return {
            ok: true,
            eventId: "lisa-event",
            zoomJoinUrl: "https://zoom.example/j/lisa",
            slot: {
              start: "2026-12-24T08:00:00.000Z",
              visitorLabel: "Thu, Dec 24, 3:00 AM",
              israelLabel: "Thu, Dec 24, 10:00 AM",
            },
          };
        },
      },
    });
    assert.equal(result.status, 200);
    assert.equal(reserved.calendarOwner, "lisa@aliyafinancial.com");
    assert.equal(result.json.calendarId, "lisa@aliyafinancial.com");
    assert.equal(result.json.zoomJoinUrl, "https://zoom.example/j/lisa");
  });

  it("records a signature booking in the CRM when the ingest key is set", async () => {
    const calls = [];
    const result = await submitSignatureBooking({
      body: {
        host: "lisa",
        name: "Existing Client",
        email: "client@example.com",
        location: "New York (America/New_York)",
        topic: "Portfolio review",
        inPersonPreference: "no",
        slotStart: "2026-12-24T08:00:00.000Z",
      },
      env: { CRM_INGEST_API_KEY: "test-key", CRM_BASE_URL: "https://crm.example" },
      fetchImpl: async (url, options = {}) => {
        calls.push({ url: String(url), options });
        if (String(url).includes("/api/contacts")) {
          return { ok: true, status: 200, json: async () => ({ contacts: [] }) };
        }
        return { ok: true, status: 201, json: async () => ({ created: true, contact: { id: "ctc_sig" } }) };
      },
      calendarClient: {
        async reserveConsultationSlot() {
          return {
            ok: true,
            eventId: "lisa-event",
            zoomJoinUrl: "https://zoom.example/j/lisa",
            slot: {
              start: "2026-12-24T08:00:00.000Z",
              visitorLabel: "Thu, Dec 24, 3:00 AM",
              israelLabel: "Thu, Dec 24, 10:00 AM",
            },
          };
        },
      },
    });
    assert.equal(result.status, 200);
    const contactBody = JSON.parse(calls.find((call) => call.url.endsWith("/api/ingest/contact")).options.body);
    const interactionBody = JSON.parse(calls.find((call) => call.url.endsWith("/api/ingest/interaction")).options.body);
    assert.equal(contactBody.source, "Website Booking");
    assert.equal(interactionBody.source, "Website Booking");
    assert.match(interactionBody.body, /Signature link: Lisa/);
    assert.match(interactionBody.body, /Topic: Portfolio review/);
    assert.match(interactionBody.body, /Preferred time: Thu, Dec 24, 3:00 AM/);
    assert.match(interactionBody.body, /Zoom: https:\/\/zoom.example\/j\/lisa/);
  });

  it("places a Michael signature booking on Michael's calendar", async () => {
    let reserved;
    const result = await submitSignatureBooking({
      body: {
        host: "michael",
        name: "Existing Client",
        email: "client@example.com",
        location: "New York, USA",
        timeZone: "America/New_York",
        topic: "Tax questions",
        inPersonPreference: "yes",
        slotStart: "2026-12-24T08:00:00.000Z",
      },
      calendarClient: {
        async reserveConsultationSlot(args) {
          reserved = args;
          return {
            ok: true,
            eventId: "michael-event",
            zoomJoinUrl: "https://zoom.example/j/michael",
            slot: {
              start: "2026-12-24T08:00:00.000Z",
              visitorLabel: "Thu, Dec 24, 3:00 AM",
              israelLabel: "Thu, Dec 24, 10:00 AM",
            },
          };
        },
      },
    });
    assert.equal(result.status, 200);
    assert.equal(reserved.calendarOwner, "michael@aliyafinancial.com");
    assert.equal(result.json.calendarId, "michael@aliyafinancial.com");
  });
});
