"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Ban, Check, ChevronRight, Landmark, TriangleAlert, Upload } from "@/components/icons";
import { AnimatePresence } from "motion/react";
import { Scroll, TAB_SPACE, TopBar } from "@/components/chrome";
import { Button, Card, Hero, SoftButton, cx } from "@/components/ui";
import { Empty, Notice, Obj, Status, Timeline, type Tone } from "@/components/flow";
import { type StudioObj } from "@/components/mod-icon";
import { PayoutCard } from "@/components/payout-card";
import { SHEET_TAB_OVERLAP, SheetTab } from "@/components/sheet-tab";
import { UpiMark } from "@/components/upi-mark";
import { CardTunnel } from "@/components/card-tunnel";
import { InfoSheet, SettingsButton, toast } from "@/components/kit";
import { MoneyIcon } from "@/components/money-icons";
import { RewardFan } from "@/components/reward-room";
import { CopyRef, Line, WithdrawSheet } from "@/components/withdraw-sheet";
import "@/app/stage-coin.css";
import "@/app/submissions.css";
import { MIN_WITHDRAW, TX_LABEL, num, tdsOn, type Tx, type TxState } from "@/lib/data";
import { setDemo, skipWait, useDemo, useSceneUi, type Demo } from "@/lib/demo";
import { useV } from "@/lib/variant";
import { PayoutBody } from "@/components/b/payout-b";

// obj: the state as a 3D object (neon glass in dark mode); bad news keeps a plain line icon
const TX: Record<TxState, { obj?: StudioObj; tone: Tone }> = {
  credited: { obj: "cash-coin", tone: "muted" },
  gst: { obj: "verify-ig", tone: "muted" },
  "pending-invoice": { obj: "invoice-upload", tone: "warn" },
  reupload: { obj: "invoice-upload", tone: "bad" },
  sent: { obj: "withdraw", tone: "muted" },
  processing: { obj: "in-review", tone: "warn" },
  delayed: { obj: "in-review", tone: "warn" },
  failed: { tone: "bad" },
  rejected: { tone: "bad" },
  cancelled: { tone: "muted" },
  spent: { obj: "barter-deal", tone: "muted" },
  refund: { obj: "cash-coin", tone: "muted" },
  cashback: { obj: "cash-coin", tone: "good" },
};
const OUT: TxState[] = ["sent", "processing", "delayed", "failed", "rejected", "cancelled", "spent"];
/** the money never left, or came back */
const RETURNED: TxState[] = ["failed", "rejected", "cancelled"];
const INVOICE: TxState[] = ["pending-invoice", "reupload"];

type Ui = { sheet: "withdraw" | "pending"; amount: string; step: "amount" | "review" | "done"; tx: string };
const payTo = (d: Demo) => (d.payTo === "bank" && d.bank ? `${d.bank.name} ••${d.bank.last4}` : d.upi);

export default function Payout() {
  const ui = useSceneUi<Ui>();
  const d = useDemo();
  const to = payTo(d);
  const [sheet, setSheet] = useState<{ kind: "withdraw"; amount?: string; step?: Ui["step"] } | { kind: "pending" } | null>(
    ui.sheet === "withdraw" ? { kind: "withdraw", amount: ui.amount, step: ui.step } : ui.sheet === "pending" ? { kind: "pending" } : null,
  );
  const [open, setOpen] = useState<string | null>(ui.tx ?? null);
  const [filter, setFilter] = useState<"all" | "in" | "out">("all");
  const ready = d.kyc === "verified" && !!to;
  const pending = d.pending.reduce((n, p) => n + p.amount, 0);
  const txs = d.txs.filter((t) => filter === "all" || (filter === "out") === OUT.includes(t.state));
  const tx = d.txs.find((t) => t.id === open);
  const v = useV();

  // Home's "Withdraw" lands here with ?withdraw=1: open the sheet straight away, if they can withdraw
  useEffect(() => {
    if (ready && d.balance >= MIN_WITHDRAW && new URLSearchParams(window.location.search).get("withdraw") === "1") setSheet({ kind: "withdraw" });
    // only on arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const withdrawn = (amount: number) =>
    setDemo((x) => ({ balance: x.balance - amount, txs: [{ id: `w${Date.now()}`, title: x.payTo === "bank" ? "Withdrawal to bank" : "Withdrawal to UPI", date: "Today", amount, state: "processing" }, ...x.txs] }));
  const cancel = (t: Tx) => {
    setDemo((x) => ({ balance: x.balance + t.amount, txs: x.txs.map((y) => (y.id === t.id ? { ...y, state: "cancelled", note: "You cancelled this. The amount is back in your wallet." } : y)) }));
    setOpen(null);
    toast(`₹${num(t.amount)} is back in your wallet`);
  };
  const invoiced = (t: Tx) => {
    setDemo((x) => ({ txs: x.txs.map((y) => (y.id === t.id ? { ...y, state: "processing", title: y.title, note: "invoice" } : y)) }));
    toast("Invoice sent. We check it within 24 hours");
  };

  // the one action on the stage: whatever stands between you and your money
  const big = "btn v-jelly mt-5 w-full gap-2";
  const action = () => {
    if (d.earned === 0) return <Link href="/challenges" className={big}>Find your first challenge</Link>;
    if (d.kyc === "none") return <Link href="/payout/kyc" className={big}>Verify to withdraw</Link>;
    if (d.kyc === "failed") return <Link href="/payout/kyc" className={big}>Fix your KYC</Link>;
    if (d.kyc === "review") return <button aria-disabled className={big}>Verifying your details</button>;
    if (!to) return <Link href="/payout/method" className={big}>Add UPI or bank</Link>;
    const low = d.balance < MIN_WITHDRAW;
    return (
      <>
        <button onClick={() => setSheet({ kind: "withdraw" })} disabled={low} className={big}>{d.payTo === "bank" ? <><Landmark size={18} /> Withdraw to bank</> : <><UpiMark size={18} /> Withdraw to UPI</>}</button>
        {low && <p className="mt-3 text-center text-[14px] text-muted tnum">₹{num(MIN_WITHDRAW - d.balance)} more and you can withdraw</p>}
      </>
    );
  };

  return (
    <>
      {v === "b" ? (
        <PayoutBody d={d} to={to} ready={ready} pending={pending} onWithdraw={() => setSheet({ kind: "withdraw" })} onPending={() => setSheet({ kind: "pending" })}
          onOpen={setOpen} onInvoice={invoiced} onRetry={(t) => setSheet({ kind: "withdraw", amount: String(t.amount) })}
          invoicePick={(t, cls, children) => <InvoicePick className={cls} onPick={() => invoiced(t)}>{children}</InvoicePick>}
          txIcon={(t, size) => <TxIcon t={t} size={size} />} txLabel={label} txSign={sign} out={(t) => OUT.includes(t.state) && !isInvoiceCheck(t)} returned={(t) => RETURNED.includes(t.state)} />
      ) : (<>
      <Scroll bottom={TAB_SPACE}>
        {/* the top of the screen is one stage, edge to edge (like Home): bar, balance, the action and where the money goes */}
        <Hero className="v-aura-bleed stage-tunnel" style={{ paddingBottom: SHEET_TAB_OVERLAP + 16, "--aura-k": 0, "--bleed-fade": "0px" } as CSSProperties}>
          <TopBar title="Payout" right={<SettingsButton />} />
          <div className="px-5 pt-3">
            {/* the card sits at the far end of a grid tunnel */}
            <div className="pc-wrap"><CardTunnel /><PayoutCard d={d} /></div>
            {action()}
          </div>
        </Hero>

        {/* the content sheet starts here, a plain rounded edge, no tab */}
        <SheetTab flat><h2 className="text-[18px] font-semibold tracking-[-0.01em]">{ready || d.earned === 0 ? "Scratch cards" : "Before you withdraw"}</h2></SheetTab>

        <div className="flex flex-col gap-3 px-5">
          {d.earned > 0 && d.kyc === "none" && (
            <Notice tone="next" title="Verify who you are" action={<Link href="/payout/kyc" className="btn v-jelly btn-sm">Start KYC</Link>}>Your email and PAN, once. It takes about 2 minutes and is needed for tax.</Notice>
          )}
          {d.kyc === "review" && <Notice tone="warn" title="We're checking your PAN" action={<SoftButton size="sm" onClick={skipWait}>Check again</SoftButton>}>It usually takes under an hour. Your balance is safe.</Notice>}
          {d.kyc === "failed" && (
            <Notice tone="bad" title="We couldn't verify your PAN" action={<><Link href="/payout/kyc" className="btn v-jelly btn-sm">Try again</Link><Link href="/help" className="btn-soft v-soft btn-sm">Get help</Link></>}>The name on it doesn&apos;t match the name on your Solo profile.</Notice>
          )}
          {d.kyc === "verified" && !to && d.earned > 0 && (
            <Notice tone="next" title="Tell us where to pay you" action={<Link href="/payout/method" className="btn v-jelly btn-sm">Add UPI or bank</Link>}>Use an account in your own name.</Notice>
          )}
        </div>
        {!ready && d.earned > 0 && <h2 className="px-5 pt-6 pb-1 text-[18px] font-semibold tracking-[-0.01em]">Scratch cards</h2>}
        <RewardFan />
        <div className="flex items-baseline justify-between px-5 pt-8 pb-3"><h2 className="text-[18px] font-semibold tracking-[-0.01em]">Transaction history</h2>{d.earned > 0 && <span className="text-[13px] text-muted tnum">₹{num(d.earned)} earned so far</span>}</div>

        <div className="flex flex-col gap-3 px-5">
          {pending > 0 && (
            <button onClick={() => setSheet({ kind: "pending" })} className="text-left">
              <Card className="flex items-center gap-3 px-4 py-4">
                <Obj obj="in-review" size={38} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold">Coming to your wallet</span>
                  <span className="mt-0.5 block text-[13px] text-muted">{d.pending.length === 1 ? d.pending[0].title : `${d.pending.length} challenges`}</span>
                </span>
                <span className="text-[17px] font-semibold text-muted tnum">₹{num(pending)}</span>
                <ChevronRight size={17} className="text-muted" />
              </Card>
            </button>
          )}
          {d.txs.length > 4 && (
            <div className="flex gap-2 py-1">
              {([["all", "All"], ["in", "Money in"], ["out", "Money out"]] as const).map(([v, l]) => <button key={v} aria-pressed={filter === v} onClick={() => setFilter(v)} className={cx("fchip", v === "in" ? "fchip-in" : "fchip-all")}><MoneyIcon kind={v} /> {l}</button>)}
            </div>
          )}
          {txs.length === 0 && <Empty obj="wallet" title="Nothing here yet" body="Your earnings and withdrawals show up here, with the status of each one." />}
          <div key={filter} className="v-fade flex flex-col gap-3">
            {txs.map((t) => <TxRow key={t.id} t={t} onOpen={() => setOpen(t.id)} onInvoice={() => invoiced(t)} onRetry={() => setSheet({ kind: "withdraw", amount: String(t.amount) })} />)}
          </div>
        </div>
      </Scroll>
      <div className="tab-fade pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[140px]" />
      </>)}

      <AnimatePresence>
        {sheet?.kind === "withdraw" && (
          <WithdrawSheet key="withdraw" balance={d.balance} earned={d.earned} to={to ?? ""} initial={sheet.amount} start={sheet.step} onWithdrawn={withdrawn} onClose={() => setSheet(null)} />
        )}
        {sheet?.kind === "pending" && (
          <InfoSheet key="pending" title="Coming to your wallet" onClose={() => setSheet(null)}>
            <div className="rounded-[18px] border border-line">
              {d.pending.map((p) => <Line key={p.title} label={p.title} value={`₹${num(p.amount)}`} note={p.when} />)}
            </div>
            <p className="mt-4 text-[14px] leading-[1.45] text-muted">We count your views one last time when a challenge ends. Then the amount lands here and you can withdraw it.</p>
            <Button block className="mt-6" onClick={() => setSheet(null)}>Got it</Button>
          </InfoSheet>
        )}
        {tx && <TxSheet key="tx" t={tx} to={to} earned={d.earned} onClose={() => setOpen(null)} onCancel={() => cancel(tx)} onInvoice={() => { invoiced(tx); setOpen(null); }} onRetry={() => { setOpen(null); setSheet({ kind: "withdraw", amount: String(tx.amount) }); }} />}
      </AnimatePresence>
    </>
  );
}

/** a sent invoice goes back to "checking", which isn't a withdrawal on its way */
const isInvoiceCheck = (t: Tx) => t.note === "invoice";
const label = (t: Tx) => (isInvoiceCheck(t) ? "checking your invoice" : TX_LABEL[t.state]);
// a sign only when money actually moved: in (+) or out (−)
const sign = (t: Tx) => (isInvoiceCheck(t) ? "+" : RETURNED.includes(t.state) ? "" : OUT.includes(t.state) ? "−" : "+");
const reasonFor = (t: Tx) => (isInvoiceCheck(t) ? "We check invoices within 24 hours, then the amount is credited." : t.note);

function TxIcon({ t, size }: { t: Tx; size: number }) {
  const { obj, tone } = TX[t.state];
  if (obj) return <Obj obj={obj} size={size} />;
  return <span className={cx("grid shrink-0 place-items-center rounded-full bg-raised", `tn-${tone}`)} style={{ width: size, height: size, color: "var(--t)" }}>{t.state === "cancelled" ? <Ban size={size * 0.46} /> : <TriangleAlert size={size * 0.46} />}</span>;
}

/* ───────────── a history row: tap for details. What needs doing sits right on it ───────────── */

function TxRow({ t, onOpen, onRetry, onInvoice }: { t: Tx; onOpen: () => void; onRetry: () => void; onInvoice: () => void }) {
  const tone = TX[t.state].tone;
  const failed = t.state === "failed";
  return (
    <div className="tx v-card overflow-hidden">
      <button onClick={onOpen} className="flex w-full items-center gap-3 px-4 py-4 text-left">
        <TxIcon t={t} size={38} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold">{t.title}</span>
          <span className="mt-1 flex items-center gap-1.5 text-[12px] text-muted">
            {t.date} <span className="size-1 rounded-full bg-faint" />
            <span className={cx(tone !== "muted" && `tn-${tone} tn-text`, tone === "bad" && "font-semibold")}>{label(t)}</span>
          </span>
        </span>
        <span className={cx("text-[17px] font-semibold tnum", OUT.includes(t.state) && !isInvoiceCheck(t) && "text-muted", RETURNED.includes(t.state) && "line-through")}>{sign(t)}{num(t.amount)}</span>
      </button>
      {failed && (
        <div className="border-t border-line px-4 pt-3 pb-4">
          <p className="text-[13px] leading-snug">{t.note}</p>
          <p className="mt-1 text-[13px] text-muted">₹{num(t.amount)} is back in your Solo wallet.</p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" onClick={onRetry}>Try again</Button>
            <Link href="/payout/method" className="btn-soft v-soft btn-sm">Change UPI</Link>
          </div>
        </div>
      )}
      {INVOICE.includes(t.state) && <InvoicePick className="invoice flex h-12 w-full cursor-pointer items-center justify-center gap-2 text-[13px] font-semibold" onPick={onInvoice}><Upload size={15} /> {t.state === "reupload" ? "Upload a new invoice" : "Upload invoice"}</InvoicePick>}
    </div>
  );
}

function InvoicePick({ className, onPick, children }: { className: string; onPick: () => void; children: ReactNode }) {
  return (
    <label className={className}>
      {children}
      <input type="file" accept="application/pdf,image/*" className="sr-only" onChange={(e) => { if (e.target.files?.[0]) onPick(); }} />
    </label>
  );
}

/* ───────────── one transaction, in full ───────────── */

function TxSheet({ t, to, earned, onClose, onCancel, onRetry, onInvoice }: { t: Tx; to: string | null; earned: number; onClose: () => void; onCancel: () => void; onRetry: () => void; onInvoice: () => void }) {
  const out = OUT.includes(t.state) && !isInvoiceCheck(t);
  const back = RETURNED.includes(t.state);
  const spent = t.state === "spent";
  const wd = out && !back && !spent; // money on its way to a bank
  const tds = wd ? tdsOn(t.amount, earned) : 0;
  const reason = spent ? undefined : reasonFor(t);
  const ref = `UTR 4521 8890 ${t.id.replace(/\D/g, "").slice(-4).padStart(4, "1")}`;
  return (
    <InfoSheet title={t.title} onClose={onClose}>
      <div className="flex items-center gap-4">
        <TxIcon t={t} size={52} />
        <div>
          <div className={cx("v-display text-[34px] leading-none tnum", back && "text-muted line-through")}>₹{num(t.amount)}</div>
          <Status tone={TX[t.state].tone === "muted" && !back ? "good" : TX[t.state].tone} className="mt-2"><span className="inline-block first-letter:uppercase">{label(t)}</span></Status>
        </div>
      </div>
      {reason && <p className="mt-4 text-[14px] leading-[1.45] text-muted">{reason}</p>}
      {wd && (
        <div className="mt-6"><Timeline at={t.state === "sent" ? 3 : 1} steps={[{ title: "You asked for it", body: t.date }, { title: "Sent to your bank", body: t.state === "delayed" ? "Your bank is taking longer than usual" : undefined }, { title: "In your account" }]} /></div>
      )}
      <div className="mt-5 rounded-[18px] border border-line">
        <Line label="Date" value={t.date} />
        {out && !spent && to && <Line label="To" value={to} />}
        {tds > 0 && <Line label="TDS (1%)" value={`₹${num(tds)}`} />}
        {wd && <Line label="Reference" value={ref} action={<CopyRef value={ref} />} />}
        {!out && <Line label="Goes to" value="Solo wallet" />}
      </div>
      <div className="mt-6 flex flex-col gap-3">
        {spent && <Link href="/rewards/mine" className="btn v-jelly w-full">See what you bought</Link>}
        {t.state === "failed" && <><Button block onClick={onRetry}>Try again</Button><Link href="/payout/method" className="btn-soft v-soft w-full">Change where it goes</Link></>}
        {t.state === "processing" && out && <SoftButton block onClick={onCancel}>Cancel withdrawal</SoftButton>}
        {(t.state === "delayed" || t.state === "rejected") && <Link href="/help" className="btn v-jelly w-full">Get help with this</Link>}
        {INVOICE.includes(t.state) && <InvoicePick className="btn v-jelly w-full cursor-pointer" onPick={onInvoice}><Upload size={18} /> {t.state === "reupload" ? "Upload a new invoice" : "Upload invoice"}</InvoicePick>}
        {["credited", "gst", "sent", "cancelled", "refund", "cashback"].includes(t.state) && <Button block onClick={onClose}><Check size={18} /> Done</Button>}
      </div>
    </InfoSheet>
  );
}
