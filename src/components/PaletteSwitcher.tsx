import { useEffect, useState } from "react";

/**
 * PREVIEW ONLY. Never ship this to production.
 * Lets Michael flip the whole site between candidate color schemes.
 * Hidden on the live domain as a safety net. Choice is kept in localStorage
 * and can be set with ?palette=current|navy-sand|ink-olive|sea-stone|navy-teal.
 * Default for this preview: navy-teal.
 */
const PALETTES = [
  { id: "current", label: "a. Current colors" },
  { id: "navy-sand", label: "b. Navy and sand" },
  { id: "ink-olive", label: "c. Ink and olive" },
  { id: "sea-stone", label: "d. Sea and stone" },
  { id: "navy-teal", label: "e. Navy and teal" },
] as const;
type PaletteId = (typeof PALETTES)[number]["id"];
const KEY = "aliya-preview-palette";
const DEFAULT_PALETTE: PaletteId = "navy-teal";

const apply = (id: PaletteId) => {
  const root = document.documentElement;
  PALETTES.forEach((p) => root.classList.remove(`palette-${p.id}`));
  if (id !== "current") root.classList.add(`palette-${id}`);
};

const PaletteSwitcher = () => {
  const [mounted, setMounted] = useState(false);
  const [palette, setPalette] = useState<PaletteId>(DEFAULT_PALETTE);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (/(^|\.)aliyafinancial\.com$/i.test(window.location.hostname)) return;
    const fromUrl = new URLSearchParams(window.location.search).get("palette");
    const saved = window.localStorage.getItem(KEY);
    const initial = (PALETTES.find((p) => p.id === fromUrl)?.id ??
      PALETTES.find((p) => p.id === saved)?.id ??
      DEFAULT_PALETTE) as PaletteId;
    setPalette(initial);
    apply(initial);
    setMounted(true);
  }, []);

  if (!mounted) return null;

  if (!open)
    return (
      <button
        data-preview-only
        onClick={() => setOpen(true)}
        className="fixed left-2 bottom-24 md:bottom-4 z-[60] rounded-full border-2 border-dashed border-fuchsia-600 bg-yellow-100 px-3 text-xs font-bold text-fuchsia-900 shadow-lg"
        style={{ minHeight: "32px" }}
      >
        Preview only: colors
      </button>
    );

  return (
    <div
      data-preview-only
      className="fixed left-2 bottom-24 md:bottom-4 z-[60] rounded-lg border-2 border-dashed border-fuchsia-600 bg-yellow-100 px-3 py-2 text-xs text-fuchsia-900 shadow-lg"
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <label htmlFor="palette-select" className="font-bold">
          Preview only: color scheme
        </label>
        <button
          onClick={() => setOpen(false)}
          aria-label="Minimize color scheme control"
          className="font-bold leading-none px-1"
          style={{ minHeight: "auto", minWidth: "auto" }}
        >
          ×
        </button>
      </div>
      <select
        id="palette-select"
        value={palette}
        onChange={(e) => {
          const id = e.target.value as PaletteId;
          setPalette(id);
          apply(id);
          window.localStorage.setItem(KEY, id);
        }}
        className="rounded border border-fuchsia-600 px-2 py-1 text-xs"
        style={{ minHeight: "auto" }}
      >
        {PALETTES.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default PaletteSwitcher;
