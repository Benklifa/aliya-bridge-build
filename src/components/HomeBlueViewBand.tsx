import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// DRAFT (preview only): homepage BlueView free plan band. Copy pending Michael's approval and compliance review.
const HomeBlueViewBand = () => (
  <section className="bg-primary pb-8 md:pb-10" aria-labelledby="home-blueview-band-heading">
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto rounded-lg bg-[hsl(var(--cream))] border-l-4 border-teal shadow-lg px-5 py-5 md:px-8 md:py-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-8 text-center md:text-left">
          <div className="md:flex-1">
            <p className="text-teal text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] mb-1">
              New from Aliya Financial
            </p>
            <h2 id="home-blueview-band-heading" className="font-serif text-xl sm:text-2xl font-bold text-primary leading-snug">
              Your free BlueView financial plan
            </h2>
            <p className="text-primary/80 mt-1 leading-snug [text-wrap:balance]">
              See your financial future in dollars and shekels.{" \u00A0"}Two countries, one plan.
            </p>
          </div>
          <div className="md:flex-shrink-0 md:max-w-xs flex flex-col items-center md:items-end">
            <Link
              to="/book?topic=Free%20Financial%20Plan"
              className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-md font-semibold transition-colors"
            >
              <span>Request your free plan</span>
              <ArrowRight size={18} />
            </Link>
            <p className="text-xs text-primary/70 mt-2 leading-snug md:text-right [text-wrap:balance]">
              A limited-time offer, December 17 through December 31, 2026.{" \u00A0"}No obligation to become a client.{" \u00A0"}
              <Link to="/free-plan#offer-terms" className="text-teal font-semibold underline underline-offset-2 hover:text-primary transition-colors">
                See offer terms
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default HomeBlueViewBand;
