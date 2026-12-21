"use client";

import { useEffect, useState } from "react";

/**
 * The colour a photo is "about", as "rgb(r g b)", for blending the photo into the card under it (vivid.css .v-media).
 * Not the bottom edge's average: that is often a grey floor or wall, so cards faded to grey. Instead pixels are grouped
 * by hue and weighted by how vivid they are, and the strongest hue wins (Gold Spot's blue sky, Coca-Cola's red).
 * Lower pixels count a little more, since that's where the photo meets the card. A photo with no real colour falls back
 * to its bottom edge. Read once per image from a 32x32 downscale and cached.
 */
const cache = new Map<string, string>();

export function useMediaTint(src?: string) {
  const [tint, setTint] = useState<string | undefined>(() => (src ? cache.get(src) : undefined));
  useEffect(() => {
    if (!src) return;
    if (cache.has(src)) return setTint(cache.get(src));
    let live = true;
    const img = new Image();
    img.decoding = "async";
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const N = 32;
        const cv = document.createElement("canvas");
        cv.width = cv.height = N;
        const cx = cv.getContext("2d", { willReadFrequently: true });
        if (!cx) return;
        cx.drawImage(img, 0, 0, N, N);
        const v = dominant(cx.getImageData(0, 0, N, N).data, N);
        cache.set(src, v);
        if (live) setTint(v);
      } catch {
        /* a cross-origin image without CORS: keep the plain surface */
      }
    };
    img.src = src;
    return () => { live = false; };
  }, [src]);
  return tint;
}

/** Strongest hue in the image, weighted by chroma; falls back to the bottom fifth's average when the photo is near grey */
function dominant(d: Uint8ClampedArray, N: number) {
  const B = 12;
  const w = new Float64Array(B), R = new Float64Array(B), G = new Float64Array(B), Bl = new Float64Array(B);
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn;
    if (c < 28 || mx < 40) continue; // grey, white or near-black pixels say nothing about the photo's colour
    let h = mx === r ? ((g - b) / c) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4;
    if (h < 0) h += 6;
    const y = Math.floor(i / 4 / N);
    const k = c * c * (1 + (y / N) * 0.6); // vivid pixels count far more; lower rows a little more
    const bin = Math.floor((h / 6) * B) % B;
    w[bin] += k; R[bin] += r * k; G[bin] += g * k; Bl[bin] += b * k;
  }
  let best = -1, top = 0;
  for (let j = 0; j < B; j++) {
    const sum = w[j] + 0.5 * (w[(j + 1) % B] + w[(j + B - 1) % B]); // a hue straddling two bins still wins
    if (sum > top) { top = sum; best = j; }
  }
  if (best >= 0 && w[best] > 0 && top > N * N * 40) {
    return `rgb(${Math.round(R[best] / w[best])} ${Math.round(G[best] / w[best])} ${Math.round(Bl[best] / w[best])})`;
  }
  const rows = Math.ceil(N / 5), from = (N - rows) * N * 4;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = from; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
  return `rgb(${Math.round(r / n)} ${Math.round(g / n)} ${Math.round(b / n)})`;
}
