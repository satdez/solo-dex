"use client";

import { useState, type ReactNode } from "react";
import "@/app/submissions.css";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, InfoSheet } from "@/components/kit";
import { ChallengeCard } from "@/components/challenge-card";
import { Empty, Page } from "@/components/flow";
import { Button, Chip, SoftButton } from "@/components/ui";
import { CLOSED } from "@/lib/data";
import { useChallenges, useDemo, useSceneUi } from "@/lib/demo";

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
