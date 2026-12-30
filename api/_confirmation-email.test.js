import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { timeZoneFromLocationField } from "../shared/locationTimeZone.js";
import {
  buildBookingConfirmationEmail,
  buildInquiryConfirmationEmail,
  confirmationMailStatus,
  confirmationSmtpUser,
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
    assert.equal(email.subject, "Aliya Financial contact request received");
    assert.match(email.text, /Hello Test Visitor/);
    assert.match(email.text, /live mailbox/);
    assert.equal(email.text.includes("—"), false);
    assert.equal(email.text.includes("–"), false);
  });

  it("builds a booking confirmation with one change or cancel button", () => {
    const email = buildBookingConfirmationEmail({
      name: "Test Visitor",
      whenLabel: "Mon, Dec 28, 3:00 AM",
      timeZone: "America/New_York",
      zoomJoinUrl: "",
      manageUrl: "https://aliyafinancial.com/appointment/token123",
    });
    assert.equal(email.subject, "Aliya Financial meeting confirmation");
    assert.match(email.html, /Change or Cancel Meeting/);
    assert.match(email.html, /background:#1F3A5F/);
    assert.match(email.html, /color:#ffffff/);
    assert.equal(email.html.includes("Change meeting"), false);
    assert.equal(email.html.includes("Cancel meeting"), false);
    assert.equal(email.html.includes("#c4a46a"), false);
    assert.equal(email.manageUrl, "https://aliyafinancial.com/appointment/token123");
    assert.equal(email.manageUrl.includes("manage="), false);
    assert.match(email.text, /Change or Cancel Meeting: https:\/\/aliyafinancial.com\/appointment\/token123/);
    assert.equal(email.text.includes("manage=change"), false);
    assert.equal(email.text.includes("manage=cancel"), false);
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

  it("signs in as lisa by default and keeps the info from address", () => {
    const status = confirmationMailStatus({ INFO_MAIL_APP_PASSWORD: "abcd efgh ijkl mnop" });
    assert.equal(status.ready, true);
    assert.equal(status.from, "Aliya Financial <info@aliyafinancial.com>");
    assert.equal(confirmationSmtpUser({}), "lisa@aliyafinancial.com");
    assert.equal(confirmationSmtpUser({ INFO_MAIL_SMTP_USER: "other@aliyafinancial.com" }), "other@aliyafinancial.com");
  });
});
