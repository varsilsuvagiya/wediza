"""Surajmukhi: a cane swing among tall sunflowers at dusk. python bs-surajmukhi.py [scale=1.25]"""
import importlib.util, math, sys, pathlib
import numpy as np
here = pathlib.Path(__file__).parent
sp = importlib.util.spec_from_file_location("kit", here / "bs-jamun.kit.py"); K = importlib.util.module_from_spec(sp); sp.loader.exec_module(K)
S = float(sys.argv[1]) if len(sys.argv) > 1 else 1.25
OUT = here.parents[2] / "public/templates/babycard/bs-surajmukhi"
R = np.random.default_rng(17)
C = K.Canvas(s=S, bg="#2e2119")
X, Y = C.grid()

# ---- dusk: the last light lies along the field, behind the flowers
n = K.noise(C.h, C.w, 620 * S, 1, 5); f = K.noise(C.h, C.w, 6 * S, 2, 2)
st = [0, 600, 1300, 1640, 1790, 1870, 2160]
cs = np.array([K.rgb(h) for h in ("#1d1513", "#291d18", "#35231a", "#57331b", "#a25a1f", "#d98a2e", "#5a3216")])
yy = Y + (n - .5) * 190
C.c = np.stack([np.interp(yy, st, cs[:, i]) for i in range(3)], -1).astype(np.float32)
C.c += K.rgb("#f0a23a") * (np.exp(-(((X - 700) / 380) ** 2 + ((Y - 1850) / 130) ** 2)) * .34)[..., None]
C.c *= (1 + .05 * (f - .5))[..., None]
# far flowers, out of focus
for _ in range(120):
    x, y, r = R.uniform(-20, 1100), R.normal(1880, 42), R.uniform(12, 30)
    g = C.win(x - r * 2, y - r * 2, x + r * 2, y + r * 2)
    if g:
        a = K.ss(r * 1.5, r * .5, np.hypot(g[1] - x, g[2] - y)) * .55
        C.over(g[0], K.rgb(["#8a5a1a", "#c4801f", "#3d3a1c", "#a5691a"][R.integers(4)]) * np.ones(a.shape + (3,), np.float32), a)
m = K.ss(1850, 2000, Y + 40 * (n - .5))[..., None] * .8
C.c = (C.c * (1 - m) + K.rgb("#1d1a10") * m).astype(np.float32)


def leaf(x, y, L, a, lit=.8):
    g0, g1 = [("#26381b", "#7f9a4e"), ("#2c401e", "#6d8a42")][R.integers(2)]
    C.petal(x, y, L, L * .7, a, g0, g1, p=.42, q=.95, bend=R.uniform(-.14, .14), cup=.55, curl=.7, rib=.55, veins=7, vein=.2, ao=.4, gloss=.06, lit=lit, trans=.08, shadow=(10, 16, 18, .4), seed=int(R.integers(999)))


def stem(pts, r, lit=.75, leaves=()):
    c = K.spline(pts)
    C.tube(c, np.linspace(r, r * .72, len(c)), "#62793a", gloss=.05, lit=lit, shadow=(10, 12, 14, .4), seed=int(R.integers(99)))
    for t, L, a in leaves:
        i = int(t * (len(c) - 1)); leaf(c[i][0], c[i][1], L, a, lit)


def sunflower(x, y, r, tilt=.12, lit=1.):
    turn = R.uniform(0, 360)
    for i in range(15):
        an = turn + i * 24 + 9
        C.petal(x, y, r * .98, r * .3, an, "#33481f", "#7f9a4e", p=.6, q=.7, cup=.5, lit=lit * .75, shadow=(6, 9, 10, .3), seed=i)
    for ring, (k, cnt) in enumerate(((1.06, 23), (1., 21), (.86, 19))):
        for i in range(cnt):
            an = turn + ring * 8 + 360 * i / cnt + R.normal(0, 3)
            fl = 1 - tilt * abs(math.sin(math.radians(an)))
            ca, sa = math.cos(math.radians(an)), math.sin(math.radians(an))
            L = r * (k * R.uniform(.9, 1.06) - .3) * fl
            C.petal(x + ca * r * .3 * fl, y + sa * r * .3 * fl, L, r * R.uniform(.2, .27), an, "#b5610f", "#f7bd24", edge="#ffdc62", p=.5, q=.62, bend=R.uniform(-.13, .13), cup=R.uniform(-.8, .6), curl=R.uniform(-.9, .5),
                    vein=.13, ao=.55, lit=lit * (.9 + .07 * ring), trans=.22, lip=.12, shadow=(r * .02, r * .035, r * .05, .36), seed=int(R.integers(999)))
    D = r * .46
    C.ball(x, y, D, D * (1 - tilt), 0, "#3a2110", gloss=.04, shadow=(3, 5, 9, .5), lit=lit)
    N = int(150 + r * 2)
    for i in range(N, 0, -1):                                   # the seed spiral
        q = math.sqrt(i / N); an = i * 2.399963
        px, py = x + math.cos(an) * D * .97 * q, y + math.sin(an) * D * .97 * q * (1 - tilt) - (1 - q * q) * r * .05
        c = "#d48a1e" if q > .84 else "#8a4c14" if q > .68 else "#4f2c14" if q > .34 else "#7c6a26"
        C.ball(px, py, D * .058, D * .058, 0, K.rgb(c) * R.uniform(.8, 1.2), gloss=.22, pw=12, shadow=(1, 1.6, 2, .4), lit=lit, seed=i)


def pillow(cx, cy, w, h, a, c, e=3.2, print_=None, pipe=None):
    """A stuffed cushion: square with pulled-in sides, creased towards its corners, piped along the seam."""
    g = C.win(cx - w - 40, cy - w - 40, cx + w + 40, cy + w + 40)
    sl, x, y = g
    ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))

    def shape(x, y):
        u, v = ((x - cx) * ca + (y - cy) * sa) / w, (-(x - cx) * sa + (y - cy) * ca) / h
        u2, v2 = u * (1 + .07 * (1 - np.clip(v * v, 0, 1))), v * (1 + .09 * (1 - np.clip(u * u, 0, 1)))
        return u, v, (np.abs(u2) ** e + np.abs(v2) ** e) ** (1 / e)
    _, _, q = shape(x - 7, y - 12)
    C.c[sl] *= (1 - .5 * K.ss(1.16, .8, q))[..., None]
    u, v, q = shape(x, y)
    z = np.sqrt(np.clip(1 - q ** 2.4, 0, 1)) * h * .62
    ang = np.arctan2(np.abs(v), np.abs(u))
    z = z + np.cos(ang * 22) * 1.7 * K.ss(.45, .95, q) * K.ss(1.02, .9, q) + 2.5 * K.grain_(C, sl)
    gy, gx = np.gradient(z, 1 / S)
    k = 1 / np.sqrt(1 + gx * gx + gy * gy)
    d = np.clip((-gx * K.LIGHT[0] - gy * K.LIGHT[1] + K.LIGHT[2]) * k, 0, 1)
    o = np.ones(x.shape + (3,), np.float32) * K.rgb(c)
    if print_:
        row = np.floor(v * h / 23); pu, pv = ((u * w + 13 * (row % 2)) / 26) % 1 - .5, (v * h / 23) % 1 - .5
        r, t = np.hypot(pu * 26, pv * 23), np.arctan2(pv, pu)
        m = K.ss(1.2, 0, r - 7.5 * np.abs(np.cos(t * 2.5)) ** .5) * K.ss(.9, .8, q)
        o = o * (1 - m[..., None]) + K.rgb(print_) * m[..., None]
    o = o * ((.34 + .92 * d) * (1 + .05 * np.sin(x * 2.2) * np.sin(y * 2.2)))[..., None] ** np.array([.85, 1.05, 1.15], np.float32)
    if pipe:
        m = K.ss(.05, .02, np.abs(q - .955))[..., None]
        o = o * (1 - m) + K.rgb(pipe) * (.5 + .6 * d)[..., None] * m
    C.over(sl, np.clip(o, 0, 1).astype(np.float32), np.clip((1 - q) * h * S, 0, 1).astype(np.float32))


K.grain_ = lambda c, sl: c.grain[np.mgrid[sl][0] % 1024, np.mgrid[sl][1] % 1024]

# ---- the swing
CX, SY = 720, 462


def arc(rx, ry, a0, a1, cx=CX, cy=SY, k=60):
    t = np.radians(np.linspace(a0, a1, k))
    return np.stack([cx + np.cos(t) * rx, cy + np.sin(t) * ry], 1)


CANE, DARK = "#c9853a", "#9a5f26"
ropes = [((CX + sx * 168, SY - 172), (CX + sx * 112, -20)) for sx in (-1, 1)]
for p0, p1 in ropes:                                              # ropes to the branch above the card
    C.tube([p0, p1], 6.5, "#d9b98a", wrap=9, shadow=(0, 0, 1, 0), gloss=.1)
# back: an arch with a fan of spindles and a woven belt
for i, t in enumerate(np.linspace(-1, 1, 15)):
    a = math.radians(-90 + t * 76)
    top = (CX + math.cos(a) * 204, SY - 40 + math.sin(a) * 226)
    C.tube(K.spline([(CX + t * 150, SY - 22), (CX + t * 178, SY - 110), top], 10), 4.2, CANE, lit=.78, shadow=(5, 7, 6, .3), seed=i)
for h, w in ((94, 190), (106, 192), (118, 194)):
    C.tube(K.spline([(CX - w, SY - h + 16), (CX, SY - h - 14), (CX + w, SY - h + 16)], 20), 4.6, DARK, wrap=8, lit=.95, shadow=(4, 6, 5, .35))
C.tube(np.vstack([[(CX - 212, SY)], arc(208, 232, 180, 360, CX, SY - 36), [(CX + 212, SY)]]), 11, CANE, wrap=13, shadow=(6, 9, 9, .4))
# seat: woven disc, then the cushion, then the front rail with its basket skirt
g = C.win(CX - 260, SY - 80, CX + 260, SY + 170); sl, x, y = g
q = np.hypot((x - CX) / 226, (y - SY) / 54)
we = .55 + .45 * np.abs(np.sin((x - CX) / 9) * np.sin((y - SY) / 4.2))
C.over(sl, (K.rgb("#7a4a1e") * we[..., None]).astype(np.float32), K.ss(1.01, .98, q))
th = np.arcsin(np.clip((x - CX) / 226, -1, 1)); yb = SY + np.cos(th) * 54
h = (y - yb) / (62 * (.55 + .45 * np.cos(th)))
row = np.floor(h * 6); u = th * 15 + (row % 2) * .5
over = np.abs(((u) % 1) - .5) * 2
w = (.35 + .65 * np.sqrt(np.clip(1 - over ** 2, 0, 1))) * (.5 + .5 * np.sin(np.clip((h * 6) % 1, 0, 1) * math.pi))
sk = K.rgb("#d08f45") * (w * (.5 + .6 * np.cos(th + .5).clip(0, 1)) * (1.05 - .35 * h))[..., None]
C.over(sl, np.clip(sk, 0, 1).astype(np.float32), ((h > 0) & (h < 1) & (np.abs(x - CX) < 225)).astype(np.float32))
pillow(CX, SY - 8, 205, 42, 0, "#ead6ae", 2.6, pipe="#b5482e")
pillow(CX + 82, SY - 76, 62, 56, 10, "#d99a2b", 3.4, pipe="#f3d28a")
pillow(CX - 66, SY - 86, 72, 66, -9, "#b5482e", 3.4, print_="#f4cf78", pipe="#f4cf78")
C.tube(arc(228, 55, -4, 184), 9.5, CANE, wrap=12, shadow=(3, 8, 8, .45))
C.tube(arc(206, 52, 14, 166, CX, SY + 62), 8, CANE, wrap=12, shadow=(4, 9, 10, .4))
for sx in (-1, 1):                                                # the rope is bound around the arch
    for k in range(5):
        px, py = CX + sx * (176 - k * 5), SY - 154 - k * 7
        C.tube([(px - 13, py - sx * 9), (px + 13, py + sx * 9)], 5, "#d9b98a", shadow=(2, 3, 3, .35), seed=k)
# a small marigold-yellow tassel under each end
for sx in (-1, 1):
    bx, by = CX + sx * 170, SY + 96
    C.tube([(bx, by), (bx, by + 26)], 2, "#d9b98a")
    for k in range(9):
        C.petal(bx + (k - 4) * 1.4, by + 26, 46, 7, 90 - (k - 4) * 4, "#b5482e", "#e9a13a", p=.4, q=.3, ao=.2, shadow=(2, 3, 4, .2), seed=k)
C.ball(CX - 170, SY + 124, 8, 8, 0, "#f4b41a", gloss=.3); C.ball(CX + 170, SY + 124, 8, 8, 0, "#f4b41a", gloss=.3)

# ---- sunflowers: two tall ones on the left, a bank of heads below
stem([(150, 2170), (120, 1500), (190, 900), (168, 420)], 15, .62, [(.3, 200, 200), (.42, 190, -20), (.6, 190, 205), (.7, 176, -28), (.84, 150, 196)])
stem([(40, 2170), (70, 1700), (30, 1300), (62, 1010)], 14, .66, [(.4, 190, -30), (.62, 160, 10)])
sunflower(166, 376, 152, .1, .92)
sunflower(70, 1000, 128, .14, .88)
stem([(1010, 2170), (1030, 1900), (1000, 1700)], 13, .6, [(.4, 180, 200), (.5, 150, -30)])
for x, y, L, a in [(300, 1900, 220, -100), (480, 1960, 220, -60), (640, 1980, 210, -120), (820, 1960, 220, -75), (200, 1820, 200, -50), (930, 1900, 200, -140), (60, 1830, 210, -80), (1060, 1930, 200, -100), (380, 1830, 170, -45)]:
    stem([(x, 2170), (x, y)], 13, .55); leaf(x, y + 40, L, a, .66)
for x, y, r, t, l in [(1006, 1800, 112, .2, .88), (236, 1740, 124, .16, .92), (640, 1842, 112, .24, .9), (446, 1900, 146, .16, .98), (850, 1930, 158, .14, 1.), (84, 1950, 164, .12, .98), (1066, 2060, 130, .15, .95), (286, 2080, 150, .1, 1.02), (620, 2096, 158, .1, 1.02)]:
    sunflower(x, y, r, t, l)
# Evening haze low down keeps the flowers in the picture's light.
C.c += K.rgb("#c9702a") * (.05 * K.ss(1500, 1900, Y))[..., None]
C.c *= (1 - .3 * K.ss(1980, 2200, Y))[..., None]
C.image((1080, 2160)).save(OUT / "dusk.webp", quality=84, method=6)
