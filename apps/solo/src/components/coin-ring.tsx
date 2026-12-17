"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import "@/app/coin-ring.css";

/**
 * Home stage asset: a ring of gold Solo coins. The ring revolves slowly on a tilted plane while each coin spins on its
 * own axis, out of step with its neighbours, so some show their face and some turn edge-on, like coins in the air.
 *
 * Cheap on purpose: each coin is a few flat discs (face, back, rim) drawn once from tiny inline SVGs; from then on the
 * GPU only turns and moves them. No canvas, no video, nothing repainted per frame. Pauses when off screen; holds still
 * for reduced motion.
 */
const N = 8; // 8 coins of 30px on a 60px ring: each has 47px of the ring, room to tumble without touching
const RIM = [-3, -1.5, 0, 1.5, 3]; // drawn at 2x and scaled down (see .cr-slot), so these are half that on screen // discs between the faces: the coin's thickness when it turns edge-on
// the bolt coin from the Solo mark (same path as stage-coin.tsx), in a 36-unit box at 42,13
const D = "M60.0011 13C69.942 13.0004 77.9999 21.0599 78 31.0007C77.9996 40.9413 69.9418 48.9995 60.0011 49C50.0599 49 42.0004 40.9415 42 31.0007C42.0001 21.0595 50.0597 13 60.0011 13ZM66.2782 20.6373C66.6134 20.0646 65.9242 19.5089 65.4442 19.8921L52.4058 30.3053C51.9865 30.6185 52.1476 31.2051 52.5843 31.3221L58.339 32.864L53.7238 41.3556C53.3868 41.9288 54.0776 42.4849 54.5579 42.1002L67.6259 31.6638C67.983 31.3774 67.8683 30.7967 67.4178 30.6744L61.6699 29.122L66.2782 20.6373Z";
const svg = (body: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="42 13 36 36">${body}</svg>`)}")`;
// studio light baked into the face: a key light up-left (hot spot), a milled lip lit on top and shaded below,
// a thin groove inside it. The light that moves as the coin turns is a separate layer (.cr-lit in coin-ring.css).
const face = (a: string, b: string, c: string, key: number) =>
  svg(`<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>` +
    `<radialGradient id="k" cx=".32" cy=".26" r=".55"><stop stop-color="#fff" stop-opacity="${key}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="l" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="#fff8dc"/><stop offset=".45" stop-color="#d9a73a"/><stop offset="1" stop-color="#5a3806"/></linearGradient></defs>` +
    `<path d="${D}" fill="url(#g)" fill-rule="evenodd"/><path d="${D}" fill="url(#k)" fill-rule="evenodd"/>` +
    `<circle cx="60" cy="31" r="17.2" fill="none" stroke="url(#l)" stroke-width="1.6"/><circle cx="60" cy="31" r="15.7" fill="none" stroke="#5a3806" stroke-opacity=".35" stroke-width=".5"/>`);
/** a softbox reflection across the face, already round: no clipping needed, so edges stay crisp. at = band position */
const glint = (at: number) =>
  svg(`<defs><linearGradient id="b" x1="0" y1=".2" x2="1" y2=".8"><stop offset="${at - 0.22}" stop-color="#fff" stop-opacity="0"/><stop offset="${at - 0.05}" stop-color="#fff" stop-opacity=".35"/><stop offset="${at}" stop-color="#fffaf0" stop-opacity=".9"/><stop offset="${at + 0.05}" stop-color="#fff" stop-opacity=".35"/><stop offset="${at + 0.22}" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="${D}" fill="url(#b)" fill-rule="evenodd"/>`);
const VARS = {
  "--cr-glint-a": glint(0.36),
  "--cr-glint-b": glint(0.64),
  "--cr-face": face("#fff0c0", "#eab842", "#a8700f", 0.55),
  "--cr-back": face("#f2d68a", "#c99632", "#80530c", 0.4),
  // the edge, lit from above: what shows when a coin turns edge-on
  "--cr-rim": svg(`<defs><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f6d27a"/><stop offset=".5" stop-color="#a8761f"/><stop offset="1" stop-color="#4e3006"/></linearGradient></defs><circle cx="60" cy="31" r="17" fill="url(#r)"/>`),
} as CSSProperties;

export function CoinRing() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.toggleAttribute("data-off", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="cr" style={VARS} aria-hidden>
      <div className="cr-plane">
        <div className="cr-orbit">
          {Array.from({ length: N }, (_, i) => (
            <div key={i} className="cr-slot" style={{ "--a": `${(i * 360) / N}deg`, "--d": `${(-i * 4.2) / N}s` } as CSSProperties}>
              <div className="cr-coin">
                <i className="cr-back"><b className="cr-lit cr-a" /><b className="cr-lit cr-b" /></i>
                {RIM.map((z) => <i key={z} className="cr-rim" style={{ "--z": `${z}px` } as CSSProperties} />)}
                <i className="cr-face"><b className="cr-lit cr-a" /><b className="cr-lit cr-b" /></i>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
