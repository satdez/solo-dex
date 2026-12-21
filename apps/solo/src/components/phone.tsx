"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * iPhone 17 bezel (public/iphone-17.png, 450×920; screen 402×874 at x24 y23, radius 62, island in the art).
 * Children fill a fixed 402×874 box that is `relative overflow-hidden`: each screen lays out its own
 * scroll area and its own pinned bars inside it. On a phone-sized window, or when framed by the
 * /vivid board (?bare=1), the box is simply the viewport.
 */
const DEVICE_W = 450;
const DEVICE_H = 920;
const SCREEN = { x: 24, y: 23, w: 402, h: 874, r: 62 };

export function Phone({ children }: { children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [bare, setBare] = useState<boolean | null>(null);
  // a real phone (bare because the window is phone-sized, not because the board frames it):
  // the device draws its own status bar and home indicator, so the app uses the real safe areas instead of a fake bar
  const [device, setDevice] = useState(false);
  // ?w=402 pins the bare screen to a phone width (headless screenshots can't open a window that narrow)
  const [frameW, setFrameW] = useState<string | null>(null);
  useLayoutEffect(() => setFrameW(new URLSearchParams(location.search).get("w")), []);

  useLayoutEffect(() => {
    const decide = () => {
      const framed = document.documentElement.dataset.bare === "1";
      setBare(framed || window.innerWidth < 520);
      setDevice(!framed && window.innerWidth < 520);
    };
    decide();
    window.addEventListener("resize", decide);
    return () => window.removeEventListener("resize", decide);
  }, []);

  // iPhone ignores resizes-content: it lays the keyboard over the page and pans everything up. Measure the keyboard
  // and shrink the screen by it instead, so the layout behaves as it does on Android
  const [kb, setKb] = useState(0);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!device || !vv) return;
    const fit = () => {
      const k = Math.round(window.innerHeight - vv.height);
      setKb(k > 80 ? k : 0);
      if (k > 80 && window.scrollY) window.scrollTo(0, 0);
    };
    vv.addEventListener("resize", fit);
    return () => vv.removeEventListener("resize", fit);
  }, [device]);

  useLayoutEffect(() => {
    const el = host.current;
    if (!el || bare) return;
    const fit = () => {
      const { width, height } = el.getBoundingClientRect();
      setScale(Math.min(1, width / (DEVICE_W + 24), height / (DEVICE_H + 24)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [bare]);

  if (bare === null) return <div className="h-dvh" />;

  if (bare) {
    return (
      <div
        className="app-screen relative h-dvh overflow-hidden bg-bg"
        style={{
          width: frameW ? `${frameW}px` : "100%",
          ...(kb ? { height: `calc(100dvh - ${kb}px)` } : {}),
          ...(device
            ? { ["--safe-top" as string]: "max(12px, env(safe-area-inset-top))", ["--tab-bottom" as string]: "max(16px, env(safe-area-inset-bottom))" }
            : { ["--safe-top" as string]: "54px" }),
        }}
      >
        {children}
        {!device && <StatusBar />}
      </div>
    );
  }

  return (
    <div ref={host} className="flex size-full items-center justify-center">
      <div style={{ width: DEVICE_W * scale, height: DEVICE_H * scale }} className="relative shrink-0">
        <div
          className="absolute top-0 left-0 origin-top-left"
          style={{ width: DEVICE_W, height: DEVICE_H, transform: `scale(${scale})`, filter: "drop-shadow(0 40px 60px rgb(0 0 0 / .5))" }}
        >
          <div
            className="app-screen absolute overflow-hidden bg-bg"
            style={{ left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: SCREEN.h, borderRadius: SCREEN.r, ["--safe-top" as string]: "58px" }}
          >
            {children}
            <StatusBar />
            <div className="pointer-events-none absolute bottom-2 left-1/2 z-50 h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-ink" />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/iphone-17.png" alt="" width={DEVICE_W} height={DEVICE_H} draggable={false} className="pointer-events-none absolute inset-0 select-none" />
        </div>
      </div>
    </div>
  );
}

function StatusBar() {
  const ref = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState(true);
  // over a page that opens on its own colour (a top gradient, the rewards room): no page-grey fade behind the bar, ink as usual
  const [glow, setGlow] = useState(false);
  // what's under the bar right now: follows scrolling and screen changes
  useEffect(() => {
    const screen = ref.current!.parentElement!;
    let queued = 0;
    const look = () => {
      queued = 0;
      const top = screen.getBoundingClientRect().top + 30;
      const pinned = !!screen.querySelector(".pinbar[data-on]");
      setStage(!pinned && [...screen.querySelectorAll(".v-aura-bleed, .onb.v-aura, .cmp-cover, .b-hero")].some((e) => { const r = e.getBoundingClientRect(); return r.top <= top && r.bottom > top; }));
      // only at rest: once the page scrolls, the fade comes back so its title doesn't run under the time
      setGlow([...screen.querySelectorAll(".ch-page-glow, .pb-page-glow, .pf-glow, .rr[data-top]")].some((e) => e.getBoundingClientRect().top > top - 38));
    };
    const ask = () => { queued ||= requestAnimationFrame(look); };
    ask();
    const mo = new MutationObserver(ask);
    mo.observe(screen, { childList: true, subtree: true });
    screen.addEventListener("scroll", ask, { capture: true, passive: true });
    return () => { mo.disconnect(); screen.removeEventListener("scroll", ask, { capture: true }); cancelAnimationFrame(queued); };
  }, []);
  return (
    <div ref={ref} className={`statusbar ${stage ? "on-stage" : ""} ${glow ? "on-glow" : ""} pointer-events-none absolute inset-x-0 top-0 z-50 flex h-[54px] items-center justify-between px-[38px] pt-1 text-ink`}>
      <span className="text-[16px] font-semibold tnum">9:41</span>
      <span className="flex items-center gap-[6px]">
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor" aria-hidden>
          <rect x="0" y="7" width="3" height="4" rx="1" />
          <rect x="4.5" y="5" width="3" height="6" rx="1" />
          <rect x="9" y="2.5" width="3" height="8.5" rx="1" />
          <rect x="13.5" y="0" width="3" height="11" rx="1" />
        </svg>
        <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor" aria-hidden>
          <path d="M7.5 2.3c2.1 0 4 .8 5.5 2.1l1.1-1.1A9.3 9.3 0 0 0 7.5.7 9.3 9.3 0 0 0 .9 3.3L2 4.4a7.8 7.8 0 0 1 5.5-2.1Zm0 3.2c1.2 0 2.3.4 3.2 1.2l1.1-1.1a6.2 6.2 0 0 0-8.6 0l1.1 1.1c.9-.8 2-1.2 3.2-1.2Zm0 3.2c-.4 0-.8.1-1.1.4l1.1 1.2 1.1-1.2c-.3-.3-.7-.4-1.1-.4Z" />
        </svg>
        <svg width="27" height="12" viewBox="0 0 27 12" fill="none" aria-hidden>
          <rect x=".5" y=".5" width="23" height="11" rx="3.5" stroke="currentColor" opacity=".4" />
          <rect x="2" y="2" width="20" height="8" rx="2" fill="currentColor" />
          <path d="M25 4v4c.8-.3 1.3-1.1 1.3-2S25.8 4.3 25 4Z" fill="currentColor" opacity=".45" />
        </svg>
      </span>
    </div>
  );
}
