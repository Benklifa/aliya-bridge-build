import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle, Mail, Phone, Send } from "lucide-react";
import Layout from "@/components/Layout";
import InquiryFormFields from "@/components/InquiryFormFields";
import UtmHiddenFields from "@/components/UtmHiddenFields";
import { useToast } from "@/hooks/use-toast";
import { bookingDestination, BOOKING_NOTE, BOOKING_RELATIONSHIP_NOTE, isBookingUrlReady } from "@/lib/booking";
import { emptyInquiryForm, resolvedMeetingPreference } from "@/lib/inquiryFields";
import { trackEvent } from "@/lib/metaPixel";
import { submitInquiry } from "@/lib/submitInquiry";
import { getUtm } from "@/lib/utm";

const Book = () => {
  const location = useLocation();
  const { toast } = useToast();
  const ready = isBookingUrlReady();
  const destination = bookingDestination(location.search);
  const [formData, setFormData] = useState(emptyInquiryForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (destination) window.location.replace(destination);
  }, [destination]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await submitInquiry({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        preferredContactMethod: formData.preferredContactMethod,
        location: formData.location,
        timeZone: formData.timeZone,
        meetingPreference: resolvedMeetingPreference(formData.location, formData.timeZone, formData.meetingPreference),
        countryState: formData.countryState,
        topic: formData.topic,
        referralSource: formData.referralSource,
        message: formData.message,
        formSource: "Consultation Request",
        _replyto: formData.email,
        _subject: `New Contact Form Submission - ${formData.topic || "General Inquiry"}`,
        ...getUtm(),
      });
      if (!response.ok) throw new Error("Form submission failed");
      setIsSubmitted(true);
      trackEvent("Lead", { content_name: "Schedule a Free Consultation" });
      setFormData(emptyInquiryForm());
    } catch {
      toast({
        title: "Error",
        description: "There was a problem sending your message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (ready) {
    return (
      <Layout>
        <div className="bg-primary py-16">
          <div className="container mx-auto px-4 text-center">
            <h1 className="fs-h1 font-serif font-bold text-white mb-4">Opening the booking page</h1>
            <p className="text-white/90 mb-6">{BOOKING_NOTE}</p>
            {destination && (
              <a href={destination} className="btn-gold inline-flex px-6 py-3 rounded-md font-semibold">
                Continue to the booking page
              </a>
            )}
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-primary pt-6 pb-10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="fs-h1 font-serif font-bold text-white mb-2">Request a free consultation</h1>
            <hr className="hairline-gold" />
            <p className="fs-body-lg font-serif-italic text-white mt-6">
              Online booking is not available yet. Send the consultation request form, or use the contact options below.
            </p>
            <p className="text-sm text-white/70 italic mt-4">{BOOKING_RELATIONSHIP_NOTE}</p>
          </div>
        </div>
      </div>

      <div className="pt-10 pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-xl mx-auto cta-panel shadow-lg p-8">
            {isSubmitted ? (
              <div className="text-center">
                <CheckCircle size={48} className="text-teal mx-auto mb-4" />
                <h2 className="font-serif text-2xl font-bold text-primary mb-2">Thank You</h2>
                <p className="text-primary/80">Your request has been received. We will be in touch to schedule your consultation.</p>
              </div>
            ) : (
              <>
                <h2 className="font-serif text-2xl font-bold text-primary mb-6">Consultation request</h2>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <UtmHiddenFields />
                  <InquiryFormFields idPrefix="book" values={formData} onChange={handleInputChange} askMeetingPreference />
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
                        <span>Request a free consultation</span>
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>

          <div className="max-w-xl mx-auto mt-8 text-sm text-primary space-y-2">
            <p className="font-semibold">Other ways to reach us</p>
            <p className="flex items-center gap-2">
              <Mail size={16} />
              <a href="mailto:info@aliyafinancial.com" className="underline underline-offset-2">info@aliyafinancial.com</a>
            </p>
            <p className="flex items-center gap-2">
              <Phone size={16} />
              <a href="tel:+15166397000" className="underline underline-offset-2">USA: +1 516-639-7000</a>
            </p>
            <p>
              <Link to="/contact" className="underline underline-offset-2">Contact page</Link>
              {" · "}
              <Link to="/aliya-plan" className="underline underline-offset-2">Aliya consultation form</Link>
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Book;
