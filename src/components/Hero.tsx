import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import HedgingSticker from "./HedgingSticker";

// Swap the hero headline here (two lines; the second line is shown in the accent color).
// COMPLIANCE HOLD: Michael chose this headline (Dec 15, 2026). It uses "Financial Planning", which is on
// hold until the ADV amendment is filed. Do not publish it live until Compliance clears it.
const HERO_LINE_1 = "Financial Planning and Investment Management for life's biggest transitions...";
const HERO_LINE_2 = "and all the small ones too.";
const HERO_SUBHEAD = "Retirement, a new chapter, or a new country? We give U.S. investors advice that moves with them.";

const team = [
  { name: "Michael Benklifa", title: "Investment Adviser Representative", photo: "/images/team/michael.jpg" },
  { name: "Lisa Geller", title: "Budget and debt analyst, client communications", photo: "/images/team/lisa.jpg" },
];

const Hero = () => {
  return (
    <section className="relative bg-primary" aria-labelledby="hero-heading">
      <div className="container mx-auto px-4 pt-8 md:pt-12 pb-10 md:pb-14">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-8 lg:gap-12 items-center">
          {/* Left: headline, subhead, sticker */}
          <div className="text-center lg:text-left">
            <h1
              id="hero-heading"
              className="font-serif font-bold text-white mb-2 fade-in"
              style={{ fontSize: "clamp(1.5rem, 0.9rem + 2.2vw, 2.5rem)", lineHeight: 1.18 }}
            >
              {HERO_LINE_1}
              <br />
              <span className="text-gold-500">{HERO_LINE_2}</span>
            </h1>
            <hr className="hairline-gold lg:mx-0" />
            <p className="fs-body-lg font-serif-italic text-white fade-in max-w-xl mx-auto lg:mx-0 mt-5">
              {HERO_SUBHEAD}
            </p>
            <div className="mt-8 flex justify-center lg:justify-start">
              <HedgingSticker />
            </div>
          </div>

          {/* Right: Michael and Lisa (subtle box: pictures, names, titles, About link; no heading) */}
          <aside className="hero-profiles mx-auto w-full max-w-sm lg:max-w-[19rem]" aria-label="Michael and Lisa">
            <ul className="grid grid-cols-2 gap-3">
              {team.map((m) => (
                <li key={m.name} className="text-center">
                  <img
                    src={m.photo}
                    alt={m.name}
                    width={400}
                    height={480}
                    loading="eager"
                    decoding="async"
                    className="w-full aspect-[5/6] rounded-md object-cover"
                  />
                  <p className="font-serif font-bold text-white mt-2 leading-tight text-sm sm:text-base">{m.name}</p>
                  <p className="text-xs text-white/80 font-serif-italic leading-snug mt-0.5">{m.title}</p>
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
    </section>
  );
};

export default Hero;
