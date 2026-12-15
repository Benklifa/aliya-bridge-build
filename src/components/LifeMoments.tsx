import { Link, useNavigate } from "react-router-dom";
import { isPlainLeftClick, walkThroughDoor } from "@/lib/doorTransition";
import { lifeEvents } from "@/data/lifeEvents";

/**
 * Homepage "doors": one illustrated door per life moment (pure CSS, colors come from the theme
 * variables so every palette works). Each door is a real link. On hover or keyboard focus the
 * door swings open a little to show warm light behind it. Aliya is one door among many.
 */
// Swap the doors section wording here. Wording approved by Michael (Dec 15, 2026).
const DOORS_HEADING = "When one door closes, another opens";
const DOORS_CLOSING = "Life rarely opens just one at a time. Let's walk through them together.";

const LifeMoments = () => {
  const navigate = useNavigate();
  return (
  <section id="life-moments" className="bg-primary pt-4 md:pt-6 pb-8 md:pb-10 scroll-mt-32" aria-labelledby="life-moments-heading">
    <div className="container mx-auto px-4">
      <div className="max-w-6xl mx-auto">
        <h2 id="life-moments-heading" className="font-serif fs-h2 font-bold text-white text-center mb-2">
          {DOORS_HEADING}
        </h2>
        <hr className="hairline-gold mb-5 md:mb-6" />

        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-4 sm:gap-x-6 list-none p-0 m-0">
          {lifeEvents.map((e) => {
            return (
              <li key={e.slug} className="door-item">
                <Link
                  to={`/life-events/${e.slug}`}
                  className="door-link block rounded-lg text-center focus:outline-none"
                  style={{ minHeight: "auto", minWidth: "auto" }}
                  onClick={(ev) => {
                    if (!isPlainLeftClick(ev)) return;
                    ev.preventDefault();
                    const to = "/life-events/" + e.slug;
                    walkThroughDoor(ev.currentTarget, () => navigate(to));
                  }}
                >
                  <span className="sr-only">{e.label}</span>
                  <div className="door-scene" aria-hidden="true">
                    <div className="door-frame">
                      <div className="door-light" />
                      <div className="door-panel">
                        <span className="door-nameplate font-serif">{e.label}</span>
                        <span className="door-mold door-mold-top" />
                        <span className="door-mold door-mold-mid" />
                        <span className="door-mold door-mold-bottom" />
                        <span className="door-handle" />
                        <span className="door-keyhole" />
                      </div>
                    </div>
                    <div className="door-threshold" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <p className="fs-body-lg font-serif-italic text-gold-500 text-center max-w-2xl mx-auto mt-6 md:mt-7">
          {DOORS_CLOSING}
        </p>
      </div>
    </div>
  </section>
  );
};

export default LifeMoments;
