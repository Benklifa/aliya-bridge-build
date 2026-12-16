const steps = [
  {
    title: "Let's talk",
    text: "A free, no-obligation conversation about where you are and where you're headed.",
  },
  {
    title: "The BlueView Plan",
    text: "Michael prepares your BlueView Plan, a clear picture of your retirement income in dollars and shekels.",
  },
  {
    title: "Get it in Writing",
    text: "You receive written recommendations based on your situation and goals.",
  },
  {
    title: "Next Steps",
    text: "If you decide to work with us, we put your plan to work and stay on it with you.",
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
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-teal text-white font-serif font-bold mb-3">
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
