import { Link } from "react-router-dom";
import { ShieldHalf } from "lucide-react";

const HomeHedging = () => (
  <section id="hedging" className="bg-white py-12 md:py-16 scroll-mt-32" aria-labelledby="home-hedging-heading">
    <div className="container mx-auto px-4">
      <div className="max-w-3xl mx-auto text-center">
        <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary text-gold-500 mb-4">
          <ShieldHalf size={26} />
        </span>
        <h2 id="home-hedging-heading" className="font-serif fs-h2 font-bold text-primary mb-2">
          Hope is not a hedging strategy.
        </h2>
        <hr className="hairline-gold" />
        <p className="fs-body-lg text-primary mt-5 leading-normal">
          Michael wrote two books on options, and he uses options to help protect portfolios in down markets. If the
          last couple of months left you wondering whether your portfolio was ready, let's talk about it.
        </p>
        <div className="mt-6">
          <Link
            to="/hedging"
            className="btn-gold inline-flex items-center rounded-full px-7 py-3 font-serif font-bold text-lg shadow-lg hover:-translate-y-0.5 transition-transform"
          >
            See how hedging works
          </Link>
        </div>
        <p className="text-xs text-muted-foreground mt-6">
          Options and hedging strategies involve costs and risks, may not be suitable for all investors, and do not prevent losses.
        </p>
      </div>
    </div>
  </section>
);

export default HomeHedging;
