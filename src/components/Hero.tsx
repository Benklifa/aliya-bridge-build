import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HedgingSticker from "./HedgingSticker";

// Swap the hero headline here. Michael chose this headline (Dec 15, 2026).
// "Planning" wording is covered by the ADV amendment.
const HERO_LINE_1 = "Planning for life's biggest transitions...";
const HERO_LINE_2 = "and all the small ones too.";
const HERO_SUBHEAD = "Retirement, a new chapter, or a new country? We give U.S. investors advice that moves with them.";

const team = [
  { name: "Michael Benklifa", title: "Investment Adviser Representative", photo: "/images/team/michael.jpg" },
  { name: "Lisa Geller", title: "Budget and debt analyst, client communications", photo: "/images/team/lisa.jpg" },
];

const Hero = () => {
  return (
    <section className="relative bg-primary" aria-labelledby="hero-heading">
      <div className="container mx-auto px-4 pt-8 md:pt-10 pb-5 md:pb-6">
        <div className="max-w-6xl mx-auto hero-layout">
          {/* Left: whole title, subhead, sticker */}
          <div className="hero-left text-center lg:text-left">
            <h1
              id="hero-heading"
              className="font-serif font-bold text-white fade-in"
              style={{ lineHeight: 1.15 }}
            >
              <span className="hero-l1" style={{ fontSize: "clamp(1.7rem, 0.9rem + 2.4vw, 2.9rem)" }}>
                {HERO_LINE_1}
              </span>
              <span
                className="hero-l2 text-gold-500"
                style={{ fontSize: "clamp(1.5rem, 0.9rem + 2vw, 2.5rem)" }}
              >
                {HERO_LINE_2}
              </span>
            </h1>
            <hr className="hairline-gold lg:mx-0" />
            <p className="fs-body-lg font-serif-italic text-white fade-in max-w-xl mx-auto lg:mx-0 mt-4">
              {HERO_SUBHEAD}
            </p>
            <div className="mt-6 flex justify-center lg:justify-start">
              <HedgingSticker />
            </div>
          </div>

          {/* Right: Michael and Lisa (subtle box, sized to match the left column) */}
          <div className="hero-profiles-cell mt-8 lg:mt-0">
            <aside className="hero-profiles mx-auto w-full max-w-md lg:max-w-none" aria-label="Michael and Lisa">
              <ul className="hero-profiles-grid grid grid-cols-2 gap-3 sm:gap-4">
                {team.map((m) => (
                  <li key={m.name} className="text-center flex flex-col">
                    <div className="hero-photo">
                      <img
                        src={m.photo}
                        alt={m.name}
                        width={400}
                        height={480}
                        loading="eager"
                        decoding="async"
                        className="w-full aspect-[5/6] lg:aspect-auto lg:h-full rounded-md object-cover object-top"
                      />
                    </div>
                    <p className="font-serif font-bold text-white mt-2 leading-tight text-base sm:text-lg">{m.name}</p>
                    <p className="text-xs sm:text-sm text-white/80 font-serif-italic leading-snug mt-0.5">{m.title}</p>
                  </li>
                ))}
              </ul>
              <p className="text-center mt-3">
                <Link to="/about" className="hero-profiles-link inline-flex items-center gap-1.5 text-sm font-semibold text-white underline underline-offset-4">
                  Get to know us <ArrowRight size={14} />
                </Link>
              </p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
