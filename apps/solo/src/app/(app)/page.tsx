"use client";

import { useIconSrc } from "@/lib/neon-icon";
import Link from "next/link";
import { Info, MapPin, UserRound, Wallet, Zap, type LucideIcon } from "lucide-react";
import { SwoopArrow } from "@/components/swoop-arrow";
import { Scroll, TAB_SPACE } from "@/components/chrome";
import { ChallengeCard } from "@/components/challenge-card";
import { Enter, useFirstVisit } from "@/components/motion";
import { Avatar, Card, Hero, SectionTitle } from "@/components/ui";
import { CHALLENGES, ME, PITCH_BRANDS, num } from "@/lib/data";
import { SoloCoinWordmark } from "@/components/solo-logo";
import { SHEET_TAB_OVERLAP, SheetTab } from "@/components/sheet-tab";
import { StageCoin } from "@/components/stage-coin";
import { labAppUrl } from "@/vivid/app-switcher.js";
import { HyperlocalBadge } from "@/components/hyperlocal-badge";
import { SoloSignoff } from "@/components/solo-signoff";
import { useMediaTint } from "@/components/media-tint";
import { useState, type CSSProperties } from "react";

/** The Home stage's artwork (right of the balance). null = show the placeholder outline. */
const STAGE_ASSET: string | null = null;

export default function Home() {
  const icon = useIconSrc(); // neon in dark mode, studio in light (lib/neon-icon.ts)
  const first = useFirstVisit("home");
  const [stage, setStage] = useState(0);
  const [allBrands, setAllBrands] = useState(false);
  const slide = STAGES[stage];
  return (
    <>
      <Scroll bottom={TAB_SPACE}>
        {/* Classic: header on the page */}
        <div className="classic-only">
          <div style={{ paddingTop: "var(--safe-top)" }} />
          <HomeHeader />
        </div>

        {/* Classic: the "Complete your profile" carousel card (Figma Home 8) */}
        <div className="classic-only px-5 pt-5">
          <div className="card relative flex h-[146px] overflow-hidden">
            <div className="relative w-[110px] shrink-0 overflow-hidden bg-brand">
              <div className="absolute top-1/2 -right-[70px] size-[150px] -translate-y-1/2 rounded-full bg-[#131313]" />
              <div className="absolute top-1/2 -right-[40px] size-[90px] -translate-y-1/2 rounded-full border-[14px] border-brand/30" />
              <UserRound className="absolute top-1/2 left-3 -translate-y-1/2 text-[#131313]" size={22} />
            </div>
            <div className="flex flex-col justify-center gap-1 px-5">
              <div className="text-[20px] leading-tight font-semibold">
                Complete your <span className="text-brand">profile</span>
              </div>
              <div className="text-[12px] text-muted">and participate in challenges</div>
              <Link href="/profile" className="mt-3 w-fit border-b border-ink pb-1 text-[12px] font-semibold">
                Calculate earning potential →
              </Link>
            </div>
          </div>
          <div className="mt-3 flex justify-center gap-1.5">
            <span className="h-1.5 w-5 rounded-full bg-ink" />
            <span className="size-1.5 rounded-full bg-faint" />
          </div>
        </div>

        {/* Vivid: the top stage. Kept to about a third of the first screen so live challenges start above the fold's
            halfway line: header, the withdrawable balance, and Withdraw. Nothing else. */}
        <div className="vivid-only">
          <Hero className={`v-aura-bleed ${slide.theme === "paper" ? "stage-paper" : ""}`} style={{ paddingBottom: SHEET_TAB_OVERLAP + 16, "--aura-k": 0, "--bleed-fade": "0px" } as CSSProperties}>
            {/* the banner's colour: one layer per theme, cross-faded when the slide changes (under the grain) */}
            {STAGES.filter((x) => x.theme !== "dark").map((x) => (
              <div key={x.id} className={`stage-bg stage-bg-${x.theme}`} style={{ opacity: x.id === slide.id ? 1 : 0 }} aria-hidden />
            ))}
            <div style={{ paddingTop: "var(--safe-top)" }} />
            <HomeHeader compact />
            <div className="relative mt-5 px-5">
              {/* the slide's artwork, right of the copy. STAGE_ASSET overrides the cash slide's coin with a real image */}
              <div className="pointer-events-none absolute -top-3 right-3 size-[148px]" aria-hidden>
                <div key={slide.id} className="stage-swap size-full">
                  {slide.asset === "coin" ? (
                    STAGE_ASSET ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={STAGE_ASSET} alt="" className="size-full object-contain" />
                    ) : (
                      <StageCoin />
                    )
                  ) : slide.asset === "hyperlocal" ? (
                    <HyperlocalBadge />
                  ) : (
                    <div className="grid size-full place-items-center rounded-[28px] border border-dashed border-white/35 text-[11px] font-semibold tracking-wide text-white/60 uppercase">
                      Asset
                    </div>
                  )}
                </div>
              </div>
              {/* every slide's copy sits in the same grid cell (the others invisible), so the banner keeps one height when
                  you switch. The Hyperlocal line is kept to two lines so it's no taller than the balance slide, which
                  leaves no empty band above Withdraw */}
              <div className="grid">
                {STAGES.map((x) => {
                  const on = x.id === slide.id;
                  return (
                    <div key={`${x.id}-${on}`} className={`[grid-area:1/1] ${on ? "" : "invisible"}`} aria-hidden={!on} inert={!on}>
                      <StagePanel s={x} />
                    </div>
                  );
                })}
              </div>
            </div>
          </Hero>
        </div>

        <div className="classic-only">
          <SectionTitle>Live challenges</SectionTitle>
        </div>
        {/* Vivid: the content sheet starts here, its edge rising into a tab over the first section title */}
        <div className="vivid-only">
          <SheetTab aside={<StageMenu value={stage} onChange={setStage} light={slide.theme === "paper"} />}>
            <h2 className="text-[18px] font-semibold tracking-[-0.01em]">Live challenges</h2>
          </SheetTab>
        </div>
        <div className="flex flex-col gap-3 px-5">
          {CHALLENGES.filter((c) => c.stage !== "ended").map((c, i) => (
            <Enter key={c.id} i={i} on={first}>
              <ChallengeCard c={c} />
            </Enter>
          ))}
        </div>

        <SectionTitle action={allBrands ? "Show less" : "See all"} onAction={() => setAllBrands((v) => !v)}>
          Pitch to brands{" "}
          <span className="vivid-only ml-1.5 inline-flex items-center gap-1.5 align-middle text-[13px] font-semibold text-muted">
            <span className="v-dot" /> 3 want you
          </span>
        </SectionTitle>
        {/* See all: the row opens into a grid of every brand */}
        <div key={String(allBrands)} className={allBrands ? "v-fade grid grid-cols-2 gap-3 px-5 pb-2" : "no-scrollbar flex gap-3 overflow-x-auto px-5 pb-2"}>
          {PITCH_BRANDS.map((b) => (
            <PitchCard key={b.id} b={b} full={allBrands} />
          ))}
        </div>

        <div className="flex items-center justify-center gap-2 py-8 text-[13px] text-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={icon("calendar")} alt="" width={24} height={24} className="-my-1" /> New challenges drop every Monday
        </div>
        {/* Vivid: the solo sign-off closes the page */}
        <div className="vivid-only -mt-6"><SoloSignoff bleed={TAB_SPACE} /></div>
      </Scroll>
      <div className="tab-fade pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[140px]" />
    </>
  );
}

/* ── The stage's slides: the top section shows one thing at a time, picked from the micro menu on the sheet edge ── */
// each slide owns the whole banner: its colour (theme), its artwork and its copy. Switching slides swaps all of it.
// line: a one-line headline in place of the big figure (promo slides). app: href is another lab app's id, opened on its own port.
type Slide = { id: string; icon: LucideIcon; menu: string; theme: "dark" | "glow" | "violet" | "paper"; asset: "coin" | "hyperlocal" | null; label: string; big?: string; line?: string; sub: string; cta: string; href: string; app?: boolean };
const STAGES: Slide[] = [
  // momentum only; lifetime earnings live on Payout and Profile
  { id: "cash", icon: Wallet, menu: "Balance", theme: "glow", asset: "coin", label: "Ready to withdraw", big: `₹${num(ME.balance)}`, sub: "+₹4,200 this week", cta: "Withdraw", href: "/payout?withdraw=1" },
  // promotes Hyperlocal: one line, one action, with Hyperlocal's own poster as the artwork
  { id: "hyperlocal", icon: MapPin, menu: "Hyperlocal", theme: "paper", asset: "hyperlocal", label: "Hyperlocal", line: "Post nearby. Get treats & cash.", sub: "", cta: "Participate", href: "hyperlocal", app: true },
];

function StagePanel({ s }: { s: Slide }) {
  return (
    <div className="stage-swap flex h-full flex-col">
      <div className="text-[13px] font-semibold text-muted">{s.label}</div>
      {s.line ? (
        <div className="v-display mt-1 max-w-[190px] text-[22px] leading-[1.05] font-semibold tracking-[-0.03em]">{s.line}</div>
      ) : (
        <div className={`v-display mt-1 text-[44px] leading-[.95] font-semibold tracking-[-0.045em] tnum ${s.id === "cash" ? "metal-text" : ""}`} data-text={s.big}>{s.big}</div>
      )}
      {s.sub && <div className="mt-2 max-w-[190px] truncate text-[12px] text-muted tnum">{s.sub}</div>}
      {/* the slide's one action, under it on the left, pinned to the bottom so it sits in the same place on every slide */}
      <div className="mt-auto pt-4">
        {s.app ? (
          <a href="#" onClick={(e) => { e.preventDefault(); window.location.href = labAppUrl(s.href); }} className="btn btn-sm v-jelly relative !h-8 !px-3.5 !text-[13px]">
            {s.cta} <SwoopArrow head width={11} />
          </a>
        ) : (
          <Link href={s.href} className="btn btn-sm v-jelly relative !h-8 !px-3.5 !text-[13px]">
            {s.cta} <SwoopArrow head width={11} />
          </Link>
        )}
      </div>
    </div>
  );
}

/** Tiny segmented menu on the stage, right of the "Live challenges" tab: switches what the top section shows. */
// light: the banner behind it is white (paper slide), so the pills go ink instead of white
function StageMenu({ value, onChange, light = false }: { value: number; onChange: (i: number) => void; light?: boolean }) {
  return (
    <div role="tablist" aria-label="Top section" className="flex gap-1.5">
      {STAGES.map((s, i) => {
        const on = i === value;
        return (
          <button
            key={s.id}
            role="tab"
            aria-selected={on}
            aria-label={s.menu}
            onClick={() => onChange(i)}
            className={`stage-menu-btn relative grid h-[22px] w-[34px] place-items-center rounded-full transition-[background-color,color,box-shadow] duration-200 ${light ? (on ? "bg-[#0c0c0d] text-white" : "bg-black/[.05] text-black/55 shadow-[inset_0_0_0_1px_rgb(0_0_0/.12)]") : on ? "bg-white text-[#0c0c0d]" : "bg-white/[.07] text-white/60 shadow-[inset_0_0_0_1px_rgb(255_255_255/.12)]"}`}
          >
            <s.icon size={12} strokeWidth={2.2} />
          </button>
        );
      })}
    </div>
  );
}

/** Avatar → profile, plus the quick chips. In Vivid it sits on the balance aura, with the chip left and the avatar right. */
// compact (Vivid stage): tucked right under the status bar, smaller avatar
function HomeHeader({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex items-center justify-between px-5 ${compact ? "pt-0" : "pt-3"} [[data-theme=vivid]_&]:flex-row-reverse`}>
      <Link href="/profile" aria-label="Profile">
        <Avatar src={ME.avatar} size={compact ? 34 : 44} ring />
      </Link>
      <div className="flex gap-2">
        {/* Vivid drops "How solo works": the top stage keeps only what you act on */}
        <span className="classic-only chip v-chip !h-8 !text-[12px]">
          How solo works <Info size={13} />
        </span>
        <Link href="/profile" className="classic-only btn-soft v-soft j-spark boost-chip !h-8 !rounded-full !px-3 !text-[12px]">
          <Zap size={13} fill="currentColor" /> earn extra cash
        </Link>
        {/* Vivid: just the Solo wordmark, in white, its "o" the bolt coin that tosses (from SCK); tap to toss it again */}
        <span className="vivid-only solo-wm-white inline-flex">
          <SoloCoinWordmark height={24} tapOnly />
        </span>
      </div>
    </div>
  );
}

/** Pitch to brands: in Vivid the cover dissolves into the card, like the challenge cards (vivid.css .v-media). */
function PitchCard({ b, full }: { b: (typeof PITCH_BRANDS)[number]; full?: boolean }) {
  const tint = useMediaTint(b.cover);
  return (
    // each brand opens its own chat
    <Link href={`/submissions/${b.id}`} className={full ? "min-w-0" : "w-[220px] shrink-0"}>
      <Card hue={b.hue} className="v-media overflow-hidden" style={tint ? ({ "--media": tint } as CSSProperties) : undefined}>
        <div className="v-media__img relative h-[110px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.cover} alt="" className="size-full object-cover" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.logo} alt="" className="absolute bottom-2 left-2 z-[1] size-8 rounded-full bg-white object-contain p-1" />
        </div>
        <div className="v-media__body p-3">
          <div className="text-[15px] font-semibold">{b.brand}</div>
          <div className="mt-1 flex items-center justify-between text-[12px] text-muted">
            <span>{b.type}</span>
            <span className="font-semibold text-ink">{b.rate}</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
