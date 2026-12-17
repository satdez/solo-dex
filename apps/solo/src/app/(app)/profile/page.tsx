"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, MapPin, Pencil, Share2, Trophy, Users, Zap } from "lucide-react";
import { AnimatePresence, InfoSheet, SettingsButton, shareLink } from "@/components/kit";
import { Scroll, TopBar } from "@/components/chrome";
import { Avatar, Button, Card, Hero, SectionTitle, Tile, cx } from "@/components/ui";
import { Empty } from "@/components/flow";
import { ModIcon } from "@/components/mod-icon";
import { num, short, type Past } from "@/lib/data";
import { useDemo, useSceneUi, type Demo } from "@/lib/demo";

/** Milestones, and how far along you are. A locked one says what's left when you tap it. */
const BADGES = (d: Demo) => {
  const started = d.earned > 0;
  return [
    { n: "1", label: "First collab", got: started, how: "Finish one challenge or brand collab." },
    { n: "10", label: "10 posts", got: started, how: "Get 10 posts live through Solo." },
    { n: "50k", label: "50k views", got: started, how: "Reach 50,000 views across your Solo posts." },
    { n: "100", label: "100 posts", got: false, how: "Get 100 posts live through Solo." },
  ];
};
type Badge = ReturnType<typeof BADGES>[number];

export default function Profile() {
  const ui = useSceneUi<{ unlocked: boolean }>();
  const d = useDemo();
  const badges = BADGES(d);
  const [past, setPast] = useState<Past | null>(null);
  const [badge, setBadge] = useState<Badge | null>(ui.unlocked ? badges[2] : null);
  const money = d.earned >= 1000 ? `${(d.earned / 1000).toFixed(1)}k` : num(d.earned);
  return (
    <>
    <Scroll bottom={40}>
      <TopBar title="Profile" right={<SettingsButton />} />

      <div className="flex items-center gap-4 px-5 pt-3">
        <Avatar src={d.avatar} size={76} ring />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[21px] font-semibold">@{d.handle}</div>
          <div className="mt-1 flex items-center gap-1 text-[13px] text-muted"><MapPin size={13} className="shrink-0" /> <span className="truncate">{d.place}</span></div>
        </div>
        <Link href="/profile/edit" aria-label="Edit profile" className="btn-soft v-soft btn-sm shrink-0"><Pencil size={14} /> Edit</Link>
      </div>

      <div className="px-5 pt-5">
        <Card className="grid grid-cols-2 divide-x divide-line py-4">
          {[[`₹${money}`, "Cash earned"], [d.views, "Views on Solo"]].map(([v, l]) => (
            <div key={l} className="px-4">
              <div className="v-display text-[28px] leading-none font-semibold tracking-[-0.03em] tnum">{v}</div>
              <div className="mt-1.5 text-[13px] text-muted">{l}</div>
            </div>
          ))}
        </Card>
      </div>

      <div className="flex flex-col gap-3 px-5 pt-5">
        <Link href="/profile/boosts">
          <Card className="flex items-center gap-4 p-4">
            <ModIcon obj="boost" tileHue="spark" size={44} line={<Zap size={19} fill="currentColor" />} />
            <div className="flex-1">
              <div className="text-[16px] font-semibold">{d.boosts ? `${d.boosts} cash boost${d.boosts > 1 ? "s" : ""} ready` : "No cash boosts left"}</div>
              <div className="text-[13px] text-muted">{d.boostHours ? `One is running, ${d.boostHours}h left` : d.boosts ? "Use one to lift a challenge's payout by 25%" : "Refer a creator to get more"}</div>
            </div>
            <ArrowRight size={20} />
          </Card>
        </Link>
        <Link href="/profile/refer">
          <Card className="flex items-center gap-4 p-4">
            <ModIcon obj="refer" size={44} line={<Users size={19} />} />
            <div className="flex-1">
              <div className="text-[16px] font-semibold">Refer a creator</div>
              <div className="text-[13px] text-muted">{d.referrals.length ? `${d.referrals.length} joined with your code` : "Get a cash boost for each one who posts"}</div>
            </div>
            <ArrowRight size={20} />
          </Card>
        </Link>
      </div>

      <SectionTitle>Milestones</SectionTitle>
      <div className="grid grid-cols-4 gap-3 px-5">
        {badges.map((b) => (
          <button key={b.n} onClick={() => setBadge(b)} className="flex flex-col items-center gap-2">
            <Tile hue={b.got ? "brand" : undefined} size={70} solid={b.got}>
              <span className={cx("text-[20px] font-semibold tnum", !b.got && "text-muted")}>{b.n}</span>
            </Tile>
            <span className="text-center text-[12px] text-muted">{b.label}</span>
          </button>
        ))}
      </div>

      <SectionTitle>Past challenges</SectionTitle>
      {d.past.length === 0 && <Empty obj="rank" title="No finished challenges yet" body="Your results land here when a challenge ends: views, rank and what you earned." action={<Link href="/challenges" className="btn-soft v-soft btn-sm">See challenges</Link>} />}
      <div className="flex flex-col gap-3 px-5">
        {d.past.map((c) => (
          <button key={c.id} onClick={() => setPast(c)} className="text-left">
          <Card className="card-rim overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.cover} alt="" className="h-[130px] w-full object-cover" />
            <div className="flex items-center gap-3 py-4 pl-4">
              <div className="flex-1">
                <div className="text-[16px] font-semibold">{c.title}</div>
                <div className="mt-2 flex gap-5 text-[12px] text-muted">
                  <span className="flex items-center gap-1.5"><Eye size={14} /> <b className="text-ink">{short(c.views)}</b> views</span>
                  <span className="flex items-center gap-1.5"><Trophy size={14} /> <b className="text-ink">#{c.rank}</b> of {c.of}</span>
                </div>
              </div>
              <div className="earn-tag rounded-l-[10px] px-4 py-2 text-right">
                <div className="text-[12px] opacity-75">Earned</div>
                <div className="text-[20px] font-semibold tnum">₹{num(c.earnings)}</div>
              </div>
            </div>
          </Card>
          </button>
        ))}
      </div>
    </Scroll>

    <AnimatePresence>
      {badge && (
        <InfoSheet key="badge" title={badge.got ? "Milestone unlocked" : badge.label} onClose={() => setBadge(null)}>
          {badge.got ? (
            <>
              <Hero live className="v-bloom p-5" style={{ ["--aura-x" as string]: "78%", ["--aura-y" as string]: "24%" }}>
                <div className="v-display pt-10 text-[72px] leading-[.85] font-semibold tracking-[-0.05em]">{badge.n}</div>
                <div className="mt-4 text-[17px] font-semibold">{badge.label}</div>
                <div className="mt-1 text-[14px] text-muted">@{d.handle} on Solo</div>
              </Hero>
              <Button block className="mt-5" onClick={() => shareLink({ title: badge.label, text: `I just hit "${badge.label}" on Solo.` })}><Share2 size={17} /> Share it</Button>
            </>
          ) : (
            <>
              <p className="text-[15px] leading-[1.45] text-muted">{badge.how}</p>
              <Link href="/challenges" className="btn v-jelly mt-6 w-full">See challenges</Link>
            </>
          )}
        </InfoSheet>
      )}
      {past && (
        <InfoSheet key="past" title={past.title} onClose={() => setPast(null)}>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[[short(past.views), "views"], [`#${past.rank}`, `of ${past.of}`], [`₹${num(past.earnings)}`, "earned"]].map(([v, l]) => (
              <div key={l} className="rounded-[16px] bg-raised py-3">
                <div className="text-[18px] font-semibold tnum">{v}</div>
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
