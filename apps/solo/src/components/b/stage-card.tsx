"use client";
/** Variation B's stage card on a challenge: where you are in the journey, the one thing to know, and when.
 *  Replaces the generic callout (coloured hairline box + dot + bold line + grey paragraph). Reasons:
 *  docs/variation-b-rationale.md, "Stage card". */
import { useEffect, useState, type ReactNode } from "react";
import { Check } from "@/components/icons";
import { iconSrc, useDarkMode } from "@/lib/neon-icon";
import { cx } from "@/components/ui";

export type StageTone = "good" | "warn" | "bad" | "muted" | "next" | "post";
const STEPS = ["Draft", "Review", "Post", "Paid"] as const;

/** "Thu, 7 pm" for a moment `h` hours from now: a real time reads as a promise, "within 36 hours" as a policy */
export function dueLabel(h: number) {
  const d = new Date(Date.now() + h * 3600e3);
  d.setMinutes(0, 0, 0); // round down to the hour, so the promise is a clean time and always kept
  const day = d.toLocaleDateString("en-IN", { weekday: "short" });
  const t = d.toLocaleTimeString("en-IN", { hour: "numeric", hour12: true }).toLowerCase();
  return `${day}, ${t}`;
}

export function StageCard({ tone, kicker, title, body, obj, step, due, action }: {
  tone: StageTone; kicker: string; title: string; body?: ReactNode; obj: string; step?: number; due?: number; action?: ReactNode;
}) {
  const dark = useDarkMode();
  return (
    <section className={cx("b-stage", `tn-${tone}`)} role={tone === "bad" ? "alert" : undefined}>
      <div className="flex items-start gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={iconSrc(obj, dark)} alt="" width={40} height={40} className="b-stage-obj" draggable={false} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="b-stage-kick">{kicker}</span>
            {due !== undefined && <DueTimer hours={due} />}
          </div>
          <h3 className="b-stage-title">{title}</h3>
          {body && <p className="b-stage-body">{body}</p>}
        </div>
      </div>
      {action && <div className="mt-3.5 flex gap-2 pl-[52px]">{action}</div>}
      {step !== undefined && <StagePath step={step} />}
    </section>
  );
}

/** Draft, Review, Post, Paid: labels, not a bar. Earlier steps ticked, the current one lifted. */
/** the glow object for each step: phone (draft), hourglass (review), paper plane (post), coin (paid) */
export const STEP_ICONS = ["step-draft", "step-review", "step-post", "step-paid"];

export function StagePath({ step, className }: { step: number; className?: string }) {
  // a read-only stepper: dots on a line, labels under them. No groove, no raised pill, nothing that looks pressable
  return (
    <ol className={cx("b-steps", className)} aria-label="Your progress">
      {/* the line runs in segments between the objects, so it never shows through the glass */}
      {STEPS.slice(1).map((_, i) => (
        <span key={i} aria-hidden className="b-steps-seg" data-on={i < step || undefined} data-lead={i === step - 1 || undefined}
          style={{ left: `calc(${(i + 0.5) * 25}% + 20px)`, right: `calc(${100 - (i + 1.5) * 25}% + 20px)` }}><i /></span>
      ))}
      {STEPS.map((s, i) => {
        const state = i < step ? "done" : i === step ? "now" : "next";
        return (
          <li key={s} data-state={state} aria-current={i === step ? "step" : undefined}>
            <span className="b-step-dot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/icons/neon/${STEP_ICONS[i]}.webp`} alt="" width={30} height={30} draggable={false} />
              {state === "done" && <span className="b-step-tick"><Check size={8} strokeWidth={4} /></span>}
            </span>
            <span className="b-step-label">{s}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** The stage in one line, for the challenge's sticky bar: object, what's happening, and the time left. */
export function StageLine({ tone, title, due }: { tone: StageTone; obj?: string; kicker?: string; title: string; due?: number }) {
  return (
    <div className={cx("b-stage-line", `tn-${tone}`)} role="status">
      <div className="b-bar-title">
        {title}
        {due !== undefined && <DueTimer hours={due} className="ml-2 align-middle" />}
      </div>
    </div>
  );
}

/** A live countdown to the creator's own deadline (hours from now): "47h 59m 12s", ticking every second. Starts after
 *  mount so server and client render the same; turns urgent red under 12 hours. */
export function DueTimer({ hours, className }: { hours: number; className?: string }) {
  const [end, setEnd] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const t0 = Date.now();
    setEnd(t0 + hours * 3_600_000);
    setNow(t0);
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [hours]);
  const left = end === null ? hours * 3600 : Math.max(0, Math.floor((end - now) / 1000));
  const h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), sec = left % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span className={cx("b-stage-due b-due-timer tnum", h < 12 && "is-urgent", className)} aria-label={`${h} hours ${m} minutes left`}>
      {h}h {pad(m)}m <span className="b-due-sec">{pad(sec)}s</span>
    </span>
  );
}
