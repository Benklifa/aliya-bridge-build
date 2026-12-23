import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Play, X } from "lucide-react";
import Layout from "@/components/Layout";
import SharedInquiryForm from "@/components/SharedInquiryForm";

// DRAFT (preview only): short intake page for the free BlueView financial plan.
// Copy pending Michael's approval and compliance review.

const FORM_SOURCE = "Free BlueView Plan Request";

const FreePlan = () => {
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
            <SharedInquiryForm
              idPrefix="free-plan"
              formSource={FORM_SOURCE}
              defaultTopic="Free BlueView Plan Request"
              heading="Tell us how to reach you"
              intro="Request your free BlueView plan, send an inquiry, or pick a time for a free consultation."
            />
            <p className="text-xs text-muted-foreground text-center leading-snug [text-wrap:balance] mt-4">
              A limited-time offer, December 17 through December 31, 2026.{" \u00A0"}No obligation to open an advisory account with us or to buy anything.{" \u00A0"}Your plan is prepared by Michael Benklifa, an investment adviser representative of Aliya Financial LLC.
            </p>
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
