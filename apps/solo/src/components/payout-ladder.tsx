"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Check } from "@/components/icons";
import { MilestoneIcon } from "./milestone-icons";
import { CLOSED, POSTED, earnedAt, num, reachedMilestones, short, type Challenge } from "@/lib/data";
import { cx } from "./ui";

/** Milestones as one vertical ladder of payouts: goal on the left, your running total on the right.
 *  One continuous rail runs through the nodes and fills to where you actually are, partway between steps. */
export function PayoutLadder({ c }: { c: Challenge }) {
  const reached = reachedMilestones(c);
  const next = c.milestones[reached];
  const live = POSTED.includes(c.stage);
  const goal = (m: Challenge["milestones"][number]) => (m.views === 0 ? "Post approved" : `${m.label} views`);
  const toGo = next && next.views > 0 ? next.views - c.currentViews : 0;

  // how far between the last reached node and the next one (views grow ~10x per step, so a log scale)
  const prevViews = reached > 0 ? c.milestones[reached - 1].views : 0;
  const frac = next && next.views > 0 && live
    ? Math.max(0, Math.min(1, (Math.log1p(c.currentViews) - Math.log1p(prevViews)) / (Math.log1p(next.views) - Math.log1p(prevViews))))
    : 0;

  const list = useRef<HTMLOListElement>(null);
  const [rail, setRail] = useState<{ top: number; len: number; fill: number } | null>(null);
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const ys = [...el.querySelectorAll<HTMLElement>(".pl-node")].map((n) => {
        const r = n.getBoundingClientRect();
        return r.top - box.top + r.height / 2;
      });
      if (ys.length < 2) return;
      const top = ys[0];
      const len = ys[ys.length - 1] - top;
      let end = top;
      if (reached >= ys.length) end = ys[ys.length - 1];
      else if (reached > 0) end = ys[reached - 1] + (ys[reached] - ys[reached - 1]) * frac;
      setRail({ top, len, fill: end - top });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [reached, frac]);

  return (
    <div className="px-5">
      {/* the one question: what do I get next, and for what. The only serif number here. */}
      <div className="pl-ladder-next">
        <div className="text-[12px] font-semibold tracking-[.02em] text-muted uppercase">{CLOSED.includes(c.stage) ? (live ? "Final payout" : "Top payout") : next ? "Next payout" : "All milestones reached"}</div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="v-display text-[30px] leading-none tnum">₹{num(CLOSED.includes(c.stage) ? (live ? earnedAt(c) : c.maxPayout) : next ? next.reward : c.maxPayout)}</span>
          {next && !CLOSED.includes(c.stage) && (
            <span className="text-[14px] text-muted">
              {next.views === 0 ? "when your post is approved" : `at ${next.label} views${live && toGo > 0 ? ` · ${short(toGo)} to go` : ""}`}
            </span>
          )}
        </div>
        {/* what's already yours, and when it lands (was a separate card; the ladder now carries it) */}
        {live && !CLOSED.includes(c.stage) && earnedAt(c) > 0 && (
          <div className="mt-2.5 text-[13px] text-muted">
            Earned so far <span className="font-semibold text-ink tnum">₹{num(earnedAt(c))}</span> · paid within 7 days of the challenge ending
          </div>
        )}
      </div>

      <ol ref={list} className="pl-ladder mt-4">
        {rail && (
          <>
            <span aria-hidden className="pl-rail" style={{ top: rail.top, height: rail.len }} />
            <span aria-hidden className="pl-fill" style={{ top: rail.top, height: rail.fill }} />
            {reached > 0 && reached < c.milestones.length && frac > 0 && (
              <span aria-hidden className="pl-head" style={{ top: rail.top + rail.fill }} />
            )}
          </>
        )}
        {c.milestones.map((m, i) => {
          const state = i < reached ? "done" : i === reached ? "next" : "later";
          return (
            <li key={m.label} className={cx("pl-row", `pl-${state}`)} style={{ animationDelay: `${i * 45}ms` }}>
              {/* the milestone's icon is the bullet on the rail; once reached it becomes a plain check */}
              <span className="pl-node" aria-hidden>
                {state === "done" ? <Check size={16} strokeWidth={3} /> : <MilestoneIcon views={m.views} size={16} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">{goal(m)}</span>
                {state === "next" && m.views > 0 && live && toGo > 0 && (
                  <span className="block text-[12px] text-muted tnum">{num(toGo)} views to go</span>
                )}
              </span>
              <span className="pl-amt tnum">₹{num(m.reward)}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
