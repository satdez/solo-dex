"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, MapPin, Pencil, Share2, Trophy, Users, Wallet, Zap } from "lucide-react";
import { AnimatePresence, InfoSheet, SettingsButton, SettingsSheet, StepList, shareLink, toast } from "@/components/kit";
import { Scroll, TopBar } from "@/components/chrome";
import { Avatar, Card, Tile, cx, type Hue, SectionTitle } from "@/components/ui";
import { ModIcon } from "@/components/mod-icon";
import { ME, PAST_CHALLENGES, num, short } from "@/lib/data";

/** Milestone badges (mood board: jelly tiles with a dotted ring and a number). */
const BADGES: { n: string; label: string; hue: Hue; got: boolean }[] = [
  { n: "1", label: "First collab", hue: "orange", got: true },
  { n: "10", label: "10 posts", hue: "cyan", got: true },
  { n: "50k", label: "50k views", hue: "violet", got: true },
  { n: "100", label: "100 posts", hue: "pink", got: false },
];

type Past = (typeof PAST_CHALLENGES)[number];

export default function Profile() {
  const [sheet, setSheet] = useState<"settings" | "edit" | "boosts" | null>(null);
  const [past, setPast] = useState<Past | null>(null);
  const [handle, setHandle] = useState(ME.handle);
  const [place, setPlace] = useState(ME.location);
  const close = () => setSheet(null);
  return (
    <>
    <Scroll bottom={40}>
      <TopBar title="Profile" right={<SettingsButton onOpen={() => setSheet("settings")} />} />

      <div className="flex items-center gap-4 px-5 pt-3">
        <Avatar src={ME.avatar} size={76} ring />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[21px] font-semibold">@ {handle}</div>
          <div className="mt-1 flex items-center gap-1 text-[13px] text-muted">
            <MapPin size={13} /> {place}
          </div>
        </div>
        <button onClick={() => setSheet("edit")} className="btn v-jelly btn-sm !h-9 !text-[13px]">
          <Pencil size={14} /> Edit profile
        </button>
      </div>

      {/* stats */}
      <div className="classic-only mt-5 grid grid-cols-2 border-y border-line py-4">
        <Stat icon={<Wallet size={18} />} label="Cash earned" value={`₹${(ME.cashEarned / 1000).toFixed(1)}k`} />
        <Stat icon={<Eye size={18} />} label="Views on solo" value={ME.views} />
      </div>
      <div className="vivid-only px-5 pt-5">
        <Card className="grid grid-cols-2 divide-x divide-line py-4">
          <div className="px-4">
            <div className="v-display text-[28px] leading-none font-semibold tracking-[-0.03em] tnum">₹{(ME.cashEarned / 1000).toFixed(1)}k</div>
            <div className="mt-1.5 text-[13px] text-muted">Cash earned</div>
          </div>
          <div className="px-4">
            <div className="v-display text-[28px] leading-none font-semibold tracking-[-0.03em] tnum">{ME.views}</div>
            <div className="mt-1.5 text-[13px] text-muted">Views on Solo</div>
          </div>
        </Card>
      </div>

      {/* boosts */}
      <div className="flex flex-col gap-3 px-5 pt-5">
        <button onClick={() => setSheet("boosts")} className="boost classic-only flex items-center gap-3 px-4 py-4 text-left">
          <span className="grid size-7 place-items-center rounded-full bg-black/80 text-brand"><Zap size={14} fill="currentColor" /></span>
          <span className="flex-1 text-[17px] font-semibold">
            0{ME.boosts} <span className="boost-hl">cash boosts</span> available
          </span>
          <ArrowRight size={20} />
        </button>
        <button onClick={() => setSheet("boosts")} className="vivid-only text-left">
        <Card className="flex items-center gap-4 p-4">
          <ModIcon obj="boost" orb="sun" tileHue="spark" size={44} line={<Zap size={19} fill="currentColor" />} />
          <div className="flex-1">
            <div className="text-[16px] font-semibold">0{ME.boosts} cash boosts ready</div>
            <div className="text-[13px] text-muted">Use one to lift a payout by 25%</div>
          </div>
          <ArrowRight size={20} />
        </Card>
        </button>
        <button className="text-left" onClick={() => shareLink({ title: "Join me on Solo", text: `Brands pay creators on Solo. Use my code ${ME.handle.toUpperCase()} to get a 1.5x cash boost.`, url: `${window.location.origin}/onboarding?ref=${ME.handle}` })}>
        <Card className="flex items-center gap-4 p-4">
          <ModIcon obj="refer" orb="pink" size={44} line={<Users size={19} />} />
          <div className="flex-1">
            <div className="text-[16px] font-semibold">
              Earn <span className="classic-only inline text-brand">1.5x</span><span className="vivid-only inline">1.5x</span> cash boosts
            </div>
            <div className="text-[13px] text-muted">Refer & earn</div>
          </div>
          <ArrowRight size={20} />
        </Card>
        </button>
      </div>

      {/* badges: Vivid shows achievements as jelly milestone tiles */}
      <div className="vivid-only">
        <SectionTitle>Milestones</SectionTitle>
        <div className="grid grid-cols-4 gap-3 px-5">
          {BADGES.map((b) => (
            <div key={b.n} className="flex flex-col items-center gap-2">
              <Tile hue={b.got ? "brand" : undefined} size={70} solid={b.got}>
                <span className={cx("text-[20px] font-semibold tnum", !b.got && "text-muted")}>{b.n}</span>
              </Tile>
              <span className="text-center text-[12px] text-muted">{b.label}</span>
            </div>
          ))}
        </div>
      </div>

      <SectionTitle>Past challenges</SectionTitle>
      <div className="flex flex-col gap-3 px-5">
        {PAST_CHALLENGES.map((c) => (
          <button key={c.id} onClick={() => setPast(c)} className="text-left">
          <Card className="overflow-hidden">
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
      {sheet === "settings" && <SettingsSheet key="settings" onClose={close} />}
      {sheet === "edit" && (
        <InfoSheet key="edit" title="Edit profile" onClose={close}>
          <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); const d = new FormData(e.currentTarget);
            setHandle(String(d.get("handle") || handle).replace(/^@/, "")); setPlace(String(d.get("place") || place)); close(); toast("Profile updated"); }}>
            <label className="text-[12px] font-semibold text-muted">Instagram handle
              <input name="handle" defaultValue={handle} className="mt-1.5 h-12 w-full rounded-[14px] bg-[color-mix(in_srgb,var(--ink)_7%,transparent)] px-4 text-[15px] font-semibold text-ink outline-none" />
            </label>
            <label className="text-[12px] font-semibold text-muted">City
              <input name="place" defaultValue={place} className="mt-1.5 h-12 w-full rounded-[14px] bg-[color-mix(in_srgb,var(--ink)_7%,transparent)] px-4 text-[15px] font-semibold text-ink outline-none" />
            </label>
            <button type="submit" className="btn v-jelly mt-2 w-full">Save</button>
          </form>
        </InfoSheet>
      )}
      {sheet === "boosts" && (
        <InfoSheet key="boosts" title={`${ME.boosts} cash boosts ready`} onClose={close}>
          <StepList steps={[
            { title: "Finish a challenge", body: "Boosts apply to payouts from challenges you complete." },
            { title: "Pick a payout to boost", body: "Choose it when you withdraw. The boost lifts that payout by 25%." },
            { title: "Get more by referring", body: "Every creator who joins with your code earns you 1.5x boosts." },
          ]} />
          <Link href="/payout" onClick={close} className="btn v-jelly mt-6 w-full">Use a boost</Link>
        </InfoSheet>
      )}
      {past && (
        <InfoSheet key="past" title={past.title} onClose={() => setPast(null)}>
          <div className="grid grid-cols-3 gap-2 text-center">
            {[[short(past.views), "views"], [`#${past.rank}`, `of ${past.of}`], [`₹${num(past.earnings)}`, "earned"]].map(([v, l]) => (
              <div key={l} className="rounded-[16px] bg-[color-mix(in_srgb,var(--ink)_6%,transparent)] py-3">
                <div className="text-[18px] font-semibold tnum">{v}</div>
                <div className="text-[12px] text-muted">{l}</div>
              </div>
            ))}
          </div>
          <button className="btn v-jelly mt-6 w-full gap-2" onClick={() => shareLink({ title: past.title, text: `I ranked #${past.rank} of ${past.of} on ${past.title} with Solo.` })}>
            <Share2 size={16} /> Share result
          </button>
        </InfoSheet>
      )}
    </AnimatePresence>
    </>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 px-5 first:border-r first:border-line">
      <span className="grid size-10 place-items-center rounded-full border border-line">{icon}</span>
      <div>
        <div className="text-[12px] text-muted">{label}</div>
        <div className="text-[22px] font-semibold">{value}</div>
      </div>
    </div>
  );
}
