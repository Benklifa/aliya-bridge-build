// Change this one value when the firm returns to New Jersey.
export const OFFICE_LOCATION = "Jerusalem";

export const MEETING_PREFERENCES = ["In person", "Zoom"];
export const DEFAULT_MEETING_PREFERENCE = "Zoom";

const JERUSALEM_TIME_ZONE = "asia/jerusalem";

export function visitorMatchesOfficeLocation(location, timeZone, office = OFFICE_LOCATION) {
  const officeKey = String(office || "").trim().toLowerCase();
  const loc = String(location || "").trim().toLowerCase();
  const tz = String(timeZone || "").trim().toLowerCase();
  if (!officeKey) return false;

  const compactLocation = loc.replace(/[^a-z0-9]+/g, "");
  const compactOffice = officeKey.replace(/[^a-z0-9]+/g, "");
  if (loc.includes(officeKey) || (compactOffice && compactLocation.includes(compactOffice))) {
    return true;
  }

  // While the office is Jerusalem, Asia/Jerusalem and "Israel-Jerusalem" also count.
  if (officeKey === "jerusalem") {
    if (tz === JERUSALEM_TIME_ZONE) return true;
    if (compactLocation.includes("israeljerusalem")) return true;
  }
  return false;
}

export function resolvedMeetingPreference(location, timeZone, meetingPreference) {
  if (!visitorMatchesOfficeLocation(location, timeZone)) return DEFAULT_MEETING_PREFERENCE;
  const chosen = String(meetingPreference || "").trim();
  return MEETING_PREFERENCES.includes(chosen) ? chosen : "";
}
