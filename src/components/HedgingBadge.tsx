import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";

/**
 * TEMPORARY: remove this component (and its use in src/pages/Index.tsx) once the market
 * conversation cools down. Or just set SHOW_HEDGING_BADGE to false.
 */
export const SHOW_HEDGING_BADGE = true;

const KEY = "aliya-hedging-badge-dismissed";

const HedgingBadge = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(KEY) !== "1") setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  if (!SHOW_HEDGING_BADGE || !visible) return null;

  return (
    <div role="region" aria-label="Hedging question" className="bg-gold-500 text-primary">
      <div className="container mx-auto px-4 py-2 flex items-center justify-center gap-3 relative">
        <Link
          to="/hedging"
          className="inline-flex items-center gap-2 font-serif font-bold text-sm sm:text-base text-center hover:underline underline-offset-4"
          style={{ minHeight: "auto" }}
        >
          <span aria-hidden="true" className="inline-block w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
          Rough couple of months? Was your portfolio hedged?
        </Link>
        <button
          onClick={() => {
            setVisible(false);
            try {
              window.sessionStorage.setItem(KEY, "1");
            } catch {
              /* ignore */
            }
          }}
          aria-label="Dismiss"
          className="absolute right-2 sm:right-4 p-1 rounded hover:bg-primary/10"
          style={{ minHeight: "auto", minWidth: "auto" }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default HedgingBadge;
