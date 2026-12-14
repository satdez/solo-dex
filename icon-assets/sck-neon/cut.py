"""Cuts sheet-raw.png (Gemini, 4 x 3 glowing glass tool icons on black) into apps/sck/public/icons/neon/<meaning>.png.
Black becomes transparency ("unscreen": alpha = brightest channel, colour divided back out), so the glow survives on
any dark surface. The Gemini sparkle in the bottom-right corner is painted out first.
Run: python icon-assets/sck-neon/cut.py
"""
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parents[1] / "apps/sck/public/icons/neon"
NAMES = ["bio-page", "dm-automation", "digital-product", "paid-call",
         "priority-dm", "tips", "analytics", "media-kit",
         "calendar", "caption", "payouts", "inbox"]
EXTRA = {"digital-product": ["store"]}  # the bag also stands for the Store tab
SIZE = 256

im = np.asarray(Image.open(HERE / "sheet-raw.png").convert("RGB")).astype(np.float32)
H, W, _ = im.shape
# Gemini sparkle mark (a ~50 px grey star just below the Inbox tray's corner): filled in from the glow around it
# by diffusion (each masked pixel repeatedly takes its neighbours' average), so the glow carries on with no seam
cx, cy, R = 2216, 1632, 34
y0, y1, x0, x1 = cy - R - 4, cy + R + 4, cx - R - 4, cx + R + 4
patch = im[y0:y1, x0:x1].copy()
yy, xx = np.mgrid[y0:y1, x0:x1]
hole = np.hypot(xx - cx, yy - cy) <= R
patch[hole] = 0
for _ in range(1500):
    avg = (np.roll(patch, 1, 0) + np.roll(patch, -1, 0) + np.roll(patch, 1, 1) + np.roll(patch, -1, 1)) / 4
    patch[hole] = avg[hole]
im[y0:y1, x0:x1] = patch
cw, ch = W / 4, H / 3
OUT.mkdir(parents=True, exist_ok=True)
for i, name in enumerate(NAMES):
    r, c = divmod(i, 4)
    cell = im[int(r * ch):int((r + 1) * ch), int(c * cw):int((c + 1) * cw)]
    m = cell.max(axis=2)
    a = np.clip((m - 10) / (255 - 10), 0, 1)  # floor: the sheet's near-black grain goes fully clear
    rgb = np.where(a[..., None] > 0, np.clip(cell / np.maximum(m, 1)[..., None] * 255, 0, 255), 0)
    rgba = np.dstack([rgb, a * 255]).astype(np.uint8)
    s = int(min(rgba.shape[:2]) * .8)  # tighter than the cell: the object fills more of the tile, its glow still fits
    y0, x0 = (rgba.shape[0] - s) // 2, (rgba.shape[1] - s) // 2
    tile = Image.fromarray(rgba[y0:y0 + s, x0:x0 + s], "RGBA").resize((SIZE, SIZE), Image.LANCZOS)
    for n in [name, *EXTRA.get(name, [])]:
        tile.save(OUT / f"{n}.png", optimize=True)
print("cut", len(NAMES), "->", OUT)
