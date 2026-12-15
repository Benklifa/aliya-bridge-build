import Placeholder from "./Placeholder";

const reasons = [
  {
    title: "A family team",
    text: "Michael and Lisa run Aliya Financial together. Michael provides all investment advice.",
  },
  {
    title: "Before you make Aliya",
    text: "We focus on the decisions you face before the move, while your accounts are still in the U.S.",
  },
  {
    title: "A boutique approach",
    text: "As a small firm, we can build portfolio strategies around you, including hedging. Hedging has costs and risks and does not prevent losses.",
  },
  {
    title: "We made Aliya recently",
    text: "We went through the process ourselves, so we know how it works today.",
  },
];

/** "Why work with us": shared by the homepage and the About page so both say the same thing. */
const WhyUs = ({ tone = "light" }: { tone?: "light" | "dark" }) => (
  <section
    id="why-us"
    className={`${tone === "dark" ? "bg-primary" : "bg-white"} py-10 scroll-mt-32`}
    aria-labelledby="why-us-heading"
  >
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto">
        <h2
          id="why-us-heading"
          className={`font-serif text-2xl font-bold text-center mb-6 ${tone === "dark" ? "text-white" : "text-primary"}`}
        >
          Why work with us
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {reasons.map((r) => (
            <div key={r.title} className="cta-panel shadow-lg p-5">
              <h3 className="font-serif text-lg font-bold text-primary mb-2">{r.title}</h3>
              <p className="text-primary/80 leading-snug text-sm sm:text-base">{r.text}</p>
            </div>
          ))}
        </div>
        <Placeholder className="mt-6 max-w-3xl mx-auto">
          one-sentence summary of what sets you apart (your interview soundbite, in wording approved for the site)
        </Placeholder>
      </div>
    </div>
  </section>
);

export default WhyUs;
