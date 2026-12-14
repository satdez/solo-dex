"""Vectorises the Hyperlocal poster layers (the cut PNGs in out/) into small, sharp, animatable SVGs.

Run: python -I vectorize.py [ring-outer ring-inner wordmark]   (writes out/*.svg and the app's public/poster/*.svg)

Plain colour-tracing gets this art wrong in two ways: the soft edge pixels trace as grey halos, and the halftone dots
turn to mush (and are most of the file). So:
  1. alpha is made solid (the art's own dark outline is the edge), colours are snapped to the art's palette (k-means)
  2. the halftone dots (small round dark blobs on a square grid) are lifted out and painted over with the colour
     around them; where they were becomes a "halftone region"
  3. the clean flat image is traced (vtracer), the halftone regions are traced as one mask
  4. the dots come back as an SVG <pattern> (one dot, tiled at the measured pitch) filling that mask
Every layer is a group (#flat, #halftone) so it can be animated on its own.
"""
import gzip
import re
import sys
from pathlib import Path

import numpy as np
import vtracer
from PIL import Image
from scipy import ndimage as nd
from scipy.cluster.vq import kmeans2

HERE = Path(__file__).parent
OUT = HERE / "out"
APP = HERE.parent.parent / "apps" / "hyperlocal" / "public" / "poster"


def palette_snap(rgb, mask, k, seed=7):
    px = rgb[mask].astype(np.float32)
    rng = np.random.default_rng(seed)
    sample = px[rng.choice(len(px), min(len(px), 250_000), replace=False)]
    centers, _ = kmeans2(sample, k, minit="++", seed=seed, iter=30)
    # assign every opaque pixel to its nearest centre (chunked to keep memory sane)
    lab = np.full(mask.shape, -1, np.int16)
    idx = np.flatnonzero(mask)
    flat = rgb.reshape(-1, 3).astype(np.float32)
    for s in range(0, len(idx), 400_000):
        chunk = flat[idx[s : s + 400_000]]
        d = ((chunk[:, None, :] - centers[None]) ** 2).sum(2)
        lab.reshape(-1)[idx[s : s + 400_000]] = d.argmin(1)
    return centers.clip(0, 255).astype(np.uint8), lab


def find_dots(dark, max_area=150, max_side=16):
    lab, n = nd.label(dark)
    sl = nd.find_objects(lab)
    area = nd.sum(dark, lab, range(1, n + 1))
    keep = np.zeros(n + 1, bool)
    for i, s in enumerate(sl):
        h, w = s[0].stop - s[0].start, s[1].stop - s[1].start
        if 5 <= area[i] <= max_area and h <= max_side and w <= max_side and abs(h - w) <= 4:
            keep[i + 1] = True
    return keep[lab]


def mode_filter(lab, valid, size=3):
    """Majority vote in a size x size window (removes single-pixel colour noise along edges)."""
    k = int(lab.max()) + 1
    best = np.zeros(lab.shape, np.float32)
    out = lab.copy()
    for c in range(k):
        cnt = nd.uniform_filter((lab == c).astype(np.float32), size)
        better = cnt > best
        out[better] = c
        best[better] = cnt[better]
    out[~valid] = -1
    return out


def svg_paths(svg):
    """(d, transform, fill) for each path vtracer emitted."""
    out = []
    for m in re.finditer(r"<path ([^>]*)/>", svg):
        attrs = dict(re.findall(r'(\w[\w-]*)="([^"]*)"', m.group(1)))
        out.append((attrs.get("d", ""), attrs.get("transform"), attrs.get("fill")))
    return out


def zigzag_textures(rgb, alpha, name):
    """Wordmark: the letter faces' tan zigzag (and its darker echo under the see-through blue shadow) become pattern
    fills. Faces are flattened to cream, the shadow to its light blue; returns the new rgb/alpha + the pattern layers.
    Also drops the white chips the cut left between letters (small pure-white bits with no zigzag in them)."""
    rgb = rgb.copy()
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    lum = rgb.astype(float) @ [0.299, 0.587, 0.114]
    face = alpha & (lum > 140) & (r - b < 90) & (b <= r)
    tan = face & (lum < 225) & (r - b > 25)
    fl, fn = nd.label(face)
    size = nd.sum(face, fl, range(1, fn + 1))
    tans = nd.sum(tan, fl, range(1, fn + 1))
    chip_ids = 1 + np.flatnonzero((size < 2500) & (tans < 20))
    chips = np.isin(fl, chip_ids)
    # also: near-white bits touching the transparent outside are background debris (a letter's own white is always
    # enclosed by its dark outline)
    whiteish = alpha & (rgb.min(2) > 225)
    wl, wn = nd.label(whiteish)
    touch = np.unique(wl[nd.binary_dilation(~alpha, iterations=2) & whiteish])
    chips |= np.isin(wl, touch[touch > 0])
    chips = nd.binary_dilation(chips, iterations=1) & alpha & (lum > 150)  # their soft rims too
    face &= ~chips
    alpha = alpha & ~chips
    shadow = alpha & (b > r + 15) & (g >= r - 10) & (lum > 80) & (lum < 215)
    cream = np.median(rgb[face & ~tan & (lum < 252)], 0).astype(np.uint8)
    tan_c = np.median(rgb[tan], 0).astype(int)
    sl = lum[shadow]
    light = shadow & (lum >= np.median(sl))
    shade_c = np.median(rgb[light], 0).astype(np.uint8)
    zig_c = np.median(rgb[shadow & (lum < np.percentile(sl, 25))], 0).astype(int)
    rgb[face] = cream
    rgb[shadow] = shade_c
    hexc = lambda c: "#%02x%02x%02x" % tuple(int(v) for v in c)
    cell_d = texture_cell(tan, face)  # also refines V1/V2
    # the texture is a skewed lattice (measured on the faces): one zigzag tooth is ~20 right / 17 up,
    # the next line ~19.6 right / 26 down. The traced cell is CELL x CELL units; patternTransform maps it onto that lattice.
    m = [V1[0] / CELL, V1[1] / CELL, V2[0] / CELL, V2[1] / CELL]
    zig = lambda pid, col: (f'<pattern id="{pid}" width="{CELL}" height="{CELL}" patternUnits="userSpaceOnUse" '
                            f'patternTransform="matrix({m[0]:.4f} {m[1]:.4f} {m[2]:.4f} {m[3]:.4f} 0 0)">'
                            f'<g fill="{col}">{cell_d}</g></pattern>')
    layers = [
        (face, f"{name}-zig", zig(f"{name}-zig", hexc(tan_c))),
        (shadow, f"{name}-zig-shade", zig(f"{name}-zig-shade", hexc(zig_c))),
    ]
    print(f"  zigzag: cream {hexc(cream)}, lines {hexc(tan_c)}, shadow {hexc(shade_c)} / {hexc(zig_c)}, "
          f"{len(chip_ids)} chips dropped")
    return rgb, alpha, layers


V1, V2, CELL = (21.0, -17.0), (19.6, 26.2), 48  # starting guesses; texture_cell refines them


def texture_cell(tex, face):
    """Average the texture over one lattice cell (sampled across the biggest face, so the phase is consistent),
    threshold it and trace it; returns SVG for one CELL x CELL tile, traced 3x3 and shifted so the middle copy
    sits on the tile (the pattern clips the rest), which keeps the lines seamless across tile edges."""
    global V1, V2
    fl, fn = nd.label(nd.binary_erosion(face, iterations=4))
    big = 1 + int(np.argmax(nd.sum(fl > 0, fl, range(1, fn + 1))))
    ys, xs = np.where(fl == big)
    vals = tex[ys, xs].astype(float)
    ink = vals.mean()

    def average(v1, v2):
        B = np.array([[v1[0], v2[0]], [v1[1], v2[1]]])
        uv = np.linalg.solve(B, np.vstack([xs - xs.mean(), ys - ys.mean()]))
        iu = (np.mod(uv[0], 1) * CELL).astype(int)
        iv = (np.mod(uv[1], 1) * CELL).astype(int)
        acc = np.zeros((CELL, CELL)); cnt = np.zeros((CELL, CELL))
        np.add.at(acc, (iv, iu), vals); np.add.at(cnt, (iv, iu), 1)
        return acc / np.maximum(cnt, 1)

    # refine the lattice to sub-pixel: the right steps give the sharpest (highest-variance) average cell
    p = [V1[0], V1[1], V2[0], V2[1]]
    for step in (0.2, 0.05, 0.01):
        for _ in range(3):
            for i in range(4):
                best = (average(p[:2], p[2:]).var(), p[i])
                for dlt in np.arange(-4, 5) * step:
                    q = p.copy(); q[i] = p[i] + dlt
                    v = average(q[:2], q[2:]).var()
                    if v > best[0]:
                        best = (v, q[i])
                p[i] = best[1]
    V1, V2 = (p[0], p[1]), (p[2], p[3])
    cell = nd.gaussian_filter(average(V1, V2), 0.7, mode="wrap")
    cell = cell > np.quantile(cell, 1 - ink)  # keep the texture's real ink coverage
    print(f"  texture lattice: v1 ({V1[0]:.2f}, {V1[1]:.2f}), v2 ({V2[0]:.2f}, {V2[1]:.2f}); "
          f"cell {cell.mean():.0%} ink, sampled from {len(xs)} px")
    tiled = np.tile(cell, (3, 3))
    paths = trace_mask(tiled, speckle=2)
    # shift so the middle copy lands on the tile (the path data mixes absolute and relative commands: don't edit it)
    inner = "".join(f'<path d="{d}"' + (f' transform="{t}"' if t else "") + "/>" for d, t in paths)
    return f'<g transform="translate(-{CELL} -{CELL})">{inner}</g>'


def trace_mask(mask, speckle=8):
    """One binary mask -> its outline paths (the binary tracer ignores alpha, so it gets opaque white + black)."""
    h, w = mask.shape
    m = np.full((h, w, 4), 255, np.uint8)
    m[mask] = (0, 0, 0, 255)
    bw = vtracer.Config(clustering="binary", filter_speckle=speckle, corner_threshold=60, length_threshold=4.0,
                        splice_threshold=45, path_precision=0)
    return [(d, t) for d, t, f in svg_paths(bw.convert_pixels(m.tobytes(), w, h))
            if d and (f or "").lower() in ("#000000", "#000", "black")]


def vectorize(name, k=22, dot_pitch=15.0, dot_r=3.7, mode=5, speckle=6, textures=None, letters=None):
    im = np.asarray(Image.open(OUT / f"{name}.png").convert("RGBA"))
    rgb, alpha = im[..., :3], im[..., 3] > 127
    h, w = alpha.shape
    extra = []
    if textures:
        rgb, alpha, extra = textures(rgb, alpha, name)

    centers, lab = palette_snap(rgb, alpha, k)
    lum = centers.astype(float) @ [0.299, 0.587, 0.114]
    dark_ids = np.flatnonzero(lum < 70)
    dark = np.isin(lab, dark_ids) & alpha

    dots = find_dots(dark)
    core_dots = dots
    # measure this image's dot grid: pitch = median nearest-neighbour distance, radius from the median dot area
    dl0, dn0 = nd.label(core_dots)
    if dn0 >= 30:
        from scipy.spatial import cKDTree
        cents = np.array(nd.center_of_mass(core_dots, dl0, range(1, dn0 + 1)))
        nn = cKDTree(cents).query(cents, k=2)[0][:, 1]
        dot_pitch = float(np.round(np.median(nn) * 2) / 2)
        dot_r = float(np.round(np.sqrt(np.median(nd.sum(core_dots, dl0, range(1, dn0 + 1))) / np.pi) * 10) / 10)
    print(f"  dots: pitch {dot_pitch}, r {dot_r}")
    grow = max(1, round(dot_pitch * 0.13))
    dots = nd.binary_dilation(dots, iterations=grow) & alpha  # take each dot's soft rim too, or it traces as a smudge
    dot_rgb = np.median(rgb[core_dots], 0).astype(int) if dots.any() else np.array([20, 16, 40])
    # paint the dots over with the nearest non-dark colour
    valid = alpha & ~dark & ~dots
    _, (iy, ix) = nd.distance_transform_edt(~valid, return_indices=True)
    lab = np.where(dots, lab[iy, ix], lab)
    lab = mode_filter(lab, alpha, mode)

    # halftone regions: where dots were dense, kept to the coloured areas (not the outlines)
    region = nd.binary_dilation(dots, iterations=int(dot_pitch * 0.55))
    region = nd.binary_closing(region, iterations=3)
    region = nd.binary_erosion(region, iterations=int(dot_pitch * 0.25))
    region &= alpha & ~(np.isin(lab, dark_ids))
    # a real halftone patch holds many dots; a few stray dark specks (e.g. an arrow's outline) don't make one
    rl, rn = nd.label(region)
    dl, _ = nd.label(core_dots)
    counts = np.zeros(rn + 1, int)
    starts = nd.find_objects(dl)
    for s_ in starts:
        cy, cx = (s_[0].start + s_[0].stop) // 2, (s_[1].start + s_[1].stop) // 2
        counts[rl[cy, cx]] += 1
    counts[0] = 0
    region = np.isin(rl, np.flatnonzero(counts >= 10))

    dot_hex = "#%02x%02x%02x" % tuple(dot_rgb)
    p = f"{dot_pitch:g}"
    defs = (f'<pattern id="{name}-dot" width="{p}" height="{p}" patternUnits="userSpaceOnUse">'
            f'<circle cx="{dot_pitch / 2:g}" cy="{dot_pitch / 2:g}" r="{dot_r:g}" fill="{dot_hex}"/></pattern>'
            + "".join(pat for _, _, pat in extra))

    def emit(sel, gid):
        """Trace everything inside the selection mask (cropped to its box for speed, then translated back)."""
        ys, xs = np.where(sel)
        y0, y1 = max(ys.min() - 2, 0), min(ys.max() + 3, h)
        x0, x1 = max(xs.min() - 2, 0), min(xs.max() + 3, w)
        sub = sel[y0:y1, x0:x1]
        sl = lab[y0:y1, x0:x1]
        flat = np.zeros((*sub.shape, 4), np.uint8)
        flat[..., :3] = centers[np.clip(sl, 0, None)]
        flat[..., 3] = np.where((sl >= 0) & sub, 255, 0)
        cfg = vtracer.Config(filter_speckle=speckle, color_precision=8, layer_difference=1, corner_threshold=60,
                             length_threshold=4.0, splice_threshold=45, path_precision=0)
        flat_paths = "".join(path_tag(d, t, f) for d, t, f in svg_paths(cfg.convert_pixels(flat.tobytes(), *sub.shape[::-1])) if d)
        # texture layers (wordmark zigzag) and the halftone dots, each a traced mask filled with its pattern
        layers = ""
        for m, pid, _ in extra:
            mm = m[y0:y1, x0:x1] & sub
            if mm.sum() > 30:
                layers += f'<g class="{pid}" fill="url(#{pid})">' + "".join(path_tag(d, t) for d, t in trace_mask(mm)) + "</g>"
        rr = region[y0:y1, x0:x1] & sub
        if rr.sum() > 30:
            layers += f'<g class="{name}-halftone" fill="url(#{name}-dot)">' + "".join(path_tag(d, t) for d, t in trace_mask(rr)) + "</g>"
        inner = f'<g class="{name}-flat">{flat_paths}</g>{layers}'
        return f'<g transform="translate({x0} {y0})">{inner}</g>' if (x0 or y0) else inner

    if letters is None:
        body = f'<g id="{name}">' + emit(alpha | (lab >= 0), name) + "</g>"
    else:
        # one group per letter, drawn right to left within each row (each letter's extrusion sits behind its left
        # neighbour); every letter's area is grown 2px so neighbours overlap instead of leaving hairline seams
        owner = np.load(OUT / "letters.npy").astype(int)
        groups = []
        for i in [4, 3, 2, 1, 0, 9, 8, 7, 6, 5]:
            sel = nd.binary_dilation(owner == i, iterations=2) & (owner >= 0)
            nm = letters[i]
            groups.append(f'<g id="{name}-{nm}" class="hl-letter" data-letter="{nm}">' + emit(sel, nm) + "</g>")
        body = "".join(groups)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}"><defs>{defs}</defs>{body}</svg>\n')
    for dest in (OUT / f"{name}.svg", APP / f"{name}.svg"):
        dest.write_text(svg, encoding="utf8")
    b = svg.encode()
    print(f"{name}: {w}x{h}  {len(b) // 1024} KB raw, {len(gzip.compress(b, 9)) // 1024} KB gzip, "
          f"{b.count(b'<path')} paths, {int(dots.sum())} dot px lifted, palette {k}")


def path_tag(d, t, fill=None):
    return f'<path d="{d}"' + (f' transform="{t}"' if t else "") + (f' fill="{fill}"' if fill else "") + "/>"


if __name__ == "__main__":
    # wordmark: its zigzag texture becomes a pattern, and it's split into one group per letter (letters.py)
    settings = {
        "ring-outer": {},
        "ring-inner": {},
        "wordmark": dict(k=24, mode=5, speckle=6, textures=zigzag_textures,
                         letters=["H", "Y", "P", "E", "R", "L", "O", "C", "A", "L2"]),
    }
    for n in sys.argv[1:] or list(settings):
        vectorize(n, **settings[n])
