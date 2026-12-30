import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { recordInquiryInCrm, submitInquiry } from "./_inquiry-logic.js";

function jsonResponse(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return body;
    },
  };
}

describe("submitInquiry", () => {
  it("forwards a valid inquiry to Formspree and records it in the CRM", async () => {
    const calls = [];
    const fetchImpl = async (url, options = {}) => {
      calls.push({ url: String(url), options });
      if (String(url).includes("formspree")) return jsonResponse(200, { ok: true });
      if (String(url).includes("/api/contacts")) return jsonResponse(200, { contacts: [] });
      if (String(url).includes("/api/ingest/contact")) {
        return jsonResponse(201, { created: true, contact: { id: "ctc_new" } });
      }
      if (String(url).includes("/api/ingest/interaction")) {
        return jsonResponse(201, { created: true, contact: { id: "ctc_new" } });
      }
      return jsonResponse(404, { error: "unexpected" });
    };

    const result = await submitInquiry({
      body: {
        name: "Test Visitor",
        email: "Visitor@Example.com",
        phone: "5165550100",
        preferredContactMethod: "Email",
        location: "Highland Park, NJ",
        timeZone: "America/New_York",
        whatsapp: "5165550199",
        formSource: "Free BlueView Plan Request",
        helpWith: "Retirement income",
        livesNow: "US",
        submissionId: "11111111-2222-4333-8444-555555555555",
        _subject: "Free BlueView Plan Request",
      },
      headers: { origin: "https://aliyafinancial.com", referer: "https://aliyafinancial.com/free-plan" },
      env: {
        CRM_INGEST_API_KEY: "test-key",
        CRM_BASE_URL: "https://crm.example",
        FORMSPREE_ENDPOINT: "https://formspree.example/f/test",
      },
      fetchImpl,
      now: () => new Date("2026-12-23T15:51:00.000Z"),
    });

    assert.equal(result.status, 200);
    assert.equal(result.json.ok, true);

    const formspree = calls.find((call) => call.url.includes("formspree"));
    assert.ok(formspree);
    const formspreeBody = JSON.parse(formspree.options.body);
    assert.equal(formspreeBody.email, "visitor@example.com");
    assert.equal(formspreeBody.submissionId, "11111111-2222-4333-8444-555555555555");
    assert.equal(formspree.options.headers.Origin, "https://aliyafinancial.com");

    const contactCall = calls.find((call) => call.url.endsWith("/api/ingest/contact"));
    const contactBody = JSON.parse(contactCall.options.body);
    assert.equal(contactBody.leadSource, "Website Contact Form");
    assert.match(contactBody.notes, /Current location: Highland Park, NJ/);
    assert.equal(contactBody.whatsapp, "5165550199");
    assert.equal(contactBody.pipelineStage, "New");
    assert.equal(contactBody.owner, "Both");
    assert.equal(contactCall.options.headers.Authorization, "Bearer test-key");

    const interactionCall = calls.find((call) => call.url.endsWith("/api/ingest/interaction"));
    const interactionBody = JSON.parse(interactionCall.options.body);
    assert.equal(interactionBody.externalId, "website:11111111-2222-4333-8444-555555555555");
    assert.equal(interactionBody.source, "Website Booking");
    assert.equal(interactionBody.direction, "Inbound");
    assert.equal(interactionBody.subject, "Website contact form - Free BlueView Plan Request");
  });

  it("keeps the visitor submission successful when the CRM write fails", async () => {
    const fetchImpl = async (url) => {
      if (String(url).includes("formspree")) return jsonResponse(200, { ok: true });
      return jsonResponse(500, { error: "crm down" });
    };

    const result = await submitInquiry({
      body: {
        name: "Test Visitor",
        email: "visitor@example.com",
        phone: "5165550100",
        preferredContactMethod: "Phone",
        location: "New York, USA",
        timeZone: "America/New_York",
        formSource: "Contact",
        submissionId: "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee",
      },
      env: { CRM_INGEST_API_KEY: "test-key", CRM_BASE_URL: "https://crm.example" },
      fetchImpl,
    });

    assert.equal(result.status, 200);
    assert.equal(result.json.ok, true);
  });

  it("does not write to the CRM when Formspree fails", async () => {
    const calls = [];
    const fetchImpl = async (url) => {
      calls.push(String(url));
      if (String(url).includes("formspree")) return jsonResponse(422, { error: "invalid" });
      return jsonResponse(200, { contacts: [] });
    };

    const result = await submitInquiry({
      body: {
        name: "Test Visitor",
        email: "visitor@example.com",
        phone: "5165550100",
        preferredContactMethod: "WhatsApp",
        location: "Jerusalem, Israel",
        timeZone: "Asia/Jerusalem",
        formSource: "Aliya Plan",
      },
      env: { CRM_INGEST_API_KEY: "test-key" },
      fetchImpl,
    });

    assert.equal(result.status, 502);
    assert.equal(calls.some((url) => url.includes("/api/")), false);
  });

  it("does not reset an existing contact's pipeline fields", async () => {
    const calls = [];
    const fetchImpl = async (url, options = {}) => {
      calls.push({ url: String(url), options });
      if (String(url).includes("/api/contacts")) {
        return jsonResponse(200, {
          contacts: [{ id: "ctc_existing", emails: ["client@example.com"], pipelineStage: "Active Client", notes: "Do not overwrite" }],
        });
      }
      if (String(url).includes("/api/ingest/contact")) {
        return jsonResponse(200, { created: false, contact: { id: "ctc_existing" } });
      }
      return jsonResponse(201, { created: true, contact: { id: "ctc_existing" } });
    };

    await recordInquiryInCrm({
      payload: {
        name: "Existing Client",
        email: "client@example.com",
        phone: "",
        location: "Jerusalem, Israel",
        timeZone: "Asia/Jerusalem",
        submissionId: "99999999-2222-4333-8444-555555555555",
      },
      formName: "Contact",
      env: { CRM_INGEST_API_KEY: "test-key", CRM_BASE_URL: "https://crm.example" },
      fetchImpl,
    });

    const contactBody = JSON.parse(calls.find((call) => call.url.endsWith("/api/ingest/contact")).options.body);
    assert.equal(contactBody.pipelineStage, undefined);
    assert.equal(contactBody.leadSource, undefined);
    assert.equal(contactBody.type, undefined);
    assert.equal(contactBody.owner, undefined);
    assert.equal(contactBody.notes, "Do not overwrite\nCurrent location: Jerusalem, Israel (Asia/Jerusalem)");
  });

  it("does not repeat a time zone that is already in the location", async () => {
    const calls = [];
    const fetchImpl = async (url, options = {}) => {
      calls.push({ url: String(url), options });
      if (String(url).includes("/api/contacts?")) {
        return jsonResponse(200, {
          contacts: [{ id: "ctc_existing", emails: ["client@example.com"], notes: "Do not overwrite" }],
        });
      }
      if (String(url).includes("/api/ingest/contact")) {
        return jsonResponse(200, { created: false, contact: { id: "ctc_existing" } });
      }
      return jsonResponse(201, { created: true, contact: { id: "ctc_existing" } });
    };

    await recordInquiryInCrm({
      payload: {
        name: "Existing Client",
        email: "client@example.com",
        phone: "",
        location: "New York (America/New_York)",
        timeZone: "America/New_York",
        submissionId: "aaaaaaaa-2222-4333-8444-555555555555",
      },
      formName: "Website Booking",
      env: { CRM_INGEST_API_KEY: "test-key", CRM_BASE_URL: "https://crm.example" },
      fetchImpl,
    });

    const contactBody = JSON.parse(calls.find((call) => call.url.endsWith("/api/ingest/contact")).options.body);
    assert.equal(contactBody.notes, "Do not overwrite\nCurrent location: New York (America/New_York)");
    assert.doesNotMatch(contactBody.notes, /\(America\/New_York\) \(America\/New_York\)/);
  });

  it("still emails the firm when the CRM key is missing", async () => {
    const calls = [];
    const fetchImpl = async (url) => {
      calls.push(String(url));
      return jsonResponse(200, { ok: true });
    };

    const result = await submitInquiry({
      body: {
        name: "Test Visitor",
        email: "visitor@example.com",
        phone: "5165550100",
        preferredContactMethod: "Text",
        location: "Teaneck, NJ",
        timeZone: "America/New_York",
        formSource: "Portfolio Lending",
      },
      env: {},
      fetchImpl,
    });

    assert.equal(result.status, 200);
    assert.equal(calls.length, 1);
    assert.match(calls[0], /formspree/);
  });

  it("accepts a contact inquiry without location or time zone", async () => {
    const result = await submitInquiry({
      body: {
        name: "Test Visitor",
        email: "visitor@example.com",
        phone: "5165550100",
        preferredContactMethod: "Email",
        formSource: "Contact",
      },
      env: {},
      fetchImpl: async () => jsonResponse(200, { ok: true }),
      sendMail: async () => {},
    });
    assert.equal(result.status, 200);
  });

  it("rejects a contact inquiry that is missing a required shared field", async () => {
    const result = await submitInquiry({
      body: { name: "Test Visitor", email: "visitor@example.com", formSource: "Contact" },
      env: {},
      fetchImpl: async () => jsonResponse(200, { ok: true }),
    });
    assert.equal(result.status, 400);
  });

  it("emails Lisa with every submitted field and does not email Michael again", async () => {
    const sent = [];
    const fetchImpl = async (url) => {
      if (String(url).includes("formspree")) return jsonResponse(200, { ok: true });
      return jsonResponse(200, { contacts: [] });
    };

    const result = await submitInquiry({
      body: {
        name: "Test Visitor",
        email: "visitor@example.com",
        phone: "5165550100",
        preferredContactMethod: "Email",
        location: "Brooklyn, NY",
        timeZone: "America/New_York",
        whatsapp: "9175550100",
        countryState: "New York",
        topic: "Complete Aliya Planning",
        referralSource: "Google Search",
        message: "Please call next week",
        formSource: "Contact",
        submissionId: "bbbbbbbb-cccc-4ddd-8eee-ffffffffffff",
      },
      env: {},
      fetchImpl,
      sendMail: async (message) => {
        sent.push(message);
      },
    });

    assert.equal(result.status, 200);
    assert.equal(sent.length, 2);
    const lisaMail = sent.find((message) => message.to === "lisa@aliyafinancial.com");
    const visitorMail = sent.find((message) => message.to === "visitor@example.com");
    assert.ok(lisaMail);
    assert.ok(visitorMail);
    assert.equal(visitorMail.subject, "Aliya Financial contact request received");
    assert.match(visitorMail.text, /live mailbox/);
    assert.match(lisaMail.text, /Preferred contact method: Email/);
    assert.match(sent[0].text, /WhatsApp: 9175550100/);
    assert.match(sent[0].text, /Current location: Brooklyn, NY/);
    assert.match(sent[0].text, /Time zone: America\/New_York/);
    assert.equal(sent[0].text.includes("Meeting preference:"), false);
    assert.match(sent[0].text, /Message: Please call next week/);
    assert.equal(sent[0].to.includes("michael@"), false);
  });

  it("does not require a meeting preference on the contact form", async () => {
    const result = await submitInquiry({
      body: {
        name: "Test Visitor",
        email: "visitor@example.com",
        phone: "5165550100",
        preferredContactMethod: "Email",
        location: "Jerusalem, Israel",
        timeZone: "Asia/Jerusalem",
        formSource: "Contact",
      },
      env: {},
      fetchImpl: async () => jsonResponse(200, { ok: true }),
      sendMail: async () => {},
    });
    assert.equal(result.status, 200);
  });

  it("does not require a meeting preference on the inquiry path", async () => {
    const result = await submitInquiry({
      body: {
        name: "Test Visitor",
        email: "visitor@example.com",
        phone: "5165550100",
        preferredContactMethod: "Email",
        location: "Jerusalem, Israel",
        timeZone: "Asia/Jerusalem",
        formSource: "Aliya Plan",
        action: "inquiry",
      },
      env: {},
      fetchImpl: async () => jsonResponse(200, { ok: true }),
      sendMail: async () => {},
    });
    assert.equal(result.status, 200);
  });

  it("requires an in-person yes or no on the booking path", async () => {
    const missing = await submitInquiry({
      body: {
        name: "Test Visitor",
        email: "visitor@example.com",
        phone: "5165550100",
        preferredContactMethod: "Email",
        location: "New York, USA",
        timeZone: "America/New_York",
        formSource: "Contact",
        action: "booking",
      },
      env: {},
      fetchImpl: async () => jsonResponse(200, { ok: true }),
    });
    assert.equal(missing.status, 400);

    const calls = [];
    const sent = [];
    const fetchImpl = async (url, options = {}) => {
      calls.push({ url: String(url), options });
      if (String(url).includes("formspree")) return jsonResponse(200, { ok: true });
      if (String(url).includes("/api/contacts")) return jsonResponse(200, { contacts: [] });
      return jsonResponse(201, { created: true, contact: { id: "ctc_new" } });
    };
    const accepted = await submitInquiry({
      body: {
        name: "Test Visitor",
        email: "visitor@example.com",
        phone: "5165550100",
        whatsapp: "0525550100",
        preferredContactMethod: "WhatsApp",
        location: "New York, USA",
        timeZone: "America/New_York",
        inPersonPreference: "yes",
        slotStart: "2026-12-24T09:00:00.000Z",
        formSource: "Contact",
        action: "booking",
        submissionId: "cccccccc-dddd-4eee-8fff-000000000000",
      },
      env: { CRM_INGEST_API_KEY: "test-key", CRM_BASE_URL: "https://crm.example" },
      fetchImpl,
      sendMail: async (message) => {
        sent.push(message);
      },
      calendarClient: {
        async reserveConsultationSlot() {
          return {
            ok: true,
            eventId: "aliya-test-event",
            zoomJoinUrl: "https://zoom.example/j/123",
            slot: {
              start: "2026-12-24T09:00:00.000Z",
              visitorLabel: "Thu, Dec 24, 4:00 AM",
              israelLabel: "Thu, Dec 24, 11:00 AM",
            },
          };
        },
      },
    });
    assert.equal(accepted.status, 200);
    assert.equal(accepted.json.zoomJoinUrl, "https://zoom.example/j/123");
    const formspreeBody = JSON.parse(calls.find((call) => call.url.includes("formspree")).options.body);
    assert.equal(formspreeBody.inPersonPreference, "yes");
    assert.equal(formspreeBody.whatsapp, "0525550100");
    assert.equal(formspreeBody.action, "booking");
    const contactBody = JSON.parse(calls.find((call) => call.url.endsWith("/api/ingest/contact")).options.body);
    assert.equal(contactBody.whatsapp, "0525550100");
    assert.match(contactBody.notes, /Current location: New York, USA \(America\/New_York\)/);
    const interactionBody = JSON.parse(calls.find((call) => call.url.endsWith("/api/ingest/interaction")).options.body);
    assert.match(interactionBody.body, /In-person requested: yes/);
    assert.match(interactionBody.body, /WhatsApp: 0525550100/);
    assert.match(interactionBody.body, /Preferred time: Thu, Dec 24, 4:00 AM/);
    assert.match(interactionBody.body, /Zoom: https:\/\/zoom.example\/j\/123/);
    assert.match(sent[0].text, /WhatsApp: 0525550100/);
    assert.match(sent[0].text, /Current location: New York, USA/);
    assert.match(sent[0].text, /Time zone: America\/New_York/);
    assert.match(sent[0].text, /Calendar event: aliya-test-event/);
  });

  it("does not record a booking when calendar reservation is not connected", async () => {
    const calls = [];
    const result = await submitInquiry({
      body: {
        name: "Test Visitor",
        email: "visitor@example.com",
        phone: "5165550100",
        preferredContactMethod: "Email",
        location: "Brooklyn, NY",
        timeZone: "America/New_York",
        inPersonPreference: "no",
        slotStart: "2026-12-24T15:00:00.000Z",
        formSource: "Contact",
        action: "booking",
      },
      env: {},
      fetchImpl: async (url) => {
        calls.push(String(url));
        return jsonResponse(200, { ok: true });
      },
    });
    assert.equal(result.status, 503);
    assert.equal(calls.length, 0);
  });

  it("rejects a booking when the chosen slot became busy", async () => {
    const calls = [];
    const result = await submitInquiry({
      body: {
        name: "Test Visitor",
        email: "visitor@example.com",
        phone: "5165550100",
        preferredContactMethod: "Email",
        location: "Brooklyn, NY",
        timeZone: "America/New_York",
        inPersonPreference: "no",
        slotStart: "2026-12-24T15:00:00.000Z",
        formSource: "Contact",
        action: "booking",
      },
      env: {},
      fetchImpl: async (url) => {
        calls.push(String(url));
        return jsonResponse(200, { ok: true });
      },
      calendarClient: {
        async reserveConsultationSlot() {
          return { ok: false, status: 409, error: "That time is no longer available" };
        },
      },
    });
    assert.equal(result.status, 409);
    assert.equal(calls.length, 0);
  });
});
