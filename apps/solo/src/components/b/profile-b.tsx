"use client";
/** Profile, Variation B (docs/variation-b-rationale.md). Built like a creator's page in a European/US product, not a
 *  settings screen: your photo large at the top with your name over it, three numbers in one line, the next milestone
 *  with how far you are, milestones as enamel pins, and your past work as a poster grid. */
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ArrowUpRight, BadgeCheck, Clapperboard, Crown, Eye, Handshake, Lock, MapPin, Pencil, Share2, Trophy, type LucideIcon } from "@/components/icons";
import { AnimatePresence, InfoSheet, SettingsButton, shareLink } from "@/components/kit";
import { Scroll, TopBar } from "@/components/chrome";
import { Button } from "@/components/ui";
import { Empty } from "@/components/flow";
import { num, short, type Past } from "@/lib/data";
import type { Demo } from "@/lib/demo";
import { BTitle, Reveal } from "./b-ui";

type Pin = { id: string; label: string; Icon: LucideIcon; got: boolean; have: number; need: number; how: string; hue: string };
export const pinsFor = (d: Demo): Pin[] => {
  const started = d.earned > 0;
  const posts = started ? 38 : 0;
  return [
    { id: "collab", label: "First collab", Icon: Handshake, got: started, have: started ? 1 : 0, need: 1, how: "Finish one challenge or brand collab.", hue: "#ffb547" },
    { id: "10", label: "10 posts", Icon: Clapperboard, got: posts >= 10, have: Math.min(posts, 10), need: 10, how: "Get 10 posts live through Solo.", hue: "#8b6cff" },
    { id: "50k", label: "50k views", Icon: Eye, got: started, have: started ? 50000 : 0, need: 50000, how: "Reach 50,000 views across your Solo posts.", hue: "#2fd9c6" },
    { id: "100", label: "100 posts", Icon: Crown, got: posts >= 100, have: posts, need: 100, how: "Get 100 posts live through Solo.", hue: "#ff4f9a" },
  ];
};

/** the creator's tier, shown on their card: one step per milestone pin earned */
const TIERS = ["Rookie", "Rookie", "Rising", "Pro", "Icon"];
export function creatorTier(d: Demo) {
  const pins = pinsFor(d);
  const level = pins.filter((p) => p.got).length;
  return { name: TIERS[level], level, of: pins.length };
}

function PinBadge({ p, big }: { p: Pin; big?: boolean }) {
  const pct = Math.min(1, p.have / p.need);
  return (
    <span className="b-pin" data-big={big || undefined} data-locked={p.got ? undefined : ""} style={{ "--hue": p.hue, "--pct": pct } as CSSProperties}>
      <span className="b-pin-ring" aria-hidden />
      <span className="b-pin-face"><p.Icon size={big ? 46 : 24} strokeWidth={2} /></span>
      {!p.got && !big && <span className="b-pin-lock"><Lock size={11} strokeWidth={2.6} /></span>}
    </span>
  );
}

export function ProfileB({ d }: { d: Demo }) {
  const pins = pinsFor(d);
  const next = pins.find((p) => !p.got);
  const [pin, setPin] = useState<Pin | null>(null);
  const [past, setPast] = useState<Past | null>(null);
  const money = d.earned >= 1000 ? `${(d.earned / 1000).toFixed(1)}k` : num(d.earned);
  return (
    <>
      <Scroll bottom={40} className="b-ground">
        {/* the photo, large, fading into the page; the name sits on it */}
        <div className="b-pf-hero">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={d.avatar} alt="" className="b-pf-photo" />
          <div className="absolute inset-x-0 top-0 z-[2]">
            <TopBar pinTitle="Profile" right={<>
              <Link href="/profile/edit" aria-label="Edit profile" className="b-chip b-press"><Pencil size={17} /></Link>
              <span className="b-chip-wrap"><SettingsButton /></span>
            </>} />
          </div>
          <div className="b-pf-name">
            <div className="flex items-center gap-2 text-[13px] font-medium opacity-80"><MapPin size={13} /> {d.place}</div>
            <h1 className="mt-1.5 flex items-center gap-2 text-[34px] leading-none font-semibold tracking-[-0.04em]">
              <span className="truncate">@{d.handle}</span>
              <BadgeCheck size={26} className="shrink-0 text-[#4aa8ff]" fill="currentColor" stroke="#0a0a0b" aria-label="Verified" />
            </h1>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => shareLink({ title: `@${d.handle} on Solo`, text: `See my work on Solo` })} className="b-pill b-press"><Share2 size={15} /> Share profile</button>
              <Link href="/payout/card" className="b-ghost b-press">My card</Link>
            </div>
          </div>
        </div>

        {/* three numbers, one line */}
        <div className="b-stats mx-5">
          {[[`₹${money}`, "Earned"], [d.views, "Views"], [String(d.past.length), "Challenges"]].map(([v, l]) => (
            <div key={l}>
              <div className="v-display text-[30px] leading-none tnum">{v}</div>
              <div className="mt-1.5 text-[12.5px] text-muted">{l}</div>
            </div>
          ))}
        </div>

        {/* the next milestone, with how far you are */}
        {next && (
          <button type="button" onClick={() => setPin(next)} className="b-next b-press mx-5 mt-4 text-left">
            <PinBadge p={next} />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] text-muted">Next milestone</span>
              <span className="mt-0.5 block text-[16px] font-semibold">{next.label} · {next.need - next.have} to go</span>
              <span className="b-bar mt-2.5"><i style={{ width: `${Math.round((next.have / next.need) * 100)}%` }} /></span>
            </span>
          </button>
        )}

        <BTitle right={<span className="text-[13px] text-muted tnum">{pins.filter((p) => p.got).length} of {pins.length}</span>}>Milestones</BTitle>
        <div className="grid grid-cols-4 gap-2 px-5">
          {pins.map((p, i) => (
            <Reveal key={p.id} delay={i * 50}>
              <button type="button" onClick={() => setPin(p)} aria-label={`${p.label}${p.got ? "" : ", locked"}`} className="b-press flex w-full flex-col items-center gap-2.5">
                <PinBadge p={p} />
                <span className={p.got ? "text-[12px] font-semibold" : "text-[12px] text-muted"}>{p.label}</span>
              </button>
            </Reveal>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 px-5 pt-8">
          <Link href="/profile/boosts" className="b-row b-press"><span className="min-w-0 flex-1"><span className="v-display block text-[26px] leading-none tnum">{d.boostHours ? `${d.boostHours}h` : d.boosts}</span><span className="mt-1 block text-[13px] text-muted">{d.boostHours ? "Boost on" : "Boosts"}</span></span><ArrowUpRight size={18} className="text-muted" /></Link>
          <Link href="/profile/refer" className="b-row b-press"><span className="min-w-0 flex-1"><span className="v-display block text-[26px] leading-none tnum">{d.referrals.length}</span><span className="mt-1 block text-[13px] text-muted">{d.referrals.length ? "Referred" : "Refer a friend"}</span></span><ArrowUpRight size={18} className="text-muted" /></Link>
        </div>

        <BTitle right={d.past.length > 0 ? <span className="text-[13px] text-muted tnum">₹{num(d.past.reduce((a, c) => a + c.earnings, 0))}</span> : undefined}>Past work</BTitle>
        {d.past.length === 0 ? (
          <Empty obj="rank" title="No finished challenges yet" body="Your results land here when a challenge ends." action={<Link href="/challenges" className="btn-soft v-soft btn-sm">See challenges</Link>} />
        ) : (
          <div className="grid grid-cols-2 gap-3 px-5">
            {d.past.map((c, i) => {
              const [brand, name] = c.title.split(" · ");
              return (
                <Reveal key={c.id} delay={(i % 2) * 60}>
                  <button type="button" onClick={() => setPast(c)} aria-label={`${c.title}, earned ₹${num(c.earnings)}, rank ${c.rank}`} className="b-poster b-press">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.cover} alt="" />
                    <span className="b-poster-rank"><Trophy size={12} /> #{c.rank}</span>
                    <span className="b-poster-foot">
                      <span className="block truncate text-[12px] font-medium opacity-80">{brand}{name ? ` · ${name}` : ""}</span>
                      <span className="v-display block text-[24px] leading-[1.05] tnum">₹{num(c.earnings)}</span>
                    </span>
                  </button>
                </Reveal>
              );
            })}
          </div>
        )}
      </Scroll>

      <AnimatePresence>
        {pin && (
          <InfoSheet key="pin" title={pin.got ? "Milestone unlocked" : pin.label} onClose={() => setPin(null)}>
            <div className="flex flex-col items-center pt-2 text-center">
              <PinBadge p={pin} big />
              <div className="v-display mt-5 text-[30px] leading-none">{pin.label}</div>
              <p className="mt-2 text-[14px] text-muted">{pin.got ? `@${d.handle} on Solo` : `${pin.how} ${num(pin.have)} of ${num(pin.need)} so far.`}</p>
            </div>
            {pin.got
              ? <Button block className="mt-6" onClick={() => shareLink({ title: pin.label, text: `I just hit "${pin.label}" on Solo.` })}><Share2 size={17} /> Share it</Button>
              : <Link href="/challenges" className="btn v-jelly mt-6 w-full">See challenges</Link>}
          </InfoSheet>
        )}
        {past && (
          <InfoSheet key="past" title={past.title} onClose={() => setPast(null)}>
            <div className="grid grid-cols-3 gap-2 text-center">
              {[[short(past.views), "views"], [`#${past.rank}`, `of ${past.of}`], [`₹${num(past.earnings)}`, "earned"]].map(([v, l]) => (
                <div key={l} className="rounded-[16px] bg-raised py-3">
                  <div className="v-display text-[22px] tnum">{v}</div>
                  <div className="text-[12px] text-muted">{l}</div>
                </div>
              ))}
            </div>
            <Button block className="mt-6" onClick={() => shareLink({ title: past.title, text: `I ranked #${past.rank} of ${past.of} on ${past.title} with Solo.` })}><Share2 size={16} /> Share result</Button>
          </InfoSheet>
        )}
      </AnimatePresence>
    </>
  );
}
