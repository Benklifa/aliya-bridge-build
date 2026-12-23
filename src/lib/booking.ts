// Google Calendar appointment booking page ("Free consultation with Aliya Financial").
// Replace this placeholder with the Aliya Financial Google Workspace booking URL
// when that page is ready. Every booking button reads this one constant.
export const BOOKING_URL = "BOOKING_URL_PENDING_WORKSPACE_PAGE";

export const isBookingUrlReady = () => /^https?:\/\//i.test(BOOKING_URL);

// Build the outbound booking URL and keep incoming query parameters such as utm_*.
export function bookingDestination(search = "") {
  if (!isBookingUrlReady()) return null;
  const dest = new URL(BOOKING_URL);
  const incoming = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  incoming.forEach((value, key) => {
    if (!dest.searchParams.has(key)) dest.searchParams.set(key, value);
  });
  return dest.toString();
}

export const BOOKING_LABEL = "Pick a time for your free consultation to get started";
export const BOOKING_NOTE = "Free 30-minute consultation. No obligation.";
export const BOOKING_RELATIONSHIP_NOTE = "A free consultation does not create an advisory relationship.";
