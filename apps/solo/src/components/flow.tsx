"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type InputHTMLAttributes, type ReactNode } from "react";
import { Check, ChevronRight, type LucideIcon } from "@/components/icons";
import { useIconSrc } from "@/lib/neon-icon";
import { Scroll, TopBar } from "./chrome";
import { Hero, cx } from "./ui";
import { SHEET_TAB_OVERLAP, SheetTab } from "./sheet-tab";
import { useV } from "@/lib/variant";
import "@/app/campaign.css";
import "@/app/flow.css";

/**
 * The pieces every flow and state is built from, so a wait, a problem or an empty list always looks the same.
 * Tone is meaning: good = money or done, warn = waiting, bad = needs fixing, next = your turn, muted = closed.
 */
export type Tone = "good" | "warn" | "bad" | "next" | "muted";

/** A 3D object (neon in dark mode), or a line icon on a glass disc when there's no object for it. */
export function Obj({ obj, icon: Icon, size = 64, className }: { obj?: string; icon?: LucideIcon; size?: number; className?: string }) {
  const src = useIconSrc();
  if (obj)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src(obj, size > 40 && obj !== "calendar" ? "full" : "sm")} alt="" width={size} height={size} draggable={false} className={cx("pointer-events-none object-contain select-none", className)} style={{ width: size, height: size }} />;
  return Icon ? <span className={cx("fl-disc", className)}><Icon size={32} strokeWidth={1.75} /></span> : null;
}

/**
 * A whole screen that says what just happened. Top: the dark stage, lit in the outcome's colour, object then words.
 * Bottom: the content sheet with what comes next, and the one action. Without `sheet` the stage fills the screen.
 */
export function Outcome({ tone, obj, icon, title, body, sheetTitle, sheet, actions, bar = true, barTitle, onBack, art }: {
  tone: Tone | "social"; obj?: string; icon?: LucideIcon; title: ReactNode; body: ReactNode;
  /** a light picture behind the top instead of the coloured glow; the type turns ink */
  art?: string;
  sheetTitle?: string; sheet?: ReactNode; actions?: ReactNode; bar?: boolean; barTitle?: string; onBack?: () => void;
}) {
  const isB = useV() === "b";
  if (isB && !art) return <OutcomeB {...{ obj, icon, title, body, sheetTitle, sheet, actions, bar, barTitle, onBack }} />;
  const words = (
    <div className={cx("px-5", art && "fl-art-words")}>
      {!art && <Obj obj={obj} icon={icon} size={104} className="fl-obj -ml-1 mb-5" />}
      <h1 className=" max-w-[320px] text-[30px] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">{title}</h1>
      <p className="mt-3 max-w-[330px] text-[15px] leading-[1.45] text-muted">{body}</p>
    </div>
  );
  return (
    <div className={cx("onb absolute inset-0 flex flex-col", art && "fl-art-page")}>
      <Hero className={cx("v-aura-bleed flex flex-col", `fl-${tone}`, !sheet && "flex-1", art && "fl-art")} style={{ paddingBottom: sheet ? SHEET_TAB_OVERLAP + (art ? 18 : 28) : 0, "--aura-k": 0, "--bleed-fade": "0px" } as CSSProperties}>
        {art ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={art} alt="" aria-hidden className="fl-art-img" />
        ) : <div className="fl-glow" aria-hidden />}
        {bar ? <TopBar title={barTitle} onBack={onBack} /> : <div style={{ height: "calc(var(--safe-top) + 24px)" }} />}
        {sheet ? <div className="pt-5">{art && <div className="fl-art-room" aria-hidden />}{words}</div> : (
          <>
            <div className="flex-1" />
            {words}
            <div className="flex-[1.4]" />
            {actions && <div className="flex flex-col gap-3 px-5 pb-12">{actions}</div>}
          </>
        )}
      </Hero>
      {sheet && (
        <>
          <SheetTab><h2 className="text-[18px] font-semibold tracking-[-0.01em]">{sheetTitle}</h2></SheetTab>
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pt-2 pb-4">{sheet}</div>
          {actions && <div className="flex flex-col gap-3 px-5 pt-3 pb-12">{actions}</div>}
        </>
      )}
    </div>
  );
}

/**
 * Variation B's outcome: no lit stage and no folder-tab cut. The page stays one colour; the object and the words sit
 * at the top, then a plain section with a hairline above its title holds what comes next, and the action sits at the
 * bottom. The object carries the tone, so the screen doesn't need a coloured glow to say it.
 */
function OutcomeB({ obj, icon, title, body, sheetTitle, sheet, actions, bar, barTitle, onBack }: {
  obj?: string; icon?: LucideIcon; title: ReactNode; body: ReactNode; sheetTitle?: string; sheet?: ReactNode; actions?: ReactNode;
  bar?: boolean; barTitle?: string; onBack?: () => void;
}) {
  const words = (
    <div className="px-5">
      <Obj obj={obj} icon={icon} size={88} className="fl-obj -ml-1 mb-5" />
      <h1 className="max-w-[320px] text-[28px] leading-[1.1] font-semibold tracking-[-0.03em] text-balance">{title}</h1>
      <p className="mt-2.5 max-w-[330px] text-[15px] leading-[1.45] text-muted">{body}</p>
    </div>
  );
  return (
    <div className="b-outcome absolute inset-0 flex flex-col">
      {bar ? <TopBar title={barTitle} onBack={onBack} /> : <div style={{ height: "calc(var(--safe-top) + 24px)" }} />}
      {sheet ? (
        <>
          <div className="shrink-0 pt-4 pb-7">{words}</div>
          <div className="b-sec-head mx-5"><h2 className="text-[17px] font-semibold tracking-[-0.01em]">{sheetTitle}</h2></div>
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-5 pt-1 pb-4">{sheet}</div>
          {actions && <div className="flex flex-col gap-3 px-5 pt-3 pb-12">{actions}</div>}
        </>
      ) : (
        <>
          <div className="flex-1" />
          {words}
          <div className="flex-[1.4]" />
          {actions && <div className="flex flex-col gap-3 px-5 pb-12">{actions}</div>}
        </>
      )}
    </div>
  );
}

/** Steps on one rail: done (check), now (violet), later (outline). The same nodes as the payout ladder. */
export function Timeline({ steps, at }: { steps: { title: string; body?: string }[]; at: number }) {
  return (
    <ol className="flex flex-col">
      {steps.map((s, i) => {
        const st = i < at ? "done" : i === at ? "next" : "later";
        return (
          <li key={s.title} className={cx("fl-step relative flex gap-3 pb-5 last:pb-0", `pl-${st}`)} style={{ "--node": "28px", "--hue": "#7d5cff" } as CSSProperties}>
            {i < steps.length - 1 && <span aria-hidden className="absolute top-7 bottom-0 left-[13px] w-[2px]" style={{ background: i < at ? "var(--ink)" : "color-mix(in srgb, var(--ink) 12%, transparent)" }} />}
            <span className="pl-node" aria-hidden>{st === "done" ? <Check size={14} strokeWidth={3} /> : <span className="text-[12px] font-semibold tnum">{i + 1}</span>}</span>
            <span className="min-w-0 flex-1 pt-[3px]">
              <span className="block text-[15px] font-semibold">{s.title}</span>
              {s.body && <span className="mt-0.5 block text-[13px] leading-snug text-muted">{s.body}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Something on this screen needs saying: why, and the way out. */
export function Notice({ tone, title, children, action, className }: { tone: Tone; title: string; children?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cx("fl-notice p-4", `tn-${tone}`, className)} role={tone === "bad" ? "alert" : undefined}>
      <div className="flex items-center gap-2 text-[15px] font-semibold"><span className="tn-dot" /> {title}</div>
      {children && <div className="mt-1.5 text-[14px] leading-[1.45] text-muted">{children}</div>}
      {action && <div className="mt-3.5 flex gap-2">{action}</div>}
    </div>
  );
}

/** An empty list: an object, what will be here, and how to fill it. */
export function Empty({ obj, title, body, action }: { obj: string; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="v-fade flex flex-col items-center px-8 pt-12 pb-10 text-center">
      <Obj obj={obj} size={72} />
      <div className="mt-4 text-[18px] font-semibold tracking-[-0.01em]">{title}</div>
      <p className="mt-1.5 max-w-[270px] text-[14px] leading-[1.45] text-muted">{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** The state of one thing, as a dot and a word. */
export function Status({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return <span className={cx("inline-flex items-center gap-1.5 text-[13px] font-semibold", `tn-${tone}`, className)}><span className="tn-dot" /> {children}</span>;
}

/** Labelled text field with its own help or error line. */
export function Field({ label, error, help, good, before, after, className, ...input }: {
  label?: string; error?: string | false; help?: ReactNode; good?: boolean; before?: ReactNode; after?: ReactNode; className?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={cx("block", className)}>
      {label && <span className="mb-2 block text-[13px] font-semibold text-muted">{label}</span>}
      <span className={cx("field flex h-14 items-center gap-2.5 px-4", error && "is-bad fl-shake", good && "is-good")}>
        {before}
        <input {...input} aria-invalid={!!error} className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted" />
        {after}
      </span>
      {(error || help) && <span className={cx("mt-2 block text-[13px] leading-snug", error ? "font-semibold text-bad" : "text-muted")}>{error || help}</span>}
    </label>
  );
}

/** A sub-page: top bar, scrolling body, and an optional pinned action at the bottom. */
export function Page({ title, right, foot, children, onBack, bar = true }: { bar?: boolean; title?: string; right?: ReactNode; foot?: ReactNode; children: ReactNode; onBack?: () => void }) {
  return (
    <>
      <Scroll bottom={foot ? 130 : 48}>
        {bar && <TopBar title={title} right={right} onBack={onBack} />}
        {children}
      </Scroll>
      {foot && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-5 pt-10 pb-10" style={{ background: "linear-gradient(to top, var(--bg) 62%, transparent)" }}>
          <div className="pointer-events-auto">{foot}</div>
        </div>
      )}
    </>
  );
}

/** Grouped rows on one card (settings, help, choices). */
export function Rows({ label, children, className }: { label?: string; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      {label && <h2 className="px-1 pb-2 text-[13px] font-semibold text-muted">{label}</h2>}
      <div className="card v-card divide-y divide-line overflow-hidden">{children}</div>
    </section>
  );
}
export function Row({ icon: Icon, obj, title, body, value, href, onClick, tone, chevron = true, right }: {
  icon?: LucideIcon; obj?: string; title: ReactNode; body?: ReactNode; value?: ReactNode; href?: string; onClick?: () => void; tone?: "bad"; chevron?: boolean; right?: ReactNode;
}) {
  const inner = (
    <>
      {obj ? <Obj obj={obj} size={34} /> : Icon && <Icon size={20} strokeWidth={1.9} className="shrink-0" />}
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{title}</span>
        {body && <span className="mt-0.5 block text-[13px] leading-snug text-muted">{body}</span>}
      </span>
      {value && <span className="text-[14px] text-muted">{value}</span>}
      {right ?? (chevron && (href || onClick) && <ChevronRight size={18} className="shrink-0 text-muted" />)}
    </>
  );
  const c = cx("flex min-h-[58px] w-full items-center gap-3.5 px-4 py-3 text-left", tone === "bad" && "text-bad", (href || onClick) && "transition-colors active:bg-raised");
  if (href?.startsWith("/")) return <Link href={href} className={c}>{inner}</Link>;
  if (href) return <a href={href} target="_blank" rel="noopener noreferrer" className={c}>{inner}</a>;
  return onClick ? <button type="button" onClick={onClick} className={c}>{inner}</button> : <div className={c}>{inner}</div>;
}

export function Switch({ on }: { on: boolean }) {
  return (
    <span className={cx("relative h-[26px] w-[44px] shrink-0 rounded-full transition-colors duration-200", on ? "bg-[var(--v-lime)]" : "bg-[color-mix(in_srgb,var(--ink)_18%,transparent)]")} aria-hidden>
      <span className="absolute top-[3px] left-[3px] size-5 rounded-full bg-white shadow transition-transform duration-200 ease-out" style={{ transform: on ? "translateX(18px)" : undefined }} />
    </span>
  );
}

/** One choice from a short list, with a tick on the current one. */
export function Choices({ value, options, onPick }: { value: string; options: string[][]; onPick: (v: string) => void }) {
  return (
    <div role="radiogroup" className="divide-y divide-line">
      {options.map(([id, label, note]) => (
        <button key={id} role="radio" aria-checked={id === value} onClick={() => onPick(id)} className="flex min-h-[54px] w-full items-center gap-3 text-left text-[16px] font-semibold">
          <span className="flex-1">{label}</span>
          {note && <span className="font-normal text-muted tnum">{note}</span>}
          <span className="w-5">{id === value && <Check size={18} />}</span>
        </button>
      ))}
    </div>
  );
}

export const Spinner = () => <span className="fl-spin" role="status" aria-label="Loading" />;
export const Sk = ({ className, style }: { className?: string; style?: CSSProperties }) => <span aria-hidden className={cx("fl-sk block", className)} style={style} />;

/** Loading versions of the main screens: the same layout, in grey. */
export function ScreenSkeleton({ kind }: { kind: "stage" | "money" | "list" }) {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-busy="true" aria-label="Loading">
      {kind !== "list" ? (
        <>
          <Hero className="v-aura-bleed stage-banner" style={{ paddingBottom: SHEET_TAB_OVERLAP + 16, "--aura-k": 0, "--bleed-fade": "0px" } as CSSProperties}>
            <div style={{ paddingTop: "var(--safe-top)" }} />
            <div className="flex items-center justify-between px-5 pt-1"><Sk className="h-6 w-16" /><Sk className="size-[34px] !rounded-full" /></div>
            {kind === "money" ? <div className="px-5 pt-5"><Sk className="aspect-[1.64] w-full !rounded-[20px]" /><Sk className="mt-5 h-[54px] w-full !rounded-full" /></div> : <div className="px-5 pt-6"><Sk className="h-3.5 w-28" /><Sk className="mt-3 h-11 w-40" /><Sk className="mt-3 h-3 w-24" /><Sk className="mt-5 h-8 w-[100px] !rounded-full" /></div>}
          </Hero>
          <SheetTab><Sk className="h-5 w-32" /></SheetTab>
        </>
      ) : (
        <div style={{ paddingTop: "calc(var(--safe-top) + 20px)" }} className="px-5 pb-5"><Sk className="h-6 w-44" /><div className="mt-6 flex gap-2"><Sk className="h-11 flex-1" /><Sk className="h-11 flex-1" /></div></div>
      )}
      <div className="flex flex-col gap-3 px-5 pt-1">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="card v-card overflow-hidden" style={{ opacity: 1 - i * 0.2 }}>
            {kind === "stage" && <Sk className="h-[120px] !rounded-none" />}
            <div className="flex items-center gap-3 p-4"><Sk className="size-11 !rounded-full" /><div className="flex-1"><Sk className="h-4 w-3/5" /><Sk className="mt-2 h-3 w-2/5" /></div><Sk className="h-5 w-14" /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Counts down once a second from `from`; null when done. Paused shows the starting value. */
export function useCountdown(from: number, paused = false) {
  const [n, setN] = useState(from);
  useEffect(() => {
    if (paused || n <= 0) return;
    const t = setTimeout(() => setN(n - 1), 1000);
    return () => clearTimeout(t);
  }, [n, paused]);
  return [n, setN] as const;
}
