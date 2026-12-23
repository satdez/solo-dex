"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ArrowUpRight, CheckCheck, Gift, Handshake, Megaphone, MessagesSquare, Trophy, Zap } from "@/components/icons";
import { Scroll, TAB_SPACE } from "@/components/chrome";
import { useFirstVisit } from "@/components/motion";
import { ChallengeCard } from "@/components/challenge-card";
import { Empty, Status } from "@/components/flow";
import { FolderTabs } from "@/components/folder-tabs";
import { SwipePanel } from "@/components/swipe-panel";
import "@/app/submissions.css";
import { Rail } from "@/components/rail";
import { cx, type Hue } from "@/components/ui";
import { COLLAB_TONE, STAGE, type CollabType } from "@/lib/data";
import { useChallenges, useDemo, useSceneUi } from "@/lib/demo";
import { useIconSrc } from "@/lib/neon-icon";
import { useV } from "@/lib/variant";

// each filter wears its type's icon and hue (same hues as the collab type pills); type null = all
const FILTERS: { label: string; icon: typeof Zap; tone: string; type: CollabType | null }[] = [
  { label: "All chats", icon: MessagesSquare, tone: "fchip-all", type: null },
  { label: "Barter deals", icon: Gift, tone: "fchip-barter", type: "barter deal" },
  { label: "Paid collabs", icon: Zap, tone: "fchip-paid", type: "paid collab" },
  { label: "Open applications", icon: Megaphone, tone: "fchip-open", type: "open collab" },
];
const TYPE: Record<CollabType, { hue: Hue; icon: typeof Zap }> = {
  "barter deal": { hue: "pink", icon: Gift },
  "paid collab": { hue: "sun", icon: Zap },
  "open collab": { hue: "cyan", icon: Megaphone },
};
const GROUPS = [["action", "Needs you"], ["review", "In review"], ["live", "Live"], ["done", "Finished"]] as const;

export default function Submissions() {
  const icon = useIconSrc();
  const first = useFirstVisit("submissions");
  const ui = useSceneUi<{ tab: "campaigns" | "collabs" }>();
  const { collabs } = useDemo();
  const joined = useChallenges().filter((c) => STAGE[c.stage].group);
  const isB = useV() === "b";
  const [tab, setTab] = useState<"campaigns" | "collabs">(ui.tab ?? (collabs.length ? "collabs" : "campaigns"));
  const [filter, setFilter] = useState(0);
  const f = FILTERS[filter];
  const shown = f.type ? collabs.filter((c) => c.type === f.type) : collabs;
  return (
    <>
      <Scroll bottom={TAB_SPACE}>
        <div style={{ paddingTop: "var(--safe-top)" }} />
        {/* B: Pitch a brand rides the heading row as a quiet link instead of a full-width button under the list; the
            short label fits beside the title in one row down to a 360px-wide phone */}
        <div className="flex items-center justify-between gap-3 px-5 pt-5">
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] whitespace-nowrap">Your submissions</h1>
          {isB && <Link href="/pitch" className="b-head-link b-press">Pitch a brand <ArrowUpRight size={15} strokeWidth={2.2} /></Link>}
        </div>

        {/* folder tabs, as on the challenge page: the open tab flares into the tinted panel below */}
        <div className="ft-scope" data-hue={tab} data-classic>
          <div className="pt-5">
            <FolderTabs classic value={tab} onChange={setTab} tabs={[{ id: "campaigns", label: "Your challenges", icon: icon("challenge"), glyph: Trophy }, { id: "collabs", label: "Your collabs", icon: icon("paid-collab"), glyph: Handshake }]} />
          </div>
          {/* swipe sideways between the two, like the challenge page's About / Leaderboard */}
          <SwipePanel tabs={["campaigns", "collabs"]} tab={tab} setTab={setTab}>
            {tab === "campaigns" ? (
              joined.length === 0 ? (
                <Empty obj="submission" title="No submissions yet" body="Send a draft to a challenge and track it here, from review to payout." action={<Link href="/challenges" className="btn v-jelly">Find a challenge</Link>} />
              ) : (
                <div className="v-fade pb-2">
                  {GROUPS.map(([g, label]) => {
                    const list = joined.filter((c) => STAGE[c.stage].group === g);
                    return list.length > 0 && (
                      <section key={g}>
                        <h2 className="flex items-baseline gap-2 px-5 pt-6 pb-3 text-[16px] font-semibold">{label} <span className="text-[14px] text-muted tnum">{list.length}</span></h2>
                        <div className="flex flex-col gap-3 px-5">{list.map((c) => <ChallengeCard key={c.id} c={c} compact />)}</div>
                      </section>
                    );
                  })}
                </div>
              )
            ) : collabs.length === 0 ? (
              <Empty obj="paid-collab" title="No brand chats yet" body="Pitch to a brand at your own rate. When they reply, the chat opens here." action={<Link href="/pitch" className="btn v-jelly">See brands</Link>} />
            ) : (
              <>
                <Rail className="gap-2 pt-5">
                  {FILTERS.map((x, i) => (
                    <button key={x.label} type="button" aria-pressed={filter === i} onClick={() => setFilter(i)} className={cx("fchip", x.tone)}>
                      <x.icon size={14} strokeWidth={2.2} /> {x.label}
                    </button>
                  ))}
                </Rail>
                {/* re-keyed per filter, so the list fades in fresh when the filter changes */}
                <div key={filter} className="v-fade flex flex-col gap-3 px-5 pt-5">
                  {shown.length === 0 && <p className="py-10 text-center text-[14px] text-muted">No {f.label.toLowerCase()} yet</p>}
                  {shown.map((c, i) => {
                    const { hue, icon: TIcon } = TYPE[c.type];
                    return (
                      <Link key={c.id} href={`/submissions/${c.id}`} className={cx("collab v-card flex gap-4 p-4", first && "v-enter")} style={first ? ({ ["--i" as string]: i } as CSSProperties) : undefined}>
                        <div className="relative shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={c.logo} alt="" className="size-[86px] logo-disc rounded-full bg-white object-contain p-3" />
                          <span className={cx("type-pill absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold whitespace-nowrap", `j-${hue}`)}><TIcon size={10} /> {c.type}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-[18px] font-semibold">{c.brand}</span>
                            <span className="flex shrink-0 items-center gap-2 text-[12px] text-muted">{c.time}{c.unread > 0 && <span className="unread v-jelly rounded-full px-1.5 text-[12px] font-semibold">{c.unread}</span>}</span>
                          </div>
                          <Status tone={COLLAB_TONE[c.status]} className="mt-1.5 first-letter:uppercase">{c.status}</Status>
                          <p className="mt-1.5 flex gap-1.5 text-[13px] leading-snug text-muted"><CheckCheck size={14} className="read-ticks mt-0.5 shrink-0" /><span className="line-clamp-2">{c.last}</span></p>
                        </div>
                      </Link>
                    );
                  })}
                  {!isB && <Link href="/pitch" className="btn-soft v-soft mt-2 w-full">Pitch to another brand <ArrowUpRight size={18} /></Link>}
                </div>
              </>
            )}
          </SwipePanel>
        </div>
      </Scroll>
      <div className="tab-fade pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[140px]" />
    </>
  );
}

/** The list follows the switch: the new tab's content slides in a short way from the side the pill moved to. A plain CSS
 *  animation on a keyed element: no exit pass and no layout measuring, so the switch never waits on the list. */
