"use client";

import { Camera, CircleDashed, Gift, Megaphone, MessageCircle, Users, Zap, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { COLLAB_TONE, type PitchBrand } from "@/lib/data";
import { useDemo } from "@/lib/demo";
import { useMediaTint } from "./media-tint";
import { Card, Instagram, cx } from "./ui";

const TYPE: Record<string, { icon: LucideIcon; hue: string; pays: string }> = {
  "Paid collab": { icon: Zap, hue: "var(--v-sun)", pays: "Pays" },
  "Barter deal": { icon: Gift, hue: "var(--v-pink)", pays: "You get" },
  "Open collab": { icon: Megaphone, hue: "var(--v-cyan)", pays: "Pays" },
};

// on the dark pill in both modes, so always the bright hues
const DOT = { good: "var(--v-lime)", warn: "var(--v-sun)", next: "#a48cff", bad: "#ff6b6b", muted: "#a6a6ab" };
/** "collab pending approval" -> "Pending approval": the card already says it's a collab */
const short = (s: string) => { const x = s.replace(/^collab /, "").replace("in-review", "in review"); return x[0].toUpperCase() + x.slice(1); };

/**
 * A brand you can pitch to, as big as a challenge card and built the same way: cover, kind of deal, who, what they want,
 * what they'd like you to make, and what it pays. Once you're talking, where that stands sits on the cover, and it opens the chat.
 */
export function PitchCard({ b }: { b: PitchBrand }) {
  const tint = useMediaTint(b.cover);
  const { href, chat } = useWay(b);
  const { icon: Icon, hue, pays } = TYPE[b.type];
  const pill = "absolute top-3 z-[1] flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[13px] font-semibold text-white backdrop-blur-md";
  return (
    <Link href={href} className="block transition-transform duration-150 ease-out active:scale-[.985]">
      <Card className="v-media pitch-big overflow-hidden" style={tint ? ({ "--media": tint } as CSSProperties) : undefined}>
        <div className="v-media__img relative h-[164px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.cover} alt="" className="size-full object-cover" />
          {chat && <span className={cx(pill, "left-3")}><span className="size-[7px] rounded-full" style={{ background: DOT[COLLAB_TONE[chat.status]] }} /> {short(chat.status)}</span>}
          <span className={cx(pill, "right-3")}><Icon size={14} style={{ color: hue }} /> {b.type}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.logo} alt="" className="absolute bottom-3 left-3 z-[1] size-11 rounded-full bg-white object-contain p-1.5 ring-2 ring-white/40" />
        </div>
        <div className="v-media__body px-4 pt-1 pb-4">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0 truncate text-[19px] leading-[1.2] font-semibold tracking-[-0.01em]">{b.brand}</div>
            <div className="shrink-0 text-right">
              <div className="meta">{pays}</div>
              <div className="v-display mt-1 text-[22px] leading-none font-semibold tracking-[-0.02em] tnum">{b.rate === "Apply" ? "Your rate" : b.rate}</div>
            </div>
          </div>
          <p className="mt-2 truncate text-[14px] text-muted">{b.wants}</p>
          <div className="mt-3.5 flex gap-1.5 overflow-hidden">
            {b.makes.map((m) => <span key={m} className="chip v-chip !h-7 !px-2.5 !text-[12px]">{/photo/.test(m) ? <Camera size={12} /> : /stor/.test(m) ? <CircleDashed size={12} /> : <Instagram size={12} />} {m}</span>)}
            <span className="chip v-chip !h-7 !px-2.5 !text-[12px]"><Users size={12} /> {b.followers === "Any size" ? b.followers : `${b.followers} followers`}</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}

/** The same brand as a full-width row (Home): photo at left melting into the card, who and what, then what it pays. */
export function PitchRow({ b }: { b: PitchBrand }) {
  const { href, chat } = useWay(b);
  return (
    <Link href={href} className="block">
      <Card className="pb-row overflow-hidden">
        <span className="pb-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.cover} alt="" />
        </span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={b.logo} alt="" className="absolute bottom-2.5 left-2.5 size-9 rounded-full bg-white object-contain p-1" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[16px] font-semibold">{b.brand}</span>
          <span className="mt-1 block truncate text-[13px] text-muted">{b.type}</span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-[15px] font-semibold tnum">{b.rate}</span>
          {chat && <span className="mt-1 flex items-center justify-end gap-1 text-[13px] text-muted"><MessageCircle size={13} strokeWidth={2.2} /> In chat</span>}
        </span>
      </Card>
    </Link>
  );
}

function useWay(b: PitchBrand) {
  const chat = useDemo().collabs.find((c) => c.id === b.id);
  return { chat, href: chat ? `/submissions/${b.id}` : `/pitch/${b.id}` };
}
