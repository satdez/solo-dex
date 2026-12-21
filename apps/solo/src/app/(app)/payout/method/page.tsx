"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Landmark } from "@/components/icons";
import { backTo, goBack } from "@/lib/nav";
import { Field, Notice, Page, Row, Rows, Spinner } from "@/components/flow";
import { toast } from "@/components/kit";
import { UpiMark } from "@/components/upi-mark";
import { Button, Card } from "@/components/ui";
import { setDemo, useDemo, useSceneUi } from "@/lib/demo";

type Found = "match" | "mismatch" | "missing" | null;
type Ui = { step: "choose" | "upi" | "bank"; upi: string; checking: boolean; hold: boolean; found: Found; acc: string; acc2: string; ifsc: string; tried: boolean };
const okUpi = (v: string) => /^[\w.-]{2,}@[a-z]{2,}$/i.test(v);
const BANKS: Record<string, string> = { HDFC: "HDFC Bank", ICIC: "ICICI Bank", SBIN: "State Bank of India", UTIB: "Axis Bank", KKBK: "Kotak Bank" };
const on = <span className="grid size-6 place-items-center rounded-full bg-ink text-bg"><Check size={14} strokeWidth={3} /></span>;

/** Where payouts go: pick, or add, a UPI ID or a bank account. */
export default function Method() {
  const ui = useSceneUi<Ui>();
  const router = useRouter();
  const d = useDemo();
  const [step, setStep] = useState<Ui["step"]>(ui.step ?? "choose");
  const saved = (msg: string) => { toast(msg); backTo(router, "/payout"); };
  const back = () => (step === "choose" ? goBack(router) : setStep("choose"));
  if (step === "upi") return <Upi ui={ui} onBack={back} onSave={(upi) => { setDemo({ upi, payTo: "upi" }); saved("Payouts now go to your UPI"); }} />;
  if (step === "bank") return <Bank ui={ui} onBack={back} onSave={(bank) => { setDemo({ bank, payTo: "bank" }); saved(`Payouts now go to ${bank.name}`); }} />;
  const pick = (payTo: "upi" | "bank") => { setDemo({ payTo }); saved(payTo === "upi" ? "Payouts now go to your UPI" : "Payouts now go to your bank"); };
  return (
    <Page title="Where to pay you" onBack={back}>
      <div className="flex flex-col gap-7 px-5 pt-4">
        {(d.upi || d.bank) && (
          <Rows label="Saved">
            {d.upi && <Row title={d.upi} body="UPI" onClick={() => pick("upi")} right={d.payTo === "upi" ? on : undefined} chevron={false} />}
            {d.bank && <Row title={`${d.bank.name} ••${d.bank.last4}`} body="Bank account" onClick={() => pick("bank")} right={d.payTo === "bank" ? on : undefined} chevron={false} />}
          </Rows>
        )}
        <div>
          <h2 className="px-1 pb-2 text-[13px] font-semibold text-muted">{d.upi || d.bank ? "Add another" : "Choose one"}</h2>
          <div className="flex flex-col gap-3">
            {([["upi", "UPI ID", "Lands in minutes, any day"], ["bank", "Bank account", "Takes up to 1 working day"]] as const).map(([id, t, b]) => (
              <button key={id} onClick={() => setStep(id)} className="text-left">
                <Card className="flex items-center gap-4 p-4">
                  <span className="grid size-12 place-items-center rounded-full bg-raised">{id === "upi" ? <UpiMark size={24} /> : <Landmark size={21} />}</span>
                  <span className="flex-1"><span className="block text-[16px] font-semibold">{t}</span><span className="mt-0.5 block text-[13px] text-muted">{b}</span></span>
                  <ArrowRight size={18} />
                </Card>
              </button>
            ))}
          </div>
        </div>
        <p className="px-1 text-[13px] leading-[1.45] text-muted">The account must be in your own name, the same as on your PAN.</p>
      </div>
    </Page>
  );
}

function Upi({ ui, onBack, onSave }: { ui: Partial<Ui>; onBack: () => void; onSave: (v: string) => void }) {
  const [v, setV] = useState(ui.upi ?? "");
  const [checking, setChecking] = useState(!!ui.checking);
  const [found, setFound] = useState<Found>(ui.found ?? null);
  const [tried, setTried] = useState(false);
  useEffect(() => {
    if (!checking || ui.hold) return;
    const t = setTimeout(() => { setChecking(false); setFound(/^nobody/i.test(v) ? "missing" : /^rahul/i.test(v) ? "mismatch" : "match"); }, 1200);
    return () => clearTimeout(t);
  }, [checking, ui.hold, v]);
  const check = () => { if (!v) setV("satish@okaxis"); else if (!okUpi(v)) setTried(true); else setChecking(true); };
  return (
    <Page title="UPI ID" onBack={onBack} foot={
      found === "match" ? <Button block onClick={() => onSave(v)}>Use this UPI ID</Button>
        : <Button block aria-disabled={!okUpi(v) || checking || !!found} onClick={() => !checking && !found && check()}>{checking ? <><Spinner /> Checking</> : "Check UPI ID"}</Button>
    }>
      <div className="px-5 pt-4">
        <h1 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.03em]">What&apos;s your UPI ID?</h1>
        <p className="mt-3 text-[15px] leading-[1.45] text-muted">Find it in GPay, PhonePe or Paytm, under your profile.</p>
        <Field className="mt-7" aria-label="UPI ID" autoCapitalize="none" autoCorrect="off" spellCheck={false} inputMode="email" placeholder="name@bank" value={v} good={found === "match"}
          onChange={(e) => { setV(e.target.value.trim()); setFound(null); setTried(false); }} after={checking ? <Spinner /> : found === "match" ? <Check size={18} className="text-good" /> : undefined}
          error={found === "missing" ? "We can't find this UPI ID. Check the spelling." : tried && !okUpi(v) ? "It should look like name@bank." : false} />
        {found === "match" && <Card className="v-enter mt-4 px-5 py-4"><div className="text-[13px] text-muted">Account holder</div><div className="mt-0.5 text-[18px] font-semibold">Satish Kumar</div></Card>}
        {found === "mismatch" && <Notice tone="bad" title="This belongs to Rahul Verma" className="v-enter mt-4">Your PAN says Satish Kumar. Banks decline payouts when names don&apos;t match, so use your own UPI ID.</Notice>}
      </div>
    </Page>
  );
}

function Bank({ ui, onBack, onSave }: { ui: Partial<Ui>; onBack: () => void; onSave: (b: { name: string; last4: string }) => void }) {
  const [acc, setAcc] = useState(ui.acc ?? "");
  const [acc2, setAcc2] = useState(ui.acc2 ?? "");
  const [ifsc, setIfsc] = useState(ui.ifsc ?? "");
  const [tried, setTried] = useState(!!ui.tried);
  const okIfsc = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc);
  const bank = okIfsc ? BANKS[ifsc.slice(0, 4)] ?? "Your bank" : "";
  const ok = acc.length >= 9 && acc === acc2 && okIfsc;
  const digits = (s: string) => s.replace(/\D/g, "").slice(0, 18);
  const submit = () => {
    if (ok) return onSave({ name: bank, last4: acc.slice(-4) });
    if (!acc && !acc2 && !ifsc) { setAcc("50100234567890"); setAcc2("50100234567890"); setIfsc("HDFC0001234"); } else setTried(true);
  };
  return (
    <Page title="Bank account" onBack={onBack} foot={<Button block aria-disabled={!ok} onClick={submit}>Save account</Button>}>
      <div className="flex flex-col gap-5 px-5 pt-4">
        <h1 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.03em]">Your bank account</h1>
        <Field label="Account number" inputMode="numeric" autoComplete="off" placeholder="9 to 18 digits" value={acc} onChange={(e) => { setAcc(digits(e.target.value)); setTried(false); }} error={tried && acc.length < 9 && "Enter the full account number"} />
        <Field label="Account number again" inputMode="numeric" autoComplete="off" value={acc2} onPaste={(e) => e.preventDefault()} onChange={(e) => { setAcc2(digits(e.target.value)); setTried(false); }} error={tried && acc !== acc2 && "The two numbers don't match"} good={!!acc && acc.length >= 9 && acc === acc2} />
        <Field label="IFSC" autoCapitalize="characters" autoComplete="off" placeholder="HDFC0001234" value={ifsc} onChange={(e) => { setIfsc(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 11)); setTried(false); }} error={tried && !okIfsc && "An IFSC has 4 letters, a zero, then 6 characters"} help={bank || "On your cheque book or in your bank's app"} good={okIfsc} />
      </div>
    </Page>
  );
}
