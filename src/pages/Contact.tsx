import Layout from "@/components/Layout";
import { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { trackEvent } from "@/lib/metaPixel";
import { getUtm } from "@/lib/utm";
import { submitInquiry } from "@/lib/submitInquiry";
import UtmHiddenFields from "@/components/UtmHiddenFields";
import InquiryFormFields from "@/components/InquiryFormFields";
import SecondaryBookingLink from "@/components/SecondaryBookingLink";
import { emptyInquiryForm } from "@/lib/inquiryFields";

const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState(emptyInquiryForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Server forwards to Formspree (addressed to Michael@), emails Lisa@, and records the inquiry in the CRM.
    try {
      const response = await submitInquiry({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          preferredContactMethod: formData.preferredContactMethod,
          location: formData.location,
          timeZone: formData.timeZone,
          countryState: formData.countryState,
          topic: formData.topic,
          referralSource: formData.referralSource,
          message: formData.message,
          formSource: "Contact",
          _replyto: formData.email,
          _subject: `New Contact Form Submission - ${formData.topic || 'General Inquiry'}`,
          ...getUtm(),
      });

      if (response.ok) {
        setIsSubmitted(true);
        // Meta Pixel: successful consultation request only. No PII.
        trackEvent("Lead", { content_name: "Schedule a Free Consultation" });
        toast({
          title: "Message Sent Successfully",
          description: "We'll get back to you within 24 hours.",
        });
        
        // Reset form
        setFormData(emptyInquiryForm());
      } else {
        throw new Error("Form submission failed");
      }
      
    } catch (error) {
      toast({
        title: "Error",
        description: "There was a problem sending your message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <Layout>
        <div className="bg-primary py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center">
              <CheckCircle size={64} className="text-gold-500 mx-auto mb-6" />
              <h1 className="fs-h1 font-serif font-bold text-white mb-4">
                Thank You!
              </h1>
              <p className="fs-body-lg text-white/90 mb-8">
                Your message has been sent successfully. We'll review your inquiry
                and get back to you within 24 hours.
              </p>
              <button
                onClick={() => setIsSubmitted(false)}
                className="btn-gold px-6 py-3 rounded-md font-semibold"
              >
                Send Another Message
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-primary pt-6 pb-10">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="fs-h1 font-serif font-bold text-white mb-2">
              Contact Us
            </h1>
            <hr className="hairline-gold" />
            <p className="fs-body-lg font-serif-italic text-white mt-6">
              Request an educational information session to learn about cross-border financial planning considerations.
            </p>
            <p className="text-sm text-white/70 italic mt-4">
              Information provided will be used only to respond to your inquiry. Submission does not establish an advisory relationship.
            </p>
          </div>
        </div>
      </div>

      <div className="pt-10 pb-16">
        <div className="container mx-auto px-4">

          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div className="cta-panel shadow-lg p-8">
              <h2 className="font-serif text-2xl font-bold text-primary mb-6">
                Get in Touch
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <UtmHiddenFields />
                <InquiryFormFields idPrefix="contact" values={formData} onChange={handleInputChange} />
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
                      <span>Send Message</span>
                    </>
                  )}
                </button>
                <SecondaryBookingLink contentName="Contact" />
              </form>
            </div>

            {/* Contact Information */}
            <div className="space-y-8">
              <div className="cta-panel shadow-lg p-8">
                <h3 className="font-serif text-2xl font-bold text-primary mb-6">
                  Contact Information
                </h3>

                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <Mail size={24} className="text-gold-600 mt-1" />
                    <div>
                      <h4 className="font-semibold text-primary mb-2">Email</h4>
                      <p className="text-primary">
                        <a href="mailto:info@aliyafinancial.com" className="underline underline-offset-2 hover:text-accent">info@aliyafinancial.com</a>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <Phone size={24} className="text-gold-600 mt-1" />
                    <div>
                      <h4 className="font-semibold text-primary mb-2">Phone</h4>
                      <p className="text-primary">
                        <a href="tel:+15166397000" className="underline underline-offset-2 hover:text-accent">USA: +1 516-639-7000</a>
                      </p>
                      <p className="text-primary">
                        <a href="tel:+972532387207" className="underline underline-offset-2 hover:text-accent">Israel: +972 53-238-7207</a>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <MapPin size={24} className="text-gold-600 mt-1" />
                    <div>
                      <h4 className="font-semibold text-primary mb-2">Location</h4>
                      <p className="text-primary">Highland Park, NJ (USA)</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="cta-panel shadow-lg p-8">
                <h3 className="font-serif text-xl font-bold text-primary mb-4">
                  What to Expect
                </h3>
                <ul className="space-y-3 text-sm text-primary">
                  <li className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
                    <span>We aim to respond promptly, typically within 1-2 business days</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
                    <span>Initial consultation is for informational purposes only</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
                    <span>All communications are confidential</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
                    <span>No obligation to proceed after consultation</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Contact;