import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import Layout from "@/components/Layout";
import Placeholder from "@/components/Placeholder";
import HomeConsultationCta from "@/components/HomeConsultationCta";

const soundFamiliar = [
  "You watched your portfolio drop and wondered whether it was built for this.",
  "You'd like a strategy for down markets before the next one arrives.",
  "You're curious how options can be used to hedge a portfolio or generate income.",
  "You want someone to explain the tradeoffs in plain English.",
];

const howWeHelp = [
  "Portfolio strategies that can include hedging with options.",
  "A straight explanation of what each strategy costs and what it can and can't do.",
  "Ongoing management as markets change.",
];

const books = [
  { title: "Think Like an Option Trader", url: "https://www.amazon.com/Think-Like-Option-Trader-Options/dp/0133065308" },
  { title: "Profiting with Iron Condor Options", url: "https://www.amazon.com/Profiting-Iron-Condor-Options-Strategies/dp/0134394607" },
];

const Hedging = () => (
  <Layout>
    <section className="bg-primary pt-8 pb-12">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="fs-h1 font-serif font-bold text-white mb-2">Hope is not a hedging strategy.</h1>
          <hr className="hairline-gold" />
          <p className="fs-body-lg font-serif-italic text-white mt-6">
            Michael wrote two books on options, and he uses options to help protect portfolios in down markets. Whether
            you're already invested or just wondering what a hedge could look like, let's talk it through.
          </p>
        </div>
      </div>
    </section>

    <section className="bg-white py-10">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h2 className="font-serif text-2xl font-bold text-primary mb-4">Sound familiar?</h2>
            <ul className="space-y-3">
              {soundFamiliar.map((s) => (
                <li key={s} className="text-primary leading-snug border-l-4 border-gold-500 pl-3">{s}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-primary mb-4">How we help</h2>
            <ul className="space-y-3">
              {howWeHelp.map((s) => (
                <li key={s} className="flex items-start gap-3 text-primary leading-snug">
                  <Check size={20} className="text-gold-700 flex-shrink-0 mt-0.5" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="max-w-5xl mx-auto mt-10">
          <h2 className="font-serif text-xl font-bold text-primary mb-3">Michael's books</h2>
          <div className="flex flex-wrap gap-3">
            {books.map((b) => (
              <a
                key={b.url}
                href={b.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-gold-600 px-4 py-2 text-primary hover:bg-gold-50"
              >
                {b.title}
              </a>
            ))}
          </div>
          <Placeholder className="mt-6">
            a short, compliance-approved example of how a hedging strategy works, with no performance numbers
          </Placeholder>
          <p className="text-xs text-muted-foreground mt-8">
            Options and hedging strategies involve costs and risks, may not be suitable for all investors, and do not prevent losses.
          </p>
        </div>
      </div>
    </section>

    <HomeConsultationCta />
    <section className="bg-white py-6">
      <div className="container mx-auto px-4 max-w-5xl">
        <Link to="/" className="text-gold-700 underline font-semibold">Back to the homepage</Link>
      </div>
    </section>
  </Layout>
);

export default Hedging;
