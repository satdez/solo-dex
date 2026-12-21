"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronRight, LayoutGrid, SkipForward } from "@/components/icons";
import { FLOWS, type Scene } from "@/lib/scenes";

/** The board's left column: every Solo flow, its states, and "show the whole flow". */
export function FlowsPanel({ away, scene, flow, onScene, onFlow, onSkip }: {
  /** you've tapped on to another screen: the state is where you started, not where you are */
  away?: boolean; scene: string | null; flow: string | null; onScene: (s: Scene) => void; onFlow: (id: string | null) => void; onSkip: () => void;
}) {
  const home = FLOWS.find((f) => f.id === flow || f.groups.some((g) => g.scenes.some((s) => s.id === scene)))?.id ?? null;
  const [open, setOpen] = useState<string | null>(null);
  const current = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (home) setOpen(home); }, [home]);
  useEffect(() => { current.current?.scrollIntoView({ block: "nearest" }); }, [scene, open]);
  return (
    <aside className="flex w-[236px] shrink-0 flex-col border-r border-white/8 text-[13px]" aria-label="Solo flows and states">
      <nav className="board-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-4">
        {FLOWS.map((f) => {
          const on = open === f.id;
          return (
            <div key={f.id}>
              <div className={`group flex items-center rounded-[10px] ${flow === f.id ? "bg-white/10" : "hover:bg-white/5"}`}>
                <button aria-expanded={on} onClick={() => setOpen(on ? null : f.id)} className="flex h-9 min-w-0 flex-1 items-center gap-1.5 pl-1.5 text-left font-semibold text-white/90">
                  <ChevronRight size={14} className={`shrink-0 text-white/40 transition-transform duration-150 ${on ? "rotate-90" : ""}`} />
                  <span className="truncate">{f.label}</span>
                </button>
                <button onClick={() => onFlow(flow === f.id ? null : f.id)} aria-pressed={flow === f.id} title={`Show every state of ${f.label}`} aria-label={`Show every state of ${f.label}`}
                  className={`grid size-9 shrink-0 place-items-center rounded-[10px] ${flow === f.id ? "text-white" : "text-white/35 hover:text-white"}`}><LayoutGrid size={14} /></button>
              </div>
              {on && (
                <div className="pb-2">
                  {f.groups.map((g) => (
                    <div key={g.label} className="pt-1.5">
                      <div className="px-[26px] py-1 text-[12px] text-white/40">{g.label}</div>
                      {g.scenes.map((s) => (
                        <button key={s.id} ref={s.id === scene ? current : undefined} aria-current={s.id === scene || undefined} onClick={() => onScene(s)}
                          className={`block w-full truncate rounded-[9px] py-1.5 pr-2 pl-[26px] text-left ${s.id === scene ? (away ? "text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/.3)]" : "bg-white text-black") : "text-white/70 hover:bg-white/6 hover:text-white"}`}>{s.label}</button>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <div className="border-t border-white/8 p-2">
        <button onClick={onSkip} disabled={!!flow} title="Plays the other side: approves the draft, counts the views, sends the money" className="flex h-9 w-full items-center justify-center gap-2 rounded-[10px] bg-white/6 font-medium text-white/85 hover:bg-white/10 disabled:opacity-40">
          <SkipForward size={14} /> Skip the wait
        </button>
      </div>
    </aside>
  );
}
