"""Cuts the neon add-on sheets (Gemini, glowing glass on black) into transparent PNG icons, like cut.py does for the
first sheet: black becomes transparency ("unscreen": alpha = brightest channel, colour divided back out), so the glow
survives on any dark surface. The Gemini sparkle in the bottom-right corner is found and painted out first.
Sheets and prompts: docs/gemini-asset-prompts.md, sections 9, 10 and 13.
Run: python icon-assets/sck-neon/cut-more.py
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).parent
ROOT = HERE.parents[1]
SCK = ROOT / "apps/sck/public/icons/neon"
HYPER = ROOT / "apps/hyperlocal/public/icons/neon"
SIZE = 256

SHEETS = [
    ("sheet-raw-2.png", 4, 3, [SCK], ["paid-collab", "open-collab", "sales", "shop-page",
                                     "link", "profile", "deals", "home",
                                     "pro", "coins", "escrow", "launch"]),
    ("sheet-raw-3.png", 4, 3, [SCK], ["approved", "draft", "revision", "post-live",
                                     "bank", "alerts", "upload", "send",
                                     "smart-match", "followers", "email", "verified"]),
    ("sheet-raw-4.png", 4, 4, [HYPER], ["all", "cafe", "salon", "gamezone",
                                       "restaurant", "gym", "bakery", "nearby",
                                       "qr", "gift", "trophy", "hourglass",
                                       "fire", "story", "reel", "camera"]),
]
# icons Hyperlocal shares with the SCK sheets, under Hyperlocal's own names (apps/hyperlocal/components/ui.js ORB_HUE)
SHARED = {"coins": "coin", "payouts": "wallet", "open-collab": "megaphone", "verified": "verified", "approved": "success"}


def paint_out_sparkle(im):
    """The Gemini mark: a small grey (unsaturated) star near the bottom-right corner. Mask it, then fill the hole
    from the glow around it by diffusion (each masked pixel repeatedly takes its neighbours' average)."""
    H, W, _ = im.shape
    y0, x0 = int(H * .86), int(W * .88)
    region = im[y0:, x0:]
    sat = region.max(axis=2) - region.min(axis=2)
    mask = (region.max(axis=2) > 45) & (sat < 30)
    if not mask.any():
        return im
    ys, xs = np.nonzero(mask)
    cy, cx = int(np.median(ys)) + y0, int(np.median(xs)) + x0
    R = 40
    py0, py1, px0, px1 = max(cy - R - 6, 0), min(cy + R + 6, H), max(cx - R - 6, 0), min(cx + R + 6, W)
    patch = im[py0:py1, px0:px1].copy()
    yy, xx = np.mgrid[py0:py1, px0:px1]
    hole = np.hypot(xx - cx, yy - cy) <= R
    patch[hole] = 0
    for _ in range(1500):
        avg = (np.roll(patch, 1, 0) + np.roll(patch, -1, 0) + np.roll(patch, 1, 1) + np.roll(patch, -1, 1)) / 4
        patch[hole] = avg[hole]
    im[py0:py1, px0:px1] = patch
    return im


def unscreen(px):
    """black -> transparent: alpha = brightest channel (floored, so the sheet's near-black grain goes fully clear)"""
    m = px.max(axis=2)
    a = np.clip((m - 10) / (255 - 10), 0, 1)
    rgb = np.where(a[..., None] > 0, np.clip(px / np.maximum(m, 1)[..., None] * 255, 0, 255), 0)
    return np.dstack([rgb, a * 255]).astype(np.uint8)


def tiles(path, cols, rows):
    """Gemini doesn't place objects on an exact grid (some sit 10-15% off their cell's centre), so each tile is
    centred on its object: find the object's solid core (bright pixels) inside its cell, then crop a square around
    that core's centre from the whole sheet. Icons then sit optically centred next to text (filter chips, tabs)."""
    im = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    im = paint_out_sparkle(im)
    H, W, _ = im.shape
    cw, ch = W / cols, H / rows
    s = int(min(cw, ch) * .8)  # same framing as cut.py, so every sheet's objects sit at one size
    pad = np.pad(im, ((s, s), (s, s), (0, 0)))  # crops near the sheet edge read black, not out of bounds
    for i in range(cols * rows):
        r, c = divmod(i, cols)
        y0, x0 = int(r * ch), int(c * cw)
        cell = im[y0:int((r + 1) * ch), x0:int((c + 1) * cw)]
        core = cell.max(axis=2) > 128
        # keep the object's own parts (several, for things like the three sparkles): solid shapes of a fair size whose
        # centre lies inside the cell, not glow or edges of a neighbour reaching in from the border
        lab, n = ndimage.label(core)
        if n:
            sizes = ndimage.sum(core, lab, range(1, n + 1))
            cents = ndimage.center_of_mass(core, lab, range(1, n + 1))
            hh, ww = core.shape
            keep = [k + 1 for k in range(n) if sizes[k] >= .05 * sizes.max()
                    and .08 * hh < cents[k][0] < .92 * hh and .08 * ww < cents[k][1] < .92 * ww]
            core = np.isin(lab, keep) if keep else core
        ys, xs = np.nonzero(core)
        cy = y0 + (ys.min() + ys.max()) / 2 if len(ys) else y0 + ch / 2
        cx = x0 + (xs.min() + xs.max()) / 2 if len(xs) else x0 + cw / 2
        ty, tx = int(round(cy - s / 2)) + s, int(round(cx - s / 2)) + s
        yield Image.fromarray(unscreen(pad[ty:ty + s, tx:tx + s]), "RGBA").resize((SIZE, SIZE), Image.LANCZOS)


for file, cols, rows, outs, names in SHEETS:
    for out in outs:
        out.mkdir(parents=True, exist_ok=True)
    for name, tile in zip(names, tiles(HERE / file, cols, rows)):
        for out in outs:
            tile.save(out / f"{name}.png", optimize=True)
    print("cut", file, len(names), "->", ", ".join(str(o.relative_to(ROOT)) for o in outs))

HYPER.mkdir(parents=True, exist_ok=True)
for src, dst in SHARED.items():
    Image.open(SCK / f"{src}.png").save(HYPER / f"{dst}.png", optimize=True)
print("shared", len(SHARED), "-> apps/hyperlocal/public/icons/neon")
