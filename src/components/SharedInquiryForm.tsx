import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, CheckCircle, Send } from "lucide-react";
import ConsultationPicker from "@/components/ConsultationPicker";
import InPersonPreference from "@/components/InPersonPreference";
import InquiryFormFields from "@/components/InquiryFormFields";
import UtmHiddenFields from "@/components/UtmHiddenFields";
import { useToast } from "@/hooks/use-toast";
import { emptyInquiryForm, PICK_TIME_LABEL } from "@/lib/inquiryFields";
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
  const [done, setDone] = useState(false);
  const [doneBooking, setDoneBooking] = useState(false);
  const [zoomJoinUrl, setZoomJoinUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "timeZone" ? { slotStart: "" } : {}),
    }));
  };

  const payloadBase = (action: "inquiry" | "booking", extra: Record<string, string> = {}) => ({
    name: formData.name,
    email: formData.email,
    phone: formData.phone,
    whatsapp: formData.whatsapp,
    preferredContactMethod: formData.preferredContactMethod,
    location: formData.location,
    timeZone: formData.timeZone,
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
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "Form submission failed");
      }
      trackEvent(action === "booking" ? "Schedule" : "Lead", { content_name: formSource });
      setDone(true);
      setDoneBooking(action === "booking");
      setZoomJoinUrl(typeof data.zoomJoinUrl === "string" ? data.zoomJoinUrl : "");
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

  const reserveConsultation = async () => {
    if (!formRef.current?.reportValidity()) return;
    if (!formData.slotStart) {
      toast({
        title: "Choose a time",
        description: "Please pick a date and time on the calendar.",
        variant: "destructive",
      });
      return;
    }
    if (!formData.inPersonPreference) {
      toast({
        title: "In-person preference needed",
        description: "Please say whether you would prefer an in-person meeting if possible.",
        variant: "destructive",
      });
      return;
    }
    await send("booking", {
      inPersonPreference: formData.inPersonPreference,
      slotStart: formData.slotStart,
    });
  };

  if (done) {
    return (
      <div className="text-center">
        <CheckCircle size={48} className="text-teal mx-auto mb-4" />
        <h2 className="font-serif text-2xl font-bold text-primary mb-2">Thank you</h2>
        <p className="text-primary/80 mb-4">
          {doneBooking
            ? "Your consultation time is reserved. A Zoom link will be included with the meeting details."
            : "Your request has been received. We will be in touch shortly."}
        </p>
        {doneBooking && zoomJoinUrl && (
          <p className="text-sm text-primary mb-6">
            Zoom:{" "}
            <a href={zoomJoinUrl} className="underline underline-offset-2">
              {zoomJoinUrl}
            </a>
          </p>
        )}
        <button
          type="button"
          onClick={() => {
            setDone(false);
            setDoneBooking(false);
            setZoomJoinUrl("");
          }}
          className="btn-gold px-6 py-3 rounded-md font-semibold"
        >
          Send another message
        </button>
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
        <ConsultationPicker
          timeZone={formData.timeZone}
          selectedSlot={formData.slotStart}
          onSelectSlot={(slotStart) => setFormData((prev) => ({ ...prev, slotStart }))}
        />
        <InPersonPreference
          idPrefix={idPrefix}
          value={formData.inPersonPreference}
          onChange={(inPersonPreference) => setFormData((prev) => ({ ...prev, inPersonPreference }))}
        />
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
          onClick={reserveConsultation}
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
