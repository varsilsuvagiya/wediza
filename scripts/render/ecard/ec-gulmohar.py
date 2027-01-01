"""Draws public/templates/ecard/ec-gulmohar/card.webp: gulmohar (Delonix regia) at two corners and a gold ring on a silk thread.
Usage: python scripts/render/ecard/ec-gulmohar.py [pixels per unit, default 18] [preview.png]   (1 unit = 1% of the card width)"""
import sys, math, importlib.util
from pathlib import Path
import numpy as np
from PIL import Image

here = Path(__file__).resolve()
spec = importlib.util.spec_from_file_location("album_art", here.with_name("ec-album.py"))
A = importlib.util.module_from_spec(spec); spec.loader.exec_module(A)
hexc, smooth, mix, noise, fbm, blur, petal, tube, spline = A.hexc, A.smooth, A.mix, A.noise, A.fbm, A.blur, A.petal, A.tube, A.spline
OUT = here.parents[3] / "public/templates/ecard/ec-gulmohar/card.webp"
K = float(sys.argv[1]) if len(sys.argv) > 1 else 18.
W, H = int(100 * K), int(200 * K)
art = A.Art(W, H); F = np.float32
U = lambda *pts: [(x * K, y * K) for x, y in pts]
SH = lambda d, k: (d * K * .8, d * K, d * K, k)

def paper():
    yy = np.linspace(0, 1, H, dtype=F)[:, None] * np.ones((1, W), F)
    c = mix(np.broadcast_to(hexc("#c6dfe2"), (H, W, 3)), hexc("#e6efe9"), smooth(.05, .5, yy + fbm(H, W, 3, 1, 3) * .07))
    c = mix(c, hexc("#f8e9d5"), smooth(.5, 1, yy + fbm(H, W, 3, 9, 3) * .08))
    wash = fbm(H, W, 4, 21, 5)
    c = c * (1 + wash * .018)[..., None]
    g = fbm(H, W, 220, 31, 2)                                         # cold-pressed grain
    return c * (1 + (A.lit(g * .5) - 1) * .075)[..., None]

# ---- leaves: twice divided, many small oblong leaflets
DEEP, MID, LIME = hexc("#1f4a34"), hexc("#4b7f3e"), hexc("#a3bb58")
def leaflet(a, x, y, ang, L, w, tone, haze):
    b = a.box(x - L, y - L, x + L, y + L)
    if not b: return
    X, Y = b[4] - x, b[5] - y; c, s = math.cos(ang), math.sin(ang)
    u, v = (X * c + Y * s) / L, (-X * s + Y * c) / w
    d = (1 - np.abs(np.clip(u * 2 - 1, -1.5, 1.5)) ** 2.6 - v * v) * w * .5
    m = smooth(-.7, .7, d)
    if m.max() <= 0: return
    side = np.where(v * (1 if c * A.LIGHT[1] - s * A.LIGHT[0] > 0 else -1) > 0, 1.13, .86)
    t = np.clip(tone + .22 * (u - .4), 0, 1)
    col = mix(mix(np.broadcast_to(DEEP, u.shape + (3,)), MID, np.clip(t * 2, 0, 1)), LIME, np.clip(t * 2 - 1, 0, 1)) * side[..., None]
    col = col + (np.exp(-(v / .14) ** 2) * .10)[..., None]
    a.put(b, mix(col, hexc("#cfe0da"), np.full(u.shape, haze, F)), m, None)
def leaf(pts, n, plen, seed, tone=.5, haze=0., alpha=1., lw=1., squash=(1., 1.), droop=.25, sh=.5):
    """pts: rachis in units; plen: longest side branch; squash: length factor of the left and right side."""
    lay = A.Art(W, H); r = np.random.default_rng(seed); P = spline(U(*pts)); N = len(P) - 1
    seg = np.hypot(*np.diff(P, axis=0).T); cum = np.r_[0, np.cumsum(seg)]; total = cum[-1]
    stem = ("#8a8a4a", "#3d4a26") if haze < .2 else ("#b3c3a8", "#8fa898")
    jobs = []
    for i in range(n):
        t = .16 + .84 * (i / (n - 1)) ** .95
        j = min(int(np.searchsorted(cum, t * total)), N - 1); x, y = P[j]; q = math.atan2(*(P[j + 1] - P[j - 1])[::-1])
        ln = plen * (.5 + .5 * math.sin(math.pi * min(1, .22 + t * .72))) * (1 - .45 * max(0, t - .72) / .28)
        for k, s in enumerate((-1, 1)):
            jobs.append((x, y, q + s * (1.28 - .62 * t ** 2) + r.normal(0, .05), ln * squash[k] * r.uniform(.93, 1.05), s, t))
    r.shuffle(jobs)
    for x, y, q, ln, s, t in jobs:
        m = max(8, int(ln / .72)); L = ln * K; pts2 = []; qx, qy, a = x, y, q
        for i in range(m + 1):
            pts2.append((qx, qy)); a += droop / m * math.cos(a) + .1 * s / m * r.normal(1, .5)
            qx += math.cos(a) * L / m; qy += math.sin(a) * L / m
        base = tone + r.normal(0, .09) + .14 * (-math.cos(q) * .5 - math.sin(q) * .6)
        for i in range(1, m + 1):
            ax, ay = pts2[i]; a = math.atan2(ay - pts2[i - 1][1], ax - pts2[i - 1][0]); z = i / m
            size = K * 1.72 * lw * (.72 + .5 * math.sin(math.pi * min(1, .15 + z * .8))) * (1 if z < .85 else .8)
            for e in (-1, 1):
                leaflet(lay, ax, ay, a + e * r.normal(1.12 - .35 * z, .06), size * r.uniform(.9, 1.1), size * .19, base + r.normal(0, .07) + e * s * .06, haze)
        tube(lay, pts2, .09 * K, .05 * K, *stem, sh=None)
    tube(lay, P, .26 * K, .09 * K, *stem, sh=None)
    if sh:
        dy, dx = int(1.1 * K), int(.8 * K)
        art.rgb *= 1 - blur(np.pad(lay.a, ((dy, 0), (dx, 0)))[:H, :W], .8 * K)[..., None] * sh * .5
    art.rgb = lay.rgb * alpha + art.rgb * (1 - lay.a * alpha)[..., None]

# ---- flowers: four clawed crinkled petals, one pale streaked standard, ten long stamens, pointed calyx
BLADE = [(0, .03), (.24, .045), (.36, .10), (.54, .29), (.72, .385), (.88, .33), (1, .17)]
def red(k):
    def f(u, v, S, r):
        c = mix(np.broadcast_to(hexc("#8e1710"), u.shape + (3,)), hexc("#dd3a1f"), smooth(.12, .55, u + S * .08))
        c = mix(c, hexc("#f7714a"), smooth(.5, 1.05, u + S * .1 + np.abs(v) * .12) * .9)
        c = mix(c, hexc("#ffab84"), smooth(.86, 1.06, np.maximum(u, np.abs(v) * .97)) * .5)
        return c * (k * (1 - .12 * smooth(0, .8, S)))[..., None]
    return f
def standard(u, v, S, r):
    c = mix(np.broadcast_to(hexc("#f2c64b"), u.shape + (3,)), hexc("#fff3dc"), smooth(.3, .62, u + S * .05))
    c = mix(c, hexc("#c92a1b"), smooth(.02, .42, S + .1 - np.abs(v) * .1) * smooth(.96, .5, u) * .85)     # red streaks
    return mix(c, hexc("#ec5a36"), smooth(.72, .97, np.maximum(np.abs(v), u) + S * .1) * .92)
def flower(x, y, L, up, seed, squash=1., sq=0., k=1.):
    """up: direction of the standard petal."""
    r = np.random.default_rng(seed); x, y, L = x * K, y * K, L * K; c, s = math.cos(sq), math.sin(sq)
    def sepal(u, v, S, r): return mix(np.broadcast_to(hexc("#6f8b35"), u.shape + (3,)), hexc("#b5532a"), smooth(.35, 1, u + S * .1)) * k
    for i in range(5): petal(art, x, y, up + (i + .5) * math.tau / 5 + r.normal(0, .05), L * .56, [(0, .12), (.3, .17), (.7, .11), (1, .02)], sepal, seed * 9 + i, 0, squash, sq, cup=-.06, sh=SH(.25, .35))
    for i in (2, 3, 1, 4, 0):
        p = [(a, b * r.uniform(.94, 1.08)) for a, b in BLADE]
        petal(art, x, y, up + i * math.tau / 5 + r.normal(0, .07), L * (r.uniform(.94, 1.06) if i else .98), p, red(k * r.uniform(.93, 1.05)) if i else standard, seed * 9 + 5 + i, r.normal(0, .1), squash, sq,
              pleat=.008, ruffle=.2, cup=.05 * r.uniform(.4, 1.3), grain=.003, relief=.62, edge=1.5, sh=SH(.5, .5))
    for i in range(10):                                                # stamens sweep down and curl up
        a = up + math.pi + (i - 4.5) * .2 + r.normal(0, .05); q = L * r.uniform(.5, .66); b = r.normal(.12, .1) * (1 if i > 4 else -1)
        pts = []
        for t in np.linspace(0, 1, 9):
            d = a - b * 2.4 * t; X, Y = math.cos(d) * q * t, math.sin(d) * q * t
            X, Y = X * c + Y * s, (-X * s + Y * c) * squash; pts.append((x + X * c - Y * s, y + X * s + Y * c))
        tube(art, pts, .15 * K, .09 * K, "#ff8f66", "#9c1a12", sh=SH(.22, .4))
        ex, ey = pts[-1]; d = a - b * 2.4 + 1.3
        tube(art, [(ex - math.cos(d) * .42 * K, ey - math.sin(d) * .42 * K), (ex + math.cos(d) * .42 * K, ey + math.sin(d) * .42 * K)], .24 * K, .2 * K, "#8a4a24", "#3a150c", sh=SH(.15, .35))
    tube(art, [(x, y), (x + .1, y + .1)], .5 * K, .5 * K, "#c8d06a", "#7a6a22", sh=None)
def bud(x0, y0, x, y, R, seed, open_=0.):
    """Bud on its stalk: round, green, splitting along red seams."""
    a = math.atan2(y - y0, x - x0); m = ((x0 + x) / 2 + R * .3 * math.sin(a), (y0 + y) / 2 - R * .2)
    tube(art, spline(U((x0, y0), m, (x, y)), 14), .2 * K, .3 * K, "#9aa24e", "#465024", sh=SH(.25, .3))
    X, Y = x * K, y * K; L = R * 2.3 * K
    if open_: 
        for i, t in enumerate((-.25, .22, 0)): petal(art, X, Y, a + t, L * (1.25 + .15 * open_), [(0, .1), (.5, .22), (.85, .2), (1, .1)], red(.95), seed + i, pleat=.02, ruffle=.15, cup=-.1, sh=SH(.2, .4))
    def skin(u, v, S, r):
        c = mix(np.broadcast_to(hexc("#7f9a3d"), u.shape + (3,)), hexc("#b9a548"), smooth(.3, 1, u))
        return mix(c, hexc("#b8381f"), np.maximum(smooth(.78, 1, np.abs(v)), np.exp(-((np.abs(v) - .3) / .07) ** 2)) * smooth(.1, .6, u) * .85)
    petal(art, X, Y, a, L * (.85 if open_ else 1), [(0, .1), (.2, .28), (.55, .42), (.85, .3), (1, .05)], skin, seed + 7, cup=-.16, grain=.001, sh=SH(.3, .4))
def twig(pts, r0, r1, seed): tube(art, spline(U(*pts)), r0 * K, r1 * K, "#a58a6c", "#3b2a20", flat=.45, seed=seed, sh=SH(.6, .3))

# ---- the ring
def ring(cx, cy, R, w):
    b = art.box((cx - R - 2) * K, (cy - R - 2) * K, (cx + R + 2) * K, (cy + R + 2) * K)
    X, Y = b[4] / K - cx, b[5] / K - cy; d = np.hypot(X, Y); th = np.arctan2(Y, X); q = (d - R + w / 2) / (w / 2)   # -1 inner .. 1 outer
    nr = np.clip(q * .97, -1, 1); nz = np.sqrt(1 - nr * nr)           # half-round band, mirrored surroundings
    rx, ry = 2 * nz * nr * np.cos(th), 2 * nz * nr * np.sin(th)
    up = -ry * .8 - rx * .55
    e = .54 + .36 * up + .9 * np.exp(-((rx + .50) ** 2 + (ry + .62) ** 2) / .22) + .45 * np.exp(-((rx - .72) ** 2 + (ry - .45) ** 2) / .05)
    e = e - .34 * np.exp(-((up + .18) / .13) ** 2) + .10 * np.sin(th * 2 + 1.0) + .05 * np.sin(th * 5) + .22 * np.exp(-((nr - .12) / .2) ** 2) * (.5 + .5 * np.cos(th + 2.2))
    bead = .5 + .5 * np.cos(th * 150)                                 # fine milgrain on both rims
    e = np.where(np.abs(q) > .80, e * (.55 + .7 * bead), e) - .35 * np.exp(-((np.abs(q) - .79) / .05) ** 2)
    c = mix(np.broadcast_to(hexc("#5a3510"), X.shape + (3,)), hexc("#cf9a3e"), smooth(0, .55, e)); c = mix(c, hexc("#fff0c4"), smooth(.55, 1.2, e))
    art.put(b, c, smooth(1.05, .95, np.abs(q)), SH(.7, .42))

def scene():
    art.rgb[:] = paper(); art.a[:] = 1
    # far leaves, pale
    leaf([(108, 2), (92, 22), (84, 44), (82, 66)], 15, 13, 1, .55, .62, .8, squash=(.9, 1), sh=0)
    leaf([(64, -4), (48, 3), (30, 4), (10, -1)], 14, 10, 2, .55, .62, .75, sh=0)
    leaf([(-6, 196), (4, 176), (8, 158), (5, 138)], 15, 11, 3, .5, .6, .75, sh=0)
    leaf([(20, 204), (46, 198), (70, 198), (94, 203)], 15, 8, 4, .5, .55, .75, sh=0)
    # top right
    leaf([(78, 10), (92, 26), (97, 46), (95, 70)], 17, 12, 5, .42, squash=(1, .9), droop=.3)
    leaf([(74, 9), (58, 7), (44, 3), (33, -4)], 13, 10, 6, .5, droop=.35)
    twig([(106, -3), (90, 6), (72, 11), (50, 10.5), (36, 12), (24, 10.5), (13, 13)], 1.25, .32, 1)
    twig([(80, 9), (74, 19), (70, 27)], .7, .4, 2); twig([(90, 6), (92, 20), (88, 34)], .7, .35, 3)
    leaf([(70, 22), (64, 31), (62, 41), (64, 53)], 13, 8.5, 7, .62, lw=.95, droop=.3)
    for q in ((24, 10.5, 16, 17.5, 1.2, 61), (17, 12, 8, 15.5, 1.05, 62), (13, 13, 5, 9, .9, 63), (50, 10.5, 47, 19, 1.5, 64), (46, 10.5, 41, 17.5, 1.2, 65), (88, 34, 82, 43, 1.5, 66), (88, 34, 90, 45, 1.4, 67), (88, 34, 76, 40, 1.2, 68)): bud(*q)
    bud(54, 10.5, 54, 20, 1.6, 71, .8)
    flower(93, 27, 13, -1.0, 11, .72, .6, .9); flower(66, 24, 12.5, -2.2, 12, .78, -.5, .94); flower(83, 11, 14.5, -1.5, 13, .9, .2)
    flower(79, 30, 11.5, -1.9, 14, .84, .9, 1.02)
    # bottom left
    leaf([(12, 184), (20, 175), (27, 170.5), (35, 171)], 12, 6.8, 8, .55, droop=.3)
    leaf([(8, 188), (30, 194), (48, 200), (64, 208)], 15, 9, 9, .4, droop=.25)
    leaf([(6, 178), (8, 164), (14, 152), (24, 145)], 14, 8.5, 10, .6, droop=.3)
    twig([(-6, 204), (4, 190), (12, 178), (16, 164), (15, 154)], 1.2, .32, 4); twig([(6, 187), (20, 184), (32, 181)], .6, .3, 5)
    for q in ((15, 155, 9, 147.5, 1.3, 81), (15, 155, 15, 145, 1.1, 82), (15.5, 158, 22, 151, 1.3, 83), (32, 181, 37.5, 181, 1.25, 84), (31, 181, 36, 187.5, 1.2, 85)): bud(*q)
    flower(9, 168, 11.5, -1.9, 21, .8, -.3, .95); flower(28, 186, 12, -.7, 22, .76, .5, .94); flower(13, 186, 14.5, -1.3, 23, .92, .3)
    # ring on a silk thread
    ring(27, 38, 19, 2.5)
    for q in (-.45, .45): tube(art, spline(U((27 + q, 11), (27 + q * 1.5, 15), (27 + q * .8, 21.6))), .17 * K, .17 * K, "#e4573a", "#8c1d14", twist=.35 * K, sh=SH(.35, .35))
    for y in (10.3, 11.1, 11.9): tube(art, spline(U((26.1, y + .5), (27, y + .9), (27.9, y + .3))), .3 * K, .3 * K, "#e4573a", "#8c1d14", sh=SH(.15, .3))
    tube(art, spline(U((26.4, 19.2), (27, 21.9), (27.6, 19.2))), .24 * K, .24 * K, "#e4573a", "#8c1d14", sh=SH(.2, .3))

if __name__ == "__main__":
    scene()
    im = Image.fromarray((np.clip(art.rgb, 0, 1) * 255 + .5).astype(np.uint8))
    if len(sys.argv) > 2: im.save(sys.argv[2])
    if K >= 12:
        im.resize((1200, 2400), Image.LANCZOS).save(OUT, "WEBP", quality=84, method=6)
        print(OUT.name, round(OUT.stat().st_size / 1024), "KB")
