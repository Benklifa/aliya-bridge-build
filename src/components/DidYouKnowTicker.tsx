import { Link } from "react-router-dom";
import { TrendingUp, AlertCircle, Calendar, Shield, DollarSign } from "lucide-react";

// Static version: all facts are shown at once, with no rotation, sliding or auto-advance.
const facts = [
  {
    icon: TrendingUp,
    text: "A 10% USD/ILS currency swing with 4% inflation can cut purchasing power by ~14% in a year.",
  },
  {
    icon: Shield,
    text: "New or returning residents may qualify for a 10-year Israeli tax exemption on foreign income and gains.",
  },
  {
    icon: Calendar,
    text: "Each 12-month delay in enrolling in Medicare Part B may add ~10% to premiums for life.",
  },
  {
    icon: DollarSign,
    text: "U.S. and Israeli life insurance can differ a lot in cost and terms, so compare both. Insurance is offered separately through a licensed agent and pays commissions.",
  },
  {
    icon: AlertCircle,
    text: "Borrowing against investments or permanent life insurance creates debt, not income. It can provide cash without selling, but it carries interest costs and risks such as margin calls or forced sales, and taxes on gains are deferred, not avoided. Confirm Israeli tax treatment with a licensed Israeli tax adviser.",
  },
];

const DidYouKnowTicker = () => {
  return (
    <section className="bg-primary pt-6 pb-10">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="cta-panel shadow-lg px-6 pt-5 pb-4 md:px-7 md:pt-6 md:pb-5">
            <div
              className="text-gold-700 font-semibold uppercase text-xs mb-3"
              style={{ letterSpacing: "0.12em" }}
            >
              Did You Know
            </div>
            <ul className="space-y-4 text-left">
              {facts.map((fact) => {
                const IconComponent = fact.icon;
                return (
                  <li key={fact.text} className="flex items-start gap-4">
                    <span className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-gold-500 flex-shrink-0">
                      <IconComponent size={18} strokeWidth={2} />
                    </span>
                    <p className="font-serif text-lg text-primary leading-snug flex-1">{fact.text}</p>
                  </li>
                );
              })}
            </ul>
            <Link
              to="/life-events/aliya"
              className="inline-block mt-4 text-sm text-gold-700 hover:text-primary font-semibold transition-colors"
              style={{ minHeight: "auto", minWidth: "auto" }}
            >
              Learn more →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DidYouKnowTicker;
