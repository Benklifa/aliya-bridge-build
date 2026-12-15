import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Placeholder from "./Placeholder";
import HedgingSticker from "./HedgingSticker";

// Swap the hero headline here (two lines; the second line is shown in gold). Michael has not picked a final one.
const HERO_LINE_1 = "Investment Advice for Life's";
const HERO_LINE_2 = "Biggest Transitions";
const HERO_SUBHEAD = "Retirement, a new chapter, or a new country? We give U.S. investors advice that moves with them.";

const team = [
  { name: "Michael Benklifa", title: "Investment Adviser Representative", photo: "/images/team/michael.jpg" },
  { name: "Lisa Geller", title: "Co-owner, Operations and Administration", photo: "/images/team/lisa.jpg" },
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
              style={{ fontSize: "clamp(1.7rem, 0.95rem + 2.6vw, 2.9rem)", lineHeight: 1.15 }}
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

          {/* Right: Michael and Lisa */}
          <aside className="cta-panel shadow-xl p-5 sm:p-6" aria-labelledby="hero-team-heading">
            <h2 id="hero-team-heading" className="font-serif text-xl sm:text-2xl font-bold text-primary text-center">
              Say hello to Michael and Lisa
            </h2>
            <p className="text-center text-primary/80 text-sm mt-1 mb-4">
              A husband and wife team. Michael Benklifa provides all investment advice.
            </p>
            <ul className="grid grid-cols-2 gap-4">
              {team.map((m) => (
                <li key={m.name} className="text-center">
                  <img
                    src={m.photo}
                    alt={m.name}
                    width={400}
                    height={480}
                    loading="eager"
                    decoding="async"
                    className="w-full aspect-[5/6] rounded-md object-cover shadow-md"
                  />
                  <p className="font-serif font-bold text-primary mt-2 leading-tight">{m.name}</p>
                  <p className="text-xs sm:text-sm text-gold-700 font-serif-italic leading-snug mt-0.5">{m.title}</p>
                </li>
              ))}
            </ul>
            <p className="text-center mt-4">
              <Link to="/about" className="inline-flex items-center gap-1.5 font-semibold text-primary underline underline-offset-4 hover:text-gold-700">
                Get to know us <ArrowRight size={16} />
              </Link>
            </p>
            <Placeholder className="mt-4 text-xs">confirm these two headshots, or supply final professional photos</Placeholder>
          </aside>
        </div>
      </div>
    </section>
  );
};

export default Hero;
