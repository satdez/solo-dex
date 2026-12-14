"""Cuts the Hyperlocal poster layers (Gemini renders on flat backgrounds) into transparent PNG/WebP assets.

Run: python -I cut.py   (reads raw-*.png here, writes out/ and the app's public/poster/)

How: "ink" = anything that isn't the flat background colour. Ink is closed by a few px so fine texture (the zigzag
halftone inside the letters) counts as solid, then background = the non-ink regions that touch the border or are big
(the ring's centre, the holes in P/R/A/pin). Edges get a soft alpha from the distance to the background colour, and
edge colours are un-mixed from it so there's no white fringe on dark screens.
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = Path(__file__).parent
OUT = HERE / "out"
APP = HERE.parent.parent / "apps" / "hyperlocal" / "public" / "poster"


def cut(path, bg, close=7, big=1500, tol=14):
    im = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    dist = np.abs(im - np.array(bg, np.float32)).max(2)
    ink = dist > tol
    solid = nd.binary_closing(ink, structure=np.ones((3, 3)), iterations=close)
    solid |= ink
    lab, n = nd.label(~solid)
    sizes = nd.sum(~solid, lab, range(1, n + 1))
    edge_ids = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgm = np.zeros_like(solid)
    for i in range(1, n + 1):
        if i in edge_ids or sizes[i - 1] > big:
            bgm |= lab == i
    keep = ~bgm
    # drop dust: tiny islands of "ink" (JPEG-ish noise) far from anything
    lab2, n2 = nd.label(keep)
    s2 = nd.sum(keep, lab2, range(1, n2 + 1))
    keep &= np.isin(lab2, 1 + np.where(s2 > 40)[0])
    # soft edge: in a 2px band around the cut, alpha follows how far the colour is from the background
    core = nd.binary_erosion(keep, iterations=2)
    band = keep & ~core
    a = keep.astype(np.float32)
    a[band] = np.clip(dist[band] / 60.0, 0, 1)
    a = np.maximum(a, core)
    # un-mix the background from edge pixels
    bgv = np.array(bg, np.float32)
    safe = np.maximum(a, 1e-3)[..., None]
    rgb = np.where(a[..., None] > 0, np.clip((im - bgv * (1 - a[..., None])) / safe, 0, 255), 0)
    return np.dstack([rgb, a * 255]).astype(np.uint8)


def crop(rgba, pad=8):
    ys, xs = np.where(rgba[..., 3] > 8)
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad, rgba.shape[0])
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad, rgba.shape[1])
    return rgba[y0:y1, x0:x1]


def square_center(rgba):
    """Rings: centre on the ring's own middle (the hole) and pad to a square, so rotating it doesn't wobble."""
    a = rgba[..., 3] > 8
    hole = ~a
    lab, n = nd.label(hole)
    h, w = a.shape
    cy, cx = nd.center_of_mass(lab == lab[h // 2, w // 2])
    ys, xs = np.where(a)
    r = int(max(cx - xs.min(), xs.max() - cx, cy - ys.min(), ys.max() - cy)) + 6
    out = np.zeros((2 * r, 2 * r, 4), np.uint8)
    sy, sx = int(cy) - r, int(cx) - r
    ty0, tx0 = max(0, -sy), max(0, -sx)
    y0, x0 = max(sy, 0), max(sx, 0)
    y1, x1 = min(sy + 2 * r, h), min(sx + 2 * r, w)
    out[ty0 : ty0 + (y1 - y0), tx0 : tx0 + (x1 - x0)] = rgba[y0:y1, x0:x1]
    return out


def save(rgba, name, widths):
    img = Image.fromarray(rgba, "RGBA")
    img.save(OUT / f"{name}.png", optimize=True)
    for w in widths:
        r = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
        r.save(APP / f"{name}.webp", quality=88, method=6)  # largest listed width wins (written last)
    return img.size


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    APP.mkdir(parents=True, exist_ok=True)
    # big=200: small background gaps between the letters' extrusions go too (the zigzag strips are closed by close=7)
    print("wordmark", save(crop(cut(HERE / "raw-1-wordmark.png", (255, 255, 255), big=200)), "wordmark", [720]))
    for raw, name in (("raw-2-ring-a.png", "ring-outer"), ("raw-3-ring-b.png", "ring-inner")):
        print(name, save(square_center(cut(HERE / raw, (255, 255, 255), close=2, big=600)), name, [900]))
    # stickers: cut the sheet, then split it into one file per sticker (reading order)
    sheet = cut(HERE / "raw-5-stickers.png", (237, 237, 237), close=2, big=600, tol=10)
    lab, n = nd.label(sheet[..., 3] > 8)
    objs = [(s, i + 1) for i, s in enumerate(nd.find_objects(lab)) if (s[0].stop - s[0].start) > 200]
    objs.sort(key=lambda t: (round(t[0][0].start / 400), t[0][1].start))
    names = ["coffee", "shop", "phone", "chat", "bag", "scooter"]
    for (s, i), nm in zip(objs, names):
        part = sheet[s].copy()
        part[lab[s] != i] = 0
        print(nm, save(crop(part, 4), f"sticker-{nm}", [300]))
