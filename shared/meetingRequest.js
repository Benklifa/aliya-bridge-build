export const IN_PERSON_QUESTION = "Would you prefer an in-person meeting if possible?";
export const IN_PERSON_YES_MESSAGE =
  "In-person request noted. You will be notified if your request can be accommodated and contacted to arrange logistical details.";

export const SIGNATURE_HOSTS = {
  lisa: {
    id: "lisa",
    displayName: "Lisa",
    calendarId: "lisa@aliyafinancial.com",
  },
  michael: {
    id: "michael",
    displayName: "Michael",
    calendarId: "michael@aliyafinancial.com",
  },
};

export function signatureHost(hostId) {
  const key = String(hostId || "").trim().toLowerCase();
  return SIGNATURE_HOSTS[key] || null;
}

export function parseInPersonPreference(value) {
  const raw = String(value || "").trim().toLowerCase();
  if (raw === "yes" || raw === "true") return "yes";
  if (raw === "no" || raw === "false") return "no";
  return "";
}

export function normalizeMeetingTopic(value) {
  const topic = String(value || "").trim().replace(/\s+/g, " ");
  if (!topic) {
    return { ok: false, error: "Please enter a meeting topic of 1 to 5 words" };
  }
  const words = topic.split(" ");
  if (words.length > 5) {
    return { ok: false, error: "Please enter a meeting topic of 1 to 5 words" };
  }
  return { ok: true, topic };
}
