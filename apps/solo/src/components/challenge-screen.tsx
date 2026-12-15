"use client";

import { useIconSrc } from "@/lib/neon-icon";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  Check, Lock, ArrowLeft, ArrowRight, ArrowUpRight, Ban, Camera, CheckCircle2, ChevronDown, Clock, Copy, Download, Hourglass, Info, Link2, Play, RefreshCw, Share2, Smile, Sparkles, Wallet, Zap,
} from "lucide-react";
import { Scroll } from "./chrome";
import { Avatar, Card, Coin, Instagram, Progress, Tile, cx, type Hue } from "./ui";
import { CopyButton, Segmented } from "./motion";
import { CoinAmount } from "./challenge-card";
import { AccIcon, type AccKind } from "./acc-icons";
import { GoldCoin } from "./gold-coin";
import { TimeLeftPill } from "./time-left";
import { PayoutLadder } from "./payout-ladder";
import { AnimatedHourglass } from "./hourglass";
import { LeaderboardVivid } from "./leaderboard";
import { FolderTabs } from "./folder-tabs";
import { AnimatePresence, InfoSheet, StepList, shareLink } from "./kit";
import "@/app/campaign.css";
import { ME, earnedAt, leaderboardFor, myRank, num, reachedMilestones, short, type BoardRow, type Challenge, type Stage } from "@/lib/data";

const SHEET_H = 168;

export function ChallengeScreen({ c }: { c: Challenge }) {
  const icon = useIconSrc(); // neon in dark mode, studio in light (lib/neon-icon.ts)
  const [tab, setTab] = useState<"about" | "leaderboard">("about");
  const [howTo, setHowTo] = useState(false);
  const share = () => shareLink({ title: c.title, text: `Earn up to ₹${num(c.maxPayout)} on Solo: ${c.title}` });
  // ?tab=leaderboard deep-links the second tab (read here so the page itself stays static)
  useEffect(() => {
    if (new URLSearchParams(location.search).get("tab") === "leaderboard") setTab("leaderboard");
  }, []);
  const router = useRouter();
  return (
    <>
      <Scroll bottom={SHEET_H + 16}>
        {/* cover with overlaid controls */}
        <div className="classic-only cover relative h-[300px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.cover} alt="" className="size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/10 to-black/70" />
          <div className="absolute inset-x-4 flex items-center justify-between text-white" style={{ top: "calc(var(--safe-top) + 6px)" }}>
            <button onClick={() => router.back()} aria-label="Back" className="grid size-10 place-items-center rounded-full border border-white/30 bg-black/30 backdrop-blur-md">
              <ArrowLeft size={20} />
            </button>
            <div className="flex items-center gap-2 text-[13px] font-semibold">
              <span className="flex items-center gap-1.5"><Clock size={15} /> {c.daysLeft} days left</span>
              <button onClick={share} className="flex items-center gap-1.5 rounded-lg border border-white/30 bg-black/30 px-3 py-2 backdrop-blur-md"><Share2 size={14} /> Share</button>
            </div>
          </div>
          <button onClick={() => setHowTo(true)} className="absolute bottom-4 left-4 flex items-center gap-2.5 text-[13px] font-semibold text-white">
            <span className="grid size-9 place-items-center rounded-full border-2 border-white/80"><Play size={14} fill="currentColor" /></span>
            How to apply for this challenge
          </button>
        </div>

        {/* title + max payout */}
        <div className="classic-only flex items-center gap-3 pt-5 pl-5">
          <div className="min-w-0 flex-1">
            <div className="flex gap-1.5">
              {c.formats.map((f) => (
                <span key={f} className="chip v-chip !h-7 !px-2.5 !text-[12px]">
                  {f.includes("instagram") ? <Instagram size={11} /> : f.includes("face") ? <Smile size={11} /> : <Camera size={11} />} {f}
                </span>
              ))}
            </div>
            <h1 className="mt-3 text-[21px] leading-[1.15] font-semibold tracking-[-0.02em]">{c.title}</h1>
          </div>
          <div className="payout-tag classic-only flex shrink-0 flex-col items-end py-3 pr-4 pl-5">
            <span className="text-[12px] opacity-70">Your max payout</span>
            <span className="flex items-center gap-1.5 text-[26px] leading-none font-semibold tnum">
              <Coin size={22} /> {num(c.maxPayout)}
            </span>
          </div>
          <div className="vivid-only shrink-0 pr-5 text-right">
            <div className="meta">Earn up to</div>
            <div className="v-display mt-1 text-[28px] leading-none font-semibold tracking-[-0.03em] tnum">₹{num(c.maxPayout)}</div>
          </div>
        </div>

        {/* Vivid: the cover carries the payout, the most visible thing on the screen */}
        <div className="vivid-only cover cmp-cover relative h-[320px] overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.cover} alt="" className="size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/5 to-black/85" />
          <div className="absolute inset-x-4 flex items-center justify-between text-white" style={{ top: "calc(var(--safe-top) + 6px)" }}>
            <button onClick={() => router.back()} aria-label="Back" className="cmp-glass grid size-10 place-items-center rounded-full">
              <ArrowLeft size={20} />
            </button>
            <div className="flex items-center gap-2">
              {/* significant: a solid pill, with a pie of the run that's left */}
              <TimeLeftPill left={c.daysLeft} total={c.totalDays} className={cx("cmp-days flex h-10 items-center gap-2 rounded-full pr-3.5 pl-3 text-[13px] font-semibold tnum", c.daysLeft <= 3 && "cmp-days-hot")} />
              <button onClick={share} aria-label="Share" className="cmp-glass grid size-10 place-items-center rounded-full">
                <Share2 size={17} />
              </button>
            </div>
          </div>
          <div className="absolute inset-x-5 bottom-5 text-white">
            <div className="text-[12px] font-semibold text-white/80">Earn up to</div>
            <div className="mt-1 flex items-center gap-2 text-[34px] leading-[.9]">
              <GoldCoin still />
              <span className="v-display cmp-shine tnum" data-text={`₹${num(c.maxPayout)}`}>₹{num(c.maxPayout)}</span>
            </div>
          </div>
        </div>

        {/* Vivid: brand, formats, then the title at full width (campaign names are one line, two at most) */}
        <div className="vivid-only px-5 pt-5">
          <div className="flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.logo} alt="" className="size-6 rounded-full bg-white object-contain p-[3px]" />
            <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-muted">{c.brand}</span>
            <button onClick={() => setHowTo(true)} className="btn-soft v-soft flex h-8 shrink-0 items-center gap-1.5 rounded-full pr-3 pl-1 text-[12px] font-semibold">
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
          </div>
        </div>

        {/* tabs: Classic keeps the segmented toggle; Vivid gets folder tabs whose open head flows into the content */}
        <div className="classic-only px-5 pt-6">
          <Segmented value={tab} onChange={setTab} options={[["about", "About this challenge"], ["leaderboard", "Leaderboard"]]} />
        </div>
        <div className="ft-scope" data-hue={tab}>
        <div className="vivid-only pt-6">
          <FolderTabs
            value={tab}
            onChange={setTab}
            tabs={[
              { id: "about", label: "About", icon: icon("challenge") },
              { id: "leaderboard", label: "Leaderboard", icon: icon("rank") },
            ]}
          />
        </div>

        <div className="ft-panel">
          <div key={tab} className="v-fade">{tab === "about" ? <About c={c} /> : <Board c={c} />}</div>
        </div>
        </div>

      </Scroll>

      <BottomSheet c={c} stage={c.stage} />

      <AnimatePresence>
        {howTo && (
          <InfoSheet key="howto" title="How to apply" onClose={() => setHowTo(false)}>
            <StepList steps={[
              { title: "Make your reel", body: "Follow the brief and the do's and don'ts in About. Keep the product in the first 2 seconds." },
              { title: "Submit your draft", body: "Tap Submit content and add your draft. The brand reviews it within 36 hours." },
              { title: "Post and earn", body: `Once approved, post it and link it here. Every milestone you cross adds to your payout, up to ₹${num(c.maxPayout)}.` },
            ]} />
            <button onClick={() => setHowTo(false)} className="btn v-jelly mt-6 w-full">Got it</button>
          </InfoSheet>
        )}
      </AnimatePresence>
    </>
  );
}

/* ───────────── About tab ───────────── */

function About({ c }: { c: Challenge }) {
  // one count everywhere: "reached" includes Post approval; view milestones are the rest
  const reached = reachedMilestones(c);
  const viewMilestones = c.milestones.length - 1;
  const viewsReached = Math.max(0, reached - 1);
  const earned = earnedAt(c);
  return (
    <div className="pt-6">
      {c.stage === "live" && (
        <div className="classic-only px-5 pb-6">
          <Card className="dash-good flex items-center gap-4 p-4">
            <Tile size={52}>
              <Wallet size={24} />
            </Tile>
            <div>
              <div className="text-[16px] font-semibold">₹{num(earned)} earned so far</div>
              <div className="mt-1 text-[13px] text-muted">Credited to your Solo wallet within 7 days of the challenge ending.</div>
            </div>
          </Card>
        </div>
      )}

      {/* milestones. Classic: count, ruler and cards as before. Vivid: one payout ladder. */}
      <div className="classic-only">
      <div className="flex items-baseline justify-between px-5">
        <h2 className="text-[18px] font-semibold tracking-[-0.01em]">Milestones</h2>
        <span className="text-[15px] font-semibold tnum">
          {viewsReached} <span className="text-muted">of {viewMilestones} reached</span>
        </span>
      </div>
      {c.stage === "live" && (
        <div className="px-5 pt-3 text-[15px]">
          Current views: <span className="text-[22px] font-semibold tnum">{num(c.currentViews)}</span>
        </div>
      )}
      <div className="px-5 pt-4">
        <Ruler c={c} />
      </div>
      <p className="px-5 pt-4 text-[13px] text-muted">Each amount is your total once you reach it, up to ₹{num(c.maxPayout)}.</p>
      <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pt-3 pb-2">
        {c.milestones.map((m, i) => (
          <MilestoneCard key={m.label} label={m.label} reward={m.reward} reached={i < reached} />
        ))}
      </div>
      <div className="flex items-center gap-3 px-5 pt-3 text-muted">
        <Info size={18} />
        <div>
          <div className="text-[14px] font-semibold text-ink">Views will get updated every 4 hours</div>
          <div className="text-[12px]">Last updated 2 hours ago</div>
        </div>
      </div>

      </div>
      <div className="vivid-only">
        <div className="flex items-baseline justify-between px-5 pb-4">
          <h2 className="text-[18px] font-semibold tracking-[-0.01em]">Milestones</h2>
          <span className="text-[14px] font-semibold tnum">
            {reached} <span className="text-muted">of {c.milestones.length} reached</span>
          </span>
        </div>
        <PayoutLadder c={c} />
        <div className="flex items-center gap-2 px-5 pt-3 text-[12px] text-muted">
          <RefreshCw size={13} /> Views update every 4 hours · last 2h ago
        </div>
      </div>
      <Divider />

      {/* sample video */}
      <h2 className="px-5 pb-3 text-[18px] font-semibold tracking-[-0.01em]">Sample video</h2>
      <div className="px-5">
        <div className="relative h-[420px] overflow-hidden rounded-[var(--r-card)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.cover} alt="" className="size-full object-cover" />
          <span className="absolute top-1/2 left-1/2 grid size-14 -translate-1/2 place-items-center rounded-full border-2 border-white bg-black/25 text-white backdrop-blur-sm">
            <Play size={22} fill="currentColor" />
          </span>
          <div className="absolute inset-x-4 bottom-4 h-1 rounded-full bg-white/30">
            <div className="h-full w-[12%] rounded-full bg-white" />
          </div>
        </div>
      </div>

      <Block title="Caption to be used" copy={`${c.caption}\n\n${c.hashtags.join(" ")}`}>
        <p className="text-[15px]">{c.caption}</p>
        <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[15px] font-semibold">
          {c.hashtags.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </p>
      </Block>
      <Block title="Mandatory mentions" copy={c.mentions.join(" ")}>
        <p className="flex flex-wrap gap-x-5 text-[15px] font-semibold">
          {c.mentions.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </p>
      </Block>

      <h2 className="px-5 pt-8 pb-3 text-[18px] font-semibold tracking-[-0.01em]">Download assets</h2>
      <div className="px-5">
        <Card className="flex items-center justify-between px-5 py-5 text-[15px] font-semibold">
          Download logo <Download size={20} />
        </Card>
      </div>

      <div className="px-5 pt-8">
        <Accordion kind="about" hue="violet" title="About this challenge" open>
          {c.about.map((a, i) => (
            <Line key={a} i={i} mark={<span className="text-[11px] font-semibold tnum">{i + 1}</span>}>{a}</Line>
          ))}
        </Accordion>
        <Accordion kind="dos" hue="lime" title="Do's">
          {c.dos.map((a, i) => (
            <Line key={a} i={i} mark={<Check size={11} strokeWidth={3} />}>{a}</Line>
          ))}
        </Accordion>
        <Accordion kind="donts" hue="pink" title="Don'ts">
          {c.donts.map((a, i) => (
            <Line key={a} i={i} mark={<span className="text-[12px] leading-none font-bold">×</span>}>{a}</Line>
          ))}
        </Accordion>
        <Accordion kind="payment" hue="sun" title="Cash payment process">
          {c.payment.map((a, i) => (
            <Line key={a} i={i} mark={<span className="text-[11px] font-semibold tnum">{i + 1}</span>}>{a}</Line>
          ))}
        </Accordion>
        <Accordion kind="brand" hue="cyan" title="About brand">
          <p className="acc-line text-[14px] leading-[1.55] text-muted">{c.aboutBrand}</p>
        </Accordion>
      </div>
    </div>
  );
}

function Ruler({ c }: { c: Challenge }) {
  const marks = c.milestones.slice(1);
  // position of current views on an evenly spaced ruler
  let pos = 0;
  for (let i = 0; i < marks.length; i++) {
    const lo = i === 0 ? 0 : marks[i - 1].views;
    const hi = marks[i].views;
    if (c.currentViews >= hi) pos = (i + 1) / marks.length;
    else if (c.currentViews > lo) pos = (i + (c.currentViews - lo) / (hi - lo)) / marks.length;
  }
  return (
    <div className="relative">
      <div className="track v-track j-lime relative h-7 overflow-hidden">
        <Labels marks={marks} className="text-muted" />
        {pos > 0 && (
          <div className="fill v-fill absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${pos * 100}%` }}>
            {/* the same labels in ink-on-lime, clipped to the filled part */}
            <Labels marks={marks} className="text-[#131313]" style={{ width: `${100 / pos}%` }} />
          </div>
        )}
      </div>
      {pos > 0 && (
        <span className="ruler-knob v-tile j-lime absolute top-1/2 grid size-7 -translate-1/2 place-items-center rounded-full" style={{ left: `${pos * 100}%` }}>
          <Zap size={13} fill="currentColor" />
        </span>
      )}
    </div>
  );
}

function Labels({ marks, className, style }: { marks: { label: string }[]; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={cx("absolute inset-y-0 left-0 flex w-full", className)} style={style}>
      {marks.map((m) => (
        <span key={m.label} className="flex-1 text-center text-[12px] leading-7 font-semibold">
          {m.label}
        </span>
      ))}
    </div>
  );
}

function MilestoneCard({ label, reward, reached }: { label: string; reward: number; reached: boolean }) {
  const isViews = label !== "Post approval";
  return (
    <div className={cx("milestone v-card relative flex h-[150px] w-[104px] shrink-0 flex-col overflow-hidden", reached && "reached")}>
      <div className="ms-head px-2.5 py-2 text-[13px] font-semibold">
        {label}
        {isViews && <span className="font-normal opacity-60"> views</span>}
      </div>
      <div className="ms-body relative flex flex-1 flex-col items-center justify-end pb-3">
        <span className="vivid-only absolute top-3">
          <Tile hue={reached ? "brand" : undefined} size={46} solid={reached}>
            {reached ? <Check size={20} strokeWidth={2.6} /> : <Lock size={17} className="text-muted" />}
          </Tile>
        </span>
        <span className="classic-only absolute top-4">
          <Coin size={44} />
        </span>
        <CoinAmount n={reward} size={14} className="text-[16px] font-semibold" />
      </div>
    </div>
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
    <div className={cx("border-b border-line py-3.5", `j-${hue}`)} data-open={touched ? open : undefined}>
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
function Line({ i, mark, children }: { i: number; mark: ReactNode; children: ReactNode }) {
  return (
    <p className="acc-line flex gap-2.5 text-[14px] leading-[1.5]" style={{ ["--i" as string]: i }}>
      <span className="mt-[2px] grid size-[18px] shrink-0 place-items-center rounded-full text-[var(--j-ink)]" style={{ background: "var(--j)" }}>
        {mark}
      </span>
      <span className="text-ink/90">{children}</span>
    </p>
  );
}

function Divider() {
  return <div className="my-7 h-px bg-line" />;
}

/* ───────────── Leaderboard tab ───────────── */

function Board({ c }: { c: Challenge }) {
  return (
    <>
      <div className="classic-only"><BoardClassic c={c} /></div>
      <div className="vivid-only"><LeaderboardVivid c={c} /></div>
    </>
  );
}

function BoardClassic({ c }: { c: Challenge }) {
  const board = leaderboardFor(c);
  const me = myRank(c);
  const [first, second, third, ...rest] = board;
  return (
    <div className="pt-6">
      <div className="flex items-center justify-between px-5">
        <span className="text-[16px] font-semibold">@{ME.handle}</span>
        <button onClick={() => window.open(`https://instagram.com/${ME.handle}`, "_blank", "noopener")} className="btn-soft v-soft btn-sm !h-8 !text-[12px]">
          View post <ArrowUpRight size={13} />
        </button>
      </div>
      <div className="mx-5 mt-4 grid grid-cols-3 divide-x divide-line">
        {[
          ["Your position", me.position ? `#${me.position}` : "–"],
          ["Your earnings", null],
          ["Current views", me.views],
        ].map(([l, v]) => (
          <div key={l} className="flex flex-col items-center gap-1.5">
            <span className="text-[12px] text-muted">{l}</span>
            <span className="text-[22px] font-semibold tnum">{v ?? <CoinAmount n={me.earnings} size={18} />}</span>
          </div>
        ))}
      </div>

      {/* podium */}
      <div className="relative mt-8 px-3">
        <div className="flex items-end justify-center gap-0">
          <Podium p={second} place={2} h={120} hue="lime" />
          <Podium p={first} place={1} h={150} hue="spark" />
          <Podium p={third} place={3} h={100} hue="lime" />
        </div>
      </div>

      <div className="flex flex-col gap-3 px-5 pt-5">
        {[first, second, third, ...rest].map((p, i) => (
          <div key={p.handle} className="lb-row v-card flex h-[84px] overflow-hidden">
            <div className={cx("lb-name v-jelly flex w-[48%] flex-col justify-center gap-2 px-3", i === 0 ? "j-spark top1" : i < 3 ? "j-brand top3" : "plain")} style={{ borderRadius: 0 }}>
              <div className="flex items-center gap-2 text-[15px] font-semibold">
                <span className="text-[12px] opacity-70">#{i + 1}</span>
                <span className="truncate">{p.handle}</span>
              </div>
              <span className="lb-view ml-6 inline-flex w-fit items-center gap-1 rounded-md px-2 py-1 text-[12px] font-semibold">
                View post <ArrowUpRight size={11} />
              </span>
            </div>
            <div className="flex flex-1 items-center justify-around">
              <div className="text-center">
                <CoinAmount n={p.earnings} size={15} className="text-[17px] font-semibold" />
                <div className="text-[12px] text-muted">earnings</div>
              </div>
              <div className="h-8 w-px bg-line" />
              <div className="text-center">
                <div className="text-[17px] font-semibold">{p.views}</div>
                <div className="text-[12px] text-muted">views</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Podium({ p, place, h, hue }: { p: BoardRow; place: number; h: number; hue: Hue }) {
  return (
    <div className="flex w-[33%] flex-col items-center">
      <Avatar src={p.avatar} size={place === 1 ? 64 : 54} className="mb-3 ring-4 ring-black/40" />
      <div className={cx("podium flex w-full items-start justify-center pt-2 text-[64px] leading-none font-semibold", `j-${hue}`, place === 1 ? "first" : "")} style={{ height: h, borderRadius: place === 1 ? "14px 14px 0 0" : place === 2 ? "14px 0 0 0" : "0 14px 0 0" }}>
        <span className="opacity-30">{place}</span>
      </div>
    </div>
  );
}

/* ───────────── sticky bottom sheet: pool progress + the CTA for this stage ───────────── */

function BottomSheet({ c, stage }: { c: Challenge; stage: Stage }) {
  return (
    <>
      <BottomSheetClassic c={c} stage={stage} />
      <BottomSheetVivid c={c} stage={stage} />
    </>
  );
}

/** Vivid: a solid bar with a glossy hairline along its top edge (the same gloss as Home's sheet edge) */
function BottomSheetVivid({ c, stage }: { c: Challenge; stage: Stage }) {
  return (
    <div className="vivid-only cmp-bar absolute inset-x-0 bottom-0 z-30 rounded-t-[26px] px-5 pt-3.5 pb-8">
      <div className="flex items-center gap-2 text-[15px] font-semibold tnum">
        {/* the Solo gold coin, ~18px (it sizes in em) */}
        <span className="inline-flex text-[24px] leading-none">
          <GoldCoin still />
        </span>
        ₹{short(c.distributed)} of ₹{short(c.pool)}
        <span className="text-[12px] font-normal text-muted">distributed to creators</span>
      </div>
      <Progress value={(c.distributed / c.pool) * 100} className="cmp-progress mt-3" height={5} lit />
      <div className="mt-4">
        {stage === "open" && (
          <Link href={`/campaign/${c.id}/submit`} className="btn v-jelly j-brand cmp-cta w-full">
            Submit content <ArrowRight size={18} />
          </Link>
        )}
        {stage === "in-review" && <StatusBox tone="warn" icon={<AnimatedHourglass size={17} />}>Content in review</StatusBox>}
        {stage === "approved" && (
          <Link href={`/campaign/${c.id}/submit?step=link`} className="btn v-jelly j-brand cmp-cta w-full">
            <Link2 size={18} /> Add post link
          </Link>
        )}
        {stage === "live" && <StatusBox tone="good" icon={<CheckCircle2 size={16} />}>Post is live</StatusBox>}
        {stage === "ended" && <StatusBox tone="muted" icon={<CheckCircle2 size={16} />}>Challenge ended</StatusBox>}
      </div>
    </div>
  );
}

function BottomSheetClassic({ c, stage }: { c: Challenge; stage: Stage }) {
  return (
    <div className="classic-only sheet v-glass absolute inset-x-0 bottom-0 z-30 rounded-t-[26px] px-5 pt-5 pb-9" style={{ height: SHEET_H }}>
      <div className="flex items-center gap-2 text-[17px] font-semibold">
        <Coin size={18} /> {short(c.distributed)} of {short(c.pool)}
        <span className="text-[12px] font-normal text-muted">distributed to creators</span>
      </div>
      <Progress value={(c.distributed / c.pool) * 100} className="mt-3" height={6} lit />
      <div className="mt-4">
        {stage === "open" && (
          <Link href={`/campaign/${c.id}/submit`} className="btn v-jelly w-full">
            Submit content
          </Link>
        )}
        {stage === "in-review" && <StatusBox tone="warn" icon={<Hourglass size={16} />}>Content in-review</StatusBox>}
        {stage === "approved" && (
          <Link href={`/campaign/${c.id}/submit?step=link`} className="btn v-jelly w-full">
            <Link2 size={18} /> Add post link
          </Link>
        )}
        {stage === "live" && <StatusBox tone="good" icon={<CheckCircle2 size={16} />}>Post is live</StatusBox>}
        {stage === "ended" && <StatusBox tone="muted" icon={<CheckCircle2 size={16} />}>Challenge ended</StatusBox>}
      </div>
    </div>
  );
}

function StatusBox({ tone, icon, children }: { tone: "warn" | "good" | "muted"; icon: ReactNode; children: ReactNode }) {
  return (
    <div className={cx("status-box flex h-[52px] items-center justify-center gap-2 rounded-[var(--r-btn)] text-[15px] font-semibold", `tone-${tone}`)}>
      {icon} {children}
    </div>
  );
}

