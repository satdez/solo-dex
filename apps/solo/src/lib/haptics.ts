/**
 * Haptics that also reach an iPhone. Android (and Chrome) take a vibration pattern through navigator.vibrate. Safari on
 * iPhone has no vibration API, but since iOS 18 a native switch input gives the system's own light tap when it flips,
 * so a hidden one is flipped for each pulse of the pattern instead. Odd entries of the pattern are pauses, as in vibrate().
 */
let flip: HTMLLabelElement | null = null;
function iosTap() {
  if (!flip) {
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    input.id = "solo-haptic";
    flip = document.createElement("label");
    flip.htmlFor = input.id;
    for (const el of [input, flip]) { el.setAttribute("aria-hidden", "true"); el.tabIndex = -1; el.style.cssText = "position:fixed;left:-200px;top:0;width:1px;height:1px;opacity:0;pointer-events:none"; }
    document.body.append(input, flip);
  }
  flip.click();
}
export function haptic(pattern: number | number[]) {
  if (typeof window === "undefined") return;
  if (typeof navigator.vibrate === "function") { navigator.vibrate(pattern); return; }
  const p = Array.isArray(pattern) ? pattern : [pattern];
  let at = 0;
  p.forEach((ms, i) => { if (i % 2 === 0) setTimeout(iosTap, at); at += ms; });
}
