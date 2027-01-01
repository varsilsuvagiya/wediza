"""Art for the eCard "Jaali Noor": one plate (1080x2160) with a pierced brass jaali in front of a lamplit teal night.

python scripts/render/ecard/ec-jaali-noor.py [preview.png]     (needs pillow + numpy, about 40 s)

1. The lattice is a real strapwork: the 4.6.12 tiling, with lines through every edge midpoint at 60 degrees
   (polygons in contact), woven over and under at every crossing. One 12-star sits exactly behind the window.
2. Straps, ring and medallion are height maps; normals and a brass ramp light them from the upper left.
3. The thickness of the sheet is the same outline scaled towards the eye point, lit by the lamp behind it.
4. The straps get thinner downwards until only the plaster is left; the lamp throws the lattice on it as soft light.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

W, H, SS = 1080, 2160, 2
CX, CY = 540.0, 430.0          # window centre
D = 430.0                      # distance between 12-stars: the side stars touch the card edge
A = D / (3 + 3 ** 0.5)         # edge of the tiling
RI, RO = 262.0, 316.0          # window opening, outer edge of the ring
STRAP = 17.0
OUT = Path(__file__).resolve().parents[3] / "public/templates/ecard/ec-jaali-noor"
rng = np.random.default_rng(19)
F = np.float32

yy, xx = np.mgrid[0:H * SS, 0:W * SS].astype(F)
xx = (xx + 0.5) / SS
yy = (yy + 0.5) / SS
rr = np.hypot(xx - CX, yy - CY)
aa = np.arctan2(yy - CY, xx - CX)


def smooth(e0, e1, v):
    t = np.clip((v - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def box(a, r):
    for ax in (0, 1):
        p = [(0, 0), (0, 0)]
        p[ax] = (r + 1, r)
        c = np.cumsum(np.pad(a, p, mode="edge").astype(np.float64), axis=ax)
        n = a.shape[ax]
        a = ((np.take(c, np.arange(n) + 2 * r + 1, ax) - np.take(c, np.arange(n), ax)) / (2 * r + 1)).astype(F)
    return a


def blur(a, s):
    """Gaussian-like blur, s in final pixels; wide ones run on a smaller copy."""
    s *= SS
    if s > 12:
        k = int(s // 5)
        im = Image.fromarray(a.astype(F)).resize((a.shape[1] // k, a.shape[0] // k), Image.BOX)
        b = np.asarray(im)
        for _ in range(3):
            b = box(b, max(1, round(s / k * 0.98)))
        return np.asarray(Image.fromarray(b).resize((a.shape[1], a.shape[0]), Image.BICUBIC))
    for _ in range(3):
        a = box(a, max(1, round(s * 0.98)))
    return a


def noise(scale, seed, octaves=4):
    g = np.random.default_rng(seed)
    out = np.zeros((H * SS, W * SS), F)
    amp = 1.0
    for _ in range(octaves):
        n = g.standard_normal((int(H / scale) + 3, int(W / scale) + 3)).astype(F)
        out += amp * np.asarray(Image.fromarray(n).resize((W * SS, H * SS), Image.BICUBIC))
        amp *= 0.5
        scale = max(scale / 2, 1)
    return out / out.std()


def sample(img, x, y):
    """Bilinear lookup of img (supersampled grid) at final-pixel coordinates."""
    u = np.clip(x * SS - 0.5, 0, img.shape[1] - 1.01)
    v = np.clip(y * SS - 0.5, 0, img.shape[0] - 1.01)
    i, j = u.astype(np.int32), v.astype(np.int32)
    fu, fv = u - i, v - j
    return (img[j, i] * (1 - fu) + img[j, i + 1] * fu) * (1 - fv) + (img[j + 1, i] * (1 - fu) + img[j + 1, i + 1] * fu) * fv


# ------------------------------------------------------------------ strapwork
def lattice_segments():
    """Segments (p, q, [(t, +1 over / -1 under), ...]) of the strapwork."""
    segs = []
    rot = np.pi / 6  # neighbours straight above and below
    e1 = D * np.array([np.cos(rot), np.sin(rot)])
    e2 = D * np.array([np.cos(rot + np.pi / 3), np.sin(rot + np.pi / 3)])

    def chords(c, n, rho, phi0, step):
        # straight chords between edge midpoints i and i+step; alternate over and under along the way
        pts = [c + rho * np.array([np.cos(phi0 + 2 * np.pi * i / n), np.sin(phi0 + 2 * np.pi * i / n)]) for i in range(n)]
        half = np.pi * step / n
        for i in range(n):
            # crossing with the chord turned by j steps lies at angle j*pi/n from the chord's middle
            ts = [0.0] + [0.5 + 0.5 * np.tan(j * np.pi / n) / np.tan(half) for j in range(-step + 1, step)if j] + [1.0]
            segs.append((pts[i], pts[(i + step) % n], [(t, -1 if k % 2 == 0 else 1) for k, t in enumerate(ts)]))

    for i in range(-5, 7):
        for j in range(-5, 7):
            c = np.array([CX, CY]) + i * e1 + j * e2
            if not (-D < c[0] < W + D and -D < c[1] < H + D):
                continue
            chords(c, 12, A * (2 + 3 ** 0.5) / 2, rot, 4)
            for s in (0, 1):  # two hexagons per cell
                hc = c + D / 3 ** 0.5 * np.array([np.cos(rot + np.pi / 6 + s * np.pi / 3), np.sin(rot + np.pi / 6 + s * np.pi / 3)])
                chords(hc, 6, A * 3 ** 0.5 / 2, rot + np.pi / 6, 2)
            for s in range(3):  # three squares per cell
                d = rot + s * np.pi / 3
                sc = c + D / 2 * np.array([np.cos(d), np.sin(d)])
                for q in range(4):
                    p0 = d + q * np.pi / 2
                    m = lambda g: sc + A / 2 * np.array([np.cos(g), np.sin(g)])
                    # 60 degree rays from two neighbouring edges meet on the diagonal
                    b = A / 2 * np.sin(np.pi / 3) / np.sin(np.pi - np.pi / 4 - np.pi / 6) * np.sin(np.pi / 6) / np.sin(np.pi / 3)
                    v = sc + b * np.array([np.cos(p0 + np.pi / 4), np.sin(p0 + np.pi / 4)])
                    segs.append((m(p0), v, [(0, -1), (1, 0)]))
                    segs.append((m(p0 + np.pi / 2), v, [(0, 1), (1, 0)]))
    return segs


SEGS = lattice_segments()


def draw_straps(width):
    """Height map of the woven straps; width is a field (final pixels)."""
    h = np.full((H * SS, W * SS), -1.0, F)
    cov = np.zeros((H * SS, W * SS), F)
    pad = STRAP
    for p, q, weave in SEGS:
        x0, x1 = sorted((p[0], q[0]))
        y0, y1 = sorted((p[1], q[1]))
        i0, i1 = max(0, int((x0 - pad) * SS)), min(W * SS, int((x1 + pad) * SS) + 1)
        j0, j1 = max(0, int((y0 - pad) * SS)), min(H * SS, int((y1 + pad) * SS) + 1)
        if i0 >= i1 or j0 >= j1:
            continue
        sl = (slice(j0, j1), slice(i0, i1))
        w = width[sl] / 2
        if w.max() < 0.15:
            continue
        L = np.hypot(*(q - p))
        ux, uy = (q - p) / L
        dx, dy = xx[sl] - p[0], yy[sl] - p[1]
        t = dx * ux + dy * uy
        tc = np.clip(t, 0, L)
        d = np.hypot(dx - tc * ux, dy - tc * uy)
        ts = np.array([a for a, _ in weave]) * L
        zs = np.array([b for _, b in weave], float)
        k = np.clip(np.searchsorted(ts, tc, "right") - 1, 0, len(ts) - 2)
        g = np.clip((tc - ts[k]) / (ts[k + 1] - ts[k]), 0, 1)
        z = zs[k] + (zs[k + 1] - zs[k]) * (0.5 - 0.5 * np.cos(np.pi * g))
        e = d / np.maximum(w, 0.2)
        bevel = np.sqrt(np.clip((1 - e) / 0.40, 0, 1))              # wide chamfer, flat top
        groove = 0.16 * np.exp(-((e / 0.13) ** 2))                  # one engraved line down the middle
        prof = (bevel - groove) * w * 0.66 + z * w * 0.16
        inside = d < w
        h[sl] = np.where(inside, np.maximum(h[sl], prof + STRAP * 0.3), h[sl])
        cov[sl] = np.maximum(cov[sl], np.clip((w - d) * SS + 0.5, 0, 1) * np.clip(w * 1.1 - 0.15, 0, 1))
    return h, cov


def star_centres():
    e1 = D * np.array([np.cos(np.pi / 6), np.sin(np.pi / 6)])
    e2 = np.array([0, D])
    for i in range(-4, 5):
        for j in range(-6, 8):
            c = np.array([CX, CY]) + i * e1 + j * e2
            if -100 < c[0] < W + 100 and -100 < c[1] < H + 100:
                yield c


def rosettes(k):
    """A pierced 12-petal flower set into the open heart of each star. k: 0..1 how much metal is left there."""
    h = np.full((H * SS, W * SS), -1.0, F)
    cov = np.zeros((H * SS, W * SS), F)
    R = 84
    for c in star_centres():
        i0, i1 = max(0, int((c[0] - R - 4) * SS)), min(W * SS, int((c[0] + R + 4) * SS))
        j0, j1 = max(0, int((c[1] - R - 4) * SS)), min(H * SS, int((c[1] + R + 4) * SS))
        if i0 >= i1 or j0 >= j1:
            continue
        sl = (slice(j0, j1), slice(i0, i1))
        x, y, kk = xx[sl] - c[0], yy[sl] - c[1], k[sl]
        r = np.hypot(x, y)
        a = np.arctan2(y, x)
        n = 12
        b = (a + np.pi / n) % (2 * np.pi / n) - np.pi / n
        lx, ly = r * np.cos(b), r * np.sin(b)
        # petal hole: a pointed drop between r=26 and r=74
        s = np.clip((lx - 27) / (75 - 27), 0, 1)
        half = 9.6 * np.sin(np.pi * s ** 1.25) ** 0.8
        petal = half - np.abs(ly)                                   # >0 inside the hole
        b2 = a % (2 * np.pi / n) - np.pi / n                         # small round holes between petal tips
        dot = 4.6 - np.hypot(r * np.cos(b2) - 69, r * np.sin(b2))
        hole = np.maximum(petal, dot)
        solid = np.where(lx < 27, np.hypot(lx - 27, ly), 99)         # around the boss the disc is whole
        metal = np.where(lx < 27, np.minimum(solid, -dot), np.minimum(R - r, -hole)) - (1 - kk) * 11            # shrinks as the lattice thins
        boss = np.clip(1 - (r / 13) ** 2, 0, 1) ** 0.5 * 8 - 1.5 * np.exp(-((r - 16.5) / 1.6) ** 2)
        hh = np.sqrt(np.clip(metal / 4.0, 0, 1)) * 4.5 + boss
        m = metal > 0
        h[sl] = np.where(m, hh, h[sl])
        cov[sl] = np.maximum(cov[sl], np.clip(metal * SS + 0.5, 0, 1) * smooth(0.5, 0.85, kk))
    return h, cov


# ------------------------------------------------------------------ light and metal
RAMP = np.array([[0.00, 14, 12, 10], [0.15, 50, 33, 15], [0.32, 112, 75, 30], [0.50, 176, 127, 58], [0.68, 221, 176, 97], [0.84, 248, 219, 154], [1.0, 255, 246, 220]], F)
LAMP = np.array([[0.00, 5, 42, 48], [0.14, 26, 40, 38], [0.32, 82, 54, 27], [0.58, 168, 98, 34], [0.80, 238, 166, 76], [1.0, 255, 216, 142]], F)


def ramp(v):
    v = np.clip(v, 0, 1)
    return np.stack([np.interp(v, RAMP[:, 0], RAMP[:, i]).astype(F) for i in (1, 2, 3)], -1) / 255


def lamp_ramp(v):
    v = np.clip(v, 0, 1)
    return np.stack([np.interp(v, LAMP[:, 0], LAMP[:, i]).astype(F) for i in (1, 2, 3)], -1) / 255


def normals(h, gain=1.0):
    gy, gx = np.gradient(h * SS)
    gx *= gain
    gy *= gain
    n = 1 / np.sqrt(1 + gx * gx + gy * gy)
    return -gx * n, -gy * n, n


GRAIN = noise(1.2, 3, 2)
PATINA = noise(120, 5, 5)


def brass(h, lamp, gain=1.0):
    nx, ny, nz = normals(h, gain)
    lx, ly, lz = -0.46, -0.66, 0.59
    diff = np.clip(nx * lx + ny * ly + nz * lz, 0, 1)
    # a soft window reflection: polished metal mirrors a bright band from the upper left
    ref = np.clip(2 * nz * (nx * lx + ny * ly + nz * lz) - lz, 0, 1)
    sheen = 0.5 + 0.5 * np.sin((xx * 0.8 + yy) / 170 + PATINA * 0.45)   # slow change of reflection along the sheet
    v = 0.10 + 0.62 * diff ** 1.2 + 0.48 * ref ** 7 + 0.10 * sheen * nz - 0.045 * PATINA + 0.007 * GRAIN
    v = 0.45 + (v - 0.46) * 1.28
    # lamp light caught by the edges that face the window
    dx, dy = (CX - xx) / np.maximum(rr, 1), (CY - yy) / np.maximum(rr, 1)
    rim = np.clip(nx * dx + ny * dy, 0, 1)
    c = ramp(v)
    c += (rim * lamp)[..., None] * np.array([0.55, 0.30, 0.09], F)
    return c


def over(base, col, a):
    return base + (col - base) * a[..., None]


def ring_height():
    """Turned and chased brass ring around the window."""
    r = rr
    h = np.full_like(r, -1)
    u = (r - RI) / (RO - RI)
    prof = np.where(u < 0.13, 7 + 9 * np.sin(np.clip(u / 0.13, 0, 1) * np.pi * 0.5), 0)         # inner lip
    prof = np.where((u >= 0.13) & (u < 0.20), 11.0, prof)
    prof = np.where((u >= 0.20) & (u < 0.70), 13 - 3.2 * np.sin((u - 0.20) / 0.5 * np.pi), prof)  # shallow cove
    prof = np.where((u >= 0.70) & (u < 0.76), 11.0, prof)
    prof = np.where(u >= 0.76, 8.0, prof)
    # pearls on the outer step
    n = 96
    rp = RI + (RO - RI) * 0.885
    b = (aa + np.pi / n) % (2 * np.pi / n) - np.pi / n
    d = np.hypot(r * np.cos(b) - rp, r * np.sin(b))
    prof = np.maximum(prof, np.where(d < 7.4, 8 + np.sqrt(np.clip(7.4 ** 2 - d * d, 0, None)), 0))
    # a two-strand braid chased into the cove, woven like the sheet
    n = 30
    mid = RI + (RO - RI) * 0.45
    off = 7.4 * np.sin(aa * n / 2)
    slope = 7.4 * n / 2 * np.cos(aa * n / 2) / mid
    sway = 2.0 * np.cos(aa * n / 2)
    relief = np.zeros_like(r)
    for s in (1, -1):
        d = np.abs(r - mid - s * off) / np.sqrt(1 + slope ** 2)
        relief = np.maximum(relief, np.where(d < 3.5, 2.2 + 2.6 * np.sqrt(np.clip(1 - (d / 3.5) ** 2, 0, 1)) + s * sway * 0.6, 0))
    b = (aa % (2 * np.pi / n)) - np.pi / n                       # a bead in every eye of the braid
    d = np.hypot(r - mid, b * r)
    relief = np.maximum(relief, np.where(d < 3.4, 1 + np.sqrt(np.clip(3.4 ** 2 - d * d, 0, None)), 0))
    cove = (u > 0.21) & (u < 0.69)
    prof = prof + np.where(cove, relief, 0)
    edge = np.clip(np.minimum(u * (RO - RI), (1 - u) * (RO - RI)) / 3, 0, 1) ** 0.5
    h = np.where((u > 0) & (u < 1), prof * edge, 0)
    cov = np.clip(np.minimum(r - RI, RO - r) * SS + 0.5, 0, 1)
    return blur(h, 0.5), cov


def medallion_height():
    """Tree of life for cards without a photo: two stems rise from one root and curl along the window."""
    h = np.zeros((H * SS, W * SS), F)
    i0, i1 = int((CX - RI) * SS), int((CX + RI) * SS)
    j0, j1 = int((CY - RI) * SS), int((CY + RI) * SS)
    sl = (slice(j0, j1), slice(i0, i1))
    X, Y = np.abs(xx[sl] - CX), yy[sl] - CY     # mirrored: draw the right half only
    hh = np.zeros_like(X)

    def stroke(pts, w0, w1, high=1.0):
        nonlocal hh
        pts = np.asarray(pts, float)
        n = len(pts)
        for i in range(n - 1):
            p, q = pts[i], pts[i + 1]
            m = max(w0, w1) + 2
            js = slice(max(0, int((min(p[1], q[1]) - m + RI) * SS)), int((max(p[1], q[1]) + m + RI) * SS) + 1)
            x0, x1 = min(p[0], q[0]) - m, max(p[0], q[0]) + m
            for off in (RI, ):
                is_ = slice(max(0, int((x0 + off) * SS)), int((x1 + off) * SS) + 1)
                put(js, is_, p, q, i, n, w0, w1, high)
                is2 = slice(max(0, int((off - x1) * SS)), int((off - x0) * SS) + 1)
                put(js, is2, p, q, i, n, w0, w1, high)

    def put(js, is_, p, q, i, n, w0, w1, high):
        x, y = X[js, is_], Y[js, is_]
        if x.size == 0:
            return
        L = np.hypot(*(q - p)) + 1e-6
        u = (q - p) / L
        t = np.clip((x - p[0]) * u[0] + (y - p[1]) * u[1], 0, L)
        d = np.hypot(x - p[0] - t * u[0], y - p[1] - t * u[1])
        w = w0 + (w1 - w0) * (i + t / L) / (n - 1)
        hh[js, is_] = np.maximum(hh[js, is_], np.sqrt(np.clip(1 - (d / w) ** 2, 0, 1)) * (w * 0.75 + 1.2) * high)

    def leaf(p, ang, ln, wd):
        nonlocal hh
        m = ln + 3
        for sgn in (1, -1):
            cx = RI + sgn * p[0]
            js = slice(max(0, int((p[1] - m + RI) * SS)), int((p[1] + m + RI) * SS))
            is_ = slice(max(0, int((cx - m) * SS)), int((cx + m) * SS))
            x, y = X[js, is_] - p[0], Y[js, is_] - p[1]
            if x.size == 0:
                continue
            u = x * np.cos(ang) + y * np.sin(ang)
            v = -x * np.sin(ang) + y * np.cos(ang) - 0.16 * ln * np.sin(np.clip(u / ln, 0, 1) * np.pi)
            s = np.clip(u / ln, 0, 1)
            half = wd * np.sin(np.pi * s ** 0.72) ** 0.9
            e = np.where((u > 0) & (u < ln), half - np.abs(v), -1)
            vein = np.exp(-(v / 0.8) ** 2) * 1.6 + 0.7 * np.clip(np.cos((u - np.abs(v) * 1.1) * 1.5), 0, 1) ** 3
            z = np.sqrt(np.clip(e / (wd * 0.7), 0, 1)) * 5.2 - vein
            hh[js, is_] = np.maximum(hh[js, is_], np.where(e > 0, z, 0))

    # trunk with roots, then one long stem along the rim
    th = np.linspace(0, 1, 90)
    ang = np.pi / 2 - 0.02 - th * np.pi * 0.93     # from the bottom up the right side
    rad = 176 + 28 * np.sin(np.clip(th * 3.2, 0, 1) * np.pi / 2) - 8 * th
    stem = np.stack([rad * np.cos(ang), rad * np.sin(ang)], 1)
    s = np.clip((Y - 170) / 78, 0, 1)
    half = 5 + 4 * s + 30 * s ** 5
    e = np.where((Y > 170) & (Y < 248), X / half, 2)
    hh = np.maximum(hh, np.where(e < 1, np.sqrt(np.clip(1 - e * e, 0, 1)) * 6.5 + 1.3 * np.cos(e * 11 + 2 * s), 0))
    stroke(stem, 5.6, 2.0)
    leaf((0, 176), -np.pi / 2, 34, 8)
    # volutes that alternate inwards and outwards, each with leaves
    for k, t0 in enumerate(np.linspace(0.085, 0.93, 11)):
        i = int(t0 * 89)
        p = stem[i]
        tg = stem[i + 1] - stem[i - 1]
        a0 = np.arctan2(tg[1], tg[0])
        inward = k % 2 == 0
        sgn = -1 if inward else 1
        R = (25 - 0.55 * k) if inward else 17.5
        s = np.linspace(0, 1, 50)
        turn = a0 + sgn * (-0.35 + 8.4 * s)
        step = R * (1 - 0.84 * s) * 8.4 / 50
        v = np.cumsum(np.stack([np.cos(turn) * step, np.sin(turn) * step], 1), 0) + p
        stroke(v, 3.7, 1.7)
        tip = v[-1]
        d = np.hypot(X - tip[0], Y - tip[1])
        hh = np.maximum(hh, np.where(d < 5, np.sqrt(np.clip(25 - d * d, 0, None)) + 1.5, 0))
        for f, da, ln in ((5, -0.55, 21), (11, -0.75, 19), (17, -0.85, 15), (23, -0.95, 11)):
            leaf(v[f], turn[f] + sgn * da, ln, ln * 0.25)
        leaf(p, a0 - sgn * 0.62, 24, 5.6)
    leaf(stem[-1], ang[-1] - np.pi / 2, 26, 6)
    h[sl] = hh
    return h


# ------------------------------------------------------------------ the picture
def main():
    side = np.abs(xx - CX) / 540
    # where the sheet starts to thin and where it is gone: early in the middle, late at the edges
    start = 560 + 250 * side ** 2.2
    gone = 850 + 780 * side ** 2.6
    thin = 1 - smooth(0, 1, (yy - start) / (gone - start))
    width = STRAP * (0.34 + 0.66 * thin)
    melt = smooth(0.02, 0.42, thin)                              # the last straps sink into the plaster

    h1, c1 = draw_straps(width)
    h2, c2 = rosettes(thin)
    c2 = c2 * (c1 < 0.5)
    sheet_h = np.where(c1 > 0.01, h1, np.where(c2 > 0.01, h2 + 1.0, 0))
    cov = np.maximum(c1, c2) * melt

    # night behind the sheet, and the lamp
    t = np.clip(yy / H, 0, 1)
    top, low = np.array([5, 47, 54], F) / 255, np.array([5, 36, 41], F) / 255
    night = top + (low - top) * smooth(0.1, 0.9, t)[..., None]
    cloud = blur(noise(260, 11, 4), 6)
    night = night * (1 + 0.13 * cloud[..., None])
    glow = np.exp(-(np.clip(rr - 285, 0, None) / 235) ** 1.25) * (1 + 0.07 * cloud)
    behind = np.where(glow[..., None] > 0.004, lamp_ramp(glow) * (night / np.array([5 / 255, 42 / 255, 48 / 255], F) * (1 - glow[..., None]) + glow[..., None]), night)
    g = np.random.default_rng(4)
    for _ in range(150):                                           # a few stars in the dark corners
        x, y = g.uniform(0, W), g.uniform(0, 900)
        if np.hypot(x - CX, y - CY) < 430:
            continue
        s, b = g.choice([0.7, 0.9, 1.3], p=[0.55, 0.33, 0.12]), g.uniform(0.25, 0.8)
        j, i = int(y * SS), int(x * SS)
        q = (slice(max(0, j - 8), j + 9), slice(max(0, i - 8), i + 9))
        behind[q] += (b * np.exp(-((xx[q] - x) ** 2 + (yy[q] - y) ** 2) / (2 * s * s)))[..., None] * np.array([0.9, 0.93, 0.85], F)

    # plaster below: fine texture, and the lattice thrown on it as light
    plaster_h = noise(9, 21, 4) * 0.20 + noise(70, 22, 3) * 0.8
    nx, ny, nz = normals(plaster_h)
    wall = night * (1 + 0.9 * (-(nx * 0.46 + ny * 0.66)))[..., None]

    _, full = draw_straps(np.full_like(xx, STRAP * 0.95))
    full = np.maximum(full, rosettes(np.ones_like(xx))[1])
    holes = 1 - full
    near, mid, far = (blur(holes, s) for s in (2, 4, 7.5))
    # rays spread from the lamp: the thrown pattern is larger, slanted, and softer the further it falls
    v = np.clip((yy - 620) / 1500, 0, 1)
    k = 1.12 + 0.42 * v
    sx = CX + (xx - CX - 90 * v) / k
    sy = CY + D / 2 + (yy - 760) / (k * 1.28)
    m1, m2 = smooth(0, 0.3, v), smooth(0.3, 0.85, v)
    thrown = (sample(near, sx, sy) * (1 - m1) + sample(mid, sx, sy) * m1) * (1 - m2) + sample(far, sx, sy) * m2
    thrown = smooth(0.25, 0.95, thrown)
    fall = smooth(660, 980, yy) * (1 - 0.62 * v) * np.exp(-((xx - CX - 120 * v) / (430 + 260 * v)) ** 2)
    wall = wall + (thrown * fall)[..., None] * np.array([0.150, 0.105, 0.040], F) * (1 + 0.25 * (-(nx * 0.46 + ny * 0.66)))[..., None]

    img = over(behind, wall, smooth(0, 1, (yy - start + 60) / (gone - start)))

    # thickness of the sheet: the back outline pulled towards the eye point (window centre)
    lamp = np.exp(-np.clip(rr - 300, 0, None) / 210)
    wallcol = np.zeros_like(img)
    wallcov = np.zeros_like(cov)
    for i in range(10, 0, -1):
        z = 1 + 0.0036 * i * thin ** 1.5
        m = sample(cov, CX + (xx - CX) * z, CY + (yy - CY) * z)
        depth = i / 10
        c = np.stack([0.10 + lamp * (0.30 + 0.55 * depth), 0.072 + lamp * (0.14 + 0.33 * depth), 0.045 + lamp * (0.03 + 0.09 * depth)], -1)
        wallcol = over(wallcol, c, m)
        wallcov = np.maximum(wallcov, m)
    img = over(img, wallcol, wallcov)

    # contact shadow of over-straps on under-straps
    high = np.maximum(blur(sheet_h * cov, 1.6), blur(sheet_h * cov, 3.2) * 1.05)
    ao = np.clip(high - sheet_h + 0.9, 0, 4) / 4 * (c1 > 0)
    metal = brass(sheet_h, lamp * 0.9, 0.95) * (1 - 0.8 * ao[..., None])
    metal *= (0.70 + 0.42 * np.exp(-(rr / 620) ** 2))[..., None]
    img = over(img, metal, cov)

    # ring, with its shadow on the sheet
    rh, rc = ring_height()
    sh = blur((np.hypot(xx - CX - 7, yy - CY - 11) < RO).astype(F), 8)
    img = img * (1 - 0.62 * sh * (rr > RI))[..., None]
    rmetal = brass(rh, np.zeros_like(rr), 0.85)
    rao = np.clip(blur(rh, 2.6) - rh, 0, 5) / 5
    rmetal *= (1 - 0.7 * rao)[..., None]
    img = over(img, rmetal, rc)

    # medallion inside the ring (a photo covers it)
    inside = np.clip((RI - rr) * SS + 0.5, 0, 1)
    en = np.array([7, 58, 64], F) / 255 * (1.10 - 0.55 * smooth(60, RI, rr) + 0.05 * cloud)[..., None]
    guill = 0.5 + 0.5 * np.cos(rr * 1.05 + 9 * np.cos(12 * aa) * smooth(0, RI, rr))  # engine-turned ground under the enamel
    en = en * (0.90 + 0.17 * guill)[..., None]
    en += (np.exp(-(((xx - CX + 90) / 190) ** 2 + ((yy - CY + 120) / 120) ** 2)) * 0.035)[..., None]
    mh = medallion_height()
    mc = np.clip(mh * 1.6, 0, 1)
    msh = blur((np.roll(mh, (7, 5), (0, 1)) > 0.5).astype(F), 2.2)
    en = en * (1 - 0.6 * msh)[..., None]
    en = over(en, brass(mh, np.zeros_like(rr), 0.9), mc)
    lipsh = 1 - blur((np.hypot(xx - CX - 5, yy - CY - 9) < RI - 3).astype(F), 5)
    en = en * (1 - 0.75 * lipsh)[..., None]
    img = over(img, en, inside)

    # finish: vignette, grain
    vig = 1 - 0.28 * smooth(0.55, 1.25, np.hypot((xx - CX) / 640, (yy - 980) / 1250))
    img = img * vig[..., None]
    img = np.clip(img, 0, None)
    img = np.where(img > 0.8, 0.8 + (1 - np.exp(-(img - 0.8) / 0.2)) * 0.2, img)
    small = np.asarray(Image.fromarray((np.clip(img, 0, 1) * 255).round().astype(np.uint8)).resize((W, H), Image.LANCZOS)).astype(F)
    small += rng.normal(0, 1.3, (H, W, 1))
    im = Image.fromarray(np.clip(small, 0, 255).round().astype(np.uint8))
    OUT.mkdir(parents=True, exist_ok=True)
    im.save(OUT / "plate.webp", quality=80, method=6)
    if len(sys.argv) > 1:
        im.save(sys.argv[1])
    print("plate.webp", (OUT / "plate.webp").stat().st_size // 1024, "KB")


main()
