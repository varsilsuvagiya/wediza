"""Art of the "Kurmai" eCard: the corner of a navy khaddar shawl worked in phulkari (counted darning in floss silk).

Run:  python scripts/render/ecard/ec-kurmai.py [draft.png]     (numpy and Pillow; with a path: half-size PNG)
Out:  public/templates/ecard/ec-kurmai/cloth.webp   (1200 x 2400, the card without text)
      public/templates/ecard/ec-kurmai/needle.webp  (running stitch with its needle, the divider between the names)

The pattern is a grid of cells (250 x 500, one cell = 0.4cqw = one thread). Each cell has a colour and a stitch
direction; runs of equal cells become single stitches, which are laid one by one with their own height, sheen and
small unevenness. Silk shines across the thread, so the same colour looks different when its direction turns.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

DRAFT = sys.argv[1] if len(sys.argv) > 1 else None
OUT = Path(__file__).resolve().parents[3] / "public/templates/ecard/ec-kurmai"
W = 600 if DRAFT else 1200
SS = 2
C = W * SS / 250  # pixels per cell
rng = np.random.default_rng(22)

COL = {k: np.array([int(v[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255 for k, v in dict(
    g="#f2a91c", o="#e65f17", r="#cc1a5c", c="#9c1030", w="#f6e6c6", e="#2c8a5a").items()}
NAVY = np.array([0x16, 0x22, 0x50], np.float32) / 255

COLS, ROWS = 250, 500
color = np.full((ROWS, COLS), "", "<U1")
across = np.zeros((ROWS, COLS), bool)  # True: stitches run left-right
y, x = np.mgrid[0:ROWS, 0:COLS]


def put(mask, c, d):
    color[mask] = c
    across[mask] = d if np.isscalar(d) else d[mask]


def lozenge(cx, cy, r, c, d, core=None):
    m = np.abs(x - cx) + np.abs(y - cy)
    put(m <= r, c, d)
    if core:
        put(m <= max(1, r // 3), core, not d)


def star(cx, cy, n, c1, c2):
    """Eight-petalled kanwal: eight rhombi, rows and columns alternating."""
    X, Y = np.abs(x - cx), np.abs(y - cy)
    a, b, flat = np.maximum(X, Y), np.minimum(X, Y), X > Y
    petal = (b >= 1) & (b <= n) & (a > b + 0) & (a <= b + n) & (a >= 2)
    put(petal & flat, c1, True)
    put(petal & ~flat, c2, False)
    inner = petal & (a <= b + n * 0.42) & (b > n * 0.3) & (b < n * 0.86)
    put(inner & flat, "c", True)
    put(inner & ~flat, "c", False)


def pattern():
    M = 6
    L0, L1 = 5, 53                     # left band: four lozenges wide
    FOOT = 420
    # bagh: a close lattice of lozenges, coloured as large diamonds within diamonds
    for j in range(-2, 2 * FOOT // (2 * M) + 3):
        for i in range(0, 9):
            if (i + j) % 2:
                continue
            cx, cy = L0 + i * M, j * M
            if cy > FOOT - 6:
                continue
            u, v = abs(i - 4), abs((j % 12) - 6)
            ring = u + v
            c, core = {0: ("w", "r"), 2: ("g", "c"), 4: ("o", "w"), 6: ("r", "g"), 8: ("c", "o"), 10: ("g", "e")}[ring]
            lozenge(cx, cy, M - 1, c, (i // 2 + j // 2) % 2 == 0, core)
    color[:, :L0] = ""
    color[:, L1 + 1:] = ""
    color[FOOT - 6:, :] = ""
    # foot: kanwal medallions, the first one closes the corner
    SY = 448
    for k in range(5):
        cx = 29 + 54 * k
        star(cx, SY, 12, "g" if k % 2 == 0 else "w", "o" if k % 2 == 0 else "r")
        for sx in (-1, 1):
            for sy in (-1, 1):
                lozenge(cx + sx * 18, SY + sy * 21, 3, "e", sx * sy > 0)
        mx = cx + 27
        lozenge(mx, SY, 6, "r", True, "w")
        for s in (-1, 1):
            lozenge(mx, SY + s * 11, 4, "o", False)
            lozenge(mx, SY + s * 19, 3, "g", True)
    for i in range(-1, 23):            # the closing row under them
        cx = 5 + i * 12
        lozenge(cx, 484, 5, "r" if i % 2 else "c", i % 2 == 0, "g")
        for s in (-1, 1):
            m = (np.abs(x - cx - 6) + np.abs(y - 484 - s * 6) <= 4) & ((y - 484) * s <= 6)
            put(m, "g", False)
    # saw-tooth edge towards the plain cloth, with a bud in every notch
    for (along, off, start, flip) in ((y, x - 56, 0, False), (x, 413 - y, 56, True)):
        t = np.abs((along - start) % 12 - 6)
        end = (y < 413) if not flip else (x >= 56)
        put(end & (off >= 0) & (off <= 1), "w", flip)
        put(end & (off >= 3) & (off <= 3 + t) & (t > 0), "r", not flip)
        put(end & (off >= 3) & (off <= t) & (t > 0), "o", not flip)
    # the corner of that edge
    for m, c in ((((x >= 56) & (x <= 57) & (y <= 413)), "w"),):
        put(m, c, False)
    put((x >= 58) & (x <= 64) & (y >= 405) & (y <= 411), "", True)
    lozenge(61, 408, 3, "w", True, "r")
    for k in range(-1, 36):
        cy = 12 * k + 6
        if cy < 400:
            lozenge(64, cy, 2, "g", True)
    for k in range(0, 17):
        cx = 56 + 12 * k + 6
        if cx > 66:
            lozenge(cx, 405, 2, "g", False)
    # selvedge: two rows of running stitch
    for r0 in (0, 2):
        put((x == r0) & ((y + r0 * 2) % 7 < 5), "g" if r0 else "w", False)
    for r0 in (493, 496):
        put((y == r0) & ((x + r0) % 7 < 5), "w" if r0 == 493 else "g", True)


def stitches():
    """Runs of cells become stitches: (x0, x1, y, across, colour); long runs are split, bricked like darning."""
    out = []
    for hor in (True, False):
        a = np.where(across == hor, color, "")
        if not hor:
            a = a.T
        for r, row in enumerate(a):
            i = 0
            n = len(row)
            while i < n:
                if not row[i]:
                    i += 1
                    continue
                j = i
                while j < n and row[j] == row[i]:
                    j += 1
                cuts, p = [i], i + (5 if r % 2 else 9)
                while j - i > 12 and p < j - 2:
                    cuts.append(p)
                    p += 9
                cuts.append(j)
                out += [(s, e, r, hor, row[i]) for s, e in zip(cuts, cuts[1:])]
                i = j
    return out


LIGHT = np.array([-0.5, -0.62, 0.6])
LIGHT /= np.linalg.norm(LIGHT)
HALF = LIGHT + np.array([0, 0, 1])
HALF /= np.linalg.norm(HALF)


class Canvas:
    def __init__(self, w, h):
        self.rgb = np.zeros((h, w, 3), np.float32)
        self.z = np.zeros((h, w), np.float32)
        self.a = np.zeros((h, w), np.float32)

    def silk(self, ax, ay, bx, by, width, col, lift=1.0):
        """One floss stitch from a to b (pixels): filaments, rounded back, ends diving into the cloth."""
        h, w = self.z.shape
        dx, dy = bx - ax, by - ay
        ln = np.hypot(dx, dy)
        if ln < 1:
            return
        tx, ty = dx / ln, dy / ln
        pad = width
        x0, x1 = max(0, int(min(ax, bx) - pad)), min(w, int(max(ax, bx) + pad) + 2)
        y0, y1 = max(0, int(min(ay, by) - pad)), min(h, int(max(ay, by) + pad) + 2)
        if x0 >= x1 or y0 >= y1:
            return
        gx, gy = np.meshgrid(np.arange(x0, x1, dtype=np.float32) + 0.5 - ax, np.arange(y0, y1, dtype=np.float32) + 0.5 - ay)
        u, v = (gx * tx + gy * ty) / ln, (-gx * ty + gy * tx) / (width / 2)
        end = np.clip(np.minimum(u, 1 - u) * ln / (width * 0.75), 0, 1)     # narrow and low at the holes
        half = 0.62 + 0.38 * np.sqrt(end)
        q = v / half
        cov = np.clip((1 - np.abs(q)) * width * 0.5, 0, 1) * np.clip(np.minimum(u, 1 - u) * ln + 0.5, 0, 1)
        bow = np.sqrt(np.clip(1 - q * q, 0, 1))
        z = lift * (0.25 + 0.75 * np.sqrt(end)) * (0.35 + 0.65 * bow) * (0.8 + 0.2 * np.sin(np.pi * np.clip(u, 0, 1)))
        # shading: the thread's tilt along its length and its roundness across
        slope = 0.55 * (1 - 2 * np.clip(u, 0, 1)) + 0.9 * (np.where(u < 0.5, 1, -1) * (1 - end))
        nx, ny = -ty * q * 0.8 - tx * slope * 0.7, tx * q * 0.8 - ty * slope * 0.7
        nl = 1 / np.sqrt(nx * nx + ny * ny + 1)
        diff = np.clip((nx * LIGHT[0] + ny * LIGHT[1] + LIGHT[2]) * nl, 0, 1)
        tl = np.sqrt(1 + slope * slope * 0.35)
        th = (tx * HALF[0] + ty * HALF[1] + slope * 0.6 * HALF[2]) / tl
        fil = rng.random(4) * 6.28
        strand = 0.5 + 0.25 * np.sin(q * 9 + fil[0] + 2 * np.sin(u * 3 + fil[1])) + 0.25 * np.sin(q * 17 + fil[2] + np.sin(u * 5 + fil[3]))
        spec = np.clip(1 - th * th, 0, 1) ** 11 * (0.45 + 0.55 * strand) * (0.4 + 0.6 * bow)
        tone = (0.33 + 0.80 * diff) * (0.80 + 0.28 * strand) * (0.55 + 0.45 * np.sqrt(end)) * (0.66 + 0.34 * bow)
        # silk runs deeper, not greyer, in its shade
        rgb = col * tone[..., None] ** np.array([0.9, 1.15, 1.1], np.float32) + (col * 0.55 + 0.45 * np.array([1, 0.93, 0.8], np.float32)) * spec[..., None] * 0.55
        sl = np.s_[y0:y1, x0:x1]
        top = np.where(cov > 0.02, z, 0) > self.z[sl] - 0.04
        k = (cov * top)[..., None]
        self.rgb[sl] = self.rgb[sl] * (1 - k) + rgb * k
        self.a[sl] = np.maximum(self.a[sl], cov)
        self.z[sl] = np.maximum(self.z[sl], z * cov)


def blur(a, r):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


def small_noise(h, w, cell):
    n = rng.random((int(h / cell) + 3, int(w / cell) + 3)).astype(np.float32)
    return np.asarray(Image.fromarray((n * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), np.float32) / 255


def cloth(w, h):
    """Hand-spun plain weave: uneven threads over and under each other, indigo dye a little uneven."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    p = C / 2
    wob = small_noise(h, w, 60 * SS) - 0.5
    u, v = (xx + wob * 2 * C) / p, (yy + (small_noise(h, w, 80 * SS) - 0.5) * 2 * C) / p
    iu, iv = np.floor(u).astype(np.int32), np.floor(v).astype(np.int32)
    fu, fv = u - iu - 0.5, v - iv - 0.5
    over = (iu + iv) % 2 == 0
    tw, tf = rng.random(iu.max() - iu.min() + 2).astype(np.float32), rng.random(iv.max() - iv.min() + 2).astype(np.float32)
    warp, weft = tw[iu - iu.min()], tf[iv - iv.min()]
    lit = np.where(over, 0.5 - fu * 0.9 - fv * 0.35 - np.abs(fv) * 0.5, 0.5 - fv * 0.9 - fu * 0.35 - np.abs(fu) * 0.5)
    tone = 0.80 + 0.30 * (lit - 0.3) + 0.15 * (np.where(over, warp, weft) - 0.5)
    tone *= 0.93 + 0.14 * small_noise(h, w, 9 * SS)
    tone *= 0.90 + 0.20 * small_noise(h, w, 210 * SS)
    X, Y = xx / w, yy / w
    fold = np.exp(-((X * 0.55 + Y * 0.5 - 0.62 + 0.03 * np.sin(Y * 5)) / 0.10) ** 2) * 0.16 - np.exp(-((X * 0.55 + Y * 0.5 - 0.80 + 0.03 * np.sin(Y * 5)) / 0.07) ** 2) * 0.10
    light = 1.10 + fold - 0.20 * Y ** 1.4 / 2 ** 1.4 - 0.22 * np.clip(X - 0.55, 0, 1) ** 2 * 2
    return (NAVY * tone[..., None]).astype(np.float32), light.astype(np.float32)


def lay(cv, todo):
    for s, e, r, hor, c in todo:
        j = rng.normal(0, 0.11, 4)
        a, b, t = (s + 0.02 + j[0]) * C, (e - 0.02 + j[1]) * C, (r + 0.5 + j[2] * 0.5) * C
        t2 = t + j[3] * 0.5 * C
        k = COL[c] * (1 + rng.normal(0, 0.045)) * (1 + rng.normal(0, 0.012, 3)).astype(np.float32)
        wd = C * rng.uniform(1.10, 1.30)
        cv.silk(*((a, t, b, t2) if hor else (t, a, t2, b)), wd, k.astype(np.float32), rng.uniform(0.88, 1.06))


def main():
    pattern()
    w, h = W * SS, W * 2 * SS
    base, light = cloth(w, h)
    cv = Canvas(w, h)
    todo = stitches()
    print(len(todo), "stitches")
    lay(cv, todo)
    # silk stands proud of the cloth: contact shade all round, a short shadow to the lower right
    sh = np.maximum(0.55 * blur(cv.a, 0.9 * C), 0.75 * np.roll(blur(cv.a, 0.35 * C), (int(0.42 * C), int(0.34 * C)), (0, 1)))
    base *= (1 - 0.72 * sh)[..., None]
    img = base * (1 - cv.a[..., None]) + cv.rgb * cv.a[..., None]
    img *= light[..., None]
    im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).resize((W, W * 2), Image.LANCZOS)
    if DRAFT:
        im.save(DRAFT)
    else:
        OUT.mkdir(parents=True, exist_ok=True)
        im.save(OUT / "cloth.webp", quality=74, method=6)
    needle()


def needle():
    """A gold running stitch that ends in its needle; 62 x 7 card units, transparent."""
    k = 1000 * 2 / 62 if not DRAFT else 1000 / 62
    w, h = int(62 * k), int(7 * k)
    cv = Canvas(w, h)
    wd = 0.62 * k
    for i in range(8):
        cv.silk((0.4 + i * 3.7) * k, (3.6 + rng.normal(0, 0.05)) * k, (3.0 + i * 3.7) * k, (3.6 + rng.normal(0, 0.05)) * k, wd, COL["g"] * rng.uniform(0.96, 1.04))
    # the free thread to the eye: short overlapping pieces along a slack curve
    t = np.linspace(0, 1, 60)
    px = 30.0 + 13.2 * t
    py = 3.6 + 1.9 * np.sin(t * np.pi * 1.25) * (1 - 0.35 * t) + (2.05 - 3.6) * t ** 2 + 0.8 * t ** 3
    for i in range(0, 56):
        cv.silk(px[i] * k, py[i] * k, px[i + 3 if i < 56 else 59] * k, py[i + 3 if i < 56 else 59] * k, wd * 0.72, COL["g"], 0.9)
    # needle: eye at the left, lying slightly downhill
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    ex, ey, px1, py1 = 42.4 * k, (py[-1] - 0.06) * k, 61.4 * k, (py[-1] + 0.9) * k
    ln = np.hypot(px1 - ex, py1 - ey)
    tx, ty = (px1 - ex) / ln, (py1 - ey) / ln
    u, v = ((xx - ex) * tx + (yy - ey) * ty) / ln, (-(xx - ex) * ty + (yy - ey) * tx)
    r = k * 0.40 * np.clip(1 - np.clip((u - 0.45) / 0.55, 0, 1) ** 1.6, 0, 1) * np.sqrt(np.clip(u / 0.02, 0, 1)) * (1 + 0.22 * np.exp(-((u - 0.07) / 0.06) ** 2))
    q = v / np.maximum(r, 1e-3)
    cov = np.clip(r - np.abs(v) + 0.5, 0, 1) * (u > 0) * (u < 1)
    eye = np.clip((0.40 - np.hypot((u - 0.07) / 0.045 * 0.40, v / (k * 0.17) * 0.40)) * 12, 0, 1)
    tone = 0.38 + 0.5 * np.exp(-((q + 0.35) / 0.28) ** 2) + 0.22 * np.exp(-((q - 0.72) / 0.18) ** 2) - 0.2 * np.exp(-((q - 0.3) / 0.25) ** 2)
    steel = tone[..., None] * np.array([1.0, 1.02, 1.08], np.float32)
    cov = cov * (1 - eye)
    rgb = cv.rgb * (1 - cov[..., None]) + steel * cov[..., None]
    a = np.maximum(cv.a, cov)
    sh = 0.6 * np.roll(blur(a, 0.16 * k), (int(0.22 * k), int(0.16 * k)), (0, 1))
    al = a + sh * (1 - a)
    rgb = np.where(al[..., None] > 1e-3, rgb * (a / np.maximum(al, 1e-3))[..., None], 0)
    px = np.dstack([np.clip(rgb, 0, 1), np.clip(al, 0, 1)])
    im = Image.fromarray((px * 255).astype(np.uint8), "RGBA").resize((1000, round(1000 * h / w)) if not DRAFT else (w, h), Image.LANCZOS)
    if DRAFT:
        im.save(DRAFT.replace(".png", "-needle.png"))
    else:
        im.save(OUT / "needle.webp", quality=84, method=6)
    print("needle", im.size)


main()
