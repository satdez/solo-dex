"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { BRANDS, useTheme } from "@/lib/theme";
import { Phone } from "./phone";

export const SCREENS: { href: string; label: string }[] = [
  { href: "/onboarding", label: "Onboarding" },
  { href: "/", label: "Home" },
  { href: "/campaign/coke-zero-black", label: "Campaign" },
  { href: "/campaign/coke-zero-black/submit", label: "Submit draft" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/wallet", label: "Wallet" },
  { href: "/inbox", label: "Inbox" },
  { href: "/profile", label: "Profile" },
];

/** Desktop: a control panel beside the phone. Phone-sized windows and framed screens get the bare app. */
export function Stage({ children }: { children: ReactNode }) {
  const [bare, setBare] = useState(true);
  useEffect(() => {
    const decide = () => setBare(document.documentElement.dataset.bare === "1" || window.innerWidth < 520);
    decide();
    window.addEventListener("resize", decide);
    return () => window.removeEventListener("resize", decide);
  }, []);

  if (bare) return <Phone>{children}</Phone>;

  return (
    <div className="stage grid h-dvh grid-cols-[260px_1fr] bg-[#0c0c10] text-[#eceaf5]" data-mode="dark">
      <Panel />
      <div className="min-h-0 p-6">
        <Phone>{children}</Phone>
      </div>
    </div>
  );
}

function Panel() {
  const { state, set } = useTheme();
  const path = usePathname();
  return (
    <aside className="flex flex-col gap-7 overflow-y-auto border-r border-white/8 p-6 text-[13px]">
      <div>
        <div className="text-[18px] font-semibold">Solo</div>
        <div className="text-white/50">App replica · theme lab</div>
      </div>

      <Group label="Theme">
        <Seg options={[["classic", "Classic"], ["vivid", "Vivid"]]} value={state.theme} onChange={(v) => set({ theme: v as never })} />
      </Group>
      <Group label="Mode">
        <Seg options={[["dark", "Dark"], ["light", "Light"]]} value={state.mode} onChange={(v) => set({ mode: v as never })} />
      </Group>
      <Group label={state.theme === "vivid" ? "Brand hue" : "Brand hue (Vivid only)"}>
        <div className="flex gap-2">
          {BRANDS.map((b) => (
            <button
              key={b.id}
              title={b.id}
              onClick={() => set({ brand: b.id })}
              className="size-7 rounded-full transition-transform hover:scale-110"
              style={{ background: b.hex, boxShadow: state.brand === b.id ? `0 0 0 2px #0c0c10, 0 0 0 4px ${b.hex}` : "inset 0 -3px 6px rgb(0 0 0 / .25)" }}
            />
          ))}
        </div>
      </Group>

      <Group label="Screens">
        <nav className="flex flex-col">
          {SCREENS.map((s) => {
            const on = s.href === "/" ? path === "/" : path === s.href;
            return (
              <Link key={s.href} href={s.href} className={`rounded-lg px-3 py-2 ${on ? "bg-white/10 text-white" : "text-white/60 hover:text-white"}`}>
                {s.label}
              </Link>
            );
          })}
        </nav>
      </Group>

      <a href="/board" className="mt-auto rounded-lg border border-white/12 px-3 py-2 text-center text-white/80 hover:bg-white/5">
        Open the Vivid board →
      </a>
    </aside>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="text-[11px] font-semibold tracking-[.08em] text-white/40 uppercase">{label}</div>
      {children}
    </div>
  );
}

function Seg({ options, value, onChange }: { options: [string, string][]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-xl bg-white/6 p-1">
      {options.map(([id, label]) => (
        <button key={id} onClick={() => onChange(id)} className={`rounded-lg py-1.5 font-semibold ${value === id ? "bg-white text-black" : "text-white/60"}`}>
          {label}
        </button>
      ))}
    </div>
  );
}
