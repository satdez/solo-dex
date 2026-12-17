"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { Camera, Clock, Smile } from "lucide-react";
import { CLOSED, POSTED, STAGE, earnedAt, num, type Challenge } from "@/lib/data";
import { Card, Instagram, cx } from "./ui";
import { Status } from "./flow";
import { useMediaTint } from "./media-tint";

const timeLeft = (c: Challenge) => (CLOSED.includes(c.stage) ? "Ended" : c.daysLeft === 0 ? "Ends tonight" : `${c.daysLeft} day${c.daysLeft === 1 ? "" : "s"} left`);

/** Challenge card: cover, time left, title, then formats, or where you are once you've joined. Every card is the
    same size: the cover and the strip under it have fixed heights; long titles are cut short, never wrapped. */
export function ChallengeCard({ c, compact }: { c: Challenge; compact?: boolean }) {
  // the cover dissolves into its own bottom-edge colour, then into the card (vivid.css .v-media)
  const tint = useMediaTint(c.cover);
  const st = STAGE[c.stage];
  const earned = POSTED.includes(c.stage) ? earnedAt(c) : 0;
  return (
    <Link href={`/campaign/${c.id}`} className="block transition-transform duration-150 ease-out active:scale-[.985]">
      <Card className="v-media overflow-hidden" style={tint ? ({ "--media": tint } as CSSProperties) : undefined}>
        <div className={cx("v-media__img relative overflow-hidden", compact ? "h-[112px]" : "h-[128px]")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.cover} alt="" className={cx("size-full object-cover", CLOSED.includes(c.stage) && "saturate-[.35]")} />
          <span className="absolute top-3 right-3 z-[1] flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[13px] font-semibold text-white backdrop-blur-md">
            <Clock size={14} /> {c.early ? `Yours early, others get it ${c.early}` : timeLeft(c)}
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.logo} alt="" className="absolute bottom-3 left-3 z-[1] size-9 rounded-full bg-white object-contain p-1 ring-2 ring-white/40" />
        </div>
        <div className="v-media__body flex h-[84px] items-center gap-3 pl-4">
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
          {/* the number is the information; boosted is a dot of colour */}
          <div className="shrink-0 pr-4 text-right">
            {/* boosted takes the label's place, so the strip keeps its height */}
            {c.wasPayout && !earned ? (
              <div className="j-spark inline-flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: "var(--v-on-hue)" }} aria-label={`Boosted from ₹${num(c.wasPayout)}`}>
                <span className="v-dot" /> Boosted
              </div>
            ) : <div className="meta">{earned ? "Earned" : "Earn up to"}</div>}
            <div className="v-display mt-1 text-[22px] leading-none font-semibold tracking-[-0.02em] tnum">₹{num(earned || c.maxPayout)}</div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
