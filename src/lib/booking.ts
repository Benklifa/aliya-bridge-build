// Google Calendar appointment booking page ("Free consultation with Aliya Financial").
// Replace this placeholder with the Aliya Financial Google Workspace booking URL
// when that page is ready. Every booking button reads this one constant.
export const BOOKING_URL = "BOOKING_URL_PENDING_WORKSPACE_PAGE";

export const isBookingUrlReady = () => /^https?:\/\//i.test(BOOKING_URL);

export const BOOKING_LABEL = "Book a free call";
export const BOOKING_NOTE = "Free 30-minute consultation. No obligation.";
export const BOOKING_RELATIONSHIP_NOTE = "A free consultation does not create an advisory relationship.";
