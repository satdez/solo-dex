"""Splits the HYPER LOCAL wordmark (out/wordmark.png) into its ten letters, so each can be traced and animated alone.

Each letter owns: its cream face (holes filled) grown by the outline/gold rings around it (= its "body"), plus the
3D extrusion its body sweeps out along the depth direction. A pixel goes to the body it's in, else to the letter
whose sweep reaches it at the smallest depth (the nearest letter behind it in the extrusion direction).

Run: python -I letters.py   -> out/letters.npy (owner per pixel, -1 = none) and out/letters-check.png
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = Path(__file__).parent
OUT = HERE / "out"
# reading order; the faces are found automatically and sorted into rows, then left to right
NAMES = ["H", "Y", "P", "E", "R", "L", "O", "C", "A", "L2"]


def faces_of(rgb, alpha):
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    lum = rgb.astype(float) @ [0.299, 0.587, 0.114]
    face = alpha & (lum > 140) & (r - b < 90) & (b <= r)
    face = nd.binary_opening(face, iterations=2)
    fl, fn = nd.label(face)
    size = nd.sum(face, fl, range(1, fn + 1))
    ids = 1 + np.argsort(-size)[:10]
    boxes = [nd.find_objects((fl == i).astype(int))[0] for i in ids]
    order = sorted(range(10), key=lambda j: (boxes[j][0].start > alpha.shape[0] * 0.45, boxes[j][1].start))
    return [nd.binary_fill_holes(fl == ids[j]) for j in order]


def bodies_of(faces, alpha, grow):
    return [nd.binary_dilation(f, iterations=grow) & alpha for f in faces]


def sweep_owner(bodies, alpha, vec, steps):
    """owner[y,x] = index of the body that reaches the pixel first when swept along vec (body pixels: 0 depth)."""
    h, w = alpha.shape
    owner = np.full((h, w), -1, int)
    depth = np.full((h, w), np.inf)
    for i, b in enumerate(bodies):
        owner[b] = i
        depth[b] = 0
    for k in range(1, steps + 1):
        dx, dy = round(vec[0] * k / steps), round(vec[1] * k / steps)
        for i, b in enumerate(bodies):
            sh = np.zeros_like(b)
            ys, xs = np.where(b)
            ys2, xs2 = ys + dy, xs + dx
            ok = (ys2 >= 0) & (ys2 < h) & (xs2 >= 0) & (xs2 < w)
            sh[ys2[ok], xs2[ok]] = True
            take = sh & alpha & (depth > k)
            owner[take] = i
            depth[take] = k
    return owner


def main():
    im = np.asarray(Image.open(OUT / "wordmark.png").convert("RGBA"))
    rgb, alpha = im[..., :3], im[..., 3] > 127
    faces = faces_of(rgb, alpha)

    # body ring: how far the outline/gold rings reach beyond the face (measured on the H's top edge: no extrusion there)
    # per column of each top-row letter: rows of ink above the face's first row; the low end is the plain top edge
    gaps = []
    for f in faces[:5]:
        for c in np.where(f.any(0))[0]:
            tf = int(np.argmax(f[:, c]))
            ink_above = alpha[:tf, c]
            if ink_above.any():
                gaps.append(tf - int(np.argmax(ink_above)))
    grow = int(np.percentile(gaps, 20)) + 2
    bodies = bodies_of(faces, alpha, grow)

    # extrusion vector: the shift whose sweep explains the most leftover ink with the least spill onto background
    rest = alpha & ~np.any(bodies, 0)
    best = None
    union = np.any(bodies, 0)
    for dx in range(-80, 1, 4):
        for dy in range(0, 81, 4):
            if dx == 0 and dy == 0:
                continue
            cov = np.zeros_like(alpha)
            for k in range(1, 9):
                cov |= nd.shift(union, (dy * k / 8, dx * k / 8), order=0)
            gain = (cov & rest).sum() - 3 * (cov & ~alpha).sum()
            if best is None or gain > best[0]:
                best = (gain, dx, dy)
    _, dx, dy = best
    print(f"body ring {grow}px, extrusion vector ({dx}, {dy})")
    owner = sweep_owner(bodies, alpha, (dx, dy), steps=max(abs(dx), abs(dy)))
    # drop loose fragments: per letter keep only what's connected to its body
    for i, b in enumerate(bodies):
        m = owner == i
        lab, n = nd.label(m)
        keep = np.unique(lab[b & m])
        owner[m & ~np.isin(lab, keep[keep > 0])] = -1
    # what's left (thin outline fringe just past the ring estimate) goes to the nearest letter
    left = alpha & (owner < 0)
    print("fringe px given to the nearest letter:", int(left.sum()))
    _, (iy, ix) = nd.distance_transform_edt(owner < 0, return_indices=True)
    owner[left] = owner[iy[left], ix[left]]
    # loose specks (not connected to their letter's body even now) are dropped: those are the white chips
    for i, b in enumerate(bodies):
        m = owner == i
        lab, n = nd.label(m)
        keep = np.unique(lab[b & m])
        owner[m & ~np.isin(lab, keep[keep > 0])] = -1
    print("dropped loose px:", int((alpha & (owner < 0)).sum()))
    np.save(OUT / "letters.npy", owner.astype(np.int8))

    pal = np.array([[255, 80, 80], [255, 180, 60], [240, 240, 80], [80, 220, 120], [80, 200, 240],
                    [90, 120, 255], [190, 90, 255], [255, 90, 200], [150, 150, 150], [255, 255, 255]])
    vis = np.zeros((*alpha.shape, 3), np.uint8)
    for i in range(10):
        vis[owner == i] = pal[i]
    vis[alpha & (owner < 0)] = (255, 0, 0)
    Image.fromarray(vis).resize((alpha.shape[1] // 2, alpha.shape[0] // 2)).save(OUT / "letters-check.png")


if __name__ == "__main__":
    main()
