const LIVE_MAILBOX_NOTE =
  "This note comes from a live mailbox. If you reply, a person at Aliya Financial will read it and write back.";

function trim(value) {
  return typeof value === "string" ? value.trim() : "";
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function confirmationMailStatus(env = process.env) {
  const missing = [];
  if (!trim(env.INFO_MAIL_APP_PASSWORD)) missing.push("INFO_MAIL_APP_PASSWORD");
  return {
    ready: missing.length === 0,
    missing,
    from: "info@aliyafinancial.com",
  };
}

export function buildInquiryConfirmationEmail({ name }) {
  const greeting = name ? `Hello ${name},` : "Hello,";
  const text = [
    greeting,
    "",
    "Thank you for writing to Aliya Financial. We have your message and will be in touch soon.",
    "",
    LIVE_MAILBOX_NOTE,
    "",
    "Warmly,",
    "Aliya Financial",
  ].join("\n");
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937;">
      <p>${escapeHtml(greeting)}</p>
      <p>Thank you for writing to Aliya Financial. We have your message and will be in touch soon.</p>
      <p>${escapeHtml(LIVE_MAILBOX_NOTE)}</p>
      <p>Warmly,<br/>Aliya Financial</p>
    </div>
  `;
  return {
    subject: "We received your message",
    text,
    html,
  };
}

export function buildBookingConfirmationEmail({
  name,
  whenLabel,
  timeZone,
  zoomJoinUrl,
  manageUrl,
}) {
  const greeting = name ? `Hello ${name},` : "Hello,";
  const changeUrl = `${manageUrl}${manageUrl.includes("?") ? "&" : "?"}manage=change`;
  const cancelUrl = `${manageUrl}${manageUrl.includes("?") ? "&" : "?"}manage=cancel`;
  const whenLine = whenLabel
    ? `Your meeting is booked for ${whenLabel}${timeZone ? ` (${timeZone})` : ""}.`
    : "Your meeting is booked.";
  const zoomLine = zoomJoinUrl ? `Zoom: ${zoomJoinUrl}` : "";
  const text = [
    greeting,
    "",
    whenLine,
    zoomLine,
    "",
    `Change meeting: ${changeUrl}`,
    `Cancel meeting: ${cancelUrl}`,
    "",
    LIVE_MAILBOX_NOTE,
    "",
    "Warmly,",
    "Aliya Financial",
  ].filter((line, index, lines) => line !== "" || lines[index - 1] !== "").join("\n");
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937;">
      <p>${escapeHtml(greeting)}</p>
      <p>${escapeHtml(whenLine)}</p>
      ${zoomJoinUrl ? `<p>Zoom: <a href="${escapeHtml(zoomJoinUrl)}">${escapeHtml(zoomJoinUrl)}</a></p>` : ""}
      <p>
        <a href="${escapeHtml(changeUrl)}" style="display:inline-block;margin:8px 8px 8px 0;padding:10px 16px;background:#1e3a5f;color:#ffffff;text-decoration:none;border-radius:6px;">Change meeting</a>
        <a href="${escapeHtml(cancelUrl)}" style="display:inline-block;margin:8px 0;padding:10px 16px;background:#c4a46a;color:#1e3a5f;text-decoration:none;border-radius:6px;">Cancel meeting</a>
      </p>
      <p>${escapeHtml(LIVE_MAILBOX_NOTE)}</p>
      <p>Warmly,<br/>Aliya Financial</p>
    </div>
  `;
  return {
    subject: "Your meeting is booked",
    text,
    html,
    changeUrl,
    cancelUrl,
  };
}

async function defaultSendMail(env, message) {
  const nodemailer = await import("nodemailer");
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "info@aliyafinancial.com",
      pass: trim(env.INFO_MAIL_APP_PASSWORD),
    },
  });
  await transporter.sendMail({
    from: `"Aliya Financial" <info@aliyafinancial.com>`,
    replyTo: "info@aliyafinancial.com",
    ...message,
  });
}

export async function sendVisitorConfirmation({
  to,
  email,
  env = process.env,
  sendMail,
}) {
  const message = {
    to,
    subject: email.subject,
    text: email.text,
    html: email.html,
  };
  if (typeof sendMail === "function") {
    await sendMail(message);
    return { ok: true, skipped: false, message };
  }
  const status = confirmationMailStatus(env);
  if (!status.ready) {
    return { ok: false, skipped: true, reason: `${status.missing.join(", ")} is not set`, message };
  }
  await defaultSendMail(env, message);
  return { ok: true, skipped: false, message };
}

export function publicSiteUrl(headers = {}, env = process.env) {
  const configured = trim(env.PUBLIC_SITE_URL);
  if (configured) return configured.replace(/\/$/, "");
  const origin = trim(headers.origin);
  if (/^https?:\/\//i.test(origin)) return origin.replace(/\/$/, "");
  return "https://aliyafinancial.com";
}
