"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ArrowUpRight, Bell, ChevronRight, type LucideIcon, MapPin, ShieldAlert, UserRound, Wallet } from "@/components/icons";
import { useIconSrc } from "@/lib/neon-icon";
import { SwoopArrow } from "@/components/swoop-arrow";
import { Scroll, TAB_SPACE } from "@/components/chrome";
import { ChallengeCard } from "@/components/challenge-card";
import { Empty, Obj } from "@/components/flow";
import { toast } from "@/components/kit";
import { Enter, useFirstVisit } from "@/components/motion";
import { PitchRow } from "@/components/pitch-card";
import { ProfileRing } from "@/components/profile-ring";
import { Wormhole } from "@/components/wormhole";
import { Avatar, Card, Hero, SectionTitle, SeeAll, SoftButton } from "@/components/ui";
import { CLOSED, HOME_CHALLENGES, PITCH_BRANDS, STAGE, num } from "@/lib/data";
import { useChallenges, useDemo, type Demo } from "@/lib/demo";
import { SoloCoinWordmark } from "@/components/solo-logo";
import { SHEET_TAB_OVERLAP, SheetTab } from "@/components/sheet-tab";
import { CoinRing } from "@/components/coin-ring";
import { labAppUrl } from "@/vivid/app-switcher.js";
import { HyperlocalBadge } from "@/components/hyperlocal-badge";
import { LiveBolt } from "@/components/live-bolt";
import "@/app/pitch-band.css";
import { SoloSignoff } from "@/components/solo-signoff";
import { useScratch } from "@/components/scratch";
import { RewardRoom, useSealed } from "@/components/reward-room";
import { useV } from "@/lib/variant";
import { HomeB } from "@/components/b/home-b";

const rank = (id: string) => { const i = HOME_CHALLENGES.indexOf(id); return i < 0 ? HOME_CHALLENGES.length : i; };

export default function Home() {
  return useV() === "b" ? <HomeB /> : <HomeA />;
}

function HomeA() {
  const icon = useIconSrc(); // neon in dark mode, studio in light (lib/neon-icon.ts)
  const first = useFirstVisit("home");
  const [stage, setStage] = useState(0);
  // the stage rotates on its own; a finger on the banner holds the current slide, like stories
  const [held, setHeld] = useState(false);
  const demo = useDemo();
  const scratch = useScratch();
  const sealed = useSealed();
  const all = useChallenges();
  const STAGES = stagesFor(demo);
  const slide = STAGES[stage];
  const live = demo.challengesOn ? all.filter((c) => (HOME_CHALLENGES.includes(c.id) || (STAGE[c.stage].group && STAGE[c.stage].group !== "done")) && !CLOSED.includes(c.stage)).sort((a, b) => rank(a.id) - rank(b.id)) : [];
  const todo = needsYou(demo, all);
  const boostOn = demo.boostHours ? all.find((c) => c.boosted && c.stage === "open") : undefined;
  return (
    <>
      <Scroll bottom={TAB_SPACE}>
        {/* The top stage. Kept to about a third of the first screen so live challenges start above the fold's
            halfway line: header, the withdrawable balance, and Withdraw. Nothing else. */}
        <div>
          <Hero onPointerDown={() => setHeld(true)} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} onPointerLeave={() => setHeld(false)} className={`v-aura-bleed stage-banner ${slide.theme === "paper" ? "stage-paper" : slide.theme === "hole" ? "stage-hole" : ""}`} style={{ paddingBottom: SHEET_TAB_OVERLAP + 16, "--aura-k": 0, "--bleed-fade": "0px" } as CSSProperties}>
            {/* the banner's colour: one layer per theme, cross-faded when the slide changes (under the grain) */}
            {STAGES.filter((x) => x.theme !== "dark").map((x) => (
              <div key={x.id} className={`stage-bg stage-bg-${x.theme}`} style={{ opacity: x.id === slide.id ? 1 : 0 }} aria-hidden>
                {x.theme === "hole" && <Wormhole on={x.id === slide.id} />}
              </div>
            ))}
            <div style={{ paddingTop: "var(--safe-top)" }} />
            {/* above the artwork: the coins pass behind the avatar */}
            <div className="relative z-[1]"><HomeHeader avatar={demo.avatar} unread={demo.notifs.some((n) => n.unread)} /></div>
            <div className="relative mt-5 px-5">
              {/* the slide's artwork, right of the copy */}
              <div className="pointer-events-none absolute -top-3 right-3 size-[148px]" data-hole aria-hidden>
                <div key={slide.id} className="stage-swap size-full">
                  {slide.asset === "coin" ? <CoinRing /> : slide.asset === "hyperlocal" ? <HyperlocalBadge /> : slide.asset === "ring" ? (
                    <ProfileRing avatar={demo.avatar} pct={demo.profileDone} />
                  ) : <span className="grid size-full place-items-center"><Obj obj={slide.obj} icon={slide.icon} size={112} /></span>}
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

        
        {/* the content sheet starts here, its edge rising into a tab over the first section title */}
        <SheetTab aside={STAGES.length > 1 ? <StageBars stages={STAGES} value={stage} onChange={setStage} paused={held} light={slide.theme === "paper"} /> : undefined}>
          <h2 className="flex items-center gap-2.5 text-[18px] font-semibold tracking-[-0.01em]">{!todo.length && live.length > 0 && <LiveBolt />}{todo.length ? "Needs you" : "Live challenges"}</h2>
        </SheetTab>
        {todo.length > 0 && (
          <>
            <div className="flex flex-col gap-3 px-5">
              {todo.map((t) => <ActionCard key={t.title} {...t} />)}
            </div>
            <SectionTitle><span className="flex items-center gap-2.5"><LiveBolt />Live challenges</span></SectionTitle>
          </>
        )}
        {live.length === 0 ? (
          <Empty obj="challenge" title="No live challenges right now" body="New ones drop every Monday. Pitch to a brand while you wait." action={<SoftButton onClick={() => toast("We'll tell you when they drop")}>Tell me when they drop</SoftButton>} />
        ) : (
          <div className="flex flex-col gap-3 px-5">
            {boostOn && <ActionCard obj="boost" title={`Boost running: ${demo.boostHours} hours left`} body={`Send your ${boostOn.title} draft to use it`} href={`/campaign/${boostOn.id}`} />}
            {live.map((c, i) => (
              <Enter key={c.id} i={i} on={first}><ChallengeCard c={c} /></Enter>
            ))}
            <Link href="/challenges" className="btn-soft v-soft w-full">See all challenges <ArrowUpRight size={18} /></Link>
          </div>
        )}

        {/* the cut closes the challenges; the room opens below it with its own heading */}
        <div className="rr-lid-t pt-4" aria-hidden />
        {/* every card in it is a scratch card: prizes in gold, your own prices in silver, then the next one, locked */}
        <RewardRoom onChoose={scratch.open} onHow={scratch.how}
          title={<span className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={icon("barter-deal")} alt="" width={30} height={30} draggable={false} className="-ml-1" />
            {sealed ? `${sealed} card${sealed > 1 ? "s" : ""} to scratch` : "Your rewards"}
          </span>}
          action={<SeeAll href="/rewards" label="See all rewards" />} />
        {/* the sheet below the room's window: brands to pitch to, on their own ground */}
        <div className="rr-lid-b pb-band">
        <section className="pb-brands">
          {/* two captains shake on the Peace of Münster: a detail of Van der Helst's painting, 1648 (Rijksmuseum SK-C-2, public domain) */}
          <Link href="/pitch" className="pb-head" aria-label="Pitch to brands: see all brands">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span className="pb-art" aria-hidden><img src="/pitch-handshake.webp" alt="" draggable={false} /></span>
            <h2 className="v-display relative text-[34px] leading-[1.02]">Pitch to<br />brands</h2>
          </Link>
          <div className="flex flex-col gap-2.5 px-5">
            {PITCH_BRANDS.slice(0, 4).map((b) => <PitchRow key={b.id} b={b} />)}
            <Link href="/pitch" className="btn-soft v-soft mt-1.5 w-full">See more <ArrowUpRight size={18} /></Link>
          </div>
        </section>
        <div className="flex items-center justify-center gap-2 py-8 text-[13px] text-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={icon("calendar")} alt="" width={24} height={24} className="-my-1" /> New challenges drop every Monday
        </div>
        {/* the solo sign-off closes the page */}
        <div className="-mt-6"><SoloSignoff bleed={TAB_SPACE} /></div>
        </div>
      </Scroll>
      {scratch.overlay}
      <div className="tab-fade pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[140px]" />
    </>
  );
}

/* ── What's waiting on you: a post to add, a fix, a payout that bounced ── */
type Todo = { obj: string; title: string; body: string; href: string };
function needsYou(d: Demo, all: ReturnType<typeof useChallenges>): Todo[] {
  const jobs: Todo[] = all.filter((c) => STAGE[c.stage].group === "action").map((c) => ({
    obj: c.stage === "approved" ? "post-live" : "submission",
    title: { approved: "Draft approved. Time to post", changes: "Your draft needs changes", "link-rejected": "Your post needs a fix", removed: "We can't find your post" }[c.stage as string] ?? STAGE[c.stage].label,
    body: c.title,
    href: `/campaign/${c.id}`,
  }));
  const failed = d.txs.find((t) => t.state === "failed" && t.date === "Today");
  if (failed) jobs.push({ obj: "withdraw", title: `₹${num(failed.amount)} didn't reach your bank`, body: "It's back in your wallet. See why", href: "/payout" });
  return jobs;
}

function ActionCard({ obj, title, body, href }: Todo) {
  return (
    <Link href={href}>
      <Card className="flex items-center gap-3.5 p-4">
        <Obj obj={obj} size={40} />
        <span className="min-w-0 flex-1">
          <span className="block text-[16px] leading-snug font-semibold">{title}</span>
          <span className="mt-0.5 block truncate text-[13px] text-muted">{body}</span>
        </span>
        <ChevronRight size={18} className="text-muted" />
      </Card>
    </Link>
  );
}

/* ── The stage's slides: the top section shows one thing at a time, picked from the micro menu on the sheet edge ── */
// each slide owns the whole banner: its colour (theme), its artwork and its copy. Switching slides swaps all of it.
// line: a one-line headline in place of the big figure. app: href is another lab app's id, opened on its own port.
type Slide = { id: string; icon: LucideIcon; menu: string; theme: "dark" | "glow" | "violet" | "paper" | "hole"; asset: "coin" | "hyperlocal" | "ring" | "obj"; obj?: string; label: string; big?: string; line?: string; sub: string; cta: string; href: string; app?: boolean };
// promotes Hyperlocal: one line, one action, with Hyperlocal's own poster as the artwork
const HYPERLOCAL: Slide = { id: "hyperlocal", icon: MapPin, menu: "Hyperlocal", theme: "paper", asset: "hyperlocal", label: "Hyperlocal", line: "Post nearby. Get treats & cash.", sub: "", cta: "Participate", href: "hyperlocal", app: true };

/** The first slide follows your situation: money once you've earned, your profile before that, your account if it's held up. */
function stagesFor(d: Demo): Slide[] {
  const first: Slide =
    d.account === "review" ? { id: "review", icon: UserRound, menu: "Account", theme: "dark", asset: "obj", obj: "in-review", label: "Account in review", line: "We're checking your profile", sub: "Usually a few hours", cta: "See status", href: "/onboarding" }
    : d.account === "blocked" ? { id: "blocked", icon: ShieldAlert, menu: "Account", theme: "dark", asset: "obj", label: "Account blocked", line: "You can't join challenges", sub: "You can still withdraw", cta: "Get help", href: "/help" }
    : d.earned === 0 ? { id: "profile", icon: UserRound, menu: "Profile", theme: "hole", asset: "ring", label: `Profile ${d.profileDone}% done`, line: "Finish it so you can get paid", sub: "Add KYC and a UPI ID", cta: "Continue", href: "/payout/kyc" }
    // momentum only; lifetime earnings live on Payout and Profile
    : { id: "cash", icon: Wallet, menu: "Balance", theme: "glow", asset: "coin", label: "Ready to withdraw", big: `₹${num(d.balance)}`, sub: d.week ? `+₹${num(d.week)} this week` : "", cta: "Withdraw", href: "/payout?withdraw=1" };
  return [first, HYPERLOCAL];
}

function StagePanel({ s }: { s: Slide }) {
  return (
    <div className="stage-swap flex h-full flex-col">
      <div className="text-[13px] font-semibold text-muted">{s.label}</div>
      {s.line ? (
        <div className="v-display mt-1 max-w-[190px] text-[22px] leading-[1.05] font-semibold tracking-[-0.03em]">{s.line}</div>
      ) : (
        <div className={`v-display mt-1 text-[44px] leading-[.95] font-semibold tracking-[-0.045em] tnum `} data-text={s.big}>{s.big}</div>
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

/** Story-style progress on the sheet edge, right of the "Live challenges" tab: one slim bar per slide. The current one
 *  fills over SLIDE_MS, then the stage moves on (the bar's own CSS animation is the timer, so pausing it pauses
 *  everything). Bars stay slim however many slides there are; each one is a tap target to jump to its slide. */
// light: the banner behind it is white (paper slide), so the bars go ink instead of white
const SLIDE_MS = 5000;
function StageBars({ stages, value, onChange, paused, light = false }: { stages: Slide[]; value: number; onChange: (i: number) => void; paused: boolean; light?: boolean }) {
  return (
    <div role="tablist" aria-label="Top section" className={`stage-bars ${light ? "stage-bars-ink" : ""}`} style={{ "--slide-ms": `${SLIDE_MS}ms`, "--n": stages.length } as CSSProperties}>
      {stages.map((s, i) => (
        <button key={s.id} role="tab" aria-selected={i === value} aria-label={`${s.menu}, ${i + 1} of ${stages.length}`} onClick={() => onChange(i)}
          className="stage-bar" data-state={i < value ? "done" : i === value ? "on" : "next"}>
          <i>
            {/* keyed to the slide, so the fill restarts whenever this bar becomes current */}
            {i === value && <b key={value} style={{ animationPlayState: paused ? "paused" : "running" }} onAnimationEnd={() => onChange((value + 1) % stages.length)} />}
          </i>
        </button>
      ))}
    </div>
  );
}

/** Wordmark left, the bell and you on the right, tucked under the status bar. */
function HomeHeader({ avatar, unread }: { avatar: string; unread: boolean }) {
  return (
    <div className="flex items-center justify-between px-5">
      {/* the Solo wordmark in white, its "o" the bolt coin; tap to toss it */}
      <span className="solo-wm-white inline-flex"><SoloCoinWordmark height={24} tapOnly /></span>
      <div className="flex items-center gap-2">
        <Link href="/notifications" aria-label={unread ? "Notifications, new" : "Notifications"} className="relative grid size-[38px] place-items-center rounded-full">
          <Bell size={20} strokeWidth={2} />
          {unread && <span className="absolute top-[8px] right-[9px] size-2 rounded-full bg-[var(--v-pink)] shadow-[0_0_0_2px_#141416]" />}
        </Link>
        <Link href="/profile" aria-label="Profile"><Avatar src={avatar} size={34} ring /></Link>
      </div>
    </div>
  );
}
