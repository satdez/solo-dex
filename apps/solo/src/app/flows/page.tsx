"use client";

import { useState } from "react";
import { ChevronRight } from "@/components/icons";
import { FLOWS, sceneUrl } from "@/lib/scenes";
import { resetDemo } from "@/lib/demo";
import { Rows, Row } from "@/components/flow";
import { cx } from "@/components/ui";

/** Every flow and state, to open on a phone (shake, then "All flows and states"). On a desktop, the board does this. */
export default function Flows() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <main className="h-dvh overflow-y-auto bg-bg text-ink" style={{ paddingTop: "max(20px, env(safe-area-inset-top))" }}>
      <div className="mx-auto max-w-[480px] px-5 pb-16">
        <h1 className="pt-4 text-[28px] font-semibold tracking-[-0.03em]">Flows and states</h1>
        <p className="mt-1.5 text-[14px] leading-[1.45] text-muted">Open any one. From there the app works normally.</p>
        <Rows className="mt-6">
          <Row title="Usual creator, from Home" body="Clears everything you did" onClick={() => { resetDemo(); window.location.assign("/"); }} />
        </Rows>
        <div className="mt-3 flex flex-col gap-3">
          {FLOWS.map((f) => {
            const on = open === f.id;
            return (
              <div key={f.id} className="card v-card overflow-hidden">
                <button aria-expanded={on} onClick={() => setOpen(on ? null : f.id)} className="flex min-h-[58px] w-full items-center gap-3 px-4 text-left text-[16px] font-semibold">
                  <span className="flex-1">{f.label}</span>
                  <span className="text-[14px] font-normal text-muted tnum">{f.groups.reduce((n, g) => n + g.scenes.length, 0)}</span>
                  <ChevronRight size={18} className={cx("text-muted transition-transform duration-200", on && "rotate-90")} />
                </button>
                {on && f.groups.map((g) => (
                  <section key={g.label} className="border-t border-line px-4 pt-3 pb-2">
                    <h2 className="text-[13px] font-semibold text-muted">{g.label}</h2>
                    {/* a full load: the scene is read once, as the app starts */}
                    {g.scenes.map((s) => <a key={s.id} href={sceneUrl(s)} className="flex min-h-11 items-center text-[15px]">{s.label}</a>)}
                  </section>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
