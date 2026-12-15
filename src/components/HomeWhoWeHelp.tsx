const groups = [
  {
    title: "Approaching retirement",
    text: "You want to know how your savings and accounts can support the retirement you have in mind.",
  },
  {
    title: "Thinking about making Aliya",
    text: "You want your U.S. accounts in order before you go, not after.",
  },
  {
    title: "Facing a life change",
    text: "You are dealing with an inheritance, a marriage, a divorce, or an empty nest, and want a second set of eyes on your investments.",
  },
  {
    title: "Looking for a different approach",
    text: "You want your portfolio managed with strategies that can include hedging.",
  },
];

const HomeWhoWeHelp = () => (
  <section id="who-we-help" className="bg-white py-10 scroll-mt-32" aria-labelledby="who-we-help-heading">
    <div className="container mx-auto px-4">
      <div className="max-w-5xl mx-auto">
        <h2 id="who-we-help-heading" className="font-serif text-2xl font-bold text-primary text-center mb-6">
          Who we help
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {groups.map((g) => (
            <div key={g.title} className="border border-border rounded-lg p-5">
              <h3 className="font-serif text-lg font-bold text-primary mb-2">{g.title}</h3>
              <p className="text-muted-foreground leading-snug">{g.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default HomeWhoWeHelp;
