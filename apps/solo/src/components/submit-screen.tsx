"use client";

import { backTo } from "@/lib/nav";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, FolderOpen, Images, Link2, Pause, Play, Plus, X } from "@/components/icons";
import { AnimatePresence, InfoSheet, toast } from "./kit";
import { Field, Notice, Outcome, Page, Timeline } from "./flow";
import { Button, SoftButton, cx } from "./ui";
import { ME, type Challenge } from "@/lib/data";
import { useV } from "@/lib/variant";
import { setProgress, useChallenge, useDemo, useSceneUi } from "@/lib/demo";

type Step = "draft" | "uploading" | "failed" | "sent" | "link" | "linked";
type Sheet = "ask" | "gallery" | "check" | null;
type Ui = { step: Step; hold: boolean; sheet: Sheet; denied: boolean; picked: number; caption: string; saved: boolean; url: string; tried: boolean };
interface Video { src: string; s: number; name?: string }

const MAX_S = 90;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const gallery = (c: Challenge): Video[] => [
  { src: c.cover, s: 28 }, { src: "/demo/work/headphones.jpg", s: 41 }, { src: "/demo/work/desk.jpg", s: 19 },
  { src: "/demo/work/keyboard.jpg", s: 33 }, { src: "/demo/work/laptop.jpg", s: 134 }, { src: "/demo/work/phone.jpg", s: 52 },
];
/** what you had when you left, per challenge, so coming back picks it up */
const kept = new Map<string, { video: Video | null; caption: string }>();
let allowed = false; // the phone asks for photo access once

const linkProblem = (url: string) =>
  !/instagram\.com\/.*(reel|p)\//i.test(url) ? "That's not an Instagram post link. It should start with instagram.com/reel."
    : /USED/.test(url) ? "This post is already linked to another challenge."
    : /instagram\.com\/(?!reel|p\/)([\w.]+)\//i.test(url) && !url.includes(ME.handle) ? `This post isn't from @${ME.handle}. Link a post from your verified account.`
    : "";

/** Pick a video, write the caption, check, upload, sent. Then, once approved: the post link. */
export function SubmitScreen({ id }: { id: string }) {
  const c = useChallenge(id);
  const { handle } = useDemo();
  const router = useRouter();
  const ui = useSceneUi<Ui>();
  const videos = gallery(c);
  const was = kept.get(id);
  const [step, setStep] = useState<Step>(ui.step ?? (c.stage === "approved" || c.stage === "link-rejected" ? "link" : "draft"));
  const [sheet, setSheet] = useState<Sheet>(ui.sheet ?? null);
  const [denied, setDenied] = useState(!!ui.denied);
  const [video, setVideo] = useState<Video | null>(ui.picked !== undefined ? videos[ui.picked] : was?.video ?? null);
  const [caption, setCaption] = useState(ui.caption ?? was?.caption ?? "");
  const [restored, setRestored] = useState(!!ui.saved || !!(was && (was.video || was.caption)));
  const [pct, setPct] = useState(ui.hold ? 62 : 0);

  useEffect(() => { if (step === "draft" && (video || caption)) kept.set(id, { video, caption }); }, [id, step, video, caption]);
  useEffect(() => {
    if (step !== "uploading" || ui.hold) return;
    if (pct >= 100) {
      kept.delete(id);
      setProgress(id, { stage: "in-review" });
      setStep("sent");
      return;
    }
    const t = setTimeout(() => setPct((n) => Math.min(100, n + 7)), 130);
    return () => clearTimeout(t);
  }, [step, pct, ui.hold, id]);

  const back = <Button block onClick={() => backTo(router, `/campaign/${id}`)}>Back to challenge</Button>;
  if (step === "sent")
    return (
      <Outcome tone="warn" obj="in-review" barTitle="Submit draft" onBack={() => backTo(router, `/campaign/${id}`)} title="Draft sent to the brand" body="You'll hear back within 36 hours, here and on WhatsApp."
        sheetTitle="What happens next" actions={back}
        sheet={<Timeline at={1} steps={[{ title: "Draft sent" }, { title: `${c.brand} reviews it`, body: "Please don't post it yet." }, { title: "Post it and add the link", body: "You get 48 hours once it's approved." }, { title: "Earn as views come in" }]} />} />
    );
  if (step === "linked")
    return (
      <Outcome tone="good" obj="post-live" barTitle="Add post link" onBack={() => backTo(router, `/campaign/${id}`)} title="Link sent. Nice work" body="We check your post within 4 hours. Views already count."
        sheetTitle="What happens next" actions={back}
        sheet={<Timeline at={2} steps={[{ title: "Draft approved" }, { title: "Posted on Instagram" }, { title: "We check the post", body: "Caption, mentions and the product." }, { title: "Earn as views come in", body: "Keep the post up for 30 days." }]} />} />
    );
  if (step === "link") return <PostLink c={c} ui={ui} handle={handle} onSent={() => { setProgress(id, { stage: "link-review", views: 0 }); setStep("linked"); }} />;

  if (step === "uploading" || step === "failed") {
    const failed = step === "failed";
    const shown = failed ? 38 : pct;
    return (
      <Page title="Submit draft" onBack={() => setStep("draft")} foot={failed ? (
        <div className="flex flex-col gap-3"><Button block onClick={() => { setPct(38); setStep("uploading"); }}>Try again</Button><SoftButton block onClick={() => setStep("draft")}>Save for later</SoftButton></div>
      ) : <SoftButton block onClick={() => setStep("draft")}>Cancel</SoftButton>}>
        <div className="flex flex-col items-center px-5 pt-10 text-center">
          <div className="relative h-[284px] w-[160px] overflow-hidden rounded-[20px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={(video ?? videos[0]).src} alt="" className="size-full object-cover" />
            <div className="absolute inset-0 grid place-items-center bg-black/55"><Ring pct={shown} bad={failed} /></div>
          </div>
          <h1 className="mt-7 text-[24px] font-semibold tracking-[-0.02em]">{failed ? "The upload stopped" : "Uploading your draft"}</h1>
          <p className="mt-2 max-w-[280px] text-[15px] leading-[1.45] text-muted">{failed ? "Your connection dropped at 38%. Your video and caption are safe." : "Keep Solo open. This usually takes under a minute."}</p>
        </div>
      </Page>
    );
  }

  const tooLong = !!video && video.s > MAX_S;
  const missing = [...c.mentions, ...c.hashtags.slice(0, 2)].filter((m) => !caption.includes(m));
  const ready = !!video && !tooLong && caption.trim().length > 0;
  const pick = () => setSheet(allowed || ui.denied === false ? "gallery" : "ask");
  return (
    <>
      <Page title={c.stage === "changes" ? "Send a new version" : "Submit draft"} foot={
        <Button block aria-disabled={!ready} onClick={() => (ready ? setSheet("check") : !video ? pick() : tooLong ? toast("Pick a video under 90 seconds") : setCaption(`${c.caption} ${c.hashtags.join(" ")}`))}>
          Continue <ArrowRight size={18} />
        </Button>
      }>
        <div className="px-5 pt-3">
          {c.stage === "changes" && <Notice tone="bad" title="What the brand asked for" className="mb-5">“The can shows up at 5 seconds, we need it in the first 3. Please also turn the label to camera.”</Notice>}
          {restored && (
            <Notice tone="next" title="We kept your draft" className="mb-5" action={<>
              <button onClick={() => setRestored(false)} className="btn v-jelly btn-sm">Keep editing</button>
              <button onClick={() => { setVideo(null); setCaption(""); kept.delete(id); setRestored(false); }} className="btn-soft v-soft btn-sm">Start over</button>
            </>} />
          )}
          {denied ? (
            <Notice tone="bad" title="Solo can't see your videos" action={<><button onClick={() => { allowed = true; setDenied(false); setSheet("gallery"); }} className="btn v-jelly btn-sm">Open Settings</button><FilePick onFile={(v) => { setDenied(false); setVideo(v); }} small /></>}>
              Turn on Photos for Solo in your phone&apos;s Settings, or choose a single file instead.
            </Notice>
          ) : video ? (
            <div className="flex gap-4">
              <Preview v={video} />
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-3">
                <div>
                  <div className="truncate text-[17px] font-semibold">{video.name ?? "Your reel"}</div>
                  <div className={cx("mt-1 text-[14px] tnum", tooLong ? "font-semibold text-bad" : "text-muted")}>{clock(video.s)} · 9:16</div>
                </div>
                {tooLong && <p className="text-[14px] leading-snug text-muted">Reels for this challenge can be up to 90 seconds. Trim it or pick another.</p>}
                <SoftButton size="sm" className="self-start" onClick={pick}>Change video</SoftButton>
              </div>
            </div>
          ) : (
            <button onClick={pick} className="card v-card flex w-full flex-col items-center gap-3 py-12">
              <span className="grid size-14 place-items-center rounded-full bg-ink text-bg"><Plus size={24} /></span>
              <span className="text-[17px] font-semibold">Pick your video</span>
              <span className="text-[14px] text-muted">Vertical, up to 90 seconds</span>
            </button>
          )}

          <label className="mt-7 block">
            <span className="mb-2 flex justify-between text-[13px] font-semibold text-muted"><span>Caption</span><span className="tnum">{caption.length}/2,200</span></span>
            <textarea value={caption} maxLength={2200} onChange={(e) => setCaption(e.target.value)} placeholder="Write the caption you'll post with" className="field block h-[120px] w-full resize-none p-4 text-[16px] leading-[1.4] outline-none placeholder:text-muted" />
          </label>
          {missing.length > 0 && (
            <div className="mt-3">
              <div className="text-[13px] text-muted">Still needed. Tap to add:</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {missing.map((m) => <button key={m} onClick={() => setCaption((t) => `${t.trimEnd()} ${m}`.trim())} className="chip v-chip !h-9"><Plus size={13} /> {m}</button>)}
              </div>
            </div>
          )}
        </div>
      </Page>

      <AnimatePresence>
        {sheet === "ask" && (
          <InfoSheet key="ask" title="Let Solo see your videos?" onClose={() => setSheet(null)}>
            <p className="text-[15px] leading-[1.45] text-muted">So you can pick a draft. We only upload the one you choose.</p>
            <Button block className="mt-6" onClick={() => { allowed = true; setSheet("gallery"); }}><Images size={18} /> Allow</Button>
            <SoftButton block className="mt-3" onClick={() => { setSheet(null); setDenied(true); }}>Don&apos;t allow</SoftButton>
          </InfoSheet>
        )}
        {sheet === "gallery" && (
          <InfoSheet key="gallery" title="Your videos" onClose={() => setSheet(null)}>
            <div className="grid grid-cols-3 gap-2">
              {videos.map((v, i) => (
                <button key={i} onClick={() => { setVideo(v); setSheet(null); }} aria-label={`Video, ${clock(v.s)}`} className="v-press relative aspect-[3/4] overflow-hidden rounded-[14px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={v.src} alt="" className="size-full object-cover" />
                  <span className="absolute right-1.5 bottom-1.5 rounded-full bg-black/65 px-2 py-0.5 text-[12px] font-semibold text-white tnum">{clock(v.s)}</span>
                </button>
              ))}
            </div>
            <div className="mt-4"><FilePick onFile={(v) => { setVideo(v); setSheet(null); }} /></div>
          </InfoSheet>
        )}
        {sheet === "check" && video && (
          <InfoSheet key="check" title="Ready to send?" onClose={() => setSheet(null)}>
            <div className="flex gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={video.src} alt="" className="h-[112px] w-[76px] shrink-0 rounded-[14px] object-cover" />
              <p className="line-clamp-5 text-[14px] leading-[1.45]">{caption}</p>
            </div>
            <ul className="mt-5 flex flex-col gap-2.5 text-[14px]">
              {[[`Under 90 seconds (${clock(video.s)})`, true], ["Required mentions", c.mentions.every((m) => caption.includes(m))], ["Product in the first 3 seconds", true]].map(([l, ok]) => (
                <li key={String(l)} className="flex items-center gap-2.5">
                  <span className={cx("grid size-5 place-items-center rounded-full", ok ? "bg-ink text-bg" : "bg-[var(--bad)] text-white")}>{ok ? <Check size={12} strokeWidth={3} /> : <X size={12} strokeWidth={3} />}</span>
                  {l}{!ok && <span className="text-muted">missing</span>}
                </li>
              ))}
            </ul>
            <Button block className="mt-6" onClick={() => { setSheet(null); setPct(0); setStep("uploading"); }}>Send to the brand <ArrowRight size={18} /></Button>
            <SoftButton block className="mt-3" onClick={() => setSheet(null)}>Keep editing</SoftButton>
          </InfoSheet>
        )}
      </AnimatePresence>
    </>
  );
}

function PostLink(p: { c: Challenge; ui: Partial<Ui>; handle: string; onSent: () => void }) {
  return useV() === "b" ? <PostLinkB {...p} /> : <PostLinkA {...p} />;
}

/** B: the last step before money, staged like one. Violet light from the top (the Approved colour), where you are in
 *  the journey, what unlocks the moment it's live, a link slot that locks in, and the rules as a tick-off list that
 *  charges the send button. Reasons: docs/variation-b-rationale.md, "Add post link". */
function PostLinkB({ c, ui, onSent }: { c: Challenge; ui: Partial<Ui>; handle: string; onSent: () => void }) {
  const [url, setUrl] = useState(ui.url ?? "");
  const [tried, setTried] = useState(!!ui.tried);
  const [ticked, setTicked] = useState<number[]>([]);
  const error = tried && linkProblem(url);
  const ok = !!url && !linkProblem(url);
  const paste = () => { setUrl("https://www.instagram.com/reel/C9xk2LpRt4Q/"); setTried(false); };
  // only what the link itself can't prove; "posted from your account" is checked from the link
  const rules = [`Mentions ${c.mentions.join(" and ")}`, "Your account is public", "Stays up for 30 days"];
  const all = ticked.length === rules.length;
  const ready = ok && all;
  const send = () => { if (!url) return paste(); setTried(true); if (ready) onSent(); };
  return (
    <div className="b-link">
      <span className={cx("b-link-edge", ok && "is-off")} aria-hidden />
      <Page foot={
        <button onClick={send} aria-disabled={!ready} className={cx("btn w-full", ready ? "b-cta-live tn-post" : "b-link-send-off")}>
          {ready ? <>Send link <ArrowRight size={18} /></> : !ok ? "Paste your link first" : `Tick ${rules.length - ticked.length} more`}
        </button>}>
        <div className="relative px-5 pt-4">
          <h1 className="text-[30px] leading-[1.08] font-semibold tracking-[-0.03em] text-balance">Paste your reel link</h1>

          <div className={cx("b-drop", ok && "is-in", error && "is-bad")}>
            <DropOutline two={!url} />
            <div className="b-drop-field">
              <InstagramLogo />
              <input type="url" inputMode="url" aria-label="Instagram post link" placeholder="instagram.com/reel/…" value={url} aria-invalid={!!error}
                onChange={(e) => { setUrl(e.target.value.trim()); setTried(false); }} className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted" />
              {ok && <span className="b-drop-ok" aria-label="Link found"><Check size={14} strokeWidth={3.2} /></span>}
              {url && <button type="button" aria-label="Clear" onClick={() => { setUrl(""); setTried(false); }} className="grid size-9 shrink-0 place-items-center rounded-full text-muted"><X size={17} /></button>}
            </div>
            {!url && <button type="button" onClick={paste} className="b-drop-paste">Paste link</button>}
          </div>
          {error && <p className="mt-2.5 px-1 text-[12.5px] text-[var(--bad)]">{error}</p>}

          <ul className="mt-6 flex flex-col gap-2" aria-label="Confirm before you send">
            {rules.map((t, i) => {
              const on = ticked.includes(i);
              return (
                <li key={t}>
                  <button type="button" aria-pressed={on} onClick={() => setTicked((x) => on ? x.filter((n) => n !== i) : [...x, i])} className={cx("b-link-rule", on && "is-on")}>
                    <span className="b-link-tick">{on && <Check size={13} strokeWidth={3.2} />}</span>{t}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </Page>
    </div>
  );
}

/** The paste module's outline: one capsule around the field and one around the button, joined so the edge pinches in
 *  to a point between them (a geometric cut, not a plain rounded box). Measured, so it fits any width. */
const DROP_PAD = 10, DROP_H = 52, DROP_R = DROP_H / 2 + DROP_PAD;
function DropOutline({ two }: { two: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current?.parentElement;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const r = DROP_R, h1 = DROP_H + DROP_PAD * 2;
  const c1 = r, c2 = c1 + DROP_H + DROP_PAD;              // centre lines of the two capsules
  const cy = (c1 + c2) / 2, dx = Math.sqrt(r * r - (cy - c1) ** 2); // where their curves meet: the pinch
  const H = two ? c2 + r : h1;
  const d = !w ? "" : two
    ? `M${r},0 H${w - r} A${r},${r} 0 0 1 ${w - r + dx},${cy} A${r},${r} 0 0 1 ${w - r},${H} H${r} A${r},${r} 0 0 1 ${r - dx},${cy} A${r},${r} 0 0 1 ${r},0 Z`
    : `M${r},0 H${w - r} A${r},${r} 0 0 1 ${w - r},${H} H${r} A${r},${r} 0 0 1 ${r},0 Z`;
  return (
    <svg ref={ref} className="b-drop-shape" width={w || 1} height={H} viewBox={`0 0 ${w || 1} ${H}`} aria-hidden>
      <defs>
        <linearGradient id="b-drop-edge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="b-drop-st0" /><stop offset=".25" className="b-drop-st1" /><stop offset=".72" className="b-drop-st2" /><stop offset="1" className="b-drop-st3" />
        </linearGradient>
      </defs>
      {d && <path d={d} fill="var(--v-surface)" stroke="url(#b-drop-edge)" strokeWidth="1" />}
    </svg>
  );
}

/** Instagram's own glyph in its own gradient, for the link field */
function InstagramLogo() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <defs>
        <radialGradient id="ig-logo" cx="6" cy="25" r="28" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fdf497" /><stop offset=".12" stopColor="#fdf497" /><stop offset=".42" stopColor="#fd5949" />
          <stop offset=".62" stopColor="#d6249f" /><stop offset="1" stopColor="#285aeb" />
        </radialGradient>
      </defs>
      <rect x="2.6" y="2.6" width="18.8" height="18.8" rx="5.6" fill="none" stroke="url(#ig-logo)" strokeWidth="2.1" />
      <circle cx="12" cy="12" r="4.3" fill="none" stroke="url(#ig-logo)" strokeWidth="2.1" />
      <circle cx="17.4" cy="6.6" r="1.3" fill="url(#ig-logo)" />
    </svg>
  );
}

function PostLinkA({ c, ui, handle, onSent }: { c: Challenge; ui: Partial<Ui>; handle: string; onSent: () => void }) {
  const [url, setUrl] = useState(ui.url ?? "");
  const [tried, setTried] = useState(!!ui.tried);
  const error = tried && linkProblem(url);
  // prototype: Paste always gives a reel link that works, whatever is on this device's clipboard. Typing still checks for real
  const paste = () => { setUrl("https://www.instagram.com/reel/C9xk2LpRt4Q/"); setTried(false); };
  return (
    <Page title="Add post link" foot={<Button block aria-disabled={!url || !!error} onClick={() => { if (!url) return paste(); setTried(true); if (!linkProblem(url)) onSent(); }}>Send link <ArrowRight size={18} /></Button>}>
      <div className="px-5 pt-4">
        <h1 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.03em]">Post it, then paste the link</h1>
        <p className="mt-3 text-[15px] leading-[1.45] text-muted">On Instagram, open your reel, tap Share, then Copy link.</p>
        <Field className="mt-7" type="url" inputMode="url" aria-label="Instagram post link" placeholder="instagram.com/reel/…" value={url} error={error}
          onChange={(e) => { setUrl(e.target.value.trim()); setTried(false); }}
          before={<Link2 size={18} className="shrink-0 text-muted" />}
          after={url ? <button type="button" aria-label="Clear" onClick={() => { setUrl(""); setTried(false); }} className="-mr-2 grid size-10 place-items-center text-muted"><X size={18} /></button> : <button type="button" onClick={paste} className="btn-soft v-soft btn-sm -mr-1.5">Paste</button>} />
        <h2 className="pt-9 pb-4 text-[18px] font-semibold tracking-[-0.01em]">Before you send</h2>
        <ul className="flex flex-col gap-4 text-[15px]">
          {[`Posted from @${handle}`, `Mentions ${c.mentions.join(" and ")}`, "Your account is public", "Stays up for at least 30 days"].map((t) => (
            <li key={t} className="flex gap-3"><Check size={18} className="mt-0.5 shrink-0 text-muted" /> {t}</li>
          ))}
        </ul>
      </div>
    </Page>
  );
}

/** the picked video; tapping plays it (a slow push-in until there's real footage) */
function Preview({ v }: { v: Video }) {
  const [on, setOn] = useState(false);
  return (
    <button onClick={() => setOn(!on)} aria-label={on ? "Pause" : "Play"} className="relative h-[220px] w-[132px] shrink-0 overflow-hidden rounded-[20px]">
      {v.name ? <video src={v.src} muted loop playsInline ref={(el) => { if (el) void (on ? el.play().catch(() => {}) : el.pause()); }} className="size-full object-cover" /> : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={v.src} alt="" className="size-full object-cover transition-transform ease-linear" style={{ transform: on ? "scale(1.18)" : undefined, transitionDuration: on ? "9s" : "300ms" }} />
      )}
      <span className={cx("absolute top-1/2 left-1/2 grid size-11 -translate-1/2 place-items-center rounded-full bg-black/45 text-white transition-opacity", on && "opacity-0")}>{on ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}</span>
    </button>
  );
}

/** a real file from this device */
function FilePick({ onFile, small }: { onFile: (v: Video) => void; small?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <SoftButton size={small ? "sm" : "md"} block={!small} onClick={() => ref.current?.click()}>{!small && <FolderOpen size={18} />} Choose a file</SoftButton>
      <input ref={ref} type="file" accept="video/*" className="hidden" onChange={(e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        const src = URL.createObjectURL(f);
        const el = document.createElement("video");
        el.preload = "metadata";
        el.onloadedmetadata = () => onFile({ src, name: f.name, s: Math.round(el.duration) || 0 });
        el.onerror = () => toast("We can't read that video. Try an MP4 or MOV");
        el.src = src;
      }} />
    </>
  );
}

function Ring({ pct, bad }: { pct: number; bad?: boolean }) {
  const len = 2 * Math.PI * 34;
  return (
    <span className="relative grid place-items-center text-white">
      <svg width="80" height="80" viewBox="0 0 80 80" className="fl-ring -rotate-90" aria-hidden>
        <circle cx="40" cy="40" r="34" fill="none" stroke="rgb(255 255 255 / .22)" strokeWidth="4" />
        <circle cx="40" cy="40" r="34" fill="none" stroke={bad ? "var(--v-red)" : "#fff"} strokeWidth="4" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - pct / 100)} />
      </svg>
      <span className="absolute text-[16px] font-semibold tnum" role="status">{pct}%</span>
    </span>
  );
}
