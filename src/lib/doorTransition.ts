import { flushSync } from "react-dom";

/**
 * "Walk through the door": swing the door open, push forward through the doorway, then fade the new page in.
 * Total about 1.45s (slowed down at Michael's request). Uses the View Transitions API for the final fade where supported; otherwise fades an overlay.
 * Reduced motion: a plain cross fade. Callers only use this for plain left clicks, so middle click,
 * cmd/ctrl click and no-JS navigation keep working through the real <a href>.
 */
type Go = () => void;
let busy = false;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type VTDoc = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };

export function isPlainLeftClick(e: React.MouseEvent) {
  return !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
}

export async function walkThroughDoor(link: HTMLElement, go: Go) {
  if (busy) return;
  busy = true;
  const doc = document as VTDoc;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    if (reduce) {
      if (doc.startViewTransition) await doc.startViewTransition(() => flushSync(go)).finished;
      else go();
      return;
    }

    // 1) swing the door open on its hinge
    link.classList.add("door-walking");
    await sleep(500);

    // 2) push forward through the doorway: a warm light panel grows from the door opening to fill the screen
    const frame = (link.querySelector(".door-light") as HTMLElement) ?? link;
    const r = frame.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const light = getComputedStyle(frame).backgroundImage;
    const overlay = document.createElement("div");
    overlay.className = "door-walk-overlay";
    Object.assign(overlay.style, {
      left: r.left + "px",
      top: r.top + "px",
      width: r.width + "px",
      height: r.height + "px",
      borderRadius: getComputedStyle(frame).borderRadius,
      backgroundImage: light && light !== "none" ? light : "none",
      backgroundColor: "hsl(var(--cream))",
    });
    document.body.appendChild(overlay);
    const scale = Math.max(vw / r.width, vh / r.height) * 1.25;
    const dx = vw / 2 - (r.left + r.width / 2);
    const dy = vh / 2 - (r.top + r.height / 2);
    await overlay.animate(
      [
        { transform: "translate(0,0) scale(1)", borderRadius: overlay.style.borderRadius },
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, borderRadius: "0px" },
      ],
      { duration: 560, easing: "cubic-bezier(0.55, 0, 0.75, 0.3)", fill: "forwards" },
    ).finished;

    // 3) the new page fades in
    if (doc.startViewTransition) {
      await doc.startViewTransition(() => {
        flushSync(go);
        window.scrollTo(0, 0);
        overlay.remove();
      }).finished;
    } else {
      go();
      window.scrollTo(0, 0);
      await overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: "ease-out", fill: "forwards" }).finished;
      overlay.remove();
    }
  } finally {
    link.classList.remove("door-walking");
    busy = false;
  }
}
