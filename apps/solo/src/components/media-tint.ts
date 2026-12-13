"use client";

import { useEffect, useState } from "react";

/**
 * The average colour of an image's bottom edge, as "rgb(r g b)", for blending a photo into the card under it
 * (vivid.css .v-media). Read once per image from a 24×24 downscale and cached, so a list of cards costs a few
 * tiny canvas reads, once. Undefined until the image loads (the card falls back to its plain surface).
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
        const N = 24;
        const cv = document.createElement("canvas");
        cv.width = cv.height = N;
        const cx = cv.getContext("2d", { willReadFrequently: true });
        if (!cx) return;
        cx.drawImage(img, 0, 0, N, N);
        // bottom fifth of the image: the edge that meets the card
        const rows = Math.ceil(N / 5);
        const d = cx.getImageData(0, N - rows, N, rows).data;
        let r = 0, g = 0, b = 0;
        for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
        const n = d.length / 4;
        const v = `rgb(${Math.round(r / n)} ${Math.round(g / n)} ${Math.round(b / n)})`;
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
