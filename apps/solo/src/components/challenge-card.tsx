"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUp, Camera, Clock, Smile } from "@/components/icons";
import { CLOSED, POSTED, STAGE, earnedAt, num, type Challenge } from "@/lib/data";
import { Card, Instagram, cx } from "./ui";
import { Status } from "./flow";
import { useMediaTint } from "./media-tint";
import { useV } from "@/lib/variant";

const timeLeft = (c: Challenge) => (CLOSED.includes(c.stage) ? "Ended" : c.daysLeft === 0 ? "Ends tonight" : `${c.daysLeft} day${c.daysLeft === 1 ? "" : "s"} left`);

/** Challenge card: cover, time left, title, then formats, or where you are once you've joined. Every card is the
    same size: the cover and the strip under it have fixed heights; long titles are cut short, never wrapped. */
export function ChallengeCard({ c, compact }: { c: Challenge; compact?: boolean }) {
  // the cover dissolves into its own bottom-edge colour, then into the card (vivid.css .v-media)
  const tint = useMediaTint(c.cover);
  const st = STAGE[c.stage];
  const earned = POSTED.includes(c.stage) ? earnedAt(c) : 0;
  const b = useV() === "b";
  // the brand is on the logo, so B's title is the campaign's own name
  const name = c.title.includes(" · ") ? c.title.split(" · ").slice(1).join(" · ") : c.title;
  const face = c.formats.includes("no face") ? "No face" : c.formats.includes("face") ? "Face on camera" : c.formats[0];
  return (
    <Link href={`/campaign/${c.id}`} className="block transition-transform duration-150 ease-out active:scale-[.985]">
      <Card className="v-media overflow-hidden" style={tint ? ({ "--media": tint } as CSSProperties) : undefined}>
        <div className={cx("v-media__img relative overflow-hidden", b ? "h-[112px]" : compact ? "h-[112px]" : "h-[128px]")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.cover} alt="" className={cx("size-full object-cover", CLOSED.includes(c.stage) && "saturate-[.35]")} />
          {/* one row along the top: who it's for, and how long is left. The cover's lower half stays clear for the picture */}
          <div className="absolute inset-x-3 top-3 z-[1] flex items-center justify-between gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.logo} alt="" className={cx("shrink-0 logo-disc rounded-full bg-white object-contain p-1 ring-2 ring-white/40", b ? "size-8" : "size-9")} />
            <span className={cx("flex min-w-0 items-center gap-1.5 rounded-full bg-black/55 font-semibold text-white backdrop-blur-md", b ? "px-2.5 py-1 text-[12px]" : "px-3 py-1.5 text-[13px]")}>
              <Clock size={b ? 13 : 14} className="shrink-0" /> <span className="truncate">{c.early ? `Yours early, others get it ${c.early}` : timeLeft(c)}</span>
            </span>
          </div>
        </div>
        <div className={cx("v-media__body flex items-center gap-3 pl-4", b ? "h-[64px]" : "h-[84px]")}>
          {b ? (
            /* B: two lines. The campaign's name (the logo already says the brand), then the one fact that changes what
               you'd make: whether you show your face, or once you've joined, where your draft stands */
            <div className="min-w-0 flex-1">
              <div className="b-cc-title truncate">{name}</div>
              <div className="b-cc-meta mt-1 flex min-w-0 items-center gap-1.5">
                {st.group ? <span className={cx("b-cc-stage inline-flex shrink-0 items-center gap-1.5", `tn-${st.tone}`)}><span className="tn-dot" />{st.label}</span>
                  : <span className="shrink-0">{face}</span>}
              </div>
            </div>
          ) : (
          <div className="min-w-0 flex-1">
            <div className="truncate text-[17px] leading-snug font-semibold">{c.title}</div>
            {st.group ? (
              <Status tone={st.tone} className="mt-2 h-7">{st.label}</Status>
            ) : (
              <div className="mt-2 flex gap-1.5 overflow-hidden">
                {c.formats.map((f) => (
                  <span key={f} className="chip v-chip !h-7 !px-2.5 !text-[12px]">
                    {f.includes("instagram") ? <Instagram size={12} /> : f.includes("face") ? <Smile size={12} /> : <Camera size={12} />} {f}
                  </span>
                ))}
              </div>
            )}
          </div>
          )}
          {/* Variation B: the payout is a paper sticker stuck on the card, one corner peeling (docs/variation-b-rationale.md) */}
          {b ? (
            <PayoutSticker label={earned ? "Earned" : c.wasPayout ? "Boosted" : "Earn up to"} value={`₹${num(earned || c.maxPayout)}`} boost={!earned && !!c.wasPayout} />
          ) : (
          /* the number is the information; boosted is a dot of colour */
          <div className="shrink-0 pr-4 text-right">
            {/* boosted takes the label's place, so the strip keeps its height */}
            {c.wasPayout && !earned ? (
              <div className="j-spark inline-flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: "var(--v-on-hue)" }} aria-label={`Boosted from ₹${num(c.wasPayout)}`}>
                <span className="v-dot" /> Boosted
              </div>
            ) : <div className="meta">{earned ? "Earned" : "Earn up to"}</div>}
            <div className="v-display mt-1 text-[22px] leading-none font-semibold tracking-[-0.02em] tnum">₹{num(earned || c.maxPayout)}</div>
          </div>
          )}
        </div>
      </Card>
    </Link>
  );
}

/** Variation B's payout sticker: wraps the card's right edge, bottom-left corner peeling. "Boosted" is green with an up arrow. */
export function PayoutSticker({ label, value, boost }: { label: string; value: string; boost?: boolean }) {
  return (
    <span className="b-sticker" aria-label={`${boost ? "Boosted to" : label} ${value}`}>
      <span className="b-sticker-in" aria-hidden>
        <span className="b-sticker-label" data-boost={boost ? "" : undefined}>{boost ? <><ArrowUp size={11} strokeWidth={3} /> Boosted</> : label}</span>
        <span className="b-sticker-amt tnum">{value}</span>
      </span>
    </span>
  );
}
