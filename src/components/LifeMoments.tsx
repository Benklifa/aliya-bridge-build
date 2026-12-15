import { Link } from "react-router-dom";
import { lifeEvents } from "@/data/lifeEvents";

/**
 * Homepage "doors": one illustrated door per life moment (pure CSS, colors come from the theme
 * variables so every palette works). Each door is a real link. On hover or keyboard focus the
 * door swings open a little to show warm light behind it. Aliya is one door among many.
 */
// Swap the doors section heading and intro here. Michael is choosing a new heading.
const DOORS_HEADING = "Which door are you walking through?";
const DOORS_INTRO = "Every big moment opens a new door. Pick yours, and let's walk through it together.";

const LifeMoments = () => (
  <section id="life-moments" className="bg-primary py-12 md:py-16 scroll-mt-32" aria-labelledby="life-moments-heading">
    <div className="container mx-auto px-4">
      <div className="max-w-6xl mx-auto">
        <h2 id="life-moments-heading" className="font-serif fs-h2 font-bold text-white text-center mb-2">
          {DOORS_HEADING}
        </h2>
        <hr className="hairline-gold" />
        <p className="fs-body-lg font-serif-italic text-white text-center max-w-2xl mx-auto mt-4 mb-10">
          {DOORS_INTRO}
        </p>

        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-8 sm:gap-x-6 list-none p-0 m-0">
          {lifeEvents.map((e) => {
            const Icon = e.icon;
            return (
              <li key={e.slug} className="door-item">
                <Link
                  to={`/life-events/${e.slug}`}
                  className="door-link block rounded-lg text-center focus:outline-none"
                  style={{ minHeight: "auto", minWidth: "auto" }}
                >
                  <div className="door-scene" aria-hidden="true">
                    <div className="door-frame">
                      <div className="door-light" />
                      <div className="door-panel">
                        <span className="door-fanlight">
                          <Icon size={20} />
                        </span>
                        <span className="door-inset door-inset-top" />
                        <span className="door-inset door-inset-bottom" />
                        <span className="door-knob" />
                      </div>
                    </div>
                    <div className="door-step" />
                  </div>
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-white mt-3 mb-1">{e.label}</h3>
                  <p className="text-sm sm:text-base text-white/90 leading-snug px-1">{e.cardBlurb}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  </section>
);

export default LifeMoments;
