"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ArrowUpRight } from "@/components/icons";
import { ME, leaderboardFor, myRank, type BoardRow, type Challenge } from "@/lib/data";
import { cx } from "./ui";

/** Vivid leaderboard: your standing, a glass podium for the top three, then a clean ranked list from #4. */
export function LeaderboardVivid({ c }: { c: Challenge }) {
  const board = leaderboardFor(c);
  const me = myRank(c);
  const [first, second, third, ...rest] = board;
  const ranked = me.position !== null;

  return (
    <div className="pt-5">
      {/* you */}
      <div className="lbv-me lbv-in mx-5 flex items-center gap-3 p-3.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={ME.avatar} alt="" className="size-11 shrink-0 rounded-full object-cover" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-semibold">@{ME.handle}</div>
          <div className="mt-0.5 text-[12px] text-muted">
            {ranked ? <><span className="tnum">{me.views}</span> views</> : "Your post joins the board once it's live"}
          </div>
        </div>
        {ranked ? (
          <div className="text-right">
            <div className="v-display text-[28px] leading-none tnum">#{me.position}</div>
            <button onClick={() => window.open(`https://instagram.com/${ME.handle}`, "_blank", "noopener")} className="mt-1 inline-flex items-center gap-0.5 text-[12px] font-semibold text-muted">View post <ArrowUpRight size={12} /></button>
          </div>
        ) : (
          <span className="rounded-full px-2.5 py-1 text-[12px] font-semibold text-muted lbv-chip">Not ranked</span>
        )}
      </div>

      {/* podium */}
      <div className="mt-7 flex items-end justify-center px-5">
        <Step p={second} place={2} />
        <Step p={first} place={1} />
        <Step p={third} place={3} />
      </div>

      {/* everyone else */}
      <ol className="mt-5 px-5">
        {rest.map((p, i) => (
          <li key={p.handle} className="lbv-row lbv-in flex items-center gap-3 py-3" style={{ animationDelay: `${720 + i * 60}ms` }}>
            <span className="w-6 text-[14px] font-semibold text-muted tnum">{i + 4}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.avatar} alt="" className="size-9 shrink-0 rounded-full object-cover" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[15px] font-semibold">{p.handle}</div>
            </div>
            <span className="text-[15px] font-semibold tnum">{p.views} <span className="text-[12px] font-normal text-muted">views</span></span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const STEP_H = { 1: 112, 2: 84, 3: 66 } as const;
const LID = 20; // depth of the top face as seen from above
// rise order: bronze, silver, then gold last for the reveal
const RISE = { 3: 60, 2: 170, 1: 300 } as const;
// the top's back edge, as a share of the width: all three lean toward one vanishing point above #1
const BACK = { 1: [0.08, 0.92], 2: [0.15, 1], 3: [0, 0.85] } as const;

type Pt = [number, number];
/** A closed polygon with each corner rounded by its own radius (quadratic through the vertex). */
function rounded(pts: Pt[], radii: number[]) {
  const n = pts.length;
  let d = "";
  pts.forEach((p, i) => {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const r = Math.min(radii[i], la / 2, lb / 2);
    const s0: Pt = [p[0] + ((a[0] - p[0]) / la) * r, p[1] + ((a[1] - p[1]) / la) * r];
    const s1: Pt = [p[0] + ((b[0] - p[0]) / lb) * r, p[1] + ((b[1] - p[1]) / lb) * r];
    d += `${i ? "L" : "M"} ${s0[0].toFixed(2)} ${s0[1].toFixed(2)} Q ${p[0]} ${p[1]} ${s1[0].toFixed(2)} ${s1[1].toFixed(2)} `;
  });
  return d + "Z";
}

/** One podium block as a single outline: top face in perspective and front face share one smooth rounded edge,
 *  lit by a single soft highlight along the front edge. Drawn at the block's real width, so corners stay round. */
function Block({ place, height }: { place: 1 | 2 | 3; height: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);
  const id = useId().replace(/:/g, "");
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.offsetWidth));
    ro.observe(el);
    setW(el.offsetWidth);
    return () => ro.disconnect();
  }, []);
  const H = LID + height;
  const [a, b] = BACK[place];
  const shape = w ? rounded([[a * w, 0], [b * w, 0], [w, LID], [w, H], [0, H], [0, LID]], [6, 6, 12, 0, 0, 12]) : "";
  return (
    <div ref={ref} className="absolute inset-0">
      {w > 0 && (
        <svg width={w} height={H} className="block" aria-hidden>
          <defs>
            <linearGradient id={`f${id}`} gradientUnits="userSpaceOnUse" x1="0" y1={LID} x2="0" y2={H}>
              <stop offset="0" className="lbv-face-0" /><stop offset=".8" className="lbv-face-1" /><stop offset="1" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`l${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={LID}>
              <stop offset="0" className="lbv-lid-0" /><stop offset="1" className="lbv-lid-1" />
            </linearGradient>
            <linearGradient id={`e${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={w} y2="0">
              <stop offset="0" stopOpacity="0" className="lbv-edge" /><stop offset=".12" className="lbv-edge" />
              <stop offset=".88" className="lbv-edge" /><stop offset="1" stopOpacity="0" className="lbv-edge" />
            </linearGradient>
            <clipPath id={`c${id}`}><rect x="0" y="0" width={w} height={LID} /></clipPath>
          </defs>
          <path d={shape} fill={`url(#f${id})`} />
          <path d={shape} fill={`url(#l${id})`} clipPath={`url(#c${id})`} />
          <line x1="2" y1={LID + 0.5} x2={w - 2} y2={LID + 0.5} stroke={`url(#e${id})`} strokeWidth="1" />
        </svg>
      )}
    </div>
  );
}

/** A podium step: a 3D block that rises out of the floor when the tab opens, then its creator drops in on top. */
function Step({ p, place }: { p: BoardRow; place: 1 | 2 | 3 }) {
  const d = RISE[place];
  return (
    <div className={cx("lbv-step flex min-w-0 flex-1 flex-col items-center", `lbv-${place}`)}>
      <div className="lbv-who flex w-full flex-col items-center" style={{ animationDelay: `${d + 380}ms` }}>
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.avatar} alt="" className={cx("lbv-avatar rounded-full object-cover", place === 1 ? "size-16" : "size-13")} />
          <span className="lbv-medal">{place}</span>
        </div>
        <div className="mt-2.5 w-full truncate px-1 text-center text-[13px] font-semibold">{p.handle}</div>
      </div>
      <div className="lbv-pit mt-2 w-full" style={{ height: STEP_H[place] + LID }}>
        <div className="lbv-block" style={{ height: STEP_H[place] + LID, animationDelay: `${d}ms` }}>
          <Block place={place} height={STEP_H[place]} />
          <span className="relative flex flex-col items-center" style={{ marginTop: LID + 12 }}>
            <span className="lbv-amt tnum">{p.views}</span>
            <span className="mt-1 text-[11px] text-muted">views</span>
          </span>
        </div>
      </div>
    </div>
  );
}
