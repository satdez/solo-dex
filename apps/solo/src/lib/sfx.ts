"use client";
/** Short UI sounds (from the QR device project), played through Web Audio so a fast run of ticks never cuts itself
 *  off: every play is its own source node. The context starts on the first touch, as browsers require. */
const FILES = { tick: "/sfx/tick.mp3", toggle: "/sfx/toggle.mp3", button: "/sfx/button.mp3" } as const;
const VOL: Record<Sfx, number> = { tick: 0.35, toggle: 0.5, button: 0.45 };
export type Sfx = keyof typeof FILES;

let ctx: AudioContext | null = null;
const bufs: Partial<Record<Sfx, AudioBuffer>> = {};

/** decode the sounds once; safe to call often */
export function primeSfx() {
  if (ctx || typeof window === "undefined" || !window.AudioContext) return;
  ctx = new AudioContext();
  const c = ctx;
  (Object.keys(FILES) as Sfx[]).forEach((k) =>
    fetch(FILES[k]).then((r) => r.arrayBuffer()).then((ab) => c.decodeAudioData(ab)).then((b) => { bufs[k] = b; }).catch(() => {}));
}

export function play(k: Sfx) {
  if (!ctx) primeSfx();
  const b = bufs[k];
  if (!ctx || !b) return;
  if (ctx.state === "suspended") void ctx.resume();
  const src = ctx.createBufferSource(), gain = ctx.createGain();
  gain.gain.value = VOL[k];
  src.buffer = b;
  src.connect(gain).connect(ctx.destination);
  src.start(0);
}

/**
 * The equip moment, made in Web Audio rather than a file so it's timed to the animation: a low thunk as the hold lands
 * (with the haptic), a soft whoosh rising as the colour fills the background, and a bright four-note chime on top (an
 * open D major: D5 A5 D6 F#6), each note a small bell (a sine with faint overtones) ringing out through a little air.
 */
/** Returns how long (ms) the sound takes to reach the speaker, so the caller can land the wave and the haptic on it. */
export function playEquipped(): number {
  if (!ctx) primeSfx();
  const c = ctx;
  if (!c) return 0;
  if (c.state === "suspended") void c.resume();
  const t0 = c.currentTime;
  const out = c.createGain();
  out.gain.value = 0.5;
  // a little air: one soft, darkened echo
  const echo = c.createDelay(), fb = c.createGain(), dark = c.createBiquadFilter();
  echo.delayTime.value = 0.17; fb.gain.value = 0.28; dark.type = "lowpass"; dark.frequency.value = 3200;
  out.connect(c.destination);
  out.connect(echo).connect(dark).connect(fb).connect(echo);
  dark.connect(c.destination);

  // thunk
  const th = c.createOscillator(), thg = c.createGain();
  th.type = "sine";
  th.frequency.setValueAtTime(120, t0);
  th.frequency.exponentialRampToValueAtTime(48, t0 + 0.25);
  thg.gain.setValueAtTime(0.0001, t0);
  thg.gain.exponentialRampToValueAtTime(0.9, t0 + 0.008);
  thg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
  th.connect(thg).connect(c.destination);
  th.start(t0); th.stop(t0 + 0.35);

  // whoosh: filtered noise sweeping up with the rising colour
  const len = Math.floor(c.sampleRate * 0.9), nb = c.createBuffer(1, len, c.sampleRate), ch = nb.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
  const ns = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain();
  ns.buffer = nb; bp.type = "bandpass"; bp.Q.value = 1.4;
  bp.frequency.setValueAtTime(260, t0);
  bp.frequency.exponentialRampToValueAtTime(3600, t0 + 0.8);
  ng.gain.setValueAtTime(0.0001, t0);
  ng.gain.exponentialRampToValueAtTime(0.22, t0 + 0.32);
  ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.88);
  ns.connect(bp).connect(ng).connect(out);
  ns.start(t0); ns.stop(t0 + 0.9);

  // the chime
  // struck with the thunk, as one quick strum (0-45ms), so the accomplishment lands on the wave and the buzz
  [[587.33, 0], [880, 0.015], [1174.66, 0.03], [1479.98, 0.045]].forEach(([f, d], i) => {
    const at = t0 + d, ring = 1.1 + i * 0.25, g = c.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(i === 3 ? 0.15 : 0.12, at + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, at + ring);
    // straight to the speaker, not through the echo: struck together, the echo would replay the chord as a second ring
    g.connect(c.destination);
    for (const [mul, lvl] of [[1, 1], [2, 0.22], [3.01, 0.06]]) {
      const o = c.createOscillator(), og = c.createGain();
      o.type = "sine"; o.frequency.value = f * mul; og.gain.value = lvl;
      o.connect(og).connect(g);
      o.start(at); o.stop(at + ring + 0.05);
    }
  });
  // what the browser reports as the delay to the speaker (Android is often 40-100ms); capped, in case it reports nonsense
  const lat = ((c as AudioContext & { outputLatency?: number }).outputLatency || c.baseLatency || 0) * 1000;
  return Math.min(Math.max(lat, 0), 150);
}

/**
 * Holding the centre: a charge-up hum that follows the hold. Two slightly detuned tones and a breath of filtered noise
 * rise in pitch, brightness and level with p (0 to 1); let go early and it powers down, pitch falling as it fades.
 * On equip it simply gets out of the way of playEquipped.
 */
export type Charge = { set: (p: number) => void; stop: (how: "done" | "cancel") => void };
export function startCharge(): Charge | null {
  if (!ctx) primeSfx();
  const c = ctx;
  if (!c) return null;
  if (c.state === "suspended") void c.resume();
  const t = c.currentTime;
  const lp = c.createBiquadFilter(), g = c.createGain();
  lp.type = "lowpass"; lp.Q.value = 3; lp.frequency.value = 380;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.05, t + 0.06);
  lp.connect(g).connect(c.destination);
  const oscs = ([["sine", 0], ["triangle", 7]] as const).map(([type, cents]) => {
    const o = c.createOscillator(); o.type = type; o.frequency.value = 92; o.detune.value = cents; o.connect(lp); o.start(t); return o;
  });
  const len = Math.floor(c.sampleRate * 2), nb = c.createBuffer(1, len, c.sampleRate), ch = nb.getChannelData(0);
  for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
  const ns = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain();
  ns.buffer = nb; ns.loop = true; bp.type = "bandpass"; bp.Q.value = 2; bp.frequency.value = 900; ng.gain.value = 0.0001;
  ns.connect(bp).connect(ng).connect(c.destination); ns.start(t);
  let over = false;
  const end = (at: number) => { for (const o of oscs) o.stop(at); ns.stop(at); };
  return {
    set(p) {
      if (over) return;
      const now = c.currentTime, k = Math.max(0, Math.min(1, p));
      for (const o of oscs) o.frequency.setTargetAtTime(92 * 2 ** (k * 1.6), now, 0.03); // up about an octave and a half
      lp.frequency.setTargetAtTime(380 + k * 2600, now, 0.03);
      g.gain.setTargetAtTime(0.05 + k * 0.11, now, 0.04);
      bp.frequency.setTargetAtTime(900 + k * 3400, now, 0.04);
      ng.gain.setTargetAtTime(0.004 + k * 0.03, now, 0.04);
    },
    stop(how) {
      if (over) return;
      over = true;
      const now = c.currentTime, fall = how === "cancel" ? 0.32 : 0.08;
      if (how === "cancel") for (const o of oscs) o.frequency.setTargetAtTime(60, now, 0.09); // powering down
      for (const x of [g.gain, ng.gain]) { x.cancelScheduledValues(now); x.setValueAtTime(Math.max(x.value, 0.0001), now); x.exponentialRampToValueAtTime(0.0001, now + fall); }
      end(now + fall + 0.05);
    },
  };
}

/**
 * A card turning over in the hand, kept almost under hearing: a short breath of air as it turns (soft noise through a
 * low, wide band that opens and closes with the swing), then a faint tap as it settles, a tiny click with a whisper of
 * the card's own ring. No pitch sweep, no "whoosh": it should only register if you're listening for it.
 */
export function playFlip() {
  if (!ctx) primeSfx();
  const c = ctx;
  if (!c) return;
  if (c.state === "suspended") void c.resume();
  const t0 = c.currentTime + 0.005;
  const noise = (secs: number) => {
    const n = Math.floor(c.sampleRate * secs), b = c.createBuffer(1, n, c.sampleRate), ch = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) { last = last * 0.6 + (Math.random() * 2 - 1) * 0.4; ch[i] = last; } // softened, less hiss
    const s = c.createBufferSource(); s.buffer = b; return s;
  };
  // the air
  const air = noise(0.3), band = c.createBiquadFilter(), ag = c.createGain();
  band.type = "bandpass"; band.Q.value = 0.7;
  band.frequency.setValueAtTime(500, t0);
  band.frequency.linearRampToValueAtTime(1300, t0 + 0.11);
  band.frequency.linearRampToValueAtTime(700, t0 + 0.24);
  ag.gain.setValueAtTime(0.0001, t0);
  ag.gain.linearRampToValueAtTime(0.06, t0 + 0.07);
  ag.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.26);
  air.connect(band).connect(ag).connect(c.destination);
  air.start(t0); air.stop(t0 + 0.3);
  // the tap as it settles
  const at = t0 + 0.24;
  const tap = noise(0.02), hp = c.createBiquadFilter(), tg = c.createGain();
  hp.type = "highpass"; hp.frequency.value = 1800;
  tg.gain.setValueAtTime(0.07, at);
  tg.gain.exponentialRampToValueAtTime(0.0001, at + 0.012);
  tap.connect(hp).connect(tg).connect(c.destination);
  tap.start(at); tap.stop(at + 0.02);
  const ring = c.createOscillator(), rg = c.createGain();
  ring.type = "sine"; ring.frequency.value = 2650;
  rg.gain.setValueAtTime(0.012, at);
  rg.gain.exponentialRampToValueAtTime(0.0001, at + 0.04);
  ring.connect(rg).connect(c.destination);
  ring.start(at); ring.stop(at + 0.05);
}
