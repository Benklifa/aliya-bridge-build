import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

// DRAFT (preview only): slim husband-and-wife portrait strip above the footer.
const people = [
  { name: "Michael Benklifa", role: "Managing Member", photo: "/images/team/michael.jpg", alt: "Michael Benklifa" },
  { name: "Lisa Geller", role: "Principal, Operations", photo: "/images/team/lisa.jpg", alt: "Lisa Geller" },
];

const HomeTeamStrip = () => (
  <section className="py-8 md:py-10 bg-[hsl(37.5_26.7%_94.1%)]" aria-labelledby="home-team-heading">
    <div className="container mx-auto px-4">
      <div className="max-w-4xl mx-auto text-center">
        <h2 id="home-team-heading" className="font-serif text-2xl font-bold text-primary mb-2">
          Meet the husband and wife team
        </h2>
        <hr className="hairline-gold" />
        <p className="font-serif-italic text-primary/80 mt-3">Real people, here for every step.</p>
        <div className="mt-6 flex justify-center gap-8 sm:gap-14">
          {people.map((p) => (
            <div key={p.name} className="flex flex-col items-center w-32 sm:w-36">
              <img
                src={p.photo}
                alt={p.alt}
                width={400}
                height={480}
                loading="lazy"
                decoding="async"
                className="w-28 sm:w-32 h-auto aspect-[5/6] rounded-md object-cover shadow-md border-2 border-white"
              />
              <p className="font-serif font-bold text-primary mt-3 leading-snug">{p.name}</p>
              <p className="text-sm text-primary/70 leading-snug">{p.role}</p>
            </div>
          ))}
        </div>
        <Link
          to="/about"
          className="inline-flex items-center gap-1.5 mt-6 text-teal font-semibold underline underline-offset-4 hover:text-primary transition-colors"
        >
          <span>Get to know us</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  </section>
);

export default HomeTeamStrip;
