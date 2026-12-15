import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { audiences } from "@/data/audiences";

/** The centerpiece: one card per audience, each linking to its own page. */
const WhoWeServe = ({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) => {
  const Heading = headingLevel;
  return (
    <section id="who-we-serve" className="bg-primary py-12 md:py-16 scroll-mt-32" aria-labelledby="who-we-serve-heading">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <Heading id="who-we-serve-heading" className="font-serif fs-h2 font-bold text-white text-center mb-2">
            Who we serve
          </Heading>
          <hr className="hairline-gold" />
          <p className="fs-body-lg font-serif-italic text-white text-center max-w-2xl mx-auto mt-4 mb-10">
            Every big move starts with the same question: is our money ready? Find yourself here.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {audiences.map((a) => {
              const Icon = a.icon;
              return (
                <Link
                  key={a.slug}
                  to={`/who-we-serve/${a.slug}`}
                  className="group cta-panel shadow-lg p-6 flex flex-col transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
                >
                  <span className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-gold-500 mb-4">
                    <Icon size={22} />
                  </span>
                  <h3 className="font-serif text-xl font-bold text-primary mb-2">{a.cardTitle}</h3>
                  <p className="text-primary/80 leading-snug flex-1">{a.cardText}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-gold-700 font-semibold">
                    See how we help <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhoWeServe;
