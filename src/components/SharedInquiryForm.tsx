import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, CheckCircle, Send } from "lucide-react";
import InquiryFormFields from "@/components/InquiryFormFields";
import UtmHiddenFields from "@/components/UtmHiddenFields";
import { useToast } from "@/hooks/use-toast";
import {
  consultationDayLabel,
  CONSULTATION_TIME_ZONE,
  type ConsultationSlot,
} from "@/lib/consultationSlots";
import {
  emptyInquiryForm,
  MEETING_PREFERENCES,
  PICK_TIME_LABEL,
  resolvedMeetingPreference,
  visitorMatchesOfficeLocation,
} from "@/lib/inquiryFields";
import { trackEvent } from "@/lib/metaPixel";
import { submitInquiry } from "@/lib/submitInquiry";
import { getUtm } from "@/lib/utm";

type SharedInquiryFormProps = {
  idPrefix: string;
  formSource: string;
  defaultTopic?: string;
  heading?: string;
  intro?: string;
  consentNote?: string;
};

type Step = "form" | "meeting" | "calendar" | "done";

const SharedInquiryForm = ({
  idPrefix,
  formSource,
  defaultTopic = "",
  heading = "Get in touch",
  intro,
  consentNote,
}: SharedInquiryFormProps) => {
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [formData, setFormData] = useState(() => emptyInquiryForm({ topic: defaultTopic }));
  const [step, setStep] = useState<Step>("form");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDay, setSelectedDay] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [slots, setSlots] = useState<ConsultationSlot[]>([]);
  const [calendarReady, setCalendarReady] = useState(false);
  const [calendarMessage, setCalendarMessage] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);

  const days = useMemo(() => [...new Set(slots.map((slot) => slot.dayKey))], [slots]);
  const daySlots = slots.filter((slot) => slot.dayKey === (selectedDay || days[0]));

  useEffect(() => {
    if (step !== "calendar") return;
    let cancelled = false;
    setLoadingSlots(true);
    setCalendarMessage("");
    fetch(`/api/availability?timeZone=${encodeURIComponent(formData.timeZone)}`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (cancelled) return;
        setCalendarReady(Boolean(data.calendarReady));
        setSlots(Array.isArray(data.slots) ? data.slots : []);
        if (!data.calendarReady) {
          setCalendarMessage("Live calendar reservation is not connected yet. A time cannot be reserved until the firm calendar credentials are added.");
        } else if (!Array.isArray(data.slots) || data.slots.length === 0) {
          setCalendarMessage("No open consultation times are available right now.");
        }
      })
      .catch(() => {
        if (cancelled) return;
        setCalendarReady(false);
        setSlots([]);
        setCalendarMessage("Calendar availability could not be checked. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [step, formData.timeZone]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const payloadBase = (action: "inquiry" | "booking", extra: Record<string, string> = {}) => ({
    name: formData.name,
    email: formData.email,
    phone: formData.phone,
    whatsapp: formData.whatsapp,
    preferredContactMethod: formData.preferredContactMethod,
    location: formData.location,
    timeZone: formData.timeZone,
    countryState: formData.countryState,
    topic: formData.topic,
    referralSource: formData.referralSource,
    message: formData.message,
    formSource,
    content_name: formSource,
    action,
    _replyto: formData.email,
    _subject:
      action === "booking"
        ? `Consultation time request - ${formData.topic || formSource}`
        : `New inquiry - ${formData.topic || formSource}`,
    ...getUtm(),
    ...extra,
  });

  const send = async (action: "inquiry" | "booking", extra: Record<string, string> = {}) => {
    setIsSubmitting(true);
    try {
      const response = await submitInquiry(payloadBase(action, extra));
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(typeof data.error === "string" ? data.error : "Form submission failed");
      }
      trackEvent(action === "booking" ? "Schedule" : "Lead", { content_name: formSource });
      setStep("done");
      setFormData(emptyInquiryForm({ topic: defaultTopic }));
      toast({
        title: action === "booking" ? "Consultation reserved" : "Message sent",
        description: action === "booking" ? "Your consultation time is reserved." : "We'll get back to you within 24 hours.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error && error.message !== "Form submission failed"
          ? error.message
          : "There was a problem sending your request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await send("inquiry");
  };

  const startBookingPath = () => {
    if (!formRef.current?.reportValidity()) return;
    if (visitorMatchesOfficeLocation(formData.location, formData.timeZone)) {
      setStep("meeting");
      return;
    }
    setSelectedDay("");
    setSelectedSlot("");
    setStep("calendar");
  };

  const continueFromMeeting = () => {
    if (!formData.meetingPreference) {
      toast({
        title: "Meeting preference needed",
        description: "Please choose In person or Zoom.",
        variant: "destructive",
      });
      return;
    }
    setSelectedDay("");
    setSelectedSlot("");
    setStep("calendar");
  };

  const confirmPreferredTime = async () => {
    const slot = slots.find((item) => item.start === selectedSlot);
    if (!calendarReady || !slot) {
      toast({
        title: "Choose a time",
        description: calendarReady ? "Please pick a day and time." : "Calendar reservation is not connected yet.",
        variant: "destructive",
      });
      return;
    }
    await send("booking", {
      meetingPreference: resolvedMeetingPreference(formData.location, formData.timeZone, formData.meetingPreference),
      slotStart: slot.start,
      preferredTime: `${slot.visitorLabel} (${formData.timeZone}); Israel time ${slot.israelLabel}`,
    });
  };

  if (step === "done") {
    return (
      <div className="text-center">
        <CheckCircle size={48} className="text-teal mx-auto mb-4" />
        <h2 className="font-serif text-2xl font-bold text-primary mb-2">Thank you</h2>
        <p className="text-primary/80 mb-6">
          Your request has been received. We will be in touch shortly.
        </p>
        <button
          type="button"
          onClick={() => setStep("form")}
          className="btn-gold px-6 py-3 rounded-md font-semibold"
        >
          Send another message
        </button>
      </div>
    );
  }

  if (step === "meeting") {
    return (
      <div className="space-y-6">
        <h2 className="font-serif text-2xl font-bold text-primary">Meeting preference</h2>
        <p className="text-sm text-primary/80">
          Your current location matches our office, so please choose how you would like to meet.
        </p>
        <select
          id={`${idPrefix}-meeting`}
          name="meetingPreference"
          required
          value={formData.meetingPreference}
          onChange={handleInputChange}
          className="w-full px-4 py-3 border border-input rounded-md bg-white focus:ring-2 focus:ring-accent focus:border-accent"
        >
          <option value="">Select one...</option>
          {MEETING_PREFERENCES.map((preference) => (
            <option key={preference} value={preference}>
              {preference}
            </option>
          ))}
        </select>
        <div className="flex flex-col sm:flex-row gap-3">
          <button type="button" onClick={() => setStep("form")} className="btn-primary px-4 py-3 rounded-md">
            Back
          </button>
          <button type="button" onClick={continueFromMeeting} className="btn-gold px-4 py-3 rounded-md font-semibold">
            Continue to calendar
          </button>
        </div>
      </div>
    );
  }

  if (step === "calendar") {
    const activeDay = selectedDay || days[0] || "";
    return (
      <div className="space-y-5">
        <h2 className="font-serif text-2xl font-bold text-primary">Choose a day and time</h2>
        <p className="text-sm text-primary/80">
          Consultations are offered Sunday through Thursday, 10:00 AM to 9:00 PM Israel time, with at least 30 minutes between meetings. Times below are shown in your time zone ({formData.timeZone}).
        </p>
        {loadingSlots && <p className="text-sm text-primary/80">Checking available times...</p>}
        {calendarMessage && (
          <p className="text-sm text-primary bg-[hsl(37.5_26.7%_94.1%)] border border-gold-500/40 rounded-md p-3">
            {calendarMessage}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {days.map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => {
                setSelectedDay(day);
                setSelectedSlot("");
              }}
              className={`px-3 py-2 rounded-md text-sm border ${
                activeDay === day ? "bg-primary text-white border-primary" : "bg-white text-primary border-input"
              }`}
            >
              {consultationDayLabel(day, formData.timeZone)}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {daySlots.map((slot) => {
            const value = slot.start;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setSelectedSlot(value)}
                className={`px-3 py-2 rounded-md text-sm border text-left ${
                  selectedSlot === value ? "bg-gold-500 text-primary border-gold-500" : "bg-white text-primary border-input"
                }`}
              >
                <span className="block font-medium">{slot.visitorLabel}</span>
                {formData.timeZone !== CONSULTATION_TIME_ZONE && (
                  <span className="block text-xs opacity-80">Israel time: {slot.israelLabel}</span>
                )}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => setStep(visitorMatchesOfficeLocation(formData.location, formData.timeZone) ? "meeting" : "form")}
            className="btn-primary px-4 py-3 rounded-md"
          >
            Back
          </button>
          <button
            type="button"
            disabled={isSubmitting || !calendarReady}
            onClick={confirmPreferredTime}
            className="btn-gold px-4 py-3 rounded-md font-semibold disabled:opacity-50"
          >
            {isSubmitting ? "Reserving..." : "Reserve this time"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <h2 className="font-serif text-2xl font-bold text-primary mb-2">{heading}</h2>
      {intro && <p className="text-primary/70 text-sm mb-6">{intro}</p>}
      <form ref={formRef} onSubmit={handleInquirySubmit} className="space-y-6">
        <UtmHiddenFields />
        <InquiryFormFields idPrefix={idPrefix} values={formData} onChange={handleInputChange} />
        <p className="text-xs text-muted-foreground leading-snug">
          By submitting this form, you agree that Aliya Financial may contact you by email, phone, or text about your inquiry. Message and data rates may apply. Reply STOP to opt out of texts. See our{" "}
          <Link to="/privacy#website" className="underline hover:text-accent">Privacy Policy</Link>. Submitting this form does not establish an advisory relationship.
          {consentNote ? ` ${consentNote}` : ""}
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full btn-primary flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          {isSubmitting ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
          ) : (
            <>
              <Send size={20} />
              <span>Send inquiry</span>
            </>
          )}
        </button>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={startBookingPath}
          className="w-full btn-gold flex items-center justify-center space-x-2 disabled:opacity-50 px-4 py-3 rounded-md font-semibold"
        >
          <Calendar size={20} />
          <span>{PICK_TIME_LABEL}</span>
        </button>
      </form>
    </>
  );
};

export default SharedInquiryForm;
