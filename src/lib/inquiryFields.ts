import { listSupportedTimeZones } from "../../shared/timeZones.js";
import {
  IN_PERSON_QUESTION,
  IN_PERSON_YES_MESSAGE,
} from "../../shared/meetingRequest.js";

export { IN_PERSON_QUESTION, IN_PERSON_YES_MESSAGE };

export const PREFERRED_CONTACT_METHODS = ["Email", "Phone", "WhatsApp", "Text"] as const;

export const FREE_PLAN_BOOKING_TOPIC = "Free Financial Plan";

export const CONTACT_TOPICS = [
  "Free Financial Plan",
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

export function timeZoneOptions() {
  return listSupportedTimeZones();
}

export type InquiryFormValues = {
  name: string;
  email: string;
  phone: string;
  whatsapp: string;
  preferredContactMethod: string;
  location: string;
  timeZone: string;
  inPersonPreference: string;
  topic: string;
  referralSource: string;
  message: string;
  slotStart: string;
};

export const emptyInquiryForm = (defaults: Partial<InquiryFormValues> = {}): InquiryFormValues => ({
  name: "",
  email: "",
  phone: "",
  whatsapp: "",
  preferredContactMethod: "",
  location: "",
  timeZone: "",
  inPersonPreference: "",
  topic: "",
  referralSource: "",
  message: "",
  slotStart: "",
  ...defaults,
});

export const PICK_TIME_LABEL = "Reserve this consultation time";
