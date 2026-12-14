"""Builds sck-logo.svg: the SCK chrome logo as true vector geometry (redrawn from the Gemini render).

Run: python build-svg.py   (writes sck-logo.svg next to this file)

Geometry (viewBox units, measured off the cutout and squared up):
  S, C  circles r=300; slots 60 thick (10% of height) with a round inner end
        S: upper slot at y-102 opens to the right and starts 32 left of centre,
           lower slot at y+102 opens to the left and ends 32 right of centre (point-symmetric)
        C: one slot at mid-height opening to the right, starting 32 left of centre
  K     576 x 584 flag, notch point at 57% width, mid-height (optical overshoot vs the circles)

Every letter is its own <g id="sck-s|c|k"> with layers (fill, glow, gloss, rim) so each can be animated.
"""
from math import sqrt
from pathlib import Path

R, T, NIB = 300, 30, 32          # radius, half slot thickness, how far a slot passes the centre
GAP_SC, GAP_CK = 24, 38
SX, CX = 300, 300 + 600 + GAP_SC  # circle centres
KX = CX + 300 + GAP_CK            # K left edge
KW, KH, KY = 576, 584, 8
W, H = KX + KW, 600


def f(v):
    return f"{v:.1f}".rstrip("0").rstrip(".")


def chord(y):
    return sqrt(R * R - y * y)


def s_path(cx, cy=300):
    yu, yl = -102, 102
    xl, xr = -NIB, NIB  # upper slot's left extreme, lower slot's right extreme
    p = lambda x, y: f"{f(cx + x)} {f(cy + y)}"
    return (
        f"M{p(chord(yu - T), yu - T)}"
        f"H{f(cx + xl + T)}A{T} {T} 0 0 0 {p(xl + T, yu + T)}"
        f"H{f(cx + chord(yu + T))}"
        f"A{R} {R} 0 0 1 {p(-chord(yl + T), yl + T)}"
        f"H{f(cx + xr - T)}A{T} {T} 0 0 0 {p(xr - T, yl - T)}"
        f"H{f(cx - chord(yl - T))}"
        f"A{R} {R} 0 0 1 {p(chord(yu - T), yu - T)}Z"
    )


def c_path(cx, cy=300):
    p = lambda x, y: f"{f(cx + x)} {f(cy + y)}"
    return (
        f"M{p(chord(T), -T)}H{f(cx - NIB + T)}A{T} {T} 0 0 0 {p(-NIB + T, T)}"
        f"H{f(cx + chord(T))}A{R} {R} 0 1 1 {p(chord(T), -T)}Z"
    )


def k_path(x=KX, y=KY):
    nx = x + round(KW * 0.57)
    return f"M{x} {y}H{x + KW}L{nx} {y + KH / 2:g}L{x + KW} {y + KH}H{x}Z"


LETTERS = {"s": s_path(SX), "c": c_path(CX), "k": k_path()}

# Per-letter light: the base sweep plus where the gold core and the violet shadow sit (fractions of the letter box).
LIGHT = {
    "s": dict(gold=(0.66, 0.50), violet=(0.08, 0.80), pink=(0.55, 0.10)),
    "c": dict(gold=(0.62, 0.62), violet=(0.10, 0.95), pink=(0.45, 0.08)),
    "k": dict(gold=(0.80, 0.08), violet=(0.80, 0.80), pink=(0.05, 0.05)),
}


def defs():
    out = []
    # rainbow chrome for the rims, one direction shared by all three letters so the light reads as one source
    out.append(
        '<linearGradient id="sck-rim" x1="0" y1="0" x2=".45" y2="1">'
        '<stop offset="0" stop-color="#ffe3a0"/><stop offset=".14" stop-color="#ff3d9a"/>'
        '<stop offset=".3" stop-color="#5a1468"/><stop offset=".46" stop-color="#ff6a2a"/>'
        '<stop offset=".6" stop-color="#ffd84a"/><stop offset=".72" stop-color="#3a0d2a"/>'
        '<stop offset=".84" stop-color="#2fe0ff"/><stop offset=".93" stop-color="#3550ff"/>'
        '<stop offset="1" stop-color="#8a2cff"/></linearGradient>'
    )
    out.append(
        '<linearGradient id="sck-base" x1="0" y1="0" x2="1" y2="1">'
        '<stop offset="0" stop-color="#ff1f86"/><stop offset=".32" stop-color="#d0082a"/>'
        '<stop offset=".55" stop-color="#a3001c"/><stop offset=".8" stop-color="#ff5a0a"/><stop offset="1" stop-color="#ff9a12"/></linearGradient>'
    )
    for k, L in LIGHT.items():
        gx, gy = L["gold"]
        vx, vy = L["violet"]
        px, py = L["pink"]
        out.append(
            f'<radialGradient id="sck-gold-{k}" cx="{gx}" cy="{gy}" r=".55">'
            '<stop offset="0" stop-color="#fff04a"/><stop offset=".2" stop-color="#ffcc10"/>'
            '<stop offset=".55" stop-color="#ff7a0a" stop-opacity=".5"/><stop offset="1" stop-color="#ff5a00" stop-opacity="0"/></radialGradient>'
        )
        out.append(
            f'<radialGradient id="sck-violet-{k}" cx="{vx}" cy="{vy}" r=".5">'
            '<stop offset="0" stop-color="#6a2cff"/><stop offset=".45" stop-color="#a21fd6" stop-opacity=".7"/>'
            '<stop offset="1" stop-color="#a21fd6" stop-opacity="0"/></radialGradient>'
        )
        out.append(
            f'<radialGradient id="sck-pink-{k}" cx="{px}" cy="{py}" r=".55">'
            '<stop offset="0" stop-color="#ff28ae"/><stop offset=".5" stop-color="#e8108a" stop-opacity=".4"/>'
            '<stop offset="1" stop-color="#ff1f9a" stop-opacity="0"/></radialGradient>'
        )
    # dome gloss: soft white from the top-left
    out.append(
        '<radialGradient id="sck-gloss" cx=".3" cy=".18" r=".75">'
        '<stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".55" stop-color="#fff" stop-opacity=".03"/>'
        '<stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
    )
    # the bevel groove just inside the rim
    def ring(fid, a, b, color, op):
        return (f'<filter id="{fid}" x="-2%" y="-2%" width="104%" height="104%">'
                f'<feMorphology in="SourceAlpha" operator="erode" radius="{a}" result="o"/>'
                f'<feMorphology in="SourceAlpha" operator="erode" radius="{b}" result="i"/>'
                '<feComposite in="o" in2="i" operator="out" result="r"/><feGaussianBlur in="r" stdDeviation=".6" result="rb"/>'
                f'<feFlood flood-color="{color}" flood-opacity="{op}"/><feComposite in2="rb" operator="in"/></filter>')
    out.append(ring("sck-groove", 9, 13, "#1a020c", ".7"))
    out.append(ring("sck-bevel", 13, 16, "#fff2d6", ".55"))
    out.append(
        '<filter id="sck-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14"/></filter>'
    )
    # shine sweep band, off by default (opacity 0); animate .sck-shine's x to run a highlight across the letters
    out.append(
        '<linearGradient id="sck-sweep" x1="0" y1="0" x2="1" y2="0">'
        '<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/>'
        '<stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
    )
    for k, d in LETTERS.items():
        out.append(f'<path id="sck-{k}-shape" d="{d}"/>')
        out.append(f'<clipPath id="sck-{k}-clip"><use href="#sck-{k}-shape"/></clipPath>')
    out.append('<clipPath id="sck-all-clip">' + "".join(f'<use href="#sck-{k}-shape"/>' for k in LETTERS) + "</clipPath>")
    return "".join(out)


def letter(k):
    u = f'href="#sck-{k}-shape"'
    return (
        f'<g id="sck-{k}" class="sck-letter">'
        f'<g clip-path="url(#sck-{k}-clip)">'
        f'<use {u} fill="url(#sck-base)"/>'
        f'<use {u} fill="url(#sck-pink-{k})"/>'
        f'<use {u} fill="url(#sck-violet-{k})"/>'
        f'<use {u} class="sck-core" fill="url(#sck-gold-{k})"/>'
        f'<use {u} fill="url(#sck-gloss)"/>'
        # bevel: a dark groove, then the chrome rim, then a hairline highlight, all kept inside the edge by the clip
        f'<use {u} fill="none" stroke="#3a0010" stroke-opacity=".55" stroke-width="80" filter="url(#sck-soft)"/>'
        f'<use {u} class="sck-rim" fill="none" stroke="url(#sck-rim)" stroke-width="18"/>'
        f'<use {u} class="sck-bevel" filter="url(#sck-groove)"/>'
        f'<use {u} class="sck-bevel" filter="url(#sck-bevel)"/>'
        f'<use {u} fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>'
        f'</g>'
        # outer hairline so the edge stays crisp on dark backgrounds
        f'<use {u} fill="none" stroke="url(#sck-rim)" stroke-width="2.5"/>'
        f"</g>"
    )


def build():
    pad = 4
    body = "".join(letter(k) for k in LETTERS)
    shine = (
        '<g class="sck-shine" clip-path="url(#sck-all-clip)" opacity="0">'
        f'<rect x="-260" y="0" width="240" height="{H}" fill="url(#sck-sweep)" transform="skewX(-18)"/></g>'
    )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{-pad} {-pad} {W + 2 * pad} {H + 2 * pad}" '
        f'role="img" aria-labelledby="sck-title"><title id="sck-title">SCK</title>'
        f"<defs>{defs()}</defs>{body}{shine}</svg>\n"
    )


if __name__ == "__main__":
    out = Path(__file__).with_name("sck-logo.svg")
    out.write_text(build(), encoding="utf8")
    print("wrote", out, out.stat().st_size, "bytes")
