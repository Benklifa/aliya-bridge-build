import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle, Send } from "lucide-react";
import Layout from "@/components/Layout";
import { useToast } from "@/hooks/use-toast";
import { trackEvent } from "@/lib/metaPixel";
import { getUtm } from "@/lib/utm";
import UtmHiddenFields from "@/components/UtmHiddenFields";

// DRAFT (preview only): short intake page for the free BlueView financial plan.
// Copy pending Michael's approval and compliance review.

const FORM_SOURCE = "Free BlueView Plan Request";

const FreePlan = () => {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", phone: "", livesNow: "", helpWith: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Same Formspree endpoint as the Contact page.
      const response = await fetch("https://formspree.io/f/mjgkwkaz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          livesNow: form.livesNow,
          helpWith: form.helpWith,
          formSource: FORM_SOURCE,
          content_name: FORM_SOURCE,
          _replyto: form.email,
          _subject: "Free BlueView Plan Request",
          ...getUtm(),
        }),
      });
      if (!response.ok) throw new Error("Form submission failed");
      setIsSubmitted(true);
      // Meta Pixel: successful submission only. No PII.
      trackEvent("Lead", { content_name: FORM_SOURCE });
      setForm({ name: "", email: "", phone: "", livesNow: "", helpWith: "" });
    } catch {
      toast({
        title: "Error",
        description: "There was a problem sending your request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 border border-input rounded-md focus:ring-2 focus:ring-accent focus:border-accent";

  return (
    <Layout>
      {/* Hero */}
      <div className="bg-primary pt-6 pb-8">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="fs-h1 font-serif font-bold text-white mb-2">Your free BlueView financial plan</h1>
            <hr className="hairline-gold" />
            <p className="fs-body-lg font-serif-italic text-white mt-3 [text-wrap:balance]">
              See your financial future in dollars and shekels.{" \u00A0"}Two countries, one plan.
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="py-8 bg-[hsl(37.5_26.7%_94.1%)]">
        <div className="container mx-auto px-4">
          <div className="max-w-lg mx-auto cta-panel shadow-lg p-6 sm:p-8">
            {isSubmitted ? (
              <div className="text-center">
                <CheckCircle size={48} className="text-teal mx-auto mb-4" />
                <h2 className="font-serif text-2xl font-bold text-primary mb-2">Thank you</h2>
                <p className="text-primary/80">
                  Your request has been received. Michael and the people at Aliya Financial will be in touch.
                </p>
              </div>
            ) : (
              <>
                <h2 className="font-serif text-2xl font-bold text-primary mb-2 text-center">
                  Tell us how to reach you
                </h2>
                <hr className="hairline-gold" />
                <form onSubmit={onSubmit} className="space-y-4 mt-6">
                  <UtmHiddenFields />
                  <div>
                    <label htmlFor="fp-name" className="block text-sm font-medium text-black mb-2">Full Name *</label>
                    <input id="fp-name" name="name" type="text" required autoComplete="name" value={form.name} onChange={onChange} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="fp-email" className="block text-sm font-medium text-black mb-2">Email *</label>
                    <input id="fp-email" name="email" type="email" required autoComplete="email" value={form.email} onChange={onChange} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="fp-phone" className="block text-sm font-medium text-black mb-2">Phone *</label>
                    <input id="fp-phone" name="phone" type="tel" required autoComplete="tel" value={form.phone} onChange={onChange} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="fp-lives" className="block text-sm font-medium text-black mb-2">Where do you live now? *</label>
                    <select id="fp-lives" name="livesNow" required value={form.livesNow} onChange={onChange} className={inputClass + " bg-white"}>
                      <option value="">Select one</option>
                      <option value="US">United States</option>
                      <option value="Israel">Israel</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="fp-help" className="block text-sm font-medium text-black mb-2">What would you like your plan to help with? *</label>
                    <textarea id="fp-help" name="helpWith" rows={3} required value={form.helpWith} onChange={onChange} className={inputClass} />
                  </div>
                  <p className="text-xs text-muted-foreground leading-snug">
                    By submitting this form, you agree that Aliya Financial may contact you by email, phone, or text about your inquiry. Message and data rates may apply. Reply STOP to opt out of texts. See our{" "}
                    <Link to="/privacy#website" className="underline hover:text-accent">Privacy Policy</Link>. Submitting this form does not establish an advisory relationship.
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
                        <span>Request my free plan</span>
                      </>
                    )}
                  </button>
                  <p className="text-xs text-muted-foreground text-center leading-snug [text-wrap:balance]">
                    A limited-time offer.{" \u00A0"}No obligation.{" \u00A0"}Your plan is prepared by Michael Benklifa, your investment adviser at Aliya Financial.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default FreePlan;
