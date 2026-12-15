const steps = [
  {
    title: "Let's talk",
    text: "A free, no-obligation conversation about where you are and where you're headed.",
  },
  {
    title: "See it in dollars and shekels",
    text: "Michael uses BlueView, our modeling software, to model your retirement income in dollars and shekels.",
  },
  {
    title: "Get it in writing",
    text: "You receive written recommendations based on your situation and goals.",
  },
  {
    title: "We stay on it",
    text: (
      <>
        Our advisory fee is 1% a year of the value of the assets we manage, as described in our{" "}
        <a
          href="https://files.adviserinfo.sec.gov/IAPD/Content/Common/crd_iapd_Brochure.aspx?BRCHR_VRSN_ID=1050541"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-gold-700"
        >
          Form ADV Part 2A
        </a>
        .
      </>
    ),
  },
];

const HomeHowItWorks = () => (
  <section className="how-band py-10 bg-primary" aria-labelledby="how-it-works-heading">
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto">
        <h2 id="how-it-works-heading" className="font-serif text-2xl font-bold text-white text-center mb-2">
          Four steps. One conversation at a time.
        </h2>
        <hr className="hairline-gold" />
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {steps.map((s, i) => (
            <li key={s.title} className="cta-panel shadow-lg p-5">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-gold-500 font-serif font-bold mb-3">
                {i + 1}
              </span>
              <h3 className="font-serif text-lg font-bold text-primary mb-2">{s.title}</h3>
              <p className="text-primary/80 leading-snug text-sm sm:text-base">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </section>
);

export default HomeHowItWorks;
