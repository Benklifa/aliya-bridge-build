import crypto from "node:crypto";

function trim(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function appointmentManageSecret(env = process.env) {
  return trim(env.BOOKING_MANAGE_SECRET);
}

function sign(payload, secret) {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createAppointmentToken(appointment, env = process.env) {
  const secret = appointmentManageSecret(env);
  if (!secret) {
    const error = new Error("BOOKING_MANAGE_SECRET is not set");
    error.code = "MANAGE_SECRET_MISSING";
    throw error;
  }
  const body = Buffer.from(JSON.stringify(appointment)).toString("base64url");
  return `${body}.${sign(body, secret)}`;
}

export function readAppointmentToken(token, env = process.env) {
  const secret = appointmentManageSecret(env);
  if (!secret) return null;
  const raw = trim(token);
  const split = raw.lastIndexOf(".");
  if (split <= 0) return null;
  const body = raw.slice(0, split);
  const signature = raw.slice(split + 1);
  const expected = sign(body, secret);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !crypto.timingSafeEqual(left, right)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!data || typeof data !== "object" || !data.slotStart || !data.timeZone) return null;
    return data;
  } catch {
    return null;
  }
}
