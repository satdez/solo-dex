"use client";
/** Home, Variation B. What changed from A and why (docs/variation-b-rationale.md):
 *  - one dark ground from top to bottom: no white banner over a black sheet, no tab cut between them
 *  - the top banner is a row of cards you can swipe; the next one peeks in so the swipe is obvious, the timer waits for you
 *  - bell and avatar sit on their own chips, so they hold contrast on any artwork
 *  - challenges: Live and Upcoming in one switch, with counts; upcoming ones have Remind me
 *  - things you must do come first, each with its one button */
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { ArrowRight, ArrowUpRight, Bell, BellRing, Check, Clock } from "@/components/icons";
import { Scroll, TAB_SPACE } from "@/components/chrome";
import { ChallengeCard, PayoutSticker } from "@/components/challenge-card";
import { useMediaTint } from "@/components/media-tint";
import { Empty, Obj } from "@/components/flow";
import { toast } from "@/components/kit";
import { PitchRow } from "@/components/pitch-card";
import { Avatar, Card, cx } from "@/components/ui";
import { SoloCoinWordmark } from "@/components/solo-logo";
import { CoinRing } from "@/components/coin-ring";
import { SoloSignoff } from "@/components/solo-signoff";
import { useScratch } from "@/components/scratch";
import { RewardRoom, useSealed } from "@/components/reward-room";
import { labAppUrl } from "@/vivid/app-switcher.js";
import { CLOSED, HOME_CHALLENGES, PITCH_BRANDS, STAGE, num } from "@/lib/data";
import { useChallenges, useDemo, type Demo } from "@/lib/demo";
import { UPCOMING, type Upcoming } from "@/lib/b-data";
import { BTitle, IconChip, Reveal, Segmented } from "./b-ui";
import "@/app/pitch-band.css";

const rank = (id: string) => { const i = HOME_CHALLENGES.indexOf(id); return i < 0 ? HOME_CHALLENGES.length : i; };

export function HomeB() {
  const demo = useDemo();
  const scratch = useScratch();
  const sealed = useSealed();
  const all = useChallenges();
  const live = demo.challengesOn ? all.filter((c) => (HOME_CHALLENGES.includes(c.id) || (STAGE[c.stage].group && STAGE[c.stage].group !== "done")) && !CLOSED.includes(c.stage)).sort((a, b) => rank(a.id) - rank(b.id)) : [];
  const todo = needsYou(demo, all);
  const [tab, setTab] = useState<"live" | "upcoming">("live");
  const full = useBannerStyle() === "full";
  const head = (
        <header className="relative z-[2] flex items-center justify-between px-5 pt-1.5">
          <span className="solo-wm-white inline-flex"><SoloCoinWordmark height={24} tapOnly /></span>
          <div className="flex items-center gap-2">
            <IconChip href="/notifications" label={demo.notifs.some((n) => n.unread) ? "Notifications, new" : "Notifications"} dot={demo.notifs.some((n) => n.unread)}>
              <Bell size={19} strokeWidth={2} />
            </IconChip>
            <Link href="/profile" aria-label="Profile" className="b-press b-avatar"><Avatar src={demo.avatar} size={40} /></Link>
          </div>
        </header>
  );
  return (
    <>
      <Scroll bottom={TAB_SPACE} className="b-ground">
        {full ? <Banner demo={demo} full head={head} /> : <>
        <div style={{ paddingTop: "var(--safe-top)" }} />
        {head}
        <Banner demo={demo} />
        </>}


        {todo.length > 0 && (
          <>
            <BTitle>Needs you <span className="b-count">{todo.length}</span></BTitle>
            <div className="flex flex-col gap-2.5 px-5">
              {todo.map((t, i) => <Reveal key={t.title} delay={i * 50}><TodoRow {...t} /></Reveal>)}
            </div>
          </>
        )}

        <BTitle right={<Segmented value={tab} onChange={setTab} options={[{ id: "live", label: "Live", count: live.length }, { id: "upcoming", label: "Upcoming", count: UPCOMING.length }]} />}>Challenges</BTitle>
        <div key={tab} className="b-swap flex flex-col gap-3 px-5">
          {tab === "live" ? (
            live.length === 0 ? (
              <Empty obj="challenge" title="No live challenges right now" body="Four open next week. Set a reminder on the ones you want." action={<button className="btn-soft v-soft" onClick={() => setTab("upcoming")}>See upcoming</button>} />
            ) : (
              <>
                {live.map((c, i) => <Reveal key={c.id} delay={i * 60}><ChallengeCard c={c} /></Reveal>)}
                <Link href="/challenges" className="btn-soft v-soft b-press w-full">All challenges <ArrowUpRight size={18} /></Link>
              </>
            )
          ) : (
            <>
              {UPCOMING.map((u, i) => <Reveal key={u.id} delay={i * 60}><UpcomingCard u={u} /></Reveal>)}
              <Link href="/challenges?show=upcoming" className="btn-soft v-soft b-press w-full">All upcoming <ArrowUpRight size={18} /></Link>
            </>
          )}
        </div>

        {/* the room's ceiling reaches 28px above its box (.rr-clip), so this gap is 28 + 24: the button keeps clear air below it */}
        <div className="pt-[52px]" />
        <RewardRoom onChoose={scratch.open} onHow={scratch.how}
          title={<span className="b-h2">{sealed ? `${sealed} card${sealed > 1 ? "s" : ""} to scratch` : "Your rewards"}</span>}
          action={<Link href="/rewards" aria-label="See all rewards" className="b-chip b-press"><ArrowUpRight size={18} /></Link>} />

        {/* the room's floor also runs 28px past its box, so Pitch to brands starts below that with its own air */}
        <div className="pt-7" />
        <BTitle right={<Link href="/pitch" aria-label="See all brands" className="b-chip b-press"><ArrowUpRight size={18} /></Link>}>Pitch to brands</BTitle>
        <div className="flex flex-col gap-2.5 px-5">
          {PITCH_BRANDS.slice(0, 4).map((b, i) => <Reveal key={b.id} delay={i * 50}><PitchRow b={b} /></Reveal>)}
        </div>
        <p className="b-foot">New challenges open every Monday at 10 am</p>
        <div className="-mt-4"><SoloSignoff bleed={TAB_SPACE} /></div>
      </Scroll>
      {scratch.overlay}
      <div className="tab-fade pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[140px]" />
    </>
  );
}

/* ── The banner: cards in a row you can swipe. The next card peeks in (that's what says "swipe me"); it moves on by
      itself every 6 s, but never while a finger is on it, and waits 10 s after you touch it. ── */
type Slide = { id: string; kind: "cash" | "art"; label: string; big?: string; line?: string; sub?: string; cta: string; href: string; app?: boolean; art?: string; ink?: boolean; poster: string; at?: string; lightPoster?: boolean };

function slidesFor(d: Demo): Slide[] {
  const first: Slide = d.earned === 0
    ? { id: "profile", kind: "cash", label: `Profile ${d.profileDone}% done`, line: "Finish it so you can get paid", sub: "Add KYC and a UPI ID", cta: "Continue", href: "/payout/kyc", poster: "/onboarding-pearl.webp", at: "50% 22%" }
    : { id: "cash", kind: "cash", label: "In your wallet", big: `₹${num(d.balance)}`, sub: d.week ? `+₹${num(d.week)} this week` : "", cta: "Open wallet", href: "/payout", poster: "/banner-wallet.webp", at: "50% 100%" };
  return [
    first,
    { id: "hyperlocal", kind: "art", label: "Hyperlocal", line: "Post nearby. Get treats and cash.", cta: "Try it", href: "hyperlocal", app: true, art: "/banner-hyperlocal.webp", ink: true, poster: "/banner-hyperlocal-cafe.webp", at: "40% 50%" },
    { id: "pitch", kind: "art", label: "Pitch to brands", line: "Brands you love are taking pitches", cta: "Pitch now", href: "/pitch", art: "/pitch-handshake.webp", poster: "/pitch-handshake.webp", at: "50% 45%" },
  ];
}

function Banner({ demo, full, head }: { demo: Demo; full?: boolean; head?: React.ReactNode }) {
  const slides = slidesFor(demo);
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const touched = useRef(0);
  const holding = useRef(false);
  useEffect(() => {
    const t = setInterval(() => {
      const el = box.current;
      if (!el || holding.current || Date.now() - touched.current < 10000) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const next = (Math.round(el.scrollLeft / slideW(el)) + 1) % slides.length;
      el.scrollTo({ left: next * slideW(el), behavior: "smooth" });
    }, 6000);
    return () => clearInterval(t);
  }, [slides.length]);
  const rail = (
      <div ref={box} className={full ? "b-hero-rail no-scrollbar" : "b-rail no-scrollbar"}
        onPointerDown={() => { holding.current = true; touched.current = Date.now(); }}
        onPointerUp={() => { holding.current = false; touched.current = Date.now(); }}
        onPointerCancel={() => { holding.current = false; }}
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / slideW(e.currentTarget)))}>
        {slides.map((s, i) => full ? <HeroSlide key={s.id} s={s} on={i === at} /> : <BannerCard key={s.id} s={s} on={i === at} />)}
      </div>
  );
  const dots = (
      <div className={full ? "b-hero-dots" : "mt-3 flex justify-center gap-1.5"} aria-hidden>
        {slides.map((s, i) => <span key={s.id} className="b-dot" data-on={i === at || undefined} />)}
      </div>
  );
  // Full bleed: the painting runs edge to edge under the status bar and the header, and dissolves into the page at
  // the bottom, so the banner and the screen are one surface. Words and the button sit on the dissolve.
  if (full) return <div className="b-hero">{rail}<div className="b-hero-head" style={{ paddingTop: "var(--safe-top)" }}>{head}</div>{dots}</div>;
  return <div className="pt-5">{rail}{dots}</div>;
}

/** B's banner style, from the shake sheet ("B · banner"): full bleed (default) or the earlier cards */
const bannerStore = {
  sub(cb: () => void) { const mo = new MutationObserver(cb); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-bbanner"] }); return () => mo.disconnect(); },
  get: () => document.documentElement.dataset.bbanner ?? "full",
};
function useBannerStyle() { return useSyncExternalStore(bannerStore.sub, bannerStore.get, () => "full"); }

function HeroSlide({ s, on }: { s: Slide; on: boolean }) {
  const go = s.app ? { href: "#", onClick: (e: React.MouseEvent) => { e.preventDefault(); window.location.href = labAppUrl(s.href); } } : { href: s.href };
  return (
    <div className="b-hero-slide" data-on={on || undefined} data-light={s.lightPoster || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={s.poster} alt="" className="b-hero-img" style={{ objectPosition: s.at }} draggable={false} />
      <div className="b-hero-copy">
        <div className="text-[13px] font-medium opacity-75">{s.label}</div>
        {s.big ? (
          <div className="v-display mt-1 text-[48px] leading-[.95] tnum">{s.big}</div>
        ) : (
          <div className="mt-1 max-w-[260px] text-[26px] leading-[1.08] font-semibold tracking-[-0.025em] text-balance">{s.line}</div>
        )}
        {s.sub && <div className="mt-1.5 text-[13px] opacity-75 tnum">{s.sub}</div>}
        <Link {...go} className="b-pill b-press mt-4 self-start">{s.cta} <ArrowRight size={15} strokeWidth={2.4} /></Link>
      </div>
    </div>
  );
}
const slideW = (el: HTMLElement) => { const f = el.firstElementChild as HTMLElement | null; return f?.offsetWidth ? f.offsetWidth + (parseFloat(getComputedStyle(el).columnGap) || 0) : el.clientWidth; };

function BannerCard({ s, on }: { s: Slide; on: boolean }) {
  const go = s.app ? { href: "#", onClick: (e: React.MouseEvent) => { e.preventDefault(); window.location.href = labAppUrl(s.href); } } : { href: s.href };
  return (
    <div className={`b-slide ${s.kind === "cash" ? "b-slide-cash" : ""} ${s.ink ? "b-slide-ink" : ""}`} data-on={on || undefined}>
      {s.art && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={s.art} alt="" className="b-slide-art" draggable={false} />
      )}
      {s.kind === "cash" && <div className="pointer-events-none absolute -top-2 -right-8 size-[150px] opacity-80" aria-hidden><CoinRing /></div>}
      <div className="relative flex h-full flex-col">
        <div className="text-[13px] font-medium opacity-70">{s.label}</div>
        {s.big ? (
          <div className="v-display mt-1 text-[52px] leading-[.95] tnum">{s.big}</div>
        ) : (
          <div className="mt-1.5 max-w-[210px] text-[22px] leading-[1.1] font-semibold tracking-[-0.025em]">{s.line}</div>
        )}
        {s.sub && <div className="mt-1.5 text-[13px] opacity-70 tnum">{s.sub}</div>}
        <Link {...go} className="b-pill b-press mt-auto self-start">{s.cta} <ArrowRight size={15} strokeWidth={2.4} /></Link>
      </div>
    </div>
  );
}

/* ── Upcoming: the same card as a live challenge (photo, name, face, payout sticker), so the two lists read as one
   system. Instead of time left, the chip says when it opens; the bell beside it sets a reminder. ── */
export function UpcomingCard({ u }: { u: Upcoming }) {
  const [on, setOn] = useState(false);
  const tint = useMediaTint(u.cover);
  const name = u.title.includes(" · ") ? u.title.split(" · ").slice(1).join(" · ") : u.title;
  const face = u.formats.includes("no face") ? "No face" : u.formats.includes("face") ? "Face on camera" : "";
  return (
    <Card className="v-media overflow-hidden" style={tint ? ({ "--media": tint } as CSSProperties) : undefined}>
      <div className="v-media__img relative h-[112px] overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={u.cover} alt="" className="size-full object-cover" />
        <div className="absolute inset-x-3 top-3 z-[1] flex items-center justify-between gap-2">
          <BrandMark brand={u.brand} logo={u.logo} size={32} ring />
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="flex min-w-0 items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[12px] font-semibold text-white backdrop-blur-md">
              <Clock size={13} className="shrink-0" /> <span className="truncate">Opens {u.opens}</span>
            </span>
            <button type="button" aria-pressed={on} aria-label={on ? `Reminder set for ${u.brand}` : `Remind me when ${u.brand} opens`}
              onClick={() => { setOn(!on); toast(on ? "Reminder off" : `We'll ping you when ${u.brand} opens`); }}
              className="b-bell b-press" data-on={on || undefined}>
              {on ? <Check size={15} strokeWidth={2.6} /> : <BellRing size={15} />}
            </button>
          </span>
        </div>
      </div>
      <div className="v-media__body flex h-[64px] items-center gap-3 pl-4">
        <div className="min-w-0 flex-1">
          <div className="b-cc-title truncate">{name}</div>
          <div className="b-cc-meta mt-1 truncate">{face}</div>
        </div>
        <PayoutSticker label="Earn up to" value={`₹${num(u.pays)}`} />
      </div>
    </Card>
  );
}

export function BrandMark({ brand, logo, size = 36, ring }: { brand: string; logo?: string; size?: number; ring?: boolean }) {
  return logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={logo} alt={brand} className={cx("shrink-0 rounded-full bg-white object-contain p-1", ring && "ring-2 ring-white/40")} style={{ width: size, height: size }} />
  ) : (
    <span className={cx("grid shrink-0 place-items-center rounded-full bg-white text-[13px] font-bold text-[#0b3d91]", ring && "ring-2 ring-white/40")} style={{ width: size, height: size } as CSSProperties} aria-label={brand}>{brand.slice(0, 1)}</span>
  );
}

/* ── What's waiting on you, each with its one action ── */
type Todo = { obj: string; title: string; body: string; href: string; cta: string };
function needsYou(d: Demo, all: ReturnType<typeof useChallenges>): Todo[] {
  const jobs: Todo[] = all.filter((c) => STAGE[c.stage].group === "action").map((c) => ({
    obj: c.stage === "approved" ? "post-live" : "submission",
    title: { approved: "Draft approved. Time to post", changes: "Your draft needs changes", "link-rejected": "Your post needs a fix", removed: "We can't find your post" }[c.stage as string] ?? STAGE[c.stage].label,
    body: c.title,
    href: `/campaign/${c.id}`,
    cta: c.stage === "approved" ? "Add link" : "Fix",
  }));
  const invoice = d.txs.find((t) => t.state === "pending-invoice" || t.state === "reupload");
  if (invoice) jobs.push({ obj: "submission", title: `Upload invoice to get ₹${num(invoice.amount)}`, body: invoice.title, href: "/payout#needs", cta: "Upload" });
  const failed = d.txs.find((t) => t.state === "failed");
  if (failed) jobs.push({ obj: "withdraw", title: `₹${num(failed.amount)} didn't reach your bank`, body: "It's back in your wallet", href: "/payout#needs", cta: "Fix" });
  return jobs;
}

function TodoRow({ obj, title, body, href, cta }: Todo) {
  return (
    <Link href={href} className="b-todo b-press">
      <Obj obj={obj} size={36} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold">{title}</span>
        <span className="mt-0.5 block truncate text-[13px] text-muted">{body}</span>
      </span>
      <span className="b-todo-cta">{cta}</span>
    </Link>
  );
}
