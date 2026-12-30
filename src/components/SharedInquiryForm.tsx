import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Calendar, Send } from "lucide-react";
import ConsultationPicker from "@/components/ConsultationPicker";
import InPersonPreference from "@/components/InPersonPreference";
import InquiryFormFields from "@/components/InquiryFormFields";
import UtmHiddenFields from "@/components/UtmHiddenFields";
import { useToast } from "@/hooks/use-toast";
import { emptyInquiryForm } from "@/lib/inquiryFields";
import { timeZoneFromLocationField } from "../../shared/locationTimeZone.js";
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
  mode?: "inquiry" | "booking";
  showLocationAndTimeZone?: boolean;
};

const SharedInquiryForm = ({
  idPrefix,
  formSource,
  defaultTopic = "",
  heading = "Get in touch",
  intro,
  consentNote,
  mode = "inquiry",
  showLocationAndTimeZone = true,
}: SharedInquiryFormProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const [formData, setFormData] = useState(() => emptyInquiryForm({ topic: defaultTopic }));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isBooking = mode === "booking";
  const bookingTimeZone = isBooking ? timeZoneFromLocationField(formData.location) : formData.timeZone;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "timeZone" || (isBooking && name === "location") ? { slotStart: "" } : {}),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBooking) {
      if (!bookingTimeZone) {
        toast({
          title: "Time zone needed",
          description: "Please include the time zone, for example America/New_York.",
          variant: "destructive",
        });
        return;
      }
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
    }

    setIsSubmitting(true);
    try {
      const action = isBooking ? "booking" : "inquiry";
      const response = await submitInquiry({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        whatsapp: formData.whatsapp,
        preferredContactMethod: formData.preferredContactMethod,
        location: formData.location,
        timeZone: isBooking ? bookingTimeZone : formData.timeZone,
        topic: formData.topic,
        referralSource: formData.referralSource,
        message: formData.message,
        formSource,
        content_name: formSource,
        action,
        _replyto: formData.email,
        _subject: isBooking
          ? `Consultation booking - ${formData.topic || formSource}`
          : `New inquiry - ${formData.topic || formSource}`,
        ...(isBooking
          ? { inPersonPreference: formData.inPersonPreference, slotStart: formData.slotStart }
          : {}),
        ...getUtm(),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "Form submission failed");
      }
      trackEvent(isBooking ? "Schedule" : "Lead", { content_name: formSource });
      if (isBooking) {
        const token = typeof data.manageToken === "string" ? data.manageToken : "";
        if (!token) {
          throw new Error("The appointment was reserved, but the confirmation link could not be created.");
        }
        navigate(`/appointment/${encodeURIComponent(token)}`);
        return;
      }
      sessionStorage.setItem("aliyaInquiryConfirmation", "1");
      navigate("/inquiry/confirmation");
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

  return (
    <>
      <h2 className="font-serif text-2xl font-bold text-primary mb-2">{heading}</h2>
      {intro && <p className="text-primary/70 text-sm mb-6">{intro}</p>}
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
        <UtmHiddenFields />
        <InquiryFormFields
          idPrefix={idPrefix}
          values={formData}
          onChange={handleInputChange}
          showLocationAndTimeZone={showLocationAndTimeZone}
          combinedLocationTimeZone={isBooking}
        />
        {isBooking && (
          <>
            <ConsultationPicker
              timeZone={bookingTimeZone}
              selectedSlot={formData.slotStart}
              onSelectSlot={(slotStart) => setFormData((prev) => ({ ...prev, slotStart }))}
            />
            <InPersonPreference
              idPrefix={idPrefix}
              value={formData.inPersonPreference}
              onChange={(inPersonPreference) => setFormData((prev) => ({ ...prev, inPersonPreference }))}
            />
          </>
        )}
        <p className="text-xs text-muted-foreground leading-snug">
          By submitting this form, you agree that Aliya Financial may contact you by email, phone, or text about your inquiry. Message and data rates may apply. Reply STOP to opt out of texts. See our{" "}
          <Link to="/privacy#website" className="underline hover:text-accent">Privacy Policy</Link>. Submitting this form does not establish an advisory relationship.
          {consentNote ? ` ${consentNote}` : ""}
        </p>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full flex items-center justify-center space-x-2 disabled:opacity-50 ${
            isBooking ? "btn-gold px-4 py-3 rounded-md font-semibold" : "btn-primary"
          }`}
        >
          {isSubmitting ? (
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
          ) : (
            <>
              {isBooking ? <Calendar size={20} /> : <Send size={20} />}
              <span>{isBooking ? "Book appointment" : "Send inquiry"}</span>
            </>
          )}
        </button>
      </form>
    </>
  );
};

export default SharedInquiryForm;
