"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, BadgeCheck, Check, Clock3, Coins, Copy, Landmark, Loader, TriangleAlert, Upload, X } from "lucide-react";
import { Scroll, TAB_SPACE, TopBar } from "@/components/chrome";
import { Button, Card, Hero, SectionTitle, SoftButton, cx } from "@/components/ui";
import { ModIcon, type OrbHue, type StudioObj } from "@/components/mod-icon";
import { AnimatePresence } from "motion/react";
import { AutoHeight, CountUp, MotionSheet, Steps, SwapIcon, useCopied } from "@/components/motion";
import { SHEET_TAB_OVERLAP, SheetTab } from "@/components/sheet-tab";
import { UpiMark } from "@/components/upi-mark";
import { Guilloche } from "@/components/guilloche";
import { SettingsButton, SettingsSheet, toast } from "@/components/kit";
import "@/app/stage-coin.css";
import type { CSSProperties } from "react";
import { ME, MIN_WITHDRAW, TRANSACTIONS, TX_FAIL, TX_LABEL, num, tdsOn, type TxState } from "@/lib/data";

// obj/orb: the same state as a studio 3D object or a glass orb (board › Icons); failed keeps its warning tile
const TX_ICON: Record<TxState, { icon: typeof Coins; tone: string; obj?: StudioObj; orb?: OrbHue }> = {
  credited: { icon: Coins, tone: "text-warn", obj: "cash-coin", orb: "lime" },
  gst: { icon: BadgeCheck, tone: "text-good", obj: "verify-ig", orb: "cyan" },
  "pending-invoice": { icon: Clock3, tone: "text-warn", obj: "invoice-upload", orb: "blue" },
  sent: { icon: Landmark, tone: "text-good", obj: "withdraw", orb: "lime" },
  failed: { icon: TriangleAlert, tone: "text-bad" },
  reupload: { icon: AlertTriangle, tone: "text-warn", obj: "invoice-upload", orb: "orange" },
  processing: { icon: Loader, tone: "text-muted", obj: "in-review", orb: "violet" },
};

type Tx = (typeof TRANSACTIONS)[number];
type Sheet = { kind: "withdraw"; amount?: number } | { kind: "upi" } | null;

export default function Payout() {
  const [balance, setBalance] = useState(ME.balance);
  const [upi, setUpi] = useState(ME.upi);
  const [txs, setTxs] = useState<Tx[]>(TRANSACTIONS);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [settings, setSettings] = useState(false);

  // Home's "Withdraw" lands here with ?withdraw=1: open the sheet straight away
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("withdraw") === "1") setSheet({ kind: "withdraw" });
  }, []);

  const withdrawn = (amount: number) => {
    setBalance((b) => b - amount);
    setTxs((t) => [{ id: `w${Date.now()}`, title: "Withdrawal to UPI", date: "Today", amount, state: "processing" }, ...t]);
  };

  return (
    <>
      <Scroll bottom={TAB_SPACE}>
        {/* Vivid: the top of the screen is one stage, edge to edge (like Home): bar, balance, Withdraw and where
            the money goes, all on the dark grain lit green from the top. No card. */}
        <div className="vivid-only">
          <Hero className="v-aura-bleed" style={{ paddingBottom: SHEET_TAB_OVERLAP + 16, "--aura-k": 0, "--bleed-fade": "0px" } as CSSProperties}>
            <div className="stage-bg stage-bg-glow" aria-hidden />
            {/* banknote guilloche: fine wavy lines on the money stage, under the content */}
            <Guilloche className="pointer-events-none absolute inset-0 -z-[2] h-full w-full" />
            <TopBar title="Payout" right={<SettingsButton onOpen={() => setSettings(true)} />} />
            <div className="px-5 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-semibold">Ready to withdraw</span>
                <span className="text-[13px] text-muted tnum">Lifetime ₹{num(ME.cashEarned)}</span>
              </div>
              <div className="v-display mt-4 text-[60px] leading-[.9] font-semibold tracking-[-0.05em] tnum">₹<CountUp value={balance} /></div>
              <button onClick={() => setSheet({ kind: "withdraw" })} disabled={balance < MIN_WITHDRAW} className="btn v-jelly mt-6 w-full gap-2">
                <UpiMark size={18} /> Withdraw to UPI
              </button>
              <button onClick={() => setSheet({ kind: "upi" })} className="mt-3 flex w-full items-center gap-4 rounded-[18px] bg-white/[.05] px-4 py-3 text-left shadow-[inset_0_0_0_1px_rgb(255_255_255/.09),inset_0_1px_0_rgb(255_255_255/.06)]">
                <ModIcon obj="wallet" orb="lime" size={36} line={<Landmark size={17} />} />
                <div className="flex-1">
                  <div className="text-[12px] text-muted">Payments go to</div>
                  <div className="text-[15px] font-semibold tracking-[.06em]">{upi}</div>
                </div>
                <span className="text-[13px] font-semibold text-muted">Change</span>
                <ArrowRight size={18} />
              </button>
            </div>
          </Hero>
          {/* the content sheet starts here, its edge rising into a tab over the history title */}
          <SheetTab>
            <h2 className="text-[18px] font-semibold tracking-[-0.01em]">Transaction history</h2>
          </SheetTab>
        </div>

        {/* Classic: unchanged */}
        <div className="classic-only">
          <TopBar title="Payout" right={<SettingsButton onOpen={() => setSettings(true)} />} />
          {/* coin stack + total balance side by side (Figma: Payouts - Updated) */}
          <div className="flex items-center gap-4 px-5 pt-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/3d/money-bag.png" alt="" className="size-[130px]" />
            <div className="flex-1 text-right">
              <div className="text-[16px] font-semibold text-muted">total balance</div>
              <div className="text-[40px] leading-none font-semibold tracking-[-0.03em] tnum">{num(balance)}</div>
            </div>
          </div>
          <div className="px-5 pt-4">
            <Card className="overflow-hidden">
              <button onClick={() => setSheet({ kind: "upi" })} className="flex w-full items-center gap-4 px-4 py-4 text-left">
                <ModIcon obj="wallet" orb="lime" size={40} line={<Landmark size={18} />} />
                <div className="flex-1">
                  <div className="text-[12px] text-muted">Payments go to</div>
                  <div className="text-[15px] font-semibold tracking-[.06em]">{upi}</div>
                </div>
                <span className="text-[13px] font-semibold text-muted">Change</span>
                <ArrowRight size={18} />
              </button>
              <button onClick={() => setSheet({ kind: "withdraw" })} className="h-14 w-full bg-brand text-[17px] font-semibold text-[#131313]">
                withdraw
              </button>
            </Card>
          </div>
          <SectionTitle>Transaction history</SectionTitle>
        </div>
        <div className="flex flex-col gap-3 px-5">
          {txs.map((t) => (
            <TxRow key={t.id} t={t} onRetry={() => setSheet({ kind: "withdraw", amount: t.amount })} onChangeUpi={() => setSheet({ kind: "upi" })} />
          ))}
        </div>
      </Scroll>
      <div className="tab-fade pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[140px]" />

      <AnimatePresence>
        {sheet?.kind === "withdraw" && (
          <WithdrawSheet key="withdraw" balance={balance} upi={upi} initial={sheet.amount} onWithdrawn={withdrawn} onChangeUpi={() => setSheet({ kind: "upi" })} onClose={() => setSheet(null)} />
        )}
        {settings && <SettingsSheet key="settings" onClose={() => setSettings(false)} />}
        {sheet?.kind === "upi" && <UpiSheet key="upi" upi={upi} onSave={(v) => { setUpi(v); setSheet(null); }} onClose={() => setSheet(null)} />}
      </AnimatePresence>
    </>
  );
}

/* ───────────── a history row: a failed withdrawal explains itself and offers a way out ───────────── */

function TxRow({ t, onRetry, onChangeUpi }: { t: Tx; onRetry: () => void; onChangeUpi: () => void }) {
  const meta = TX_ICON[t.state];
  const Icon = meta.icon;
  const needsInvoice = t.state === "pending-invoice" || t.state === "reupload";
  const failed = t.state === "failed";
  const fail = TX_FAIL[t.id];
  const [uploaded, setUploaded] = useState<string | null>(null);
  // a sign only when money actually moved: in (+) or out (−). A failed withdrawal moved nothing.
  const sign = t.state === "sent" || t.state === "processing" ? "−" : failed ? "" : "+";
  return (
    <div className="tx v-card overflow-hidden">
      <div className="flex items-center gap-3 px-4 py-4">
        <span className="vivid-only">
          <ModIcon obj={meta.obj} orb={meta.orb} size={38} line={<Icon size={17} />} />
        </span>
        <Icon size={22} className={cx("classic-only", meta.tone)} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[15px] font-semibold">{t.title}</div>
          <div className="mt-1 flex items-center gap-1.5 text-[12px] text-muted">
            {t.date} <span className="size-1 rounded-full bg-faint" />
            <span className={cx(failed && "font-semibold text-bad", needsInvoice && "text-warn")}>{TX_LABEL[t.state]}</span>
          </div>
        </div>
        <div className={cx("text-[17px] font-semibold tnum", (t.state === "sent" || t.state === "processing" || failed) && "text-muted", failed && "line-through")}>
          {sign}
          {num(t.amount)}
        </div>
      </div>
      {failed && fail && (
        <div className="border-t border-line px-4 pt-3 pb-4">
          <p className="text-[13px] leading-snug">{fail.reason}</p>
          <p className="mt-1 text-[13px] text-muted">{fail.note}</p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={onRetry}>Retry ₹{num(t.amount)}</Button>
            <SoftButton size="sm" onClick={onChangeUpi}>Change UPI</SoftButton>
          </div>
        </div>
      )}
      {needsInvoice && !uploaded && (
        <label className="invoice flex h-11 w-full cursor-pointer items-center justify-center gap-2 text-[13px] font-semibold">
          <Upload size={15} /> {t.state === "reupload" ? "Re-upload invoice" : "Upload invoice"}
          <input type="file" accept="application/pdf,image/*" className="sr-only"
            onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; setUploaded(f.name); toast("Invoice uploaded · we'll verify it within 24h"); }} />
        </label>
      )}
      {needsInvoice && uploaded && (
        <div className="flex h-11 items-center justify-center gap-2 border-t border-line text-[13px] text-muted">
          <Check size={15} className="text-good" /> <span className="max-w-[200px] truncate">{uploaded}</span> · in review
        </div>
      )}
    </div>
  );
}

/* ───────────── withdraw: amount → review → receipt ───────────── */

function WithdrawSheet({
  balance, upi, initial, onWithdrawn, onChangeUpi, onClose,
}: { balance: number; upi: string; initial?: number; onWithdrawn: (amount: number) => void; onChangeUpi: () => void; onClose: () => void }) {
  const [step, setStepRaw] = useState<"amount" | "review" | "done">("amount");
  const ORDER = ["amount", "review", "done"];
  const [dir, setDir] = useState(1);
  const setStep = (next: "amount" | "review" | "done") => {
    setDir(ORDER.indexOf(next) >= ORDER.indexOf(step) ? 1 : -1);
    setStepRaw(next);
  };
  const [raw, setRaw] = useState(String(Math.min(initial ?? balance, balance)));
  const amount = Number(raw) || 0;
  const tds = tdsOn(amount);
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
          <Button block className={cx("mt-7", !valid && "cta-off")} aria-disabled={!valid} onClick={() => valid && setStep("review")}>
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
                <div className="text-[15px] font-semibold tracking-[.04em]">{upi}</div>
              </div>
              <button onClick={onChangeUpi} className="h-10 px-2 text-[14px] font-semibold underline underline-offset-4">Change</button>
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
          {/* Vivid: money sent is a moment; Classic keeps its money bag */}
          <Hero live className="v-bloom vivid-only mt-8 p-5" style={{ ["--aura-x" as string]: "78%", ["--aura-y" as string]: "24%" }}>
            <span className="v-swap grid size-10 place-items-center rounded-full bg-white text-[#0c0c0d]" style={{ animationDelay: "220ms" }}><Check size={20} strokeWidth={2.6} /></span>
            <div className="v-display mt-8 text-[40px] leading-none font-semibold tracking-[-0.04em] tnum">₹<CountUp value={receive} from={0} duration={0.9} /></div>
            <div className="mt-2 text-[14px] text-muted">is on its way to {upi}</div>
          </Hero>
          <div className="classic-only flex flex-col items-center gap-2 pt-2 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/3d/money-bag.png" alt="" className="size-20" />
            <div className="text-[22px] font-semibold">₹{num(receive)} is on its way</div>
          </div>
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

function Line({ label, value, note, strong, action }: { label: string; value: string; note?: string; strong?: boolean; action?: ReactNode }) {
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

function CopyRef({ value }: { value: string }) {
  const { copied, copy } = useCopied();
  return (
    <button aria-label={copied ? "Copied" : "Copy reference"} onClick={() => copy(value)} className="v-press -my-2 grid size-10 place-items-center rounded-full text-muted">
      <SwapIcon on={copied} a={<Copy size={16} />} b={<Check size={16} />} />
    </button>
  );
}

/* ───────────── change UPI ───────────── */

function UpiSheet({ upi, onSave, onClose }: { upi: string; onSave: (v: string) => void; onClose: () => void }) {
  const [v, setV] = useState(upi);
  const ok = /^[\w.\-]{2,}@[a-z]{2,}$/i.test(v.trim());
  return (
    <SheetFrame onClose={onClose} label="Change UPI ID">
      <div className="text-[22px] font-semibold">Change UPI ID</div>
      <div className="mt-1 pr-8 text-[14px] text-muted">The name on this UPI ID must match your Solo profile, or your bank will decline the payout.</div>
      <div className="field mt-5 flex h-14 items-center px-4">
        <input value={v} onChange={(e) => setV(e.target.value)} aria-label="UPI ID" placeholder="name@bank" className="flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted" />
      </div>
      <div className={cx("mt-2 min-h-5 text-[13px]", !ok && v ? "font-semibold text-bad" : "text-muted")}>{!ok && v ? "That doesn't look like a UPI ID (name@bank)" : ""}</div>
      <Button block className={cx("mt-4", !ok && "cta-off")} aria-disabled={!ok} onClick={() => ok && onSave(v.trim())}>
        Save UPI ID
      </Button>
    </SheetFrame>
  );
}

function SheetFrame({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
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
