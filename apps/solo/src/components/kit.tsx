"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Settings, X } from "@/components/icons";
import { MotionSheet } from "./motion";

/* ── toast: a short confirmation pill above the tab bar. Call toast("…") from anywhere. ── */

const EVT = "solo-toast";
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent(EVT, { detail: message }));
}

/** Mounted once in the app layout. */
export function Toaster() {
  const [msg, setMsg] = useState<{ text: string; key: number } | null>(null);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const on = (e: Event) => {
      setMsg({ text: (e as CustomEvent<string>).detail, key: Date.now() });
      clearTimeout(t);
      t = setTimeout(() => setMsg(null), 2400);
    };
    window.addEventListener(EVT, on);
    return () => { window.removeEventListener(EVT, on); clearTimeout(t); };
  }, []);
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[104px] z-50 flex justify-center px-6" aria-live="polite">
      <AnimatePresence>
        {msg && (
          <motion.div key={msg.key} initial={{ opacity: 0, y: 10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.22 }} className="v-glass rounded-full px-4 py-2.5 text-center text-[13px] font-semibold shadow-lg">
            {msg.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── share: the phone's share sheet where there is one, else copy the link ── */

export async function shareLink({ title, text, url }: { title: string; text?: string; url?: string }) {
  const link = url ?? window.location.origin + window.location.pathname; // the page itself, without view settings
  try {
    if (navigator.share) {
      await navigator.share({ title, text, url: link });
      return;
    }
  } catch (e) {
    if ((e as Error).name === "AbortError") return; // they closed the share sheet
  }
  try {
    await navigator.clipboard.writeText(link);
    toast("Link copied");
  } catch {
    toast("Couldn't share, try again");
  }
}

/* ── info sheet: a bottom sheet with a title and anything inside ── */

export function InfoSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <MotionSheet label={title} onClose={onClose} className="sheet v-glass relative w-full rounded-t-[28px] px-5 pt-3 pb-10">
      <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-faint" />
      <button onClick={onClose} className="v-press absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full text-muted" aria-label="Close">
        <X size={20} />
      </button>
      <h2 className="pr-10 text-[20px] font-semibold tracking-[-0.01em]">{title}</h2>
      <div className="mt-4">{children}</div>
    </MotionSheet>
  );
}

/** Numbered steps for an info sheet. */
export function StepList({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="flex flex-col gap-4">
      {steps.map((s, i) => (
        <li key={s.title} className="flex gap-3">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--ink)_10%,transparent)] text-[13px] font-semibold tnum">{i + 1}</span>
          <div>
            <div className="text-[15px] font-semibold">{s.title}</div>
            <div className="mt-0.5 text-[13px] leading-snug text-muted">{s.body}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ── settings: the gear on Payout and Profile ── */

export function SettingsButton() {
  return (
    <Link href="/settings" aria-label="Settings" className="grid size-10 place-items-center rounded-full">
      <Settings size={24} />
    </Link>
  );
}

export { AnimatePresence };
