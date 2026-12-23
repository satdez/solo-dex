"use client";

import { Camera, CircleDashed, Gift, Megaphone, MessageCircle, Users, Zap, type LucideIcon } from "@/components/icons";
import Link from "next/link";
import type { CSSProperties } from "react";
import { COLLAB_TONE, type PitchBrand } from "@/lib/data";
import { useDemo } from "@/lib/demo";
import { useMediaTint } from "./media-tint";
import { Card, Instagram } from "./ui";
import { PayoutSticker } from "./challenge-card";
import { useV } from "@/lib/variant";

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
  const isB = useV() === "b";
  if (isB) return <PitchCardB b={b} href={href} chat={chat} tint={tint} />;
  const { icon: Icon, hue, pays } = TYPE[b.type];
  const pill = "flex shrink-0 items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[13px] font-semibold text-white backdrop-blur-md";
  return (
    <Link href={href} className="block transition-transform duration-150 ease-out active:scale-[.985]">
      <Card className="v-media pitch-big overflow-hidden" style={tint ? ({ "--media": tint } as CSSProperties) : undefined}>
        <div className="v-media__img relative h-[164px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.cover} alt="" className="size-full object-cover" />
          {/* one row along the top, as on challenge cards: the brand and where the chat stands on the left, the deal type on the right */}
          <div className="absolute inset-x-3 top-3 z-[1] flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.logo} alt="" className="size-9 shrink-0 logo-disc rounded-full bg-white object-contain p-1 ring-2 ring-white/40" />
              {chat && <span className={pill}><span className="size-[7px] rounded-full" style={{ background: DOT[COLLAB_TONE[chat.status]] }} /> {short(chat.status)}</span>}
            </span>
            <span className={pill}><Icon size={14} style={{ color: hue }} /> {b.type}</span>
          </div>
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

/**
 * Variation B's pitch card: the same frame as a challenge card (112px photo, two lines, payout sticker), so the app has
 * one card. It keeps only what decides "do I pitch?": who (logo, name), what they're after (one line), what you get
 * (the sticker), and, once you're talking, where it stands (the chip on the photo). The deal type is in the sticker
 * ("Pays", "You get"); what to make, follower minimums and the rules live in the brand page, and in the chat's
 * Collab details drawer once you're in.
 */
function PitchCardB({ b, href, chat, tint }: { b: PitchBrand; href: string; chat: ReturnType<typeof useWay>["chat"]; tint?: string }) {
  const value = b.rate === "Apply" ? "Your rate" : b.rate;
  const label = b.type === "Barter deal" ? "You get" : b.rate === "Apply" ? "Open collab" : "Pays";
  return (
    <Link href={href} className="block transition-transform duration-150 ease-out active:scale-[.985]">
      <Card className="v-media overflow-hidden" style={tint ? ({ "--media": tint } as CSSProperties) : undefined}>
        <div className="v-media__img relative h-[112px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.cover} alt="" className="size-full object-cover" />
          <div className="absolute inset-x-3 top-3 z-[1] flex items-center justify-between gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.logo} alt="" className="size-8 shrink-0 logo-disc rounded-full bg-white object-contain p-1 ring-2 ring-white/40" />
            {chat && (
              <span className="flex min-w-0 items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[12px] font-semibold text-white backdrop-blur-md">
                <span className="size-[7px] shrink-0 rounded-full" style={{ background: DOT[COLLAB_TONE[chat.status]] }} /> <span className="truncate">{short(chat.status)}</span>
              </span>
            )}
          </div>
        </div>
        <div className="v-media__body flex h-[64px] items-center gap-3 pl-4">
          <div className="min-w-0 flex-1">
            <div className="b-cc-title truncate">{b.brand}</div>
            <div className="b-cc-meta mt-1 truncate">{b.wants}</div>
          </div>
          <PayoutSticker label={label} value={value} />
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
        <img src={b.logo} alt="" className="absolute bottom-2.5 left-2.5 size-9 logo-disc rounded-full bg-white object-contain p-1" />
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
