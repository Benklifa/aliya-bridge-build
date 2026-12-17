import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Play } from "lucide-react";
import Layout from "@/components/Layout";

// DRAFT: all BlueView copy on this page is pending Michael's approval and compliance review.
// Preview only. BlueView is the tool Michael uses to prepare The BlueView Plan; the advising is done by people at Aliya Financial.

const screens = [
  {
    title: "It starts with your family",
    text: "Every plan begins with the people in it. Michael starts with your household, your goals, and the life you are building, in one country or two.",
    img: "blueview-household-people",
    w: 1800,
    h: 910,
    alt: "BlueView Household and finances screen showing the People section for the fictional Levi sample family",
    caption: "Household and finances: the people in the plan.",
  },
  {
    title: "Both sides of the ocean, together",
    text: "Accounts held in the U.S. and in Israel are brought into one place, so nothing you have worked for is left out of the picture.",
    img: "blueview-import-accounts",
    w: 1800,
    h: 1012,
    alt: "BlueView Import accounts screen listing U.S. and Israeli accounts for the fictional Levi sample family",
    caption: "Import accounts: U.S. and Israeli accounts side by side.",
  },
  {
    title: "See where you stand",
    text: "What you own and what you owe, gathered into one clear view of your net worth and the spending it needs to support.",
    img: "blueview-dashboard-net-worth",
    w: 1800,
    h: 412,
    alt: "BlueView Dashboard showing the net worth and spending target table for the fictional Levi sample family",
    caption: "Dashboard: net worth and spending target.",
  },
  {
    title: "Dollars and shekels, in one picture",
    text: "Your life may be priced in two currencies. BlueView keeps the dollar and the shekel side by side, and shows how a moving exchange rate can touch your plan.",
    img: "blueview-currency-usd-ils",
    w: 1800,
    h: 1012,
    alt: "BlueView Currency risk USD/ILS screen for the fictional Levi sample family",
    caption: "Currency risk (USD/ILS): the exchange rate used in the plan.",
  },
  {
    title: "A look down the road",
    text: "See how your savings, income, and spending could unfold year by year, so the conversation is about your future and not just today.",
    img: "blueview-cash-flow-projection",
    w: 1800,
    h: 1012,
    alt: "BlueView Cash-flow projection chart for the fictional Levi sample family",
    caption: "Cash-flow projection: a year by year view.",
  },
  {
    title: "Real action plan from real people",
    text: "The recommendations in your plan are written by your adviser at Aliya Financial. \u00A0BlueView does the analysis, and your adviser turns that into an actionable plan.",
    img: "blueview-reports-recommendations",
    w: 1800,
    h: 1012,
    alt: "BlueView Reports screen with the What we recommend section, where the adviser writes recommendations for the client report",
    caption: "Reports: where your adviser writes recommendations for your plan.",
  },
];

const Shot = ({ s }: { s: (typeof screens)[number] }) => (
  <figure className="cta-panel bg-white rounded-lg shadow-lg overflow-hidden">
    <picture>
      <source srcSet={`/images/blueview/${s.img}.webp`} type="image/webp" />
      <img
        src={`/images/blueview/${s.img}.jpg`}
        alt={s.alt}
        width={s.w}
        height={s.h}
        loading="lazy"
        decoding="async"
        className="block w-full h-auto"
      />
    </picture>
    <figcaption className="px-4 py-2 text-xs text-primary/70 text-center">{s.caption}</figcaption>
  </figure>
);

const BlueView = () => {
  return (
    <Layout>
      {/* Hero */}
      <div className="bg-primary pt-4 pb-5 sm:pt-5 sm:pb-6">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="fs-h1 font-serif font-bold text-white mb-2">The BlueView Plan</h1>
            <hr className="hairline-gold" />
            <p className="fs-body-lg font-serif-italic text-white mt-2">
              Your financial future, in dollars and shekels
            </p>
          </div>
        </div>
      </div>

      {/* Intro */}
      <div className="py-6 sm:py-7 bg-[hsl(37.5_26.7%_94.1%)]">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <p className="fs-body text-muted-foreground leading-relaxed [text-wrap:balance]">
              BlueView is proprietary, dual-national financial planning software designed and developed by Aliya Financial.{" \u00A0"}Accounts, investments, insurance, mortgages, loans, income, spending, budgeting and taxes, from both countries, in both currencies, all in one place.
            </p>
            <p className="font-serif text-2xl sm:text-3xl font-bold text-teal leading-snug mt-5">
              Two countries, one plan.
            </p>
            <p className="fs-body text-muted-foreground leading-relaxed mt-5">
              <span className="block">BlueView crunches the numbers.</span>
              <span className="block [text-wrap:balance]">Your plan is put into action by real people who know what is important to you.</span>
            </p>
          </div>
        </div>
      </div>

      {/* Video placeholder */}
      <div className="py-6 sm:py-7">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="font-serif text-2xl font-bold text-white mb-2">BlueView in action</h2>
            <hr className="hairline-gold" />
            <div
              className="mt-5 aspect-video w-full rounded-lg bg-primary border-2 border-teal shadow-lg flex flex-col items-center justify-center px-6"
              role="img"
              aria-label="Video placeholder: video coming soon"
            >
              <div className="w-16 h-16 rounded-full bg-gold-500 flex items-center justify-center mb-4">
                <Play size={28} className="text-white ml-1" fill="currentColor" />
              </div>
              <p className="font-serif text-xl sm:text-2xl font-bold text-white">Video coming soon</p>
              <p className="font-serif-italic text-white/90 mt-2 text-sm sm:text-base">
                A short tour of BlueView is on its way.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Screens */}
      <div className="py-6 sm:py-7 bg-[hsl(37.5_26.7%_94.1%)]">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">
            <h2 className="font-serif text-2xl font-bold text-primary text-center mb-2">
              Inside BlueView
            </h2>
            <hr className="hairline-gold" />
            <div className="mt-6 sm:mt-8 space-y-8 sm:space-y-10">
              {screens.map((s, i) => (
                <div
                  key={s.img}
                  className="grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-8 items-center"
                >
                  <div className={`md:col-span-2 ${i % 2 === 1 ? "md:order-2" : ""}`}>
                    <h3 className="font-serif text-xl font-bold text-primary mb-3">{s.title}</h3>
                    <p className="text-muted-foreground leading-snug">{s.text}</p>
                  </div>
                  <div className={`md:col-span-3 ${i % 2 === 1 ? "md:order-1" : ""}`}>
                    <Shot s={s} />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground text-center mt-8">
              Screens show a fictional sample family for illustration.{" \u00A0"}Projections are hypothetical, depend on assumptions, and do not guarantee actual outcomes.{" \u00A0"}Educational only; not tax, legal, or investment advice.{" \u00A0"}Aliya Financial LLC is not licensed in Israel and does not give Israeli tax, legal, or mortgage advice.
            </p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="py-6">
        <div className="container mx-auto px-4">
          <div className="max-w-md mx-auto">
            <div className="cta-panel text-center px-6 py-5 shadow-lg">
              <h2 className="font-serif text-xl font-bold text-primary mb-2">
                Let's picture your future together.
              </h2>
              <hr className="hairline-gold" />
              <p className="text-primary/70 text-sm mt-2 mb-4">
                No products. No pressure. Ask us anything.
              </p>
              <Link
                to="/contact"
                className="btn-gold inline-flex items-center space-x-2 px-5 py-2.5 rounded-md font-semibold transition-colors"
              >
                <Calendar size={18} />
                <span>Request a free consultation</span>
              </Link>
              <div className="mt-3">
                <Link
                  to="/free-plan"
                  className="inline-flex items-center gap-1.5 text-teal font-semibold underline underline-offset-4 hover:text-primary transition-colors"
                >
                  <span>Request your free plan</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default BlueView;
