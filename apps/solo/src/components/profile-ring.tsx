"use client";

import { useId } from "react";
import "@/app/stage-coin.css";

/** Home stage asset for the Profile slide: your avatar inside a glossy progress ring that is the completion figure,
    with the missing steps floating on the empty part of the ring. Same box and light as the coin on the Balance slide. */
const C = 74; // centre of the 148 box
const R = 60; // ring radius
const STROKE = 5;

const at = (deg: number, r = R) => {
  const a = (deg * Math.PI) / 180;
  return { x: C + r * Math.sin(a), y: C - r * Math.cos(a) };
};

export function ProfileRing({ avatar, pct, missing }: { avatar: string; pct: number; missing: string[] }) {
  const u = useId().replace(/:/g, "");
  const len = 2 * Math.PI * R;
  const end = at((pct / 100) * 360);
  // the missing steps sit on the empty arc, spread evenly across it
  const free = 360 - (pct / 100) * 360;
  const chips = missing.map((m, i) => ({ m, ...at((pct / 100) * 360 + (free * (i + 1)) / (missing.length + 1)) }));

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
          <filter id={`pg-${u}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        {/* glass track: the part still to do */}
        <circle cx={C} cy={C} r={R} fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth={STROKE} />
        <circle cx={C} cy={C} r={R - STROKE / 2 - 0.5} fill="none" stroke="#fff" strokeOpacity=".1" strokeWidth=".75" />
        {/* the done part: soft bloom under a crisp arc, drawn in from 12 o'clock */}
        <g transform={`rotate(-90 ${C} ${C})`}>
          <circle className="profile-ring-arc" cx={C} cy={C} r={R} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth={STROKE + 4} strokeLinecap="round" filter={`url(#pg-${u})`}
            style={{ strokeDasharray: len, ["--off" as string]: len * (1 - pct / 100), ["--len" as string]: len }} />
          <circle className="profile-ring-arc" cx={C} cy={C} r={R} fill="none" stroke={`url(#pa-${u})`} strokeWidth={STROKE} strokeLinecap="round"
            style={{ strokeDasharray: len, ["--off" as string]: len * (1 - pct / 100), ["--len" as string]: len }} />
        </g>
        {/* where you are: a glowing bead at the arc's end */}
        <g className="profile-ring-bead">
          <circle cx={end.x} cy={end.y} r="7" fill="#fff" opacity=".35" filter={`url(#pg-${u})`} />
          <circle cx={end.x} cy={end.y} r="3.2" fill="#fff" />
        </g>
      </svg>

      {/* you */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={avatar} alt="" className="absolute top-1/2 left-1/2 size-[92px] -translate-x-1/2 -translate-y-1/2 rounded-full object-cover shadow-[0_10px_24px_rgb(0_0_0/.35),inset_0_0_0_1px_rgb(255_255_255/.2)]" />

      {/* the steps still missing, floating on the empty arc */}
      {chips.map((c, i) => (
        <span
          key={c.m}
          className="profile-ring-chip absolute inline-flex h-[22px] items-center gap-0.5 rounded-full px-2 text-[10px] font-semibold whitespace-nowrap text-white"
          style={{ left: `${(c.x / 148) * 100}%`, top: `${(c.y / 148) * 100}%`, animationDelay: `${i * -1.6}s` }}
        >
          + {c.m}
        </span>
      ))}
    </div>
  );
}
