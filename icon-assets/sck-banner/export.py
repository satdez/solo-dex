"""Exports the Home banner backdrops (Gemini raws in this folder) to apps/sck/public/hero/sck-banner-<name>.webp at
1200 px, with the Gemini sparkle in the bottom-right corner painted out. These are horizontal-band gradients, so the
sparkle is found as the pixel that stands out most from its row's median, then filled by diffusion from around it.
Run: python icon-assets/sck-banner/export.py [name ...]   (no names = the five shade backdrops)
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parents[1] / "apps/sck/public/hero"
NAMES = sys.argv[1:] or ["peach", "mint", "butter", "tangerine", "lavender"]
SIZE = 1200

for n in NAMES:
    im = np.asarray(Image.open(HERE / f"{n}-raw.png").convert("RGB").resize((SIZE, SIZE), Image.LANCZOS)).astype(np.float32)
    y0 = x0 = int(SIZE * .9)
    reg = im[y0:, x0:].mean(axis=2)
    bump = reg - np.median(reg, axis=1, keepdims=True)
    cy, cx = np.unravel_index(np.argmax(bump), bump.shape)
    cy, cx = cy + y0, cx + x0
    R = 28
    py0, py1, px0, px1 = cy - R - 4, min(cy + R + 4, SIZE), cx - R - 4, min(cx + R + 4, SIZE)
    p = im[py0:py1, px0:px1].copy()
    yy, xx = np.mgrid[py0:py1, px0:px1]
    hole = np.hypot(xx - cx, yy - cy) <= R
    p[hole] = 0
    for _ in range(800):
        a = (np.roll(p, 1, 0) + np.roll(p, -1, 0) + np.roll(p, 1, 1) + np.roll(p, -1, 1)) / 4
        p[hole] = a[hole]
    im[py0:py1, px0:px1] = p
    dst = OUT / f"sck-banner-{n}.webp"
    Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)).save(dst, quality=84, method=6)
    print(n, "sparkle at", cx, cy, dst.stat().st_size, "bytes")
