"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUp, Camera, Clock, Smile } from "lucide-react";
import type { Challenge } from "@/lib/data";
import { num } from "@/lib/data";
import { Card, Coin, Instagram, cx } from "./ui";
import { useMediaTint } from "./media-tint";

/** Live challenge card (Figma: Home → Live challenges). Cover, days-left pill, title, format chips, max payout. */
export function ChallengeCard({ c, compact }: { c: Challenge; compact?: boolean }) {
  // Vivid: the cover dissolves into its own bottom-edge colour, then into the card (vivid.css .v-media)
  const tint = useMediaTint(c.cover);
  return (
    <Link href={`/campaign/${c.id}`} className="block transition-transform duration-150 ease-out active:scale-[.985]">
      <Card className="v-media overflow-hidden" style={tint ? ({ "--media": tint } as CSSProperties) : undefined}>
        <div className={cx("v-media__img relative overflow-hidden", compact ? "h-[120px]" : "h-[150px]")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.cover} alt="" className="size-full object-cover" />
          <div className="classic-only absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <span className="absolute top-3 right-3 z-[1] flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[13px] font-semibold text-white backdrop-blur-md">
            <Clock size={14} /> {c.daysLeft} days left
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.logo} alt="" className="absolute bottom-3 left-3 z-[1] size-9 rounded-full bg-white object-contain p-1 ring-2 ring-white/40" />
        </div>
        <div className="v-media__body flex items-center gap-3 py-4 pl-4">
          <div className="min-w-0 flex-1">
            <div className="line-clamp-2 text-[17px] leading-snug font-semibold">{c.title}</div>
            <div className="mt-2.5 flex gap-1.5">
              {c.formats.map((f) => (
                <span key={f} className="chip v-chip !h-7 !px-2.5 !text-[12px]">
                  {f.includes("instagram") ? <Instagram size={12} /> : f.includes("face") ? <Smile size={12} /> : <Camera size={12} />} {f}
                </span>
              ))}
            </div>
          </div>
          <span className="classic-only">
            <PayoutTag c={c} />
          </span>
          {/* Vivid: the number is the information; boosted is a dot of colour, not a pink slab */}
          <div className="vivid-only shrink-0 pr-4 text-right">
            <div className="meta">Earn up to</div>
            <div className="v-display mt-0.5 text-[22px] leading-none font-semibold tracking-[-0.02em] tnum">₹{num(c.maxPayout)}</div>
            {c.wasPayout && (
              <div className="j-spark mt-1.5 inline-flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: "var(--v-on-hue)" }}>
                <span className="v-dot" /> Boosted from ₹{num(c.wasPayout)}
              </div>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
}

/** The pink "Your max payout" block, flush to the card's right edge. */
export function PayoutTag({ c }: { c: Challenge }) {
  return (
    <div className={cx("payout-tag relative flex shrink-0 flex-col items-end py-2 pr-3 pl-4", c.wasPayout ? "boosted j-spark" : "j-brand")}>
      <span className="payout-label absolute -top-2.5 left-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold">Your max payout</span>
      {c.wasPayout && <span className="text-[12px] line-through opacity-70">{num(c.wasPayout)}</span>}
      <span className="flex items-center gap-1.5 text-[22px] font-semibold tnum">
        <span className="payout-arrow grid size-5 place-items-center rounded-full">
          <ArrowUp size={12} strokeWidth={3} />
        </span>
        ₹{num(c.maxPayout)}
      </span>
    </div>
  );
}

export function CoinAmount({ n, size = 18, className }: { n: number; size?: number; className?: string }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 tnum", className)}>
      <Coin size={size} />
      {num(n)}
    </span>
  );
}
