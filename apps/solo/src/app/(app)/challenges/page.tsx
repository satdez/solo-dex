"use client";

import { useState, type ReactNode } from "react";
import "@/app/submissions.css";
import { Search, SlidersHorizontal, X } from "@/components/icons";
import { AnimatePresence, InfoSheet } from "@/components/kit";
import { ChallengeCard } from "@/components/challenge-card";
import { Empty, Page } from "@/components/flow";
import { Button, Chip, SoftButton } from "@/components/ui";
import { CLOSED } from "@/lib/data";
import { useChallenges, useDemo, useSceneUi } from "@/lib/demo";
import { useV } from "@/lib/variant";
import { Reveal, Segmented } from "@/components/b/b-ui";
import { UpcomingCard } from "@/components/b/home-b";
import { UPCOMING } from "@/lib/b-data";
import { useEffect } from "react";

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
  const soon = UPCOMING.filter((u) => `${u.brand} ${u.title}`.toLowerCase().includes(q.trim().toLowerCase()));
  if (v === "b") return (
    <>
      <Page title="All challenges">
        <div className="px-5 pt-2">
          <label className="field flex h-12 items-center gap-2.5 px-4">
            <Search size={18} className="text-muted" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search brands" aria-label="Search challenges" className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden" />
            {q && <button onClick={() => setQ("")} aria-label="Clear search" className="-mr-2 grid size-9 place-items-center text-muted"><X size={17} /></button>}
          </label>
          <div className="pt-4"><Segmented value={view} onChange={setView} className="b-seg-full" options={[{ id: "open", label: "Open now", count: list.length }, { id: "upcoming", label: "Upcoming", count: soon.length }]} /></div>
        </div>
        {view === "open" && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pt-4">
            <Chip on={sort === "Pays most"} onClick={() => setSort(sort === "Pays most" ? "Newest" : "Pays most")} className="shrink-0">Pays most</Chip>
            <Chip on={sort === "Ending soon"} onClick={() => setSort(sort === "Ending soon" ? "Newest" : "Ending soon")} className="shrink-0">Ending soon</Chip>
            <Chip on={format === "no face"} onClick={() => setFormat(format === "no face" ? "Any" : "no face")} className="shrink-0">No face</Chip>
            <Chip on={pay === 8000} onClick={() => setPay(pay === 8000 ? 0 : 8000)} className="shrink-0">₹8,000+</Chip>
            <Chip on={false} onClick={() => setOpen(true)} className="shrink-0"><SlidersHorizontal size={14} /> More</Chip>
          </div>
        )}
        <div key={view} className="b-swap flex flex-col gap-3 px-5 pt-4">
          {view === "open" ? (
            list.length === 0 ? <Empty obj="challenge" title={q ? `Nothing for “${q}”` : "No challenges right now"} body={all.length ? "Try another brand, or clear your filters." : "New ones open every Monday."} action={all.length > 0 && <SoftButton onClick={reset}>Show all challenges</SoftButton>} />
              : list.map((c, i) => <Reveal key={c.id} delay={Math.min(i, 4) * 50}><ChallengeCard c={c} /></Reveal>)
          ) : (
            soon.length === 0 ? <Empty obj="challenge" title={`Nothing upcoming for “${q}”`} body="Try another brand." />
              : soon.map((u, i) => <Reveal key={u.id} delay={i * 50}><UpcomingCard u={u} /></Reveal>)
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
