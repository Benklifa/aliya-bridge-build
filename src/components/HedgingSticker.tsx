import { Link } from "react-router-dom";

/**
 * TEMPORARY "slap-on sticker" for the market drop. To remove it, set SHOW_HEDGING_STICKER to false
 * (or delete this file and its use in Hero.tsx). Wording is Michael's, verbatim.
 * COMPLIANCE: "Our clients were." needs Compliance review before anything goes live.
 */
export const SHOW_HEDGING_STICKER = true;

const HedgingSticker = () => {
  if (!SHOW_HEDGING_STICKER) return null;
  return (
    <div className="hedging-sticker-wrap">
      <Link to="/hedging" className="hedging-sticker" style={{ minHeight: "auto", minWidth: "auto" }}>
        <span className="hedging-sticker-title font-serif">Prayer is not an investment strategy.</span>
        <span className="hedging-sticker-body">It's been a rough couple of months. Were you hedged? Our clients were.</span>
        <span className="hedging-sticker-cta">Click to learn more</span>
      </Link>
      <p className="text-[11px] text-white/70 mt-3">Hedging involves costs and risks and does not prevent losses.</p>
    </div>
  );
};

export default HedgingSticker;
