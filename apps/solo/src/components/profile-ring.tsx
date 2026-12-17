"use client";

import { useId } from "react";
import "@/app/stage-coin.css";

/** Home stage asset for the Profile slide: your avatar inside a plain progress ring that is the completion figure.
    No glow: it sits in the dark of the wormhole. */
const C = 74; // centre of the 148 box
const R = 47; // ring radius
const STROKE = 4;

export function ProfileRing({ avatar, pct }: { avatar: string; pct: number }) {
  const u = useId().replace(/:/g, "");
  const len = 2 * Math.PI * R;

  return (
    <div className="pointer-events-none relative size-full" aria-hidden>
      <svg viewBox="0 0 148 148" className="absolute inset-0 size-full overflow-visible">
        <defs>
          {/* lit from the top left, like the ripples and the sheet edge */}
          <linearGradient id={`pa-${u}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".6" stopColor="#fff" stopOpacity=".88" />
            <stop offset="1" stopColor="#e4dcff" stopOpacity=".75" />
          </linearGradient>
        </defs>
        {/* glass track: the part still to do */}
        <circle cx={C} cy={C} r={R} fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth={STROKE} />
        <circle cx={C} cy={C} r={R - STROKE / 2 - 0.5} fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth=".75" />
        {/* the done part: a crisp arc, drawn in from 12 o'clock */}
        <g transform={`rotate(-90 ${C} ${C})`}>
          <circle className="profile-ring-arc" cx={C} cy={C} r={R} fill="none" stroke={`url(#pa-${u})`} strokeWidth={STROKE} strokeLinecap="round"
            style={{ strokeDasharray: len, ["--off" as string]: len * (1 - pct / 100), ["--len" as string]: len }} />
        </g>
      </svg>

      {/* you */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={avatar} alt="" className="absolute top-1/2 left-1/2 size-[72px] -translate-x-1/2 -translate-y-1/2 rounded-full object-cover shadow-[0_10px_24px_rgb(0_0_0/.35),inset_0_0_0_1px_rgb(255_255_255/.2)]" />
    </div>
  );
}
