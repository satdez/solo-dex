"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowUpRight, Clapperboard, Crown, Eye, Handshake, Lock, MapPin, Pencil, Share2, Trophy, type LucideIcon } from "@/components/icons";
import { AnimatePresence, InfoSheet, SettingsButton, shareLink } from "@/components/kit";
import { Scroll, TopBar } from "@/components/chrome";
import { Button } from "@/components/ui";
import { Empty } from "@/components/flow";
import { Rail } from "@/components/rail";
import { num, short, type Past } from "@/lib/data";
import { useDemo, useSceneUi, type Demo } from "@/lib/demo";
import { useIconSrc } from "@/lib/neon-icon";
import "@/app/profile.css";
import { useV } from "@/lib/variant";
import { ProfileB } from "@/components/b/profile-b";

/** Milestones as medals, each with what it stands for. A locked one says what's left when you tap it. */
const BADGES = (d: Demo) => {
  const started = d.earned > 0;
  return [
    { n: "1", label: "1st collab", Icon: Handshake, got: started, how: "Finish one challenge or brand collab." },
    { n: "10", label: "10 posts", Icon: Clapperboard, got: started, how: "Get 10 posts live through Solo." },
    { n: "50k", label: "50k views", Icon: Eye, got: started, how: "Reach 50,000 views across your Solo posts." },
    { n: "100", label: "100 posts", Icon: Crown, got: false, how: "Get 100 posts live through Solo." },
  ];
};
type Badge = ReturnType<typeof BADGES>[number];

function Medal({ b, big }: { b: Badge; big?: boolean }) {
  const Icon: LucideIcon = b.Icon;
  return (
    <span className={big ? "pf-medal pf-medal-big" : "pf-medal"} data-locked={b.got ? undefined : ""}>
      <Icon size={big ? 52 : 26} strokeWidth={2.2} />
      {!b.got && !big && <span className="pf-lock"><Lock size={12} strokeWidth={2.6} /></span>}
    </span>
  );
}

export default function Profile() {
  const ui = useSceneUi<{ unlocked: boolean }>();
  const d = useDemo();
  const icon = useIconSrc();
  const badges = BADGES(d);
  const [past, setPast] = useState<Past | null>(null);
  const [badge, setBadge] = useState<Badge | null>(ui.unlocked ? badges[2] : null);
  const money = d.earned >= 1000 ? `${(d.earned / 1000).toFixed(1)}k` : num(d.earned);
  const got = badges.filter((b) => b.got).length;
  const v = useV();
  if (v === "b") return <ProfileB d={d} />;
  return (
    <>
    <Scroll bottom={40}>
      <div className="pf-glow" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={d.avatar} alt="" />
      </div>
      <TopBar pinTitle="Profile" right={<>
        <Link href="/profile/edit" aria-label="Edit profile" className="grid size-10 place-items-center rounded-full"><Pencil size={21} /></Link>
        <SettingsButton />
      </>} />

      {/* who you are: the photo with its verified seal, your handle, where you are */}
      <div className="relative flex flex-col items-center px-5 pt-2 text-center">
        <span className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={d.avatar} alt="" width={108} height={108} className="pf-avatar size-[108px] object-cover" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={icon("verify-ig")} alt="Verified" width={38} height={38} className="absolute -right-1.5 -bottom-1 size-[38px] object-contain drop-shadow-[0_4px_8px_rgb(0_0_0/.45)]" />
        </span>
        <h1 className="mt-4 max-w-full truncate text-[24px] font-semibold tracking-[-0.02em]">@{d.handle}</h1>
        <span className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-muted"><MapPin size={13} /> {d.place}</span>
      </div>

      {/* two numbers, no box */}
      <div className="relative mx-5 mt-7 grid grid-cols-2">
        {([[icon("cash-coin"), `₹${money}`, "Earned"], [icon("views"), d.views, "Views"]] as const).map(([src, v, l], i) => (
          <div key={l} className={i ? "border-l border-line pl-6" : "pr-4"}>
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" width={30} height={30} className="size-[30px] object-contain" />
              <span className="v-display text-[34px] leading-none tracking-[-0.03em] tnum">{v}</span>
            </div>
            <div className="mt-1.5 text-[13px] text-muted">{l}</div>
          </div>
        ))}
      </div>

      {/* boosts and refer: an object each, a number, one word */}
      <div className="relative grid grid-cols-2 gap-3 px-5 pt-7">
        {[
          { href: "/profile/boosts", obj: "boost", c: "#ff7a3d", n: d.boostHours ? `${d.boostHours}h` : String(d.boosts), label: d.boostHours ? "Boost on" : d.boosts === 1 ? "Boost" : "Boosts" },
          { href: "/profile/refer", obj: "refer", c: "#ff2e88", n: String(d.referrals.length), label: d.referrals.length ? "Referred" : "Refer a friend" },
        ].map((t) => (
          <Link key={t.href} href={t.href} className="pf-tile pf-rim flex h-[150px] flex-col p-4" style={{ "--c": t.c } as CSSProperties}>
            <span className="flex items-start justify-between">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={icon(t.obj)} alt="" width={58} height={58} className="-mt-1 -ml-1 size-[58px] object-contain" />
              <ArrowUpRight size={20} className="text-muted" />
            </span>
            <span className="mt-auto flex items-baseline gap-2">
              <span className="v-display text-[34px] leading-none tnum">{t.n}</span>
              <span className="text-[14px] font-semibold">{t.label}</span>
            </span>
          </Link>
        ))}
      </div>

      {/* milestones as medals */}
      <div className="flex items-baseline justify-between px-5 pt-9 pb-4">
        <h2 className="text-[18px] font-semibold tracking-[-0.01em]">Milestones</h2>
        <span className="text-[13px] text-muted tnum">{got} of {badges.length}</span>
      </div>
      <div className="grid grid-cols-4 gap-2 px-5">
        {badges.map((b) => (
          <button key={b.n} onClick={() => setBadge(b)} aria-label={`${b.label}${b.got ? "" : ", locked"}`} className="flex flex-col items-center gap-2.5">
            <Medal b={b} />
            <span className={b.got ? "text-[12px] font-semibold" : "text-[12px] text-muted"}>{b.label}</span>
          </button>
        ))}
      </div>

      {/* past challenges: the pictures, what each paid, where you ranked */}
      <div className="flex items-baseline justify-between px-5 pt-9 pb-4">
        <h2 className="text-[18px] font-semibold tracking-[-0.01em]">Past challenges</h2>
        {d.past.length > 0 && <span className="text-[13px] text-muted tnum">₹{num(d.past.reduce((a, c) => a + c.earnings, 0))}</span>}
      </div>
      {d.past.length === 0 ? (
        <Empty obj="rank" title="No finished challenges yet" body="Your results land here when a challenge ends." action={<Link href="/challenges" className="btn-soft v-soft btn-sm">See challenges</Link>} />
      ) : (
        <Rail className="gap-3">
          {d.past.map((c) => {
            const [brand, name] = c.title.split(" · ");
            return (
              <button key={c.id} onClick={() => setPast(c)} aria-label={`${c.title}, earned ₹${num(c.earnings)}, rank ${c.rank}`} className="pf-reel pf-rim flex flex-col p-3 text-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.cover} alt="" />
                <span className="flex items-start justify-between">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.logo} alt={brand} width={30} height={30} className="size-[30px] logo-disc rounded-full bg-white object-contain p-[3px]" />
                  <span className="pf-rank"><Trophy size={12} /> #{c.rank}</span>
                </span>
                <span className="mt-auto text-white">
                  <span className="block truncate text-[12px] opacity-80">{name ?? brand}</span>
                  <span className="v-display block text-[24px] leading-[1.1] tnum">₹{num(c.earnings)}</span>
                </span>
              </button>
            );
          })}
        </Rail>
      )}
    </Scroll>

    <AnimatePresence>
      {badge && (
        <InfoSheet key="badge" title={badge.got ? "Milestone unlocked" : badge.label} onClose={() => setBadge(null)}>
          <div className="flex flex-col items-center pt-2 text-center">
            <Medal b={badge} big />
            <div className="v-display mt-5 text-[30px] leading-none">{badge.label}</div>
            <p className="mt-2 text-[14px] text-muted">{badge.got ? `@${d.handle} on Solo` : badge.how}</p>
          </div>
          {badge.got
            ? <Button block className="mt-6" onClick={() => shareLink({ title: badge.label, text: `I just hit "${badge.label}" on Solo.` })}><Share2 size={17} /> Share it</Button>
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
