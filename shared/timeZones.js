// Time zones come from the form. The site never substitutes the visitor's
// computer or browser zone.

export function isValidTimeZone(timeZone) {
  const zone = typeof timeZone === "string" ? timeZone.trim() : "";
  if (!zone) return false;
  try {
    Intl.DateTimeFormat("en-US", { timeZone: zone }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export function listSupportedTimeZones() {
  if (typeof Intl.supportedValuesOf === "function") {
    return Intl.supportedValuesOf("timeZone");
  }
  return [
    "America/New_York",
    "America/Chicago",
    "America/Denver",
    "America/Los_Angeles",
    "America/Phoenix",
    "Asia/Jerusalem",
    "Europe/London",
    "UTC",
  ];
}
