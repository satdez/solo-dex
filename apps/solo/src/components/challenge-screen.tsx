"use client";

import { useIconSrc } from "@/lib/neon-icon";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BellRing, Camera, Check, CheckCircle2, ChevronDown, Download, Link2, Pause, Play, RefreshCw, Share2, Smile, X, Zap } from "@/components/icons";
import { Scroll, usePinnedBack } from "./chrome";
import { goBack } from "@/lib/nav";
import { Button, Card, Instagram, Progress, SoftButton, cx, type Hue } from "./ui";
import { CopyButton } from "./motion";
import { AccIcon, type AccKind } from "./acc-icons";
import { GoldCoin } from "./gold-coin";
import { TimeLeftPill } from "./time-left";
import { PayoutLadder } from "./payout-ladder";
import { AnimatedHourglass } from "./hourglass";
import { LeaderboardVivid } from "./leaderboard";
import { FolderTabs } from "./folder-tabs";
import { SwipePanel } from "./swipe-panel";
import { Empty, Notice, Obj } from "./flow";
import { PixelBar } from "./b/pixel-bar";
import { StageCard, StageLine, StagePath, dueLabel, type StageTone } from "./b/stage-card";
import { useV } from "@/lib/variant";
import { AnimatePresence, InfoSheet, StepList, shareLink, toast } from "./kit";
import "@/app/campaign.css";
import { toggleRemind, useRemind } from "@/lib/remind";
import { BOOST, CLOSED, POSTED, earnedAt, num, reachedMilestones, short, type Challenge } from "@/lib/data";
import { setDemo, setProgress, useChallenge, useDemo, useSceneUi, type Demo } from "@/lib/demo";

const SHEET_H = 168;
type Ui = { tab: "about" | "leaderboard"; sheet: "boost"; video: boolean; emptyBoard: boolean };

export function ChallengeScreen({ id }: { id: string }) {
  const icon = useIconSrc(); // neon in dark mode, studio in light (lib/neon-icon.ts)
  const ui = useSceneUi<Ui>();
  const c = useChallenge(id);
  const demo = useDemo();
  const [tab, setTab] = useState<"about" | "leaderboard">(ui.tab ?? "about");
  const [sheet, setSheet] = useState<"howto" | "boost" | null>(ui.sheet ?? null);
  const share = () => shareLink({ title: c.title, text: `Earn up to ₹${num(c.maxPayout)} on Solo: ${c.title}` });
  // ?tab=leaderboard deep-links the second tab (read here so the page itself stays static)
  useEffect(() => {
    if (new URLSearchParams(location.search).get("tab") === "leaderboard") setTab("leaderboard");
  }, []);
  const closed = CLOSED.includes(c.stage);
  const earned = earnedAt(c);
  const canBoost = c.stage === "open" && !c.opensIn && !c.boosted && demo.boosts > 0 && demo.account === "active";
  return (
    <>
      <Scroll bottom={SHEET_H + 16}>
        {/* the cover carries the payout, the most visible thing on the screen */}
        <div className="cover cmp-cover relative h-[320px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.cover} alt="" className={cx("size-full object-cover", closed && "saturate-[.35]")} />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/5 to-black/85" />
          <div className="absolute inset-x-4 flex items-center justify-between text-white" style={{ top: "calc(var(--safe-top) + 6px)" }}>
            <CoverBack title={c.title} />
            <div className="flex items-center gap-2">
              {c.opensIn ? (
                <span className="cmp-glass flex h-10 items-center rounded-full px-4 text-[13px] font-semibold">Opens in {Math.ceil(c.opensIn / 24)} days</span>
              ) : closed ? (
                <span className="cmp-glass flex h-10 items-center rounded-full px-4 text-[13px] font-semibold">Ended</span>
              ) : c.daysLeft === 0 ? (
                <span className="cmp-days cmp-days-hot flex h-10 items-center rounded-full px-4 text-[13px] font-semibold">Ends tonight</span>
              ) : (
                <TimeLeftPill left={c.daysLeft} total={c.totalDays} className={cx("cmp-days flex h-10 items-center gap-2 rounded-full pr-3.5 pl-3 text-[13px] font-semibold tnum", c.daysLeft <= 3 && "cmp-days-hot")} />
              )}
              <button onClick={share} aria-label="Share" className="cmp-glass grid size-10 place-items-center rounded-full"><Share2 size={17} /></button>
            </div>
          </div>
          <div className="absolute inset-x-5 bottom-5 text-white">
            <div className="text-[13px] font-semibold text-white/80">{c.stage === "credited" ? "You earned" : "Earn up to"}</div>
            <div className="mt-1 flex items-center gap-2 text-[34px] leading-[.9]">
              <GoldCoin still />
              <span className="v-display cmp-shine tnum" data-text={`₹${num(c.stage === "credited" ? earned : c.maxPayout)}`}>₹{num(c.stage === "credited" ? earned : c.maxPayout)}</span>
            </div>
          </div>
        </div>

        {/* brand, formats, then the title at full width (campaign names are one line, two at most) */}
        <div className="px-5 pt-5">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.logo} alt="" className="size-6 logo-disc rounded-full bg-white object-contain p-[3px]" />
            <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-muted">{c.brand}</span>
            <button onClick={() => setSheet("howto")} className="btn-soft v-soft flex h-8 shrink-0 items-center gap-1.5 rounded-full pr-3 pl-1 text-[12px] font-semibold">
              <span className="grid size-6 place-items-center rounded-full bg-ink text-bg"><Play size={10} fill="currentColor" /></span>
              How to apply
            </button>
          </div>
          <h1 className="mt-2.5 line-clamp-2 text-[23px] leading-[1.18] font-semibold tracking-[-0.02em] text-pretty">{c.title}</h1>
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {c.formats.map((f) => (
              <span key={f} className="chip v-chip !h-7 !px-2.5 !text-[12px]">
                {f.includes("instagram") ? <Instagram size={11} /> : f.includes("face") ? <Smile size={11} /> : <Camera size={11} />} {f}
              </span>
            ))}
            {c.boosted && !closed && (
              <span className="chip v-chip j-spark !h-7 !px-2.5 !text-[12px]"><Zap size={11} fill="currentColor" style={{ color: "var(--v-on-hue)" }} /> Boosted from ₹{num(c.wasPayout!)}</span>
            )}
          </div>

          <StageNotice c={c} demo={demo} earned={earned} />

          {canBoost && (
            <button onClick={() => setSheet("boost")} className="mt-5 block w-full text-left">
              <Card className="flex items-center gap-3.5 p-3.5">
                <Obj obj="boost" size={36} />
                <span className="flex-1">
                  <span className="block text-[15px] font-semibold">Earn 25% more on this</span>
                  <span className="mt-0.5 block text-[13px] text-muted">You have {demo.boosts} cash boost{demo.boosts > 1 && "s"}</span>
                </span>
                <span className="text-[14px] font-semibold">Use one</span>
              </Card>
            </button>
          )}
        </div>

        {/* folder tabs whose open head flows into the content */}
        <div className="ft-scope" data-hue={tab} data-classic>
          <div className="pt-6">
            <FolderTabs classic value={tab} onChange={setTab} tabs={[{ id: "about", label: "About", icon: icon("challenge") }, { id: "leaderboard", label: "Leaderboard", icon: icon("rank") }]} />
          </div>
          <SwipePanel tabs={["about", "leaderboard"]} tab={tab} setTab={setTab}>
            {tab === "about" ? <About c={c} playing={!!ui.video} />
              : c.opensIn ? <Empty obj="rank" title="The board opens with the challenge" body="The first live post takes first place." />
              : ui.emptyBoard ? <Empty obj="rank" title="The board is open" body="Nobody has posted yet. The first live post takes first place." />
              : <LeaderboardVivid c={c} />}
          </SwipePanel>
        </div>
      </Scroll>

      <BottomBar c={c} demo={demo} earned={earned} />

      <AnimatePresence>
        {sheet === "howto" && (
          <InfoSheet key="howto" title="How to apply" onClose={() => setSheet(null)}>
            <StepList steps={[
              { title: "Make your reel", body: "Follow the brief and the do's and don'ts in About. Keep the product in the first 2 seconds." },
              { title: "Submit your draft", body: "Tap Submit content and add your draft. The brand reviews it within 36 hours." },
              { title: "Post and earn", body: `Once approved, post it and link it here. Your payout grows with your views, up to ₹${num(c.maxPayout)}.` },
            ]} />
            <button onClick={() => setSheet(null)} className="btn v-jelly mt-6 w-full">Got it</button>
          </InfoSheet>
        )}
        {sheet === "boost" && (
          <InfoSheet key="boost" title="Boost this challenge" onClose={() => setSheet(null)}>
            <div className="flex items-center gap-4">
              <Obj obj="boost" size={64} />
              <div>
                <div className="text-[13px] text-muted">Earn up to</div>
                <div className="flex items-baseline gap-2">
                  <span className="v-display text-[34px] leading-none tnum">₹{num(Math.round(c.maxPayout * (1 + (c.boosted ? 0 : BOOST))))}</span>
                  <span className="text-[15px] text-muted line-through tnum">₹{num(c.maxPayout)}</span>
                </div>
              </div>
            </div>
            <p className="mt-4 text-[14px] leading-[1.45] text-muted">Every milestone pays 25% more. Send your draft within 48 hours or the boost is used up.</p>
            <Button block className="mt-6" onClick={() => { setProgress(c.id, { boosted: true }); setDemo((d) => ({ boosts: d.boosts - 1, boostHours: 48 })); setSheet(null); toast("Boost is on for 48 hours"); }}>
              <Zap size={17} fill="currentColor" /> Use 1 of {demo.boosts}
            </Button>
            <SoftButton block className="mt-3" onClick={() => setSheet(null)}>Not now</SoftButton>
          </InfoSheet>
        )}
      </AnimatePresence>
    </>
  );
}


/* ───────────── what this stage means for you, and what to do about it ───────────── */

function StageNotice({ c, demo, earned }: { c: Challenge; demo: Demo; earned: number }) {
  const isB = useV() === "b";
  // B: waiting and simple-action stages live in the sticky bar only, so they're never said twice
  if (isB && ["in-review", "link-review", "validating", "approved", "live"].includes(c.stage) && demo.account !== "review" && demo.account !== "blocked") return null;
  // A: the callout. B: the stage card, which adds the journey step, a real deadline, the stage's object and a short
  // second line where the deadline already says the rest (b)
  type Meta = { kicker: string; obj: string; step?: number; due?: number; title?: string; b?: ReactNode };
  const N = (tone: Parameters<typeof Notice>[0]["tone"], title: string, body: ReactNode, action?: ReactNode, m?: Meta) =>
    isB && m ? <StageCard tone={tone} kicker={m.kicker} title={m.title ?? title} body={m.b ?? body} obj={m.obj} step={m.step} due={m.due} action={action} />
      : <Notice tone={tone} title={title} action={action} className="mt-5">{body}</Notice>;
  if (demo.account === "review" && c.stage === "open") return N("warn", "Your account is being checked", "You can join as soon as it's approved, usually within a few hours.", undefined, { kicker: "Account check", obj: "verify-ig" });
  if (demo.account === "blocked" && c.stage === "open") return N("bad", "Your account is blocked", "You can't join challenges right now.", <Link href="/help" className="btn-soft v-soft btn-sm">Get help</Link>, { kicker: "Blocked", obj: "verify-ig" });
  switch (c.stage) {
    case "locked": return N("muted", "Not open to you yet", "This one is for creators with 25,000 followers or more. You have 18,400.", undefined, { kicker: "Locked", obj: "verify-ig", title: "Opens at 25k followers", b: "You're at 18.4k. Keep posting." });
    case "full": return N("muted", "The whole pool is paid out", `All ₹${short(c.pool)} went to creators. New challenges drop every Monday.`, undefined, { kicker: "Pool paid out", obj: "cash-coin", title: `All ₹${short(c.pool)} went to creators`, b: "New challenges drop every Monday." });
    case "in-review": return N("warn", "Your draft is with the brand", "You'll hear back within 36 hours. Please don't post it yet.", undefined, { kicker: "In review", obj: "in-review", step: 1, due: 36, title: `${c.brand} replies by ${dueLabel(36)}`, b: "Hold the post until it's approved." });
    case "changes": return N("bad", `${c.brand} asked for changes`, c.note ?? "“Love the energy. The can shows up at 5 seconds, we need it in the first 3. Please also turn the label to camera.”", undefined, { kicker: "Changes asked", obj: "submission", step: 1 });
    case "rejected": return N("muted", "This draft wasn't picked", c.note ?? "The brand went with a different style this time. It doesn't affect your other challenges.", undefined, { kicker: "Not picked", obj: "submission", step: 1 });
    case "approved": return N("next", "Approved. Post it within 48 hours", "Use the caption and mentions below, then add the link here. Views count from the moment you post.", undefined, { kicker: "Approved", obj: "post-live", step: 2, due: 48, title: `Post by ${dueLabel(48)}`, b: "Use the caption below, then add the link here." });
    case "link-review": return N("warn", "We're checking your post", "It takes up to 4 hours. Views already count.", undefined, { kicker: "Checking your post", obj: "in-review", step: 2, due: 4, title: `Checked by ${dueLabel(4)}`, b: "Your views already count." });
    case "link-rejected": return N("bad", "Your post needs a fix", c.note ?? "The @cocacola_india mention is missing from the caption. Edit the post on Instagram, then send the link again.", undefined, { kicker: "Needs a fix", obj: "post-live", step: 2 });
    case "removed": return N("bad", "We can't find your post", `It looks deleted, archived or private. Put it back within 24 hours to keep your ₹${num(earned)}.`, undefined, { kicker: "Post missing", obj: "post-live", step: 3, due: 24, title: `Restore it by ${dueLabel(24)}`, b: `It looks deleted, archived or private. Your ₹${num(earned)} depends on it.` });
    case "validating": return N("warn", "Checking your views", `The challenge has ended. Once we've confirmed your ${num(c.currentViews)} views, ₹${num(earned)} goes to your wallet. Up to 7 days.`, undefined, { kicker: "Confirming views", obj: "views", step: 3, title: `₹${num(earned)} for ${num(c.currentViews)} views`, b: "Lands in your wallet within 7 days." });
    case "credited": return N("good", `₹${num(earned)} is in your wallet`, `From ${num(c.currentViews)} views.`, <Link href="/payout" className="btn v-jelly btn-sm">Go to Payout</Link>, { kicker: "Paid", obj: "wallet", step: 4 });
    case "ended": return N("muted", "You didn't earn on this one", "Your post wasn't linked before the challenge closed.", undefined, { kicker: "Ended", obj: "calendar" });
    case "missed": return N("muted", "This challenge has ended", "See what creators made on the leaderboard, or pick one that's open.", undefined, { kicker: "Ended", obj: "calendar" });
    default: return null;
  }
}

/** B: the pool as its own section in About (moved off the sticky bar): how much of the brand's money has reached
 *  creators, shown as a heading with the figure and the pixel meter */
function PoolSection({ c }: { c: Challenge }) {
  return useV() === "b" ? (
    <>
      {/* pulled up a touch: geometrically centred between the dividers it read low, so it sits optically centred */}
      <div className="-mt-2 flex items-baseline justify-between px-5">
        <h2 className="text-[18px] font-semibold tracking-[-0.01em]">Paid out so far</h2>
        <span className="flex items-center gap-1.5 text-[14px] font-semibold tnum">
          <span className="inline-flex text-[16px] leading-none self-center"><GoldCoin still /></span>
          ₹{short(c.distributed)} <span className="text-muted">of ₹{short(c.pool)}</span>
        </span>
      </div>
      <div className="px-5"><PixelBar value={c.distributed / c.pool} label="Paid out so far" /></div>
      <div className="my-7 h-px bg-line" />
    </>
  ) : null;
}

/* ───────────── About tab ───────────── */

function About({ c, playing }: { c: Challenge; playing: boolean }) {
  const reached = reachedMilestones(c);
  const ext = c.logo.split(".").pop();
  return (
    <div className="pt-6">
      <div className="flex items-baseline justify-between px-5 pb-4">
        <h2 className="text-[18px] font-semibold tracking-[-0.01em]">Milestones</h2>
        <span className="text-[14px] font-semibold tnum">{reached} <span className="text-muted">of {c.milestones.length} reached</span></span>
      </div>
      <PayoutLadder c={c} />
      <div className="flex items-center gap-2 px-5 pt-3 text-[12px] text-muted">
        <RefreshCw size={13} /> {POSTED.includes(c.stage) ? "Views update every 4 hours · last 2h ago" : "Views update every 4 hours once you post"}
      </div>
      <div className="my-7 h-px bg-line" />
      {!c.opensIn && <PoolSection c={c} />}

      <h2 className="px-5 pb-3 text-[18px] font-semibold tracking-[-0.01em]">Sample video</h2>
      <div className="px-5"><SampleVideo cover={c.cover} start={playing} /></div>

      <Block title="Caption to be used" copy={`${c.caption}\n\n${c.hashtags.join(" ")}`}>
        <p className="text-[15px]">{c.caption}</p>
        <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[15px] font-semibold">{c.hashtags.map((h) => <span key={h}>{h}</span>)}</p>
      </Block>
      <Block title="Mandatory mentions" copy={c.mentions.join(" ")}>
        <p className="flex flex-wrap gap-x-5 text-[15px] font-semibold">{c.mentions.map((h) => <span key={h}>{h}</span>)}</p>
      </Block>

      <h2 className="px-5 pt-8 pb-3 text-[18px] font-semibold tracking-[-0.01em]">Download assets</h2>
      <div className="px-5">
        <a href={c.logo} download={`${c.id}-logo.${ext}`} onClick={() => toast("Logo saved")} className="card v-card flex items-center gap-3.5 p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.logo} alt="" className="size-10 logo-disc rounded-full bg-white object-contain p-1.5" />
          <span className="flex-1"><span className="block text-[15px] font-semibold">Brand logo</span><span className="block text-[13px] text-muted uppercase">{ext}</span></span>
          <Download size={20} />
        </a>
      </div>

      <div className="px-5 pt-8">
        <Accordion kind="about" hue="violet" title="About this challenge" open>
          {c.about.map((a, i) => <Line key={a} i={i} mark={<span className="text-[11px] font-semibold tnum">{i + 1}</span>}>{a}</Line>)}
        </Accordion>
        <Accordion kind="dos" hue="lime" title="Do's">
          {c.dos.map((a, i) => <Line key={a} i={i} tone="do" mark={<Check size={11} strokeWidth={3} />}>{a}</Line>)}
        </Accordion>
        <Accordion kind="donts" hue="pink" title="Don'ts">
          {c.donts.map((a, i) => <Line key={a} i={i} tone="dont" mark={<X size={10} strokeWidth={3} />}>{a}</Line>)}
        </Accordion>
        <Accordion kind="payment" hue="sun" title="Cash payment process">
          {c.payment.map((a, i) => <Line key={a} i={i} mark={<span className="text-[11px] font-semibold tnum">{i + 1}</span>}>{a}</Line>)}
        </Accordion>
        <Accordion kind="brand" hue="cyan" title="About brand">
          <p className="acc-line text-[14px] leading-[1.55] text-muted">{c.aboutBrand}</p>
        </Accordion>
      </div>
    </div>
  );
}

const VIDEO_S = 15;
/** The sample reel. Plays a slow push-in over the cover with a real scrubber until we have the footage. */
function SampleVideo({ cover, start }: { cover: string; start: boolean }) {
  const [on, setOn] = useState(start);
  const [at, setAt] = useState(start ? 5 : 0);
  const el = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (start) el.current?.scrollIntoView({ block: "center" }); }, [start]);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setAt((n) => (n + 0.1 >= VIDEO_S ? 0 : n + 0.1)), 100);
    return () => clearInterval(t);
  }, [on]);
  return (
    <button ref={el} onClick={() => setOn(!on)} aria-label={on ? "Pause sample video" : "Play sample video"} className="relative block h-[420px] w-full overflow-hidden rounded-[var(--r-card)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={cover} alt="" className="size-full object-cover" style={{ transform: `scale(${1 + at / 90})`, transition: "transform 100ms linear" }} />
      <span className={cx("absolute top-1/2 left-1/2 grid size-14 -translate-1/2 place-items-center rounded-full border-2 border-white bg-black/25 text-white backdrop-blur-sm transition-opacity duration-200", on && "opacity-0")}>
        {on ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
      </span>
      <span className="absolute inset-x-4 bottom-4 flex items-center gap-3 text-[12px] font-semibold text-white tnum">
        <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"><span className="block h-full origin-left rounded-full bg-white" style={{ transform: `scaleX(${at / VIDEO_S})` }} /></span>
        0:{String(Math.floor(at)).padStart(2, "0")}
      </span>
    </button>
  );
}

function Block({ title, copy, children }: { title: string; copy?: string; children: ReactNode }) {
  return (
    <>
      <h2 className="px-5 pt-8 pb-3 text-[18px] font-semibold tracking-[-0.01em]">{title}</h2>
      <div className="px-5">
        <div className="dashed v-card relative p-5 pb-12">
          {children}
          {copy && <CopyButton text={copy} className="btn-soft v-soft btn-sm absolute right-2 bottom-2 !h-9 min-w-[88px] !text-[12px]" />}
        </div>
      </div>
    </>
  );
}

function Accordion({ kind, hue, title, open: initial, children }: { kind: AccKind; hue: Hue; title: string; open?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(!!initial);
  // until the first toggle, data-open is left off so the icons don't play their draw on page load
  const [touched, setTouched] = useState(false);
  return (
    <div className={cx("acc-row border-b border-line py-3.5 last:border-b-0", `j-${hue}`, `acc-row-${kind}`)} data-open={touched ? open : undefined}>
      <button
        onClick={() => {
          setTouched(true);
          setOpen(!open);
        }}
        aria-expanded={open}
        className="flex min-h-11 w-full items-center gap-3.5 text-left text-[16px] font-semibold"
      >
        <span className="acc-tile">
          <span className={`acc-mo acc-mo-${kind}`}>
            <AccIcon kind={kind} />
          </span>
        </span>
        <span className="flex-1">{title}</span>
        <ChevronDown size={18} className={cx("v-rotate text-muted transition-transform duration-300", open && "rotate-180")} />
      </button>
      <div className="v-collapse" data-open={open}>
        <div>
          <div className="flex flex-col gap-3 pt-3.5 pb-1 pl-[38px]">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** one point in an accordion: a small hue mark, then the text */
function Line({ i, mark, tone, children }: { i: number; mark: ReactNode; tone?: "do" | "dont"; children: ReactNode }) {
  return (
    <p className="acc-line flex gap-2.5 text-[14px] leading-[1.5]" style={{ ["--i" as string]: i }}>
      {/* Do's / Don'ts read as yes / no: the app's good green and bad red, not the section's palette hue */}
      <span className={cx("acc-mark mt-[2px] grid size-[18px] shrink-0 place-items-center rounded-full text-[var(--j-ink)]", tone && `acc-mark-${tone}`)} style={tone ? undefined : { background: "var(--j)" }}>
        {mark}
      </span>
      <span className="text-ink/90">{children}</span>
    </p>
  );
}

/* ───────────── sticky bar: pool progress + the one action for this stage ───────────── */

/** B: what the sticky bar says once you've joined. Waiting stages have no button (nothing to do) and show the steps. */
type BarStage = { tone: StageTone; obj: string; kicker: string; title: string; due?: number; step: number; wait?: boolean };
function barStage(c: Challenge, earned: number): BarStage | null {
  switch (c.stage) {
    case "in-review": return { tone: "warn", obj: "in-review", kicker: "In review", title: `${c.brand} replies by ${dueLabel(36)}`, due: 36, step: 1, wait: true };
    case "changes": return { tone: "bad", obj: "submission", kicker: "Changes asked", title: "Send a new version", step: 1 };
    case "approved": return { tone: "post", obj: "post-live", kicker: "Approved", title: `Post by ${dueLabel(48)}`, due: 48, step: 2 };
    case "link-review": return { tone: "post", obj: "in-review", kicker: "Checking your post", title: `Checked by ${dueLabel(4)}`, due: 4, step: 2, wait: true };
    case "link-rejected": return { tone: "bad", obj: "post-live", kicker: "Needs a fix", title: "Fix the caption, then resend", step: 2 };
    case "live": return { tone: "good", obj: "views", kicker: "Live", title: `₹${num(earned)} earned so far`, step: 3, wait: true };
    case "removed": return { tone: "bad", obj: "post-live", kicker: "Post missing", title: `Restore it by ${dueLabel(24)}`, due: 24, step: 3 };
    case "validating": return { tone: "good", obj: "views", kicker: "Confirming views", title: `₹${num(earned)} lands within 7 days`, step: 3, wait: true };
    case "credited": return { tone: "good", obj: "wallet", kicker: "Paid", title: `₹${num(earned)} is in your wallet`, step: 4, wait: true };
    default: return null;
  }
}

/** a live countdown to the challenge's end (midnight on its last day): days, hours and minutes while there's a day or
 *  more, then hours, minutes and seconds, so the last day feels urgent */
function EndsIn({ daysLeft }: { daysLeft: number }) {
  const [now, setNow] = useState<number | null>(null);
  const end = useMemo(() => { const d = new Date(); d.setHours(24, 0, 0, 0); return d.getTime() + Math.max(daysLeft - 1, 0) * 864e5; }, [daysLeft]);
  const ms = now == null ? null : Math.max(end - now, 0);
  const lastDay = ms != null && ms < 864e5;
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), lastDay ? 1000 : 20000);
    return () => clearInterval(t);
  }, [lastDay]);
  if (ms == null) return null;
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, sec = Math.floor(ms / 1e3) % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span className={cx("b-ends ml-auto tnum", lastDay && "is-last")}>
      <span className="text-muted">Ends in</span> {d > 0 ? `${d}d ${pad(h)}h ${pad(m)}m` : `${pad(h)}h ${pad(m)}m ${pad(sec)}s`}
    </span>
  );
}

/** Upcoming: nothing to submit yet, so the bar is the wait itself: a big live countdown and one action, Remind me.
 *  At zero it turns into Submit content. */
function SoonBar({ c }: { c: Challenge }) {
  const on = useRemind(c.id);
  const [end, setEnd] = useState(0);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const t0 = Date.now(); setEnd(t0 + (c.opensIn ?? 0) * 36e5); setNow(t0);
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [c.opensIn]);
  const ms = Math.max(0, end - now), s = Math.floor(ms / 1000);
  const parts: [number, string][] = [[Math.floor(s / 86400), "d"], [Math.floor(s / 3600) % 24, "h"], [Math.floor(s / 60) % 60, "m"], [s % 60, "s"]];
  const open = end > 0 && ms === 0;
  return (
    <div className="cmp-bar b-bar-lit tn-next absolute inset-x-0 bottom-0 z-30 rounded-t-[26px] px-5 pt-4 pb-8">
      <span className="b-bar-glow" aria-hidden><i /></span>
      <div className="b-soon-kick">{open ? "Open now" : "Opens in"}</div>
      {!open && (
        <div className="b-soon-clock tnum" role="timer" aria-label={`Opens in ${parts.map(([n, u]) => `${n}${u}`).join(" ")}`}>
          {parts.map(([n, u], i) => (
            <span key={u} className="b-soon-unit" data-dim={i === 3 || undefined}>{end ? String(n).padStart(2, "0") : "--"}<small>{u}</small></span>
          ))}
        </div>
      )}
      <div className="mt-3.5">
        {open ? <Link href={`/campaign/${c.id}/submit`} className="btn b-cta-live tn-next w-full">Submit content <ArrowRight size={18} /></Link>
          : on ? <button onClick={() => { toggleRemind(c.id); toast("Reminder off"); }} className="btn-soft v-soft w-full"><Check size={18} strokeWidth={2.6} /> We&apos;ll ping you when it opens</button>
          : <button onClick={() => { toggleRemind(c.id); toast(`We'll ping you when ${c.brand} opens`); }} className="btn b-cta-live tn-next w-full"><BellRing size={18} /> Remind me</button>}
      </div>
    </div>
  );
}

function BottomBar({ c, demo, earned }: { c: Challenge; demo: Demo; earned: number }) {
  const isB = useV() === "b";
  const submit = `/campaign/${c.id}/submit`;
  const st = isB ? barStage(c, earned) : null;
  // B: a white button lit from inside in the stage's colour (light rising from its foot), instead of the lime jelly
  const cta = isB ? `btn b-cta-live w-full tn-${st?.tone ?? "next"}` : "btn v-jelly j-brand cmp-cta w-full";
  const others = <Link href="/challenges" className="btn-soft v-soft w-full">See open challenges <ArrowUpRight size={18} /></Link>;
  const wait = (t: string) => <StatusBox tone="warn" icon={<AnimatedHourglass size={17} />}>{t}</StatusBox>;
  const action = () => {
    if (c.stage === "open" && demo.account === "review") return wait("Account in review");
    if (c.stage === "open" && demo.account === "blocked") return <StatusBox tone="muted">You can&apos;t join right now</StatusBox>;
    switch (c.stage) {
      case "open": return <Link href={submit} className={cta}>Submit content <ArrowRight size={18} /></Link>;
      case "changes": return <Link href={submit} className={cta}>Send a new version <ArrowRight size={18} /></Link>;
      case "approved": return <Link href={`${submit}?step=link`} className={cta}><Link2 size={18} /> Add post link</Link>;
      case "link-rejected": return <Link href={`${submit}?step=link`} className={cta}><Link2 size={18} /> Send the link again</Link>;
      case "removed": return <button onClick={() => { setProgress(c.id, { stage: "live" }); toast("Found it. You're still earning"); }} className={cta}>It&apos;s back, check again</button>;
      case "in-review": return wait("Draft in review");
      case "link-review": return wait("Post in review");
      case "validating": return wait("Checking your views");
      case "live": return <StatusBox tone="good" icon={<CheckCircle2 size={16} />}>Post is live</StatusBox>;
      case "credited": return <StatusBox tone="good" icon={<CheckCircle2 size={16} />}>Earnings credited</StatusBox>;
      default: return others;
    }
  };
  if (c.opensIn) return <SoonBar c={c} />;
  if (isB) {
    // B: once you've joined, the bar is your stage (the pool no longer changes anything you do); before that, how much
    // is left and for how long, without a bar (docs/variation-b-rationale.md, "Sticky bar on a challenge")
    const left = Math.max(0, c.pool - c.distributed);
    const lit = st ? st.tone : CLOSED.includes(c.stage) ? null : "next";
    return (
      <div className={cx("cmp-bar absolute inset-x-0 bottom-0 z-30 rounded-t-[26px] px-5 pt-3.5 pb-8", lit && `b-bar-lit tn-${lit}`)}>
        {/* the stage's colour rising from the foot of the bar, like light from below the screen; before joining it's the
            Submit button's violet, so every state of the bar carries the same lit edge */}
        {lit && <span className="b-bar-glow" aria-hidden><i /></span>}
        {st ? <StageLine tone={st.tone} kicker={st.kicker} title={st.title} due={st.wait ? undefined : st.due} /> : (
          <div className="flex items-center gap-2 text-[15px] font-semibold tnum">
            <span className="inline-flex text-[24px] leading-none"><GoldCoin still /></span>
            {left > 0 && !CLOSED.includes(c.stage) ? <>₹{short(left)}<span className="text-[13px] font-normal text-muted">left to earn</span><EndsIn daysLeft={c.daysLeft} /></>
              : <>₹{short(c.distributed)}<span className="text-[13px] font-normal text-muted">paid to creators</span></>}
          </div>
        )}
        <div className="mt-3.5">{st?.wait ? <StagePath step={st.step} className="b-steps-bar" /> : action()}</div>
      </div>
    );
  }
  return (
    <div className="cmp-bar absolute inset-x-0 bottom-0 z-30 rounded-t-[26px] px-5 pt-3.5 pb-8">
      <div className="flex items-center gap-2 text-[15px] font-semibold tnum">
        {/* the Solo gold coin, ~18px (it sizes in em) */}
        <span className="inline-flex text-[24px] leading-none"><GoldCoin still /></span>
        ₹{short(c.distributed)} of ₹{short(c.pool)}
        <span className="text-[12px] font-normal text-muted">distributed to creators</span>
      </div>
      <Progress value={(c.distributed / c.pool) * 100} className="cmp-progress mt-3" height={5} lit />
      <div className="mt-4">{action()}</div>
    </div>
  );
}

function StatusBox({ tone, icon, children }: { tone: "warn" | "good" | "muted"; icon?: ReactNode; children: ReactNode }) {
  return (
    <div className={cx("status-box flex h-[52px] items-center justify-center gap-2 rounded-[var(--r-btn)] text-[15px] font-semibold", `tone-${tone}`)}>
      {icon} {children}
    </div>
  );
}

/** Back on the cover; the title joins it once the cover has scrolled away. */
function CoverBack({ title }: { title: string }) {
  const router = useRouter();
  const back = () => goBack(router);
  usePinnedBack(title, back);
  return <button onClick={back} aria-label="Back" className="cmp-glass grid size-10 place-items-center rounded-full"><ArrowLeft size={20} /></button>;
}
