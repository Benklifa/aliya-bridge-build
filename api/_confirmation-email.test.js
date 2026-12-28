import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { timeZoneFromLocationField } from "../shared/locationTimeZone.js";
import {
  buildBookingConfirmationEmail,
  buildInquiryConfirmationEmail,
  confirmationMailStatus,
  sendVisitorConfirmation,
} from "./_confirmation-email.js";

describe("location time zone parsing", () => {
  it("reads an IANA zone from the combined field", () => {
    assert.equal(timeZoneFromLocationField("New York (America/New_York)"), "America/New_York");
  });

  it("does not invent a zone from a city name alone", () => {
    assert.equal(timeZoneFromLocationField("New York"), "");
  });
});

describe("confirmation emails", () => {
  it("builds a warm inquiry confirmation", () => {
    const email = buildInquiryConfirmationEmail({ name: "Test Visitor" });
    assert.equal(email.subject, "We received your message");
    assert.match(email.text, /Hello Test Visitor/);
    assert.match(email.text, /live mailbox/);
    assert.equal(email.text.includes("—"), false);
    assert.equal(email.text.includes("–"), false);
  });

  it("builds a booking confirmation with change and cancel buttons", () => {
    const email = buildBookingConfirmationEmail({
      name: "Test Visitor",
      whenLabel: "Mon, Dec 28, 3:00 AM",
      timeZone: "America/New_York",
      zoomJoinUrl: "",
      manageUrl: "https://aliyafinancial.com/appointment/token123",
    });
    assert.equal(email.subject, "Your meeting is booked");
    assert.match(email.html, /Change meeting/);
    assert.match(email.html, /Cancel meeting/);
    assert.match(email.changeUrl, /manage=change/);
    assert.match(email.cancelUrl, /manage=cancel/);
    assert.equal(email.text.includes("Zoom:"), false);
  });

  it("does not fake a send when the info mailbox password is missing", async () => {
    const status = confirmationMailStatus({});
    assert.deepEqual(status.missing, ["INFO_MAIL_APP_PASSWORD"]);
    const result = await sendVisitorConfirmation({
      to: "visitor@example.com",
      email: buildInquiryConfirmationEmail({ name: "Test Visitor" }),
      env: {},
    });
    assert.equal(result.ok, false);
    assert.equal(result.skipped, true);
  });
});
