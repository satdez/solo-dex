"use client";

import { useIconSrc } from "@/lib/neon-icon";
import Link from "next/link";
import { useState } from "react";
import { CheckCheck, Gift, Megaphone, MessagesSquare, Zap } from "lucide-react";
import { Scroll, TAB_SPACE } from "@/components/chrome";
import { Segmented, useFirstVisit } from "@/components/motion";
import type { CSSProperties } from "react";
import { ChallengeCard } from "@/components/challenge-card";
import { FolderTabs } from "@/components/folder-tabs";
import "@/app/submissions.css";
import { Chip, cx, type Hue } from "@/components/ui";
import { CHALLENGES, COLLABS, type CollabStatus, type CollabType } from "@/lib/data";

const FILTERS = ["All dm's", "Barter deals", "Paid collab", "Open applications"];
// Vivid chips: each filter wears its type's icon and hue (same hues as the collab type pills)
const FILTER_ICON = [MessagesSquare, Gift, Zap, Megaphone];
const FILTER_TONE = ["fchip-all", "fchip-barter", "fchip-paid", "fchip-open"];
// which collab type each chip shows (null = all)
const FILTER_TYPE: (CollabType | null)[] = [null, "barter deal", "paid collab", "open collab"];
const TYPE: Record<CollabType, { hue: Hue; icon: typeof Zap }> = {
  "barter deal": { hue: "pink", icon: Gift },
  "paid collab": { hue: "sun", icon: Zap },
  "open collab": { hue: "cyan", icon: Megaphone },
};
const STATUS: Record<CollabStatus, string> = {
  "collab pending approval": "muted",
  "draft in-review": "warn",
  approved: "good",
  "brand replied": "spark",
};

export default function Submissions() {
  const icon = useIconSrc(); // neon in dark mode, studio in light (lib/neon-icon.ts)
  const first = useFirstVisit("submissions");
  const [tab, setTab] = useState<"campaigns" | "collabs">("collabs");
  const [filter, setFilter] = useState(0);
  const shown = FILTER_TYPE[filter] ? COLLABS.filter((c) => c.type === FILTER_TYPE[filter]) : COLLABS;
  return (
    <>
      <Scroll bottom={TAB_SPACE}>
        <div style={{ paddingTop: "var(--safe-top)" }} />
        <h1 className="px-5 pt-5 text-[22px] font-semibold tracking-[-0.02em]">Your submissions</h1>

        <div className="classic-only px-5 pt-5">
          <Segmented value={tab} onChange={setTab} height={40} options={[["campaigns", "Your challenges"], ["collabs", "Your collabs"]]} />
        </div>

        {/* Vivid: the folder tabs from the campaign page; the open tab flares into the tinted panel below */}
        <div className="ft-scope" data-hue={tab}>
        <div className="vivid-only pt-5">
          <FolderTabs
            value={tab}
            onChange={setTab}
            tabs={[
              { id: "campaigns", label: "Your challenges", icon: icon("challenge") },
              { id: "collabs", label: "Your collabs", icon: icon("paid-collab") },
            ]}
          />
        </div>
        <div className="ft-panel">

        {tab === "collabs" ? (
          <>
            <div className="classic-only no-scrollbar flex gap-2 overflow-x-auto px-5 pt-5">
              {FILTERS.map((f, i) => (
                <Chip key={f} on={filter === i} onClick={() => setFilter(i)}>
                  {f}
                </Chip>
              ))}
            </div>
            <div className="vivid-only no-scrollbar flex gap-2 overflow-x-auto px-5 pt-5">
              {FILTERS.map((f, i) => {
                const FIcon = FILTER_ICON[i];
                return (
                  <button key={f} type="button" aria-pressed={filter === i} onClick={() => setFilter(i)} className={cx("fchip", FILTER_TONE[i])}>
                    <FIcon size={14} strokeWidth={2.2} /> {f}
                  </button>
                );
              })}
            </div>
            {/* re-keyed per filter, so the list fades in fresh when the filter changes */}
            <div key={filter} className="v-fade flex flex-col gap-3 px-5 pt-5">
              {shown.length === 0 && (
                <p className="py-10 text-center text-[13px] text-muted">No {FILTERS[filter].toLowerCase()} yet</p>
              )}
              {shown.map((c, i) => {
                const t = TYPE[c.type];
                const TIcon = t.icon;
                return (
                  <Link key={c.id} href={`/submissions/${c.id}`} className={cx("collab v-card flex gap-4 p-4", first && "v-enter")} style={first ? ({ ["--i" as string]: i } as CSSProperties) : undefined}>
                    <div className="relative shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.logo} alt="" className="size-[86px] rounded-full bg-white object-contain p-3" />
                      <span className={cx("type-pill absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold whitespace-nowrap", `j-${t.hue}`, `pill-${t.hue}`)}>
                        <TIcon size={10} /> {c.type}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[18px] font-semibold">{c.brand}</span>
                        <span className="flex shrink-0 items-center gap-2 text-[12px] text-muted">
                          {c.time}
                          {c.unread > 0 && <span className="unread v-jelly rounded-full px-1.5 text-[12px] font-semibold">{c.unread}</span>}
                        </span>
                      </div>
                      <span className={cx("status mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold", `st-${STATUS[c.status]}`)}>
                        <span className="st-dot size-1.5 rounded-full bg-current" /> <span className="st-label">{c.status}</span>
                      </span>
                      <p className="mt-2 flex gap-1.5 text-[12px] leading-snug text-muted">
                        <CheckCheck size={14} className="read-ticks shrink-0" />
                        <span className="line-clamp-2">{c.last}</span>
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        ) : (
          <div className="flex flex-col gap-4 px-5 pt-5">
            {CHALLENGES.filter((c) => c.stage !== "open").map((c) => (
              <ChallengeCard key={c.id} c={c} compact />
            ))}
          </div>
        )}
        </div>
        </div>
      </Scroll>
      <div className="tab-fade pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[140px]" />
    </>
  );
}
