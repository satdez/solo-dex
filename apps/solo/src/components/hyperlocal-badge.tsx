"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import "@/app/stage-coin.css";

// reading order, for the wave's stagger
const ORDER = ["H", "Y", "P", "E", "R", "L", "O", "C", "A", "L2"];
type Letter = { id: string; svg: string };
let cached: Letter[] | null = null;

/** Split Hyperlocal's wordmark SVG (every letter is a .hl-letter group) into one small SVG per letter, all sharing the
 *  full viewBox so they stack back into the wordmark. Kept in the SVG's own paint order. */
function split(text: string): Letter[] {
  const doc = new DOMParser().parseFromString(text, "image/svg+xml");
  const root = doc.documentElement;
  const vb = root.getAttribute("viewBox") ?? "0 0 1341 1096";
  const defs = root.querySelector("defs")?.outerHTML ?? "";
  return [...root.querySelectorAll(".hl-letter")].map((g) => ({
    id: g.getAttribute("data-letter") ?? "",
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${defs}${g.outerHTML}</svg>`,
  }));
}

/** Home stage artwork for the Hyperlocal slide: the HYPER LOCAL wordmark over the town in the clouds. Its letters
 *  bob in a gentle stagger wave. Each letter is its own layer that is only moved (a GPU transform), so the detailed
 *  letter art is painted once and the wave costs next to nothing; it pauses off screen and with reduced motion.
 *  The flat webp shows until the SVG has loaded. */
export function HyperlocalBadge() {
  const [letters, setLetters] = useState(cached);
  const [on, setOn] = useState(false);
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (cached) return;
    let live = true;
    fetch("/hl-badge/wordmark.svg").then((r) => r.text()).then((t) => { cached = split(t); if (live) setLetters(cached); }).catch(() => {});
    return () => { live = false; };
  }, []);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
    io.observe(node);
    return () => io.disconnect();
  }, []);
  return (
    <div className="hl-badge relative size-full translate-x-[2px] translate-y-[14px]">
      <div ref={el} className="absolute top-1/2 left-1/2 w-[82%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_6px_10px_rgb(40_30_90/.35)]">
        <img src="/hl-badge/wordmark.webp" alt="" draggable={false} className={`block w-full ${letters ? "invisible" : ""}`} />
        {letters && (
          <div className="hl-word" data-on={on || undefined}>
            {letters.map((l) => (
              <span key={l.id} style={{ "--i": ORDER.indexOf(l.id) } as React.CSSProperties} dangerouslySetInnerHTML={{ __html: l.svg }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
