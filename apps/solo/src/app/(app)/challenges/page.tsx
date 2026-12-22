"use client";

import { useState, type ReactNode } from "react";
import "@/app/submissions.css";
import { Clock, Crown, EyeOff, Search, SlidersHorizontal, Wallet, X } from "@/components/icons";
import { AnimatePresence, InfoSheet } from "@/components/kit";
import { ChallengeCard } from "@/components/challenge-card";
import { Empty, Page } from "@/components/flow";
import { Button, Chip, SoftButton } from "@/components/ui";
import { CLOSED } from "@/lib/data";
import { useChallenges, useDemo, useSceneUi } from "@/lib/demo";
import { useV } from "@/lib/variant";
import { Reveal } from "@/components/b/b-ui";
import { Rail } from "@/components/rail";
import { FolderTabs } from "@/components/folder-tabs";
import { SwipePanel } from "@/components/swipe-panel";
import { useIconSrc } from "@/lib/neon-icon";
import { UpcomingCard } from "@/components/b/home-b";
import { UPCOMING } from "@/lib/b-data";
import { useEffect, useRef } from "react";

const SORTS = ["Newest", "Pays most", "Ending soon"] as const;
const FORMATS = ["Any", "face", "no face"] as const;
const PAYS = [["Any", 0], ["₹5,000+", 5000], ["₹8,000+", 8000]] as const;

/** Every open challenge, with search, sort and filters. */
export default function AllChallenges() {
  const ui = useSceneUi<{ q: string; filters: boolean }>();
  const { challengesOn } = useDemo();
  const all = useChallenges().filter((c) => challengesOn && !CLOSED.includes(c.stage));
  const [q, setQ] = useState(ui.q ?? "");
  const [open, setOpen] = useState(!!ui.filters);
  const [sort, setSort] = useState<(typeof SORTS)[number]>("Newest");
  const [format, setFormat] = useState<(typeof FORMATS)[number]>("Any");
  const [pay, setPay] = useState(0);
  const on = (format !== "Any" ? 1 : 0) + (pay ? 1 : 0) + (sort !== "Newest" ? 1 : 0);
  const list = all
    .filter((c) => `${c.brand} ${c.title}`.toLowerCase().includes(q.trim().toLowerCase()) && (format === "Any" || c.formats.includes(format)) && c.maxPayout >= pay)
    .sort((a, b) => (sort === "Pays most" ? b.maxPayout - a.maxPayout : sort === "Ending soon" ? a.daysLeft - b.daysLeft : 0));
  const reset = () => { setQ(""); setFormat("Any"); setPay(0); setSort("Newest"); };
  // Variation B: open and upcoming in one switch, and the common filters as chips you can see without opening a sheet
  const v = useV();
  const [view, setView] = useState<"open" | "upcoming">("open");
  useEffect(() => { if (new URLSearchParams(location.search).get("show") === "upcoming") setView("upcoming"); }, []);
  const [searching, setSearching] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const openSearch = () => { setSearching(true); setTimeout(() => searchRef.current?.focus(), 220); };
  const closeSearch = () => { setSearching(false); setQ(""); };
  const icon = useIconSrc();
  const soon = UPCOMING.filter((u) => `${u.brand} ${u.title}`.toLowerCase().includes(q.trim().toLowerCase()));
  if (v === "b") return (
    <>
      <Page title="All challenges" right={
        <button onClick={() => (searching ? closeSearch() : openSearch())} aria-label={searching ? "Close search" : "Search challenges"} aria-expanded={searching}
          className="-mr-2 grid size-10 place-items-center b-press">
          {searching ? <X size={18} /> : <Search size={18} />}
        </button>
      }>
        <div className="px-5">
          {/* the list is short, so search waits behind the header icon and slides open when asked for */}
          <div className="b-search" data-open={searching || undefined}>
            <div className="min-h-0">
              <label className="field mt-2 flex h-12 items-center gap-2.5 px-4">
                <Search size={18} className="text-muted" />
                <input ref={searchRef} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search brands" aria-label="Search challenges" className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden" />
                {q && <button onClick={() => setQ("")} aria-label="Clear search" className="-mr-2 grid size-9 place-items-center text-muted"><X size={17} /></button>}
              </label>
            </div>
          </div>
        </div>
        {/* the same folder tabs and swipe as a challenge's About / Leaderboard */}
        <div className="ft-scope" data-hue={view} data-classic>
          <div className="pt-4">
            <FolderTabs classic value={view} onChange={setView} tabs={[
              { id: "open", label: `Open now · ${list.length}`, icon: icon("challenge") },
              { id: "upcoming", label: `Upcoming · ${soon.length}`, icon: icon("calendar") },
            ]} />
          </div>
          <SwipePanel tabs={["open", "upcoming"]} tab={view} setTab={setView}>
            {view === "open" && (
          <Rail className="gap-2 pt-5">
            {/* colour-coded like Pitch to brands' filters: each filter keeps one colour, in its icon and when on */}
            <button aria-pressed={sort === "Pays most"} onClick={() => setSort(sort === "Pays most" ? "Newest" : "Pays most")} className="fchip fchip-paid shrink-0"><Crown size={14} strokeWidth={2.2} /> Pays most</button>
            <button aria-pressed={sort === "Ending soon"} onClick={() => setSort(sort === "Ending soon" ? "Newest" : "Ending soon")} className="fchip fchip-barter shrink-0"><Clock size={14} strokeWidth={2.2} /> Ending soon</button>
            <button aria-pressed={format === "no face"} onClick={() => setFormat(format === "no face" ? "Any" : "no face")} className="fchip fchip-open shrink-0"><EyeOff size={14} strokeWidth={2.2} /> No face</button>
            <button aria-pressed={pay === 8000} onClick={() => setPay(pay === 8000 ? 0 : 8000)} className="fchip fchip-in shrink-0"><Wallet size={14} strokeWidth={2.2} /> ₹8,000+</button>
            <button aria-pressed={false} onClick={() => setOpen(true)} className="fchip fchip-all shrink-0"><SlidersHorizontal size={14} strokeWidth={2.2} /> More</button>
          </Rail>
            )}
            <div className="flex flex-col gap-3 px-5 pt-5 pb-2">
          {view === "open" ? (
            list.length === 0 ? <Empty obj="challenge" title={q ? `Nothing for “${q}”` : "No challenges right now"} body={all.length ? "Try another brand, or clear your filters." : "New ones open every Monday."} action={all.length > 0 && <SoftButton onClick={reset}>Show all challenges</SoftButton>} />
              : list.map((c, i) => <Reveal key={c.id} delay={Math.min(i, 4) * 50}><ChallengeCard c={c} /></Reveal>)
          ) : (
            soon.length === 0 ? <Empty obj="challenge" title={`Nothing upcoming for “${q}”`} body="Try another brand." />
              : soon.map((u, i) => <Reveal key={u.id} delay={i * 50}><UpcomingCard u={u} /></Reveal>)
          )}
            </div>
          </SwipePanel>
        </div>
      </Page>
      <AnimatePresence>
        {open && (
          <InfoSheet key="f" title="Filters" onClose={() => setOpen(false)}>
            <Group label="Sort by">{SORTS.map((s) => <Chip key={s} on={sort === s} onClick={() => setSort(s)}>{s}</Chip>)}</Group>
            <Group label="Show your face">{FORMATS.map((s) => <Chip key={s} on={format === s} onClick={() => setFormat(s)}>{s === "face" ? "Yes" : s === "no face" ? "No" : s}</Chip>)}</Group>
            <Group label="Earn up to">{PAYS.map(([l, v]) => <Chip key={l} on={pay === v} onClick={() => setPay(v)}>{l}</Chip>)}</Group>
            <Button block className="mt-7" onClick={() => setOpen(false)}>Show {list.length} challenge{list.length === 1 ? "" : "s"}</Button>
            {on > 0 && <SoftButton block className="mt-3" onClick={reset}>Clear all</SoftButton>}
          </InfoSheet>
        )}
      </AnimatePresence>
    </>
  );
  return (
    <>
      <Page title="All challenges">
        <div className="ch-page-glow" aria-hidden />
        <div className="relative">
        <div className="flex gap-2 px-5 pt-2">
          <label className="field flex h-12 flex-1 items-center gap-2.5 px-4">
            <Search size={18} className="text-muted" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search brands" aria-label="Search challenges" className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden" />
            {q && <button onClick={() => setQ("")} aria-label="Clear search" className="-mr-2 grid size-9 place-items-center text-muted"><X size={17} /></button>}
          </label>
          <button onClick={() => setOpen(true)} aria-label={`Filters${on ? `, ${on} on` : ""}`} className="field relative grid size-12 place-items-center">
            <SlidersHorizontal size={19} />
            {on > 0 && <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-ink text-[12px] font-semibold text-bg tnum">{on}</span>}
          </button>
        </div>
        {list.length === 0 ? (
          <Empty obj="challenge" title={q ? `Nothing for “${q}”` : "No challenges right now"} body={all.length ? "Try another brand, or clear your filters." : "New ones drop every Monday."} action={all.length > 0 && <SoftButton onClick={reset}>Show all challenges</SoftButton>} />
        ) : (
          <>
            <div className="px-5 pt-5 pb-3 text-[14px] text-muted"><span className="font-semibold text-ink tnum">{list.length}</span> open now</div>
            <div className="flex flex-col gap-3 px-5">{list.map((c) => <ChallengeCard key={c.id} c={c} />)}</div>
          </>
        )}
        </div>
      </Page>
      <AnimatePresence>
        {open && (
          <InfoSheet key="f" title="Filters" onClose={() => setOpen(false)}>
            <Group label="Sort by">{SORTS.map((s) => <Chip key={s} on={sort === s} onClick={() => setSort(s)}>{s}</Chip>)}</Group>
            <Group label="Show your face">{FORMATS.map((s) => <Chip key={s} on={format === s} onClick={() => setFormat(s)}>{s === "face" ? "Yes" : s === "no face" ? "No" : s}</Chip>)}</Group>
            <Group label="Earn up to">{PAYS.map(([l, v]) => <Chip key={l} on={pay === v} onClick={() => setPay(v)}>{l}</Chip>)}</Group>
            <Button block className="mt-7" onClick={() => setOpen(false)}>Show {list.length} challenge{list.length === 1 ? "" : "s"}</Button>
            {on > 0 && <SoftButton block className="mt-3" onClick={reset}>Clear all</SoftButton>}
          </InfoSheet>
        )}
      </AnimatePresence>
    </>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-5 first:mt-0">
      <div className="text-[13px] font-semibold text-muted">{label}</div>
      <div className="mt-2.5 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
