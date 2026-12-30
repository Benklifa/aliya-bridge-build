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

function mailPassword(env) {
  return String(env.INFO_MAIL_APP_PASSWORD || "").replace(/\s+/g, "");
}

export function confirmationSmtpUser(env = process.env) {
  return trim(env.INFO_MAIL_SMTP_USER) || "lisa@aliyafinancial.com";
}

export function confirmationMailStatus(env = process.env) {
  const missing = [];
  if (!mailPassword(env)) missing.push("INFO_MAIL_APP_PASSWORD");
  return {
    ready: missing.length === 0,
    missing,
    from: "Aliya Financial <info@aliyafinancial.com>",
    smtpUser: confirmationSmtpUser(env),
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
    subject: "Aliya Financial contact request received",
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
    `Change or Cancel Meeting: ${manageUrl}`,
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
        <a href="${escapeHtml(manageUrl)}" style="display:inline-block;margin:8px 0;padding:10px 16px;background:#1F3A5F;color:#ffffff;text-decoration:none;border-radius:6px;">Change or Cancel Meeting</a>
      </p>
      <p>${escapeHtml(LIVE_MAILBOX_NOTE)}</p>
      <p>Warmly,<br/>Aliya Financial</p>
    </div>
  `;
  return {
    subject: "Aliya Financial meeting confirmation",
    text,
    html,
    manageUrl,
  };
}

async function defaultSendMail(env, message) {
  const nodemailer = await import("nodemailer");
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: confirmationSmtpUser(env),
      pass: mailPassword(env),
    },
  });
  await transporter.sendMail({
    from: "Aliya Financial <info@aliyafinancial.com>",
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
