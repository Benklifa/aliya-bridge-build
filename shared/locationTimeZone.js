import { isValidTimeZone } from "./timeZones.js";

// Only accept a zone the person actually wrote. City names alone are not enough.
const UNAMBIGUOUS_ZONES = {
  UTC: "UTC",
  GMT: "UTC",
  EST: "America/New_York",
  EDT: "America/New_York",
  PST: "America/Los_Angeles",
  PDT: "America/Los_Angeles",
};

export function timeZoneFromLocationField(value) {
  const text = String(value || "").trim();
  if (!text) return "";

  const iana = text.match(/\b[A-Za-z]+(?:_[A-Za-z]+)?\/[A-Za-z0-9_+\-]+(?:\/[A-Za-z0-9_+\-]+)?\b/);
  if (iana && isValidTimeZone(iana[0])) return iana[0];

  const tokens = text.toUpperCase().match(/\b[A-Z]{3,4}\b/g) || [];
  const mapped = [...new Set(tokens.map((token) => UNAMBIGUOUS_ZONES[token]).filter(Boolean))];
  if (mapped.length === 1) return mapped[0];
  return "";
}
