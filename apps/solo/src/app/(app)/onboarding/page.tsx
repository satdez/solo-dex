"use client";

import { startAt } from "@/lib/nav";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, AtSign, Check, ChevronDown, Languages, ShieldCheck, UserX, Zap } from "@/components/icons";
import { AnimatePresence } from "motion/react";
import { CopyButton, Steps } from "@/components/motion";
import { InfoSheet, toast } from "@/components/kit";
import { Choices, Field, Notice, Obj, Outcome, Spinner, Timeline, useCountdown } from "@/components/flow";
import { SoloCoinWordmark } from "@/components/solo-logo";
import { Button, Hero, Instagram, SoftButton, cx } from "@/components/ui";
import { ME } from "@/lib/data";
import { FRESH, setDemo, skipWait, useDemo, useSceneUi, type Demo } from "@/lib/demo";

type Step = "splash" | "intro" | "phone" | "otp" | "ig" | "verify" | "invite" | "notify" | "welcome" | "review" | "rejected" | "resume";
const ORDER: Step[] = ["splash", "intro", "phone", "otp", "ig", "verify", "invite", "notify", "welcome"];
type IgState = "idle" | "searching" | "missing" | "private" | "taken" | "small";
type OtpError = "wrong" | "expired" | "locked" | null;
type Ui = {
  step: Step; hold: boolean; mode: "up" | "in"; phone: string; otp: string; otpError: OtpError; tried: boolean;
  ig: string; igState: IgState; checking: boolean; failed: boolean; code: string; codeState: "ok" | "bad" | null; sheet: "language" | "country" | "confirm" | null;
};

/** The first screens speak the picked language; the rest of the app follows once the copy is settled. */
const T = {
  English: {
    slides: [["Post reels.", "Get paid."], ["Brands pay", "for your views."], ["Cash out", "to your UPI."]],
    create: "Create account", have: "I already have an account", slay: "You slay.", pay: "We'll pay.", back: "Welcome back.", in: "Sign in.",
    number: "Enter mobile number", wa: "Send me updates on WhatsApp", cont: "Continue",
  },
  "हिन्दी": {
    slides: [["रील बनाओ.", "पैसे कमाओ."], ["आपके व्यूज़ के", "ब्रांड पैसे देते हैं."], ["सीधा अपने", "UPI में लो."]],
    create: "अकाउंट बनाएं", have: "मेरा अकाउंट पहले से है", slay: "कमाल आपका.", pay: "पैसे हमारे.", back: "फिर से स्वागत है.", in: "साइन इन करें.",
    number: "मोबाइल नंबर डालें", wa: "WhatsApp पर अपडेट भेजें", cont: "आगे बढ़ें",
  },
};
const COUNTRIES = [["India", "+91", "IN"], ["United Arab Emirates", "+971", "AE"], ["Singapore", "+65", "SG"], ["United Kingdom", "+44", "UK"], ["United States", "+1", "US"]];

/** Indian mobile numbers start 6 to 9 */
const okPhone = (p: string, cc: string) => (cc === "IN" ? /^[6-9]\d{9}$/.test(p) : p.length >= 7);
/** Digits only. A pasted or autofilled "+91 98765 43210" or "098765 43210" loses its country code or trunk 0 */
const cleanPhone = (raw: string, cc: string) => {
  let d = raw.replace(/\D/g, "");
  const code = COUNTRIES.find((c) => c[2] === cc)![1].slice(1);
  if (d.length > 10 && d.startsWith(code)) d = d.slice(code.length);
  while (d.length > 10 && d.startsWith("0")) d = d.slice(1);
  return d.slice(0, 10);
};
/** 98765 43210: easier to check at a glance */
const showPhone = (d: string, cc: string) => (cc === "IN" && d.length > 5 ? `${d.slice(0, 5)} ${d.slice(5)}` : d);
const IG_PROBLEM: Record<Exclude<IgState, "idle" | "searching">, (h: string) => string> = {
  missing: (h) => `We couldn't find @${h}. Check the spelling.`,
  private: () => "This account is private. Make it public on Instagram, then try again.",
  taken: () => "This account is already on Solo with another number.",
  small: () => "Solo needs at least 1,000 followers. Come back when you get there.",
};
const look = (h: string): IgState => (h.includes("private") ? "private" : h.includes("taken") ? "taken" : h.includes("new") ? "small" : h.length < 4 ? "missing" : "idle");

export default function Onboarding() {
  const router = useRouter();
  const ui = useSceneUi<Ui>();
  const { language, account } = useDemo();
  const t = T[language];
  const [step, setStep] = useState<Step>(ui.step ?? (account === "review" || account === "rejected" ? account : "splash"));
  const [dir, setDir] = useState(1);
  const [mode, setMode] = useState<"up" | "in">(ui.mode ?? "up");
  const [cc, setCc] = useState("IN");
  const [phone, setPhone] = useState(ui.phone ?? "");
  const [phoneTried, setPhoneTried] = useState(!!ui.tried);
  const [whatsapp, setWhatsapp] = useState(true);
  const [ig, setIg] = useState(ui.ig ?? "");
  const [sheet, setSheet] = useState<Ui["sheet"]>(ui.sheet ?? null);
  const [slide, setSlide] = useState(0);
  // the painting ends just under the headline, wherever it sits: it moves with the step, the language and the keyboard
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const fit = () => {
      const end = el.querySelector<HTMLElement>("[data-art-end]");
      if (end) el.style.setProperty("--art-end", `${Math.round(end.getBoundingClientRect().top - el.getBoundingClientRect().top + 14)}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const t = setTimeout(fit, 400); // after the step slides in
    return () => { ro.disconnect(); clearTimeout(t); };
  }, [step, mode, language]);

  const go = (s: Step) => { setDir(ORDER.indexOf(s) >= ORDER.indexOf(step) ? 1 : -1); setStep(s); };
  const back = () => go(ORDER[Math.max(1, ORDER.indexOf(step) - 1)]);

  // the splash holds for a beat, then opens
  useEffect(() => {
    if (step !== "splash" || ui.hold) return;
    const t = setTimeout(() => { setDir(1); setStep("intro"); }, 1500);
    return () => clearTimeout(t);
  }, [step, ui.hold]);

  if (step === "splash")
    return (
      <Hero className="v-aura-bleed onb absolute inset-0 grid place-items-center" style={{ "--aura-k": 0, "--bleed-fade": "0px" } as CSSProperties}>
        <div className="stage-bg stage-bg-glow" aria-hidden />
        <link rel="preload" as="image" href={PAINTINGS[0]} />
        <span className="solo-wm-white fl-splash inline-flex"><SoloCoinWordmark height={46} tapOnly /></span>
      </Hero>
    );
  if (step === "welcome")
    return (
      <Outcome tone="good" obj="verify-ig" bar={false} art="/outcome-napoleon.webp" title={`You're in, @${ig || ME.handle}`} body="Your account is verified. You can join any live challenge now."
        sheetTitle="How you get paid"
        sheet={<Timeline at={0} steps={[
          { title: "Pick a challenge", body: "Each one shows the most you can earn." },
          { title: "Send a draft", body: "The brand replies within 36 hours." },
          { title: "Post it and add the link", body: "We count your views every 4 hours." },
          { title: "Cash out to UPI", body: "Earnings land in your Solo wallet first." },
        ]} />}
        actions={<Button block onClick={() => { setDemo({ ...FRESH, account: "active", handle: ig || ME.handle } as Partial<Demo>); startAt(router, "/"); }}>See live challenges <ArrowRight size={18} /></Button>} />
    );
  if (step === "review")
    return (
      <Outcome tone="warn" obj="in-review" bar={false} title="We're checking your account" body="It usually takes a few hours, 24 at most. We'll message you on WhatsApp."
        sheetTitle="Where you are"
        sheet={<Timeline at={2} steps={[{ title: "Mobile number" }, { title: "Instagram verified" }, { title: "Our team checks your profile", body: "Real followers, public posts, original content." }, { title: "Join challenges" }]} />}
        actions={<><Button block onClick={() => startAt(router, "/")}>Look around Solo</Button><SoftButton block onClick={() => { skipWait(); startAt(router, "/"); }}>Check again</SoftButton></>} />
    );
  if (step === "rejected")
    return (
      <Outcome tone="bad" icon={UserX} bar={false} title="We can't approve this account yet" body="Many of the followers on it look inactive, so brands won't accept it."
        sheetTitle="What you can do"
        sheet={<Timeline at={0} steps={[{ title: "Link a different Instagram", body: "Use the account you post on most." }, { title: "Or apply again in 30 days", body: "Remove inactive followers and keep posting." }, { title: "Think this is wrong?", body: "Ask us to take another look from Help." }]} />}
        actions={<><Button block onClick={() => { setDemo({ account: "active" }); setIg(""); setStep("ig"); }}>Link another account</Button><Link href="/help" className="btn-soft v-soft w-full">Ask for another look</Link></>} />
    );
  if (step === "resume")
    return (
      <Outcome tone="next" obj="verify-ig" bar={false} title="Almost there" body="You stopped at verifying your Instagram. It takes about 30 seconds."
        sheetTitle="Your progress"
        sheet={<Timeline at={2} steps={[{ title: "Mobile number", body: "+91 98765 43210" }, { title: "Instagram added", body: `@${ME.handle}` }, { title: "Verify it's yours" }, { title: "Start earning" }]} />}
        actions={<><Button block onClick={() => setStep("verify")}>Continue <ArrowRight size={18} /></Button><SoftButton block onClick={() => { setPhone(""); setIg(""); setStep("phone"); }}>Use another number</SoftButton></>} />
    );

  const lit = step === "intro" || step === "phone";
  const phoneBad = phoneTried && !okPhone(phone, cc);
  const sendPhone = () => (okPhone(phone, cc) ? go("otp") : setPhoneTried(true));
  return (
    <div ref={root} className={cx("onb absolute inset-0 flex flex-col overflow-hidden", lit && "v-aura j-brand !rounded-none")} style={{ paddingTop: "var(--safe-top)", ...(lit ? AURA_FULL : {}) }}>
      {lit && <Painting slide={slide} />}
      <div className="relative z-10 flex h-[52px] shrink-0 items-center justify-between px-5">
        {step === "intro" ? (
          <span className="solo-wm-white inline-flex"><SoloCoinWordmark height={24} tapOnly /></span>
        ) : (
          <button onClick={back} aria-label="Back" className="-ml-2 grid size-10 place-items-center rounded-full"><ArrowLeft size={22} /></button>
        )}
        {lit && (
          <button onClick={() => setSheet("language")} className="lang-toggle flex h-9 items-center gap-1.5 text-[13px] font-semibold"><Languages size={14} /> {language}</button>
        )}
        {step === "verify" && <span className="chip v-chip !h-8 !text-[12px]"><Zap size={12} fill="currentColor" /> Takes 30 seconds</span>}
        {step === "invite" && <button onClick={() => go("notify")} className="chip v-chip !h-9 !text-[13px]">Skip</button>}
      </div>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <Steps step={step} dir={dir} className="flex min-h-0 flex-1 flex-col px-5">
          {step === "intro" && (
            <>
              <Slides slides={t.slides} onSlide={setSlide} />
              <div className="flex flex-col gap-3 pb-12">
                <Button block onClick={() => { setMode("up"); go("phone"); }}>{t.create}</Button>
                <SoftButton block onClick={() => { setMode("in"); go("phone"); }}>{t.have}</SoftButton>
              </div>
            </>
          )}

          {step === "phone" && (
            <>
              <div className="flex-1" />
              <div data-art-end className="text-[22px] font-semibold">{mode === "in" ? t.back : t.slay}</div>
              <h1 className="text-[44px] leading-[1.05] font-semibold tracking-[-0.03em]">{mode === "in" ? t.in : t.pay}</h1>
              <Field
                className="mt-8" type="tel" inputMode="numeric" autoComplete="tel-national" enterKeyHint="go" autoFocus placeholder={t.number} value={showPhone(phone, cc)}
                onKeyDown={(e) => e.key === "Enter" && (phone.length < 10 ? setPhoneTried(true) : sendPhone())}
                error={phoneBad && (phone.length < 10 ? "Enter all 10 digits" : "That isn't a mobile number. Indian numbers start with 6, 7, 8 or 9.")}
                onChange={(e) => { setPhone(cleanPhone(e.target.value, cc)); setPhoneTried(false); }}
                before={<button type="button" onClick={() => setSheet("country")} className="flex h-full shrink-0 items-center gap-1 border-r border-line pr-3 text-[15px] font-semibold">{cc} {COUNTRIES.find((c) => c[2] === cc)![1]} <ChevronDown size={14} /></button>}
              />
              {mode === "up" && (
                <button type="button" role="checkbox" aria-checked={whatsapp} onClick={() => setWhatsapp(!whatsapp)} className="mt-2 flex min-h-11 items-center gap-3 text-left text-[14px] text-muted">
                  <span className={cx("grid size-5 shrink-0 place-items-center rounded-[6px]", whatsapp ? "check" : "shadow-[inset_0_0_0_1.5px_var(--faint)]")}>{whatsapp && <Check size={13} strokeWidth={3} />}</span>
                  {t.wa}
                </button>
              )}
              <Cta off={phone.length < 10} fill={() => setPhone("9876543210")} onClick={sendPhone}>{t.cont}</Cta>
            </>
          )}

          {step === "otp" && <Otp ui={ui} phone={phone || "9876543210"} onEdit={() => go("phone")} onDone={() => {
            if (mode === "in") { toast(`Welcome back, ${ME.name}`); startAt(router, "/"); } else go("ig");
          }} />}

          {step === "ig" && <Ig ui={ui} ig={ig} setIg={setIg} onFound={() => setSheet("confirm")} onSignIn={() => { setMode("in"); go("phone"); }} />}

          {step === "verify" && <Verify ui={ui} onDone={() => go("invite")} />}

          {step === "invite" && <Invite ui={ui} onDone={() => go("notify")} />}

          {step === "notify" && (
            <>
              <h1 className="max-w-[320px] pt-6 text-[32px] leading-[1.1] font-semibold tracking-[-0.03em]">Know the moment you get paid</h1>
              <p className="mt-3 text-[15px] leading-[1.45] text-muted">We only message you when something needs you.</p>
              <div className="mt-8 flex flex-col gap-3">
                {[["submission", "Draft approved", "Time to post your Coca-Cola reel"], ["cash-coin", "₹4,500 credited", "From Spotify Wrapped 2026"], ["challenge", "New challenges", "3 dropped this Monday"]].map(([o, a, b], i) => (
                  <div key={a} className="card v-card v-enter flex items-center gap-3.5 p-4" style={{ "--i": i } as CSSProperties}>
                    <Obj obj={o} size={40} />
                    <div><div className="text-[15px] font-semibold">{a}</div><div className="mt-0.5 text-[13px] text-muted">{b}</div></div>
                  </div>
                ))}
              </div>
              <div className="flex-1" />
              <div className="flex flex-col gap-3 pb-12">
                <Button block onClick={() => go("welcome")}>Turn on notifications</Button>
                <SoftButton block onClick={() => go("welcome")}>Not now</SoftButton>
              </div>
            </>
          )}
        </Steps>
      </div>

      <AnimatePresence>
        {sheet === "confirm" && (
          <InfoSheet key="confirm" title="Is this you?" onClose={() => setSheet(null)}>
            <div className="flex items-center gap-4">
              <span className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ME.avatar} alt="" className="size-16 rounded-full object-cover" />
                <span className="absolute -right-1 -bottom-1 grid size-6 place-items-center rounded-full bg-ink text-bg"><Instagram size={14} /></span>
              </span>
              <div className="min-w-0">
                <div className="truncate text-[17px] font-semibold">@{ig || ME.handle}</div>
                <div className="mt-1 flex gap-3 text-[13px] text-muted">
                  {[[ME.ig.posts, "posts"], [ME.ig.followers, "followers"], [ME.ig.following, "following"]].map(([n, l]) => <span key={l}><b className="text-ink">{n}</b> {l}</span>)}
                </div>
              </div>
            </div>
            <Button block className="mt-6" onClick={() => { setSheet(null); go("verify"); }}>Yes, that&apos;s me</Button>
            <SoftButton block className="mt-3" onClick={() => setSheet(null)}>No, change it</SoftButton>
          </InfoSheet>
        )}
        {sheet === "language" && (
          <InfoSheet key="lang" title="Language" onClose={() => setSheet(null)}>
            <Choices value={language} options={[["English", "English"], ["हिन्दी", "हिन्दी"]]} onPick={(v) => { setDemo({ language: v as Demo["language"] }); setSheet(null); }} />
          </InfoSheet>
        )}
        {sheet === "country" && (
          <InfoSheet key="country" title="Country" onClose={() => setSheet(null)}>
            <Choices value={cc} options={COUNTRIES.map(([n, code, id]) => [id, n, code])} onPick={(v) => { setCc(v); setPhoneTried(false); setSheet(null); }} />
          </InfoSheet>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── the intro's paintings (they stay behind the phone number screen too), one per line, cross-fading as you swipe. Old masters with today's gear painted in:
   The Night Watch (Rembrandt, 1642) with an iPhone, a mic and a phone on a tripod; Girl with a Pearl Earring (Vermeer, c. 1665)
   with headphones and bubble gum; The Money Changer and His Wife (Matsys, 1514) with an iPhone and a laptop wearing a Solo sticker.
   They run behind the status bar and the logo, and melt into their own dark above the headline ── */
// where each one is held when a short phone crops it: the iPhones, the bubble and the Solo sticker stay in view
const PAINTINGS = ["/onboarding-night-watch.webp", "/onboarding-pearl.webp", "/onboarding-money-changer.webp"];
const FOCUS = ["50% 0", "50% 30%", "50% 72%"];
function Painting({ slide }: { slide: number }) {
  return (
    <div className="onb-art" aria-hidden>
      {PAINTINGS.map((src, n) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} src={src} alt="" fetchPriority={n ? "low" : "high"} className={cx(n !== slide && "opacity-0")} style={{ objectPosition: FOCUS[n] }} />
      ))}
    </div>
  );
}

/* ── intro: three lines you can swipe, under the painting ── */
function Slides({ slides, onSlide }: { slides: string[][]; onSlide: (i: number) => void }) {
  const [i, setI] = useState(0);
  const row = useRef<HTMLDivElement>(null);
  const held = useRef(false);
  const [wait, setWait] = useState(0);
  // plays on its own: the next line every 4.5 s, round again after the last. A swipe or tap restarts the wait,
  // a finger on the line holds it, and it stays still with reduced motion or while the tab is hidden
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => {
      const el = row.current;
      if (!el || held.current || document.hidden) return setWait((w) => w + 1); // held or hidden: wait another round
      el.scrollTo({ left: ((i + 1) % slides.length) * el.clientWidth, behavior: "smooth" });
    }, 4500);
    return () => clearTimeout(t);
  }, [i, wait, slides.length]);
  return (
    <div className="-mx-5 flex min-h-0 flex-1 flex-col justify-end pb-8">
      {/* the swipe row runs from under the logo down to the headline, so a swipe on the painting turns it too */}
      <div ref={row} onScroll={(e) => { const n = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth); setI(n); onSlide(n); }} onPointerDown={() => (held.current = true)} onPointerUp={() => (held.current = false)} onPointerCancel={() => (held.current = false)} className="no-scrollbar flex min-h-8 flex-1 snap-x snap-mandatory overflow-x-auto">
        {slides.map(([a, b]) => (
          <div key={a} className="flex w-full shrink-0 snap-center flex-col justify-end px-5">
            <h1 data-art-end className="text-[42px] leading-[1.06] font-semibold tracking-[-0.03em]">{a}<br />{b}</h1>
          </div>
        ))}
      </div>
      <div className="mt-5 flex px-3" role="tablist" aria-label="Intro">
        {slides.map(([a], n) => (
          <button key={a} role="tab" aria-selected={n === i} aria-label={`Slide ${n + 1}`} onClick={() => row.current?.scrollTo({ left: n * row.current.clientWidth, behavior: "smooth" })} className="grid h-8 place-items-center px-1">
            <span className={cx("h-1.5 rounded-full bg-white transition-[width,opacity] duration-300", n === i ? "w-5" : "w-1.5 opacity-40")} />
          </button>
        ))}
      </div>
    </div>
  );
}

function Otp({ ui, phone, onEdit, onDone }: { ui: Partial<Ui>; phone: string; onEdit: () => void; onDone: () => void }) {
  const [otp, setOtp] = useState(ui.otp ?? "");
  const [error, setError] = useState<OtpError>(ui.otpError ?? null);
  const [tries, setTries] = useState(0);
  const [left, setLeft] = useCountdown(ui.otpError === "expired" ? 0 : 30, !!ui.step);
  const input = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const check = (code = otp) => {
    if (code !== "1111") return onDone(); // the prototype takes any code except 1111
    const n = tries + 1;
    setTries(n);
    setError(n >= 3 ? "locked" : "wrong");
    setOtp("");
  };
  // Android Chrome reads the code straight from the SMS (WebOTP); iPhone offers it above the keyboard (one-time-code)
  useEffect(() => {
    if (!("OTPCredential" in window)) return;
    const ac = new AbortController();
    (navigator.credentials.get({ otp: { transport: ["sms"] }, signal: ac.signal } as CredentialRequestOptions) as Promise<{ code?: string } | null>)
      .then((c) => { const code = c?.code?.replace(/\D/g, "").slice(0, 4); if (code?.length === 4) { setOtp(code); check(code); } })
      .catch(() => {});
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const resend = () => { setOtp(""); setError(null); setLeft(30); toast("New code sent"); input.current?.focus(); };
  const locked = error === "locked";
  return (
    <>
      <h1 className="pt-6 text-[32px] leading-[1.1] font-semibold tracking-[-0.03em]">Enter the code</h1>
      <p className="mt-3 text-[15px] text-muted">
        Sent to +91 {phone.slice(0, 5)} {phone.slice(5)}{" "}
        <button onClick={onEdit} className="font-semibold text-ink underline underline-offset-4">Change</button>
      </p>
      {locked ? (
        <Notice tone="bad" title="Too many wrong codes" className="mt-8" action={<Link href="/help" className="btn-soft v-soft btn-sm">Get help</Link>}>
          For your safety, try again in 15 minutes.
        </Notice>
      ) : (
        <>
          <label className={cx("relative mt-8 grid grid-cols-4 gap-3", error === "wrong" && "fl-shake")}>
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={cx("otp grid h-16 place-items-center text-[26px] font-semibold tnum", error ? "is-bad" : focused && otp.length === i && "focus")}>{otp[i] ?? ""}</span>
            ))}
            <input ref={input} autoFocus inputMode="numeric" autoComplete="one-time-code" enterKeyHint="done" value={otp} aria-label="4-digit code" className="absolute inset-0 text-[16px] opacity-0"
              onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
              // the 4th digit checks the code: no reaching under the keyboard for Verify
              onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 4); setOtp(v); setError(null); if (v.length === 4) setTimeout(() => check(v), 160); }} />
          </label>
          <div className="mt-4 min-h-5 text-[14px]">
            {error === "wrong" ? <span className="font-semibold text-bad">That code isn&apos;t right. {Math.max(1, 3 - Math.max(1, tries))} tries left.</span>
              : error === "expired" ? <span className="font-semibold text-bad">That code has expired.</span> : null}
          </div>
          <div className="mt-1 flex min-h-11 items-center gap-1.5 text-[14px] text-muted">
            {left > 0 ? <>Resend code in <span className="font-semibold text-ink tnum">0:{String(left).padStart(2, "0")}</span></> : (
              <>Didn&apos;t get it? <button onClick={resend} className="py-2 font-semibold text-ink underline underline-offset-4">Send a new code</button></>
            )}
          </div>
        </>
      )}
      <div className="flex-1" />
      {!locked && <Cta off={otp.length < 4} fill={() => setOtp("2222")} onClick={() => check()}>Verify</Cta>}
    </>
  );
}

function Ig({ ui, ig, setIg, onFound, onSignIn }: { ui: Partial<Ui>; ig: string; setIg: (v: string) => void; onFound: () => void; onSignIn: () => void }) {
  const [state, setState] = useState<IgState>(ui.igState ?? "idle");
  useEffect(() => {
    if (state !== "searching" || ui.hold) return;
    const t = setTimeout(() => { const s = look(ig); setState(s); if (s === "idle") onFound(); }, 1200);
    return () => clearTimeout(t);
  }, [state, ui.hold, ig, onFound]);
  const bad = state !== "idle" && state !== "searching";
  return (
    <>
      <h1 className="pt-6 text-[32px] leading-[1.1] font-semibold tracking-[-0.03em]">What&apos;s your Instagram?</h1>
      <p className="mt-3 text-[15px] leading-[1.45] text-muted">The account you&apos;ll post challenges from. It needs to be public.</p>
      <Field className="mt-8" placeholder="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoFocus enterKeyHint="search" value={ig}
        onKeyDown={(e) => e.key === "Enter" && ig && !bad && state !== "searching" && setState("searching")}
        before={<AtSign size={18} className="text-muted" />}
        after={state === "searching" ? <Spinner /> : undefined}
        error={bad && IG_PROBLEM[state](ig)}
        onChange={(e) => { setIg(e.target.value.replace(/[\s@]/g, "").toLowerCase()); setState("idle"); }} />
      {state === "taken" && <button onClick={onSignIn} className="mt-1 h-11 self-start text-[14px] font-semibold underline underline-offset-4">Sign in instead</button>}
      <div className="flex-1" />
      <Cta off={!ig || bad} busy={state === "searching"} fill={() => { setIg(ME.handle); setState("idle"); }} onClick={() => setState("searching")}>{state === "searching" ? "Looking you up" : "Find me"}</Cta>
    </>
  );
}

const EMOJIS = "💰🚀✅🥑👀⚡";
function Verify({ ui, onDone }: { ui: Partial<Ui>; onDone: () => void }) {
  const [checking, setChecking] = useState(!!ui.checking);
  const [failed, setFailed] = useState(!!ui.failed);
  useEffect(() => {
    if (!checking || ui.hold) return;
    const t = setTimeout(() => { setChecking(false); onDone(); }, 1700);
    return () => clearTimeout(t);
  }, [checking, ui.hold, onDone]);
  return (
    <>
      <h1 className="max-w-[330px] pt-6 text-[32px] leading-[1.1] font-semibold tracking-[-0.03em]">Paste these in your Instagram bio</h1>
      <p className="mt-3 text-[15px] leading-[1.45] text-muted">It proves the account is yours. Remove them once you&apos;re verified.</p>
      <div className="v-card mt-6 flex items-center justify-between gap-3 py-3 pr-3 pl-5">
        <span className="text-[25px] tracking-[.1em]">{EMOJIS}</span>
        <CopyButton text={EMOJIS} className="btn-soft v-soft btn-sm min-w-[92px] !h-10 !text-[13px]" />
      </div>
      {failed ? (
        <Notice tone="bad" title="We didn't find the emojis" className="mt-5">
          Check that they&apos;re saved in your bio, in the same order, and your account is public. Instagram can take a minute to update.
        </Notice>
      ) : (
        <div className="mt-7"><Timeline at={0} steps={[{ title: "Copy the emojis" }, { title: "Paste them in your bio", body: "Instagram, Edit profile, Bio. Then save." }, { title: "Come back and tap Verify" }]} /></div>
      )}
      <div className="flex-1" />
      <div className="flex flex-col gap-3 pb-12">
        <Button block aria-disabled={checking} onClick={() => { if (!checking) { setFailed(false); setChecking(true); } }}>
          {checking ? <><Spinner /> Checking your bio</> : failed ? "Try again" : <><ShieldCheck size={18} /> Verify</>}
        </Button>
        <a href="https://instagram.com/accounts/edit" target="_blank" rel="noopener noreferrer" className="btn-soft v-soft w-full"><Instagram size={18} /> Open Instagram</a>
      </div>
    </>
  );
}

function Invite({ ui, onDone }: { ui: Partial<Ui>; onDone: () => void }) {
  const [code, setCode] = useState(ui.code ?? "");
  const [state, setState] = useState<"ok" | "bad" | null>(ui.codeState ?? null);
  return (
    <>
      <h1 className="pt-6 text-[32px] leading-[1.1] font-semibold tracking-[-0.03em]">Did someone invite you?</h1>
      <p className="mt-3 text-[15px] leading-[1.45] text-muted">Add their code and you both get a cash boost: 25% more on one challenge.</p>
      <Field className="mt-8" placeholder="Invite code" autoCapitalize="characters" value={code} good={state === "ok"}
        error={state === "bad" && "We don't know this code. Check it, or skip for now."}
        after={state === "ok" ? <Check size={18} className="text-good" /> : undefined}
        help={state === "ok" ? "From @ishita.frames. Your boost is ready." : undefined}
        onChange={(e) => { setCode(e.target.value.toUpperCase().replace(/\W/g, "").slice(0, 10)); setState(null); }} />
      <div className="flex-1" />
      <Cta off={code.length < 4} fill={() => setCode("ISHITA24")} onClick={() => (state === "ok" ? onDone() : setState(/\d\d$/.test(code) && code.length > 5 ? "ok" : "bad"))}>{state === "ok" ? "Continue" : "Use code"}</Cta>
    </>
  );
}

/** Primary CTA at the foot. Tapping it while it's off fills a demo value, so the prototype can be clicked straight through. */
function Cta({ off, busy, onClick, fill, children }: { off?: boolean; busy?: boolean; onClick: () => void; fill?: () => void; children: ReactNode }) {
  return (
    <div className="pt-6 pb-12">
      <Button block aria-disabled={off || busy} onClick={() => (busy ? undefined : off ? fill?.() : onClick())}>
        {busy && <Spinner />} {children} {!busy && <ArrowRight size={18} />}
      </Button>
    </div>
  );
}

/** The first screens are lit edge to edge (one big light high, its partner low-left; a heavy scrim under the form). */
const AURA_FULL = { "--aura-x": "70%", "--aura-y": "30%", "--aura-x2": "24%", "--aura-y2": "46%", "--aura-scrim": ".9" } as CSSProperties;
