import {
  MEETING_PREFERENCES,
  OFFICE_LOCATION,
  resolvedMeetingPreference,
  visitorMatchesOfficeLocation,
} from "../../shared/officeLocation.js";

export { MEETING_PREFERENCES, OFFICE_LOCATION, resolvedMeetingPreference, visitorMatchesOfficeLocation };

export const PREFERRED_CONTACT_METHODS = ["Email", "Phone", "WhatsApp", "Text"] as const;

export const CONTACT_TOPICS = [
  "Free BlueView Plan Request",
  "Event Registration",
  "Advice for Your Whole Financial Picture",
  "Investment Management",
  "Alternative Investments",
  "Retirement Income Strategies",
  "Complete Aliya Planning",
  "General Inquiry",
  "Other",
];

export const REFERRAL_SOURCES = [
  "Google Search",
  "Bing Search",
  "Facebook",
  "Instagram",
  "LinkedIn",
  "Twitter/X",
  "YouTube",
  "Friend or Family Referral",
  "Professional Referral",
  "Community Event",
  "Nefesh B'Nefesh",
  "Other",
];

const COMMON_TIME_ZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Phoenix",
  "Asia/Jerusalem",
  "Europe/London",
  "UTC",
];

export function detectedTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "America/New_York";
  } catch {
    return "America/New_York";
  }
}

export function timeZoneOptions(detected = detectedTimeZone()) {
  return [detected, ...COMMON_TIME_ZONES.filter((zone) => zone !== detected)];
}

export type InquiryFormValues = {
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  preferredContactMethod: string;
  location: string;
  timeZone: string;
  meetingPreference: string;
  countryState: string;
  topic: string;
  referralSource: string;
  message: string;
};

export const emptyInquiryForm = (defaults: Partial<InquiryFormValues> = {}): InquiryFormValues => ({
  name: "",
  email: "",
  phone: "",
  whatsapp: "",
  preferredContactMethod: "",
  location: "",
  timeZone: detectedTimeZone(),
  meetingPreference: "",
  countryState: "",
  topic: "",
  referralSource: "",
  message: "",
  ...defaults,
});

export const PICK_TIME_LABEL = "Pick a time for your free consultation to get started";
