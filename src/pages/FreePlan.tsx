import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle, Play, Send, X } from "lucide-react";
import Layout from "@/components/Layout";
import { useToast } from "@/hooks/use-toast";
import { trackEvent } from "@/lib/metaPixel";
import { getUtm } from "@/lib/utm";
import { submitInquiry } from "@/lib/submitInquiry";
import UtmHiddenFields from "@/components/UtmHiddenFields";
import { PREFERRED_CONTACT_METHODS, detectedTimeZone, timeZoneOptions } from "@/lib/inquiryFields";

// DRAFT (preview only): short intake page for the free BlueView financial plan.
// Copy pending Michael's approval and compliance review.

const FORM_SOURCE = "Free BlueView Plan Request";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const US_PHONE_RE = /^(?:\+?1)?[2-9]\d{2}[2-9]\d{6}$/;
// Israel: local mobile 05X + 7 digits; local landline 0[2/3/4/8/9] + 7 digits;
// international +972/972, optional leading 0, then mobile 5X + 7 digits or landline [23489] + 7 digits.
const IL_LOCAL_MOBILE_RE = /^05\d{8}$/;
const IL_LOCAL_LANDLINE_RE = /^0[23489]\d{7}$/;
const IL_INTL_RE = /^\+?9720?(?:5\d{8}|[23489]\d{7})$/;

export const isValidEmail = (v: string) => EMAIL_RE.test(v.trim());
export const isValidPhone = (v: string) => {
  const d = v.trim().replace(/[\s\-().]/g, "");
  if (!d) return false;
  return US_PHONE_RE.test(d) || IL_LOCAL_MOBILE_RE.test(d) || IL_LOCAL_LANDLINE_RE.test(d) || IL_INTL_RE.test(d);
};

const FreePlan = () => {
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    preferredContactMethod: "",
    location: "",
    timeZone: detectedTimeZone(),
    livesNow: "",
    helpWith: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [touched, setTouched] = useState({ email: false, phone: false });
  const [videoOpen, setVideoOpen] = useState(false);

  // Video lightbox: Escape closes it; lock page scroll while it is open.
  useEffect(() => {
    if (!videoOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setVideoOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [videoOpen]);

  const emailOk = isValidEmail(form.email);
  const phoneOk = isValidPhone(form.phone);
  const allValid =
    form.name.trim() !== "" &&
    emailOk &&
    phoneOk &&
    form.preferredContactMethod !== "" &&
    form.location.trim() !== "" &&
    form.timeZone !== "" &&
    form.livesNow !== "" &&
    form.helpWith.trim() !== "";
  const showEmailError = form.email.trim() !== "" && !emailOk && (touched.email || form.email.trim().length > 3);
  const showPhoneError = form.phone.trim() !== "" && !phoneOk && (touched.phone || form.phone.trim().length >= 7);
  const onBlur = (e: React.FocusEvent<HTMLInputElement>) =>
    setTouched((t) => ({ ...t, [e.target.name]: true }));

  const onChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allValid) {
      setTouched({ email: true, phone: true });
      return;
    }
    setIsSubmitting(true);
    try {
      // Same inquiry handler as the Contact page: Formspree email plus CRM.
      const response = await submitInquiry({
          name: form.name,
          email: form.email,
          phone: form.phone,
          preferredContactMethod: form.preferredContactMethod,
          location: form.location,
          timeZone: form.timeZone,
          livesNow: form.livesNow,
          helpWith: form.helpWith,
          formSource: FORM_SOURCE,
          content_name: FORM_SOURCE,
          _replyto: form.email,
          _subject: "Free BlueView Plan Request",
          ...getUtm(),
      });
      if (!response.ok) throw new Error("Form submission failed");
      setIsSubmitted(true);
      // Meta Pixel: successful submission only. No PII.
      trackEvent("Lead", { content_name: FORM_SOURCE });
      setForm({
        name: "",
        email: "",
        phone: "",
        preferredContactMethod: "",
        location: "",
        timeZone: detectedTimeZone(),
        livesNow: "",
        helpWith: "",
      });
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
      <div className="bg-primary py-8 sm:py-10">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-white mb-2">Your free BlueView financial plan</h1>
            <hr className="hairline-gold" />
            <p className="fs-body-lg font-serif-italic text-white mt-3 [text-wrap:balance]">
              See your financial future in dollars and shekels.{" \u00A0"}Two countries, one plan.
            </p>
          </div>
        </div>
      </div>

      {/* Overview, video, and form */}
      <div className="py-8 bg-[hsl(37.5_26.7%_94.1%)]">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left: video window and BlueView overview */}
            <div className="lg:col-span-5">
              <h2 className="font-serif text-xl font-bold text-primary mb-3">What is BlueView?</h2>
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                aria-haspopup="dialog"
                aria-label="What is BlueView? Click to learn more (2:34)"
                className="group block w-full text-left rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-teal focus-visible:ring-offset-2"
              >
                <span className="relative block aspect-video w-full overflow-hidden rounded-lg bg-primary border-2 border-teal shadow-lg">
                  <img
                    src="/videos/blueview-plan-promo-poster.jpg"
                    alt=""
                    width={1920}
                    height={1080}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <span className="absolute inset-0 bg-primary/20 transition-colors group-hover:bg-primary/10" aria-hidden="true" />
                  <span
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-14 w-14 items-center justify-center rounded-full bg-teal text-white shadow-lg ring-4 ring-white/70 transition-transform group-hover:scale-105"
                    aria-hidden="true"
                  >
                    <Play size={26} className="ml-1" fill="currentColor" />
                  </span>
                </span>
                <span className="mt-2 block text-center text-sm font-semibold text-primary/80 group-hover:text-teal transition-colors">
                  Click to learn more (2:34)
                </span>
              </button>

              <div className="mt-6">
                <h2 className="font-serif text-xl font-bold text-primary mb-2">About the BlueView Plan</h2>
                <hr className="hairline-gold !mx-0" />
                <p className="text-primary/80 leading-relaxed mt-3">
                  BlueView is proprietary, dual-national financial planning software designed and developed by Aliya Financial.{" \u00A0"}Accounts, investments, insurance, mortgages, loans, income, spending, budgeting and taxes, from both countries, in both currencies, all in one place.
                </p>
                <p className="text-primary/80 leading-relaxed mt-3">
                  BlueView crunches the numbers.{" \u00A0"}Your plan is put into action by real people who know what is important to you.
                </p>
                <Link
                  to="/blueview"
                  className="inline-flex items-center gap-1.5 mt-4 text-teal font-semibold underline underline-offset-4 hover:text-primary transition-colors"
                >
                  Explore BlueView
                </Link>
              </div>
            </div>

            {/* Right: intake form */}
            <div className="lg:col-span-7">
          <div className="cta-panel shadow-lg p-6 sm:p-8">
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
                    <input id="fp-email" name="email" type="email" required autoComplete="email" value={form.email} onChange={onChange} onBlur={onBlur} aria-invalid={showEmailError || undefined} aria-describedby={showEmailError ? "fp-email-error" : undefined} className={inputClass} />
                    {showEmailError && (
                      <p id="fp-email-error" className="text-sm text-primary mt-1.5" role="alert">
                        Please enter a valid email address, like name@example.com.
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="fp-phone" className="block text-sm font-medium text-black mb-2">Phone *</label>
                    <input id="fp-phone" name="phone" type="tel" required autoComplete="tel" value={form.phone} onChange={onChange} onBlur={onBlur} aria-invalid={showPhoneError || undefined} aria-describedby={showPhoneError ? "fp-phone-error" : undefined} className={inputClass} />
                    {showPhoneError && (
                      <p id="fp-phone-error" className="text-sm text-primary mt-1.5" role="alert">
                        Please enter a valid USA or Israel phone number.
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="fp-preferred" className="block text-sm font-medium text-black mb-2">Preferred contact method *</label>
                    <select id="fp-preferred" name="preferredContactMethod" required value={form.preferredContactMethod} onChange={onChange} className={inputClass + " bg-white"}>
                      <option value="">Select a method...</option>
                      {PREFERRED_CONTACT_METHODS.map((method) => (
                        <option key={method} value={method}>{method}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="fp-location" className="block text-sm font-medium text-black mb-2">Current location *</label>
                    <input id="fp-location" name="location" type="text" required value={form.location} onChange={onChange} placeholder="City, country" className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="fp-timezone" className="block text-sm font-medium text-black mb-2">Time zone *</label>
                    <select id="fp-timezone" name="timeZone" required value={form.timeZone} onChange={onChange} className={inputClass + " bg-white"}>
                      {timeZoneOptions(form.timeZone).map((zone) => (
                        <option key={zone} value={zone}>{zone}</option>
                      ))}
                    </select>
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
                    disabled={!allValid || isSubmitting}
                    aria-disabled={!allValid || isSubmitting}
                    className="w-full btn-primary flex items-center justify-center space-x-2 disabled:opacity-50 disabled:grayscale disabled:cursor-not-allowed"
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
                    A limited-time offer, December 17 through December 31, 2026.{" \u00A0"}No obligation to open an advisory account with us or to buy anything.{" \u00A0"}Your plan is prepared by Michael Benklifa, an investment adviser representative of Aliya Financial LLC.
                  </p>
                </form>
              </>
            )}
          </div>
            </div>
          </div>

          {/* Offer terms (linked from the homepage band as /free-plan#offer-terms) */}
          <div id="offer-terms" className="scroll-mt-24 max-w-5xl mx-auto mt-8 text-xs text-primary/75 leading-relaxed">
            <p>
              <strong className="font-semibold text-primary">Offer terms:</strong> From December 17, 2026 through December 31, 2026, Aliya Financial LLC will prepare a BlueView Plan at no charge for anyone who requests one during the offer period.{" \u00A0"}Requesting a plan does not create an advisory relationship.{" \u00A0"}A plan provided at no charge carries no obligation to open an advisory account with us or to buy anything, and you may implement any plan yourself or through any adviser, broker, or insurance agent you choose.{" \u00A0"}Financial plans normally cost up to $5,000 per plan, depending on scope, as described in our{" "}
              <a href="https://adviserinfo.sec.gov/firm/summary/340264" target="_blank" rel="noopener noreferrer" className="underline hover:text-teal">Form ADV Part 2A</a>.{" \u00A0"}Offering a plan at no charge gives us an incentive to recommend our advisory services, for which we would earn an advisory fee.{" \u00A0"}See our{" "}
              <a href="https://adviserinfo.sec.gov/firm/summary/340264" target="_blank" rel="noopener noreferrer" className="underline hover:text-teal">Form ADV Part 2A</a> and our{" "}
              <Link to="/disclosures" className="underline hover:text-teal">disclosures</Link> for details.
            </p>
          </div>
        </div>
      </div>

      {/* Video lightbox (mounted only while open, so closing stops playback and audio) */}
      {videoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="The BlueView Plan overview video"
          onClick={() => setVideoOpen(false)}
        >
          <div className="relative w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setVideoOpen(false)}
              aria-label="Close video"
              autoFocus
              className="absolute -top-11 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-white text-primary shadow-md hover:bg-[hsl(var(--cream))] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X size={20} />
            </button>
            <video
              className="aspect-video w-full rounded-lg bg-primary border-2 border-teal shadow-lg"
              controls
              playsInline
              autoPlay
              poster="/videos/blueview-plan-promo-poster.jpg"
            >
              <source src="/videos/blueview-plan-promo.mp4" type="video/mp4" />
              <track kind="subtitles" src="/videos/blueview-plan-promo-he.vtt" srcLang="he" label="עברית (Hebrew)" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default FreePlan;
