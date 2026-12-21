"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Copy, X } from "@/components/icons";
import { Button, Hero, cx } from "./ui";
import { AutoHeight, CountUp, MotionSheet, Steps, SwapIcon, useCopied } from "./motion";
import { MIN_WITHDRAW, num, tdsOn } from "@/lib/data";

/* ───────────── withdraw: amount → review → receipt ───────────── */

export function WithdrawSheet({
  balance, earned, to, initial, start, onWithdrawn, onClose,
}: { balance: number; earned: number; to: string; initial?: string; start?: "amount" | "review" | "done"; onWithdrawn: (amount: number) => void; onClose: () => void }) {
  const [step, setStepRaw] = useState<"amount" | "review" | "done">(start ?? "amount");
  const ORDER = ["amount", "review", "done"];
  const [dir, setDir] = useState(1);
  const setStep = (next: "amount" | "review" | "done") => {
    setDir(ORDER.indexOf(next) >= ORDER.indexOf(step) ? 1 : -1);
    setStepRaw(next);
  };
  const [raw, setRaw] = useState(initial ?? String(balance));
  const amount = Number(raw) || 0;
  const tds = tdsOn(amount, earned);
  const receive = amount - tds;
  const error = amount > balance ? `You have ₹${num(balance)} available` : amount > 0 && amount < MIN_WITHDRAW ? `The minimum is ₹${MIN_WITHDRAW}` : "";
  const valid = amount >= MIN_WITHDRAW && amount <= balance;
  // demo receipt values (a real build gets these from the payout API)
  const ref = "UTR 4521 8890 1203";

  return (
    <SheetFrame onClose={onClose} label="Withdraw">
      <AutoHeight>
      <Steps step={step} dir={dir}>
      {step === "amount" && (
        <>
          <div className="text-[22px] font-semibold">Withdraw</div>
          <div className="mt-1 text-[14px] text-muted tnum">₹{num(balance)} available</div>
          <label className="v-display mt-6 flex items-center justify-center gap-1 text-[52px] font-semibold tracking-[-0.04em] tnum">
            <span className="text-muted">₹</span>
            <input
              inputMode="numeric"
              aria-label="Amount to withdraw"
              value={raw}
              onChange={(e) => setRaw(e.target.value.replace(/\D/g, "").slice(0, 7))}
              style={{ width: `${Math.max(raw.length, 1) + 0.2}ch` }}
              className="bg-transparent outline-none"
            />
          </label>
          <div className={cx("min-h-5 text-center text-[13px]", error ? "font-semibold text-bad" : "text-muted")}>{error || (tds ? "1% TDS applies: you've been paid over ₹20,000 this year" : "")}</div>
          <div className="mt-4 flex justify-center gap-2">
            {[1000, 5000].filter((v) => v < balance).map((v) => (
              <button key={v} onClick={() => setRaw(String(v))} className="chip v-chip !h-10 !px-4" aria-pressed={amount === v}>
                ₹{num(v)}
              </button>
            ))}
            <button onClick={() => setRaw(String(balance))} className="chip v-chip !h-10 !px-4" aria-pressed={amount === balance}>
              All ₹{num(balance)}
            </button>
          </div>
          <Button block className="mt-7" aria-disabled={!valid} onClick={() => valid && setStep("review")}>
            Review <ArrowRight size={18} />
          </Button>
        </>
      )}

      {step === "review" && (
        <>
          <button onClick={() => setStep("amount")} className="-ml-1 flex h-10 items-center gap-1.5 text-[14px] font-semibold text-muted">
            <ArrowLeft size={18} /> Edit amount
          </button>
          <div className="mt-1 text-[22px] font-semibold">Check before you send</div>
          <div className="mt-5 rounded-[18px] border border-line">
            <Line label="Withdraw" value={`₹${num(amount)}`} />
            <Line label="TDS (1%)" value={tds ? `−₹${num(tds)}` : "₹0"} note={tds ? "Shows in your Form 26AS; you can claim it when you file taxes" : undefined} />
            <Line label="You'll receive" value={`₹${num(receive)}`} strong />
            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div>
                <div className="text-[13px] text-muted">To</div>
                <div className="text-[15px] font-semibold tracking-[.04em]">{to}</div>
              </div>
              <Link href="/payout/method" className="flex h-10 items-center px-2 text-[14px] font-semibold underline underline-offset-4">Change</Link>
            </div>
          </div>
          <p className="mt-3 text-[13px] text-muted">Usually lands in under 30 minutes. Bank holidays can take longer.</p>
          <Button block className="mt-6" onClick={() => { onWithdrawn(amount); setStep("done"); }}>
            Withdraw ₹{num(amount)}
          </Button>
        </>
      )}

      {step === "done" && (
        <>
          {/* money sent is a moment */}
          <Hero live className="v-bloom mt-8 p-5" style={{ ["--aura-x" as string]: "78%", ["--aura-y" as string]: "24%" }}>
            <span className="v-swap grid size-10 place-items-center rounded-full bg-white text-[#0c0c0d]" style={{ animationDelay: "220ms" }}><Check size={20} strokeWidth={2.6} /></span>
            <div className="v-display mt-8 text-[40px] leading-none font-semibold tracking-[-0.04em] tnum">₹<CountUp value={receive} from={0} duration={0.9} /></div>
            <div className="mt-2 text-[14px] text-muted">is on its way to {to}</div>
          </Hero>
          
          <div className="mt-4 rounded-[18px] border border-line">
            <Line label="Reference" value={ref} action={<CopyRef value={ref} />} />
            <Line label="Requested" value="Today, 4:12 pm" />
            <Line label="Expected by" value="Today, 4:42 pm" />
          </div>
          <p className="mt-3 text-[13px] text-muted">It&apos;s in your history as &ldquo;on its way&rdquo;. If it hasn&apos;t landed by tomorrow, share this reference with support.</p>
          <Button block className="mt-6" onClick={onClose}>Done</Button>
        </>
      )}
      </Steps>
      </AutoHeight>
    </SheetFrame>
  );
}

export function Line({ label, value, note, strong, action }: { label: string; value: string; note?: string; strong?: boolean; action?: ReactNode }) {
  return (
    <div className="border-b border-line px-4 py-3.5 last:border-b-0">
      <div className="flex items-center justify-between gap-3">
        <span className={cx("text-[14px]", strong ? "font-semibold" : "text-muted")}>{label}</span>
        <span className="flex items-center gap-1">
          <span className={cx("tnum", strong ? "text-[20px] font-semibold" : "text-[15px] font-semibold")}>{value}</span>
          {action}
        </span>
      </div>
      {note && <div className="mt-1 text-[12px] text-muted">{note}</div>}
    </div>
  );
}

export function CopyRef({ value }: { value: string }) {
  const { copied, copy } = useCopied();
  return (
    <button aria-label={copied ? "Copied" : "Copy reference"} onClick={() => copy(value)} className="v-press -my-2 grid size-10 place-items-center rounded-full text-muted">
      <SwapIcon on={copied} a={<Copy size={16} />} b={<Check size={16} />} />
    </button>
  );
}

export function SheetFrame({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <MotionSheet label={label} onClose={onClose} className="sheet v-glass relative w-full rounded-t-[28px] px-5 pt-3 pb-12">
      <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-faint" />
      <button onClick={onClose} className="v-press absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full text-muted" aria-label="Close">
        <X size={20} />
      </button>
      {children}
    </MotionSheet>
  );
}
