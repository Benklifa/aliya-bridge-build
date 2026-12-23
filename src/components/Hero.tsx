import { Link, useLocation } from "react-router-dom";
import { Calendar } from "lucide-react";
import LifeEventLinks, {
  LifeEventBubble,
  LifeEventEyebrow,
} from "./LifeEventLinks";
import { lifeEvents } from "@/data/lifeEvents";
import { TooltipProvider } from "@/components/ui/tooltip";
import BookingLink from "@/components/BookingLink";
import { BOOKING_LABEL, BOOKING_NOTE, BOOKING_RELATIONSHIP_NOTE } from "@/lib/booking";

const ConsultationCta = () => (
  <div className="flex flex-col items-center gap-3">
    <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
      <BookingLink
        contentName="Homepage"
        className="inline-flex flex-col items-center gap-0.5 bg-gold-500 text-primary px-6 py-2.5 rounded-full shadow-[0_8px_24px_rgba(0,0,0,0.35)] hover:bg-gold-600 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(0,0,0,0.45)] transition-all duration-200"
      >
        <span className="inline-flex items-center gap-2 font-serif font-bold text-base">
          <Calendar size={18} />
          {BOOKING_LABEL}
        </span>
        <span className="text-xs font-medium">{BOOKING_NOTE}</span>
      </BookingLink>
      <Link
        to="/contact"
        className="inline-flex flex-col items-center gap-0.5 border border-gold-500 text-white px-6 py-2.5 rounded-full hover:bg-white/10 transition-all duration-200"
      >
        <span className="inline-flex items-center gap-2 font-serif font-bold text-base">
          Request a free consultation
        </span>
        <span className="text-xs font-medium text-white/80">
          No products. No pressure. Ask us anything.
        </span>
      </Link>
    </div>
    <p className="text-white/80 text-xs max-w-md">{BOOKING_RELATIONSHIP_NOTE}</p>
  </div>
);

const bySlug = (slugs: string[]) =>
  slugs.map((slug) => lifeEvents.find((e) => e.slug === slug)!).filter(Boolean);

// Preview-only alternative (?cta=surrounded): the consultation button sits in the
// middle of the life-event bubbles. Desktop: 2 bubbles left, button, 2 bubbles right,
// with the remaining 3 in a row underneath. Mobile: 4 bubbles above, button, 3 below.
const SurroundedCluster = () => {
  const left = bySlug(["retirement", "inheritance"]);
  const right = bySlug(["marriage", "divorce"]);
  const top = bySlug(["retirement", "inheritance", "marriage", "divorce"]);
  const bottomDesktop = bySlug(["empty-nest", "estate-planning", "aliya"]);
  const bottomMobile = bySlug(["empty-nest", "estate-planning", "aliya"]);
  const row = "flex flex-wrap items-center justify-center gap-3 sm:gap-4";
  return (
    <TooltipProvider delayDuration={150}>
      <LifeEventEyebrow />
      <div className="hidden md:flex flex-col items-center gap-4 fade-in">
        <div className="flex items-center justify-center gap-6 lg:gap-8">
          <div className="flex flex-col items-end gap-4">
            {left.map((e) => (
              <LifeEventBubble key={e.slug} event={e} />
            ))}
          </div>
          <ConsultationCta />
          <div className="flex flex-col items-start gap-4">
            {right.map((e) => (
              <LifeEventBubble key={e.slug} event={e} />
            ))}
          </div>
        </div>
        <div className={row}>
          {bottomDesktop.map((e) => (
            <LifeEventBubble key={e.slug} event={e} />
          ))}
        </div>
      </div>
      <div className="md:hidden flex flex-col items-center gap-5 fade-in">
        <div className={row}>
          {top.map((e) => (
            <LifeEventBubble key={e.slug} event={e} />
          ))}
        </div>
        <ConsultationCta />
        <div className={row}>
          {bottomMobile.map((e) => (
            <LifeEventBubble key={e.slug} event={e} />
          ))}
        </div>
      </div>
    </TooltipProvider>
  );
};

const Hero = () => {
  const location = useLocation();
  const surrounded =
    new URLSearchParams(location.search).get("cta") === "surrounded";

  return (
    <section className="relative flex items-start justify-center overflow-hidden">
      {/* Background photo (responsive AVIF/WebP, above the fold: eager, high priority) under a navy overlay */}
      <picture aria-hidden="true">
        <source type="image/avif" srcSet="/images/hero-640.avif 640w, /images/hero-1024.avif 1024w" sizes="100vw" />
        <source type="image/webp" srcSet="/images/hero-640.webp 640w, /images/hero-1024.webp 1024w" sizes="100vw" />
        <img
          src="/images/hero-1024.webp"
          alt=""
          width={1024}
          height={1536}
          loading="eager"
          decoding="async"
          {...{ fetchpriority: "high" }}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      </picture>
      <div className="absolute inset-0" style={{ background: "hsl(var(--navy-primary) / 0.88)" }} aria-hidden="true" />
      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 text-center pt-10 md:pt-14 pb-10">
        <div className="max-w-4xl mx-auto">
          <h1
            className="font-serif font-bold text-white mb-2 fade-in drop-shadow-lg"
            style={{ fontSize: "clamp(1.6rem, 0.95rem + 3vw, 3.2rem)" }}
          >
            Investment Advice for Life's
            <br />
            <span className="text-gold-500">Biggest Transitions</span>
          </h1>

          <hr className="hairline-gold" />

          <p className="fs-body-lg font-serif-italic text-white fade-in max-w-3xl mx-auto drop-shadow-lg mt-6">
            From retirement and portfolio strategy to cross-border planning and Aliya: we help you make confident financial decisions at every stage of life
          </p>

          {surrounded ? (
            <div className="mt-10">
              <SurroundedCluster />
            </div>
          ) : (
            <>
              <div className="mt-10">
                <LifeEventLinks />
              </div>

              <div className="mt-8 fade-in">
                <ConsultationCta />
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default Hero;
