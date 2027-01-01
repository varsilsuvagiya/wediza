"""Gulkand: rose petals drift down into a chased silver bowl on pale stone. python bs-gulkand.py [scale=1.5]"""
import importlib.util, math, sys, pathlib
import numpy as np
here = pathlib.Path(__file__).parent
sp = importlib.util.spec_from_file_location("kit", here / "bs-jamun.kit.py"); K = importlib.util.module_from_spec(sp); sp.loader.exec_module(K)
S = float(sys.argv[1]) if len(sys.argv) > 1 else 1.5
OUT = here.parents[2] / "public/templates/babycard/bs-gulkand"
R = np.random.default_rng(11)
C = K.Canvas(s=S, bg="#fdf1f1")
X, Y = C.grid()

# A pale plaster wall and a stone ledge; the light falls from the upper left.
n = K.noise(C.h, C.w, 420 * S, 1, 5); f = K.noise(C.h, C.w, 9 * S, 2, 3)
C.c *= (1 - .05 * (n - .5) - .03 * (f - .5))[..., None]
C.c *= 1 - (K.ss(300, 1500, np.hypot(X - 200, Y - 500)) * .07)[..., None] * np.array([.4, 1, .85], np.float32)
LEDGE = 2030
m = K.ss(LEDGE - 2, LEDGE + 2, Y)[..., None]
st = K.rgb("#ecd3d1") * (1.03 - .16 * K.ss(LEDGE, 2160, Y) + .07 * (n - .5) + .06 * (f - .5))[..., None]
C.c = C.c * (1 - m) + st * m
C.c *= (1 - .1 * np.exp(-np.abs(Y - LEDGE) / 26))[..., None]

CX, RIM, RX, RY = 540, 1782, 352, 84      # rim ellipse
# Cast shadow of the bowl on ledge and wall.
sh = np.exp(-(((X - CX - 130) / 400) ** 2 + ((Y - 2120) / 40) ** 2) ** 1.4)
sh2 = np.exp(-(((X - CX - 170) / 380) ** 2 + ((Y - 1930) / 220) ** 2) ** 2) * (Y < LEDGE)
C.c *= (1 - .42 * sh - .12 * sh2)[..., None] ** np.array([.8, 1.15, 1.05], np.float32)

PINKS = [("#9c2f4b", "#d9627f"), ("#b23e5c", "#e98ba2"), ("#c75a74", "#f3b3c1"), ("#a63551", "#e0708b"), ("#d77d92", "#fbd3da")]


def petal(x, y, L, a, *, sh=(8, 13, 14, .28), lit=1., alpha=1.):
    b, t = PINKS[R.integers(len(PINKS))]
    C.petal(x, y, L, L * R.uniform(.8, 1.06), a, b, t, edge=K.rgb(t) * .45 + .55, p=.62, q=R.uniform(.3, .42), bend=R.uniform(-.16, .16), cup=R.choice([-1, 1]) * R.uniform(.35, .85),
            curl=R.uniform(-.9, .9), vein=.06, ao=.2, gloss=.08, notch=R.uniform(.03, .11), lip=R.uniform(.25, .8), pw=14, shadow=sh, seed=int(R.integers(999)), lit=lit * 1.02, trans=.25, alpha=alpha)


def silver(nx, ny, nz, e):
    """Polished silver in a pink room: sky above, ledge below, a dark horizon between them."""
    u = np.clip(.5 - .5 * ny - .12 * nx + e, 0, 1)
    p = [0, .16, .3, .42, .5, .58, .7, .84, 1]
    c = np.array([K.rgb(h) for h in ("#8d7f83", "#cbb9ba", "#f0dfdd", "#a08f94", "#5d5258", "#a79ca1", "#e9e4e6", "#ffffff", "#d9d3d6")])
    o = np.stack([np.interp(u, p, c[:, i]) for i in range(3)], -1)
    o = o * (.86 + .3 * np.clip(-nx * .8 + nz * .5, -.3, 1))[..., None]
    return o.astype(np.float32)


# Inside of the bowl.
q = ((X - CX) / RX) ** 2 + ((Y - RIM) / RY) ** 2
ins = K.ss(1.01, .99, q)
ic = silver((CX - X) / RX, -(Y - RIM) / RY * .6, .5, (n - .5) * .3) * (.45 + .3 * K.ss(RIM - RY, RIM + RY, Y))[..., None]
C.c = C.c * (1 - ins[..., None]) + ic * ins[..., None]

# The heap: back petals first, a low dome above the rim.
P = []
for i in range(190):
    r, th = math.sqrt(R.random()) * .97, R.uniform(0, 2 * math.pi)
    hx, hy = math.cos(th) * r, math.sin(th) * r
    P.append((CX + hx * RX * .93, RIM + hy * RY * .98 - (1 - r * r) * 128 + 4, hy, r))
for x, y, hy, r in sorted(P, key=lambda p: p[2]):
    L = R.uniform(78, 118); a = R.uniform(0, 360)
    petal(x - math.cos(math.radians(a)) * L / 2, y - math.sin(math.radians(a)) * L / 2, L, a, sh=(5, 9, 12, .4), lit=.86 + .2 * (1 - r) + .06 * hy)

# The outside: a lathe profile with beading, chased leaves and a foot.
prof = np.array([(0, 352), (10, 360), (20, 352), (34, 340), (80, 334), (140, 306), (200, 246), (240, 176), (262, 120), (280, 96), (300, 104), (318, 138), (334, 150), (348, 150)], np.float32)
yy = np.linspace(0, 348, 700); rr = K.blur(np.interp(yy, prof[:, 0], prof[:, 1])[:, None].repeat(3, 1).astype(np.float32), 5)[:, 1]
dr = np.gradient(rr, yy)
# For a screen pixel the surface ring is found by following the front arc: y = RIM + h + sag(r) * sqrt(1 - x^2/r^2).
x = (X - CX)
h = Y - RIM
for _ in range(14):
    rh = np.interp(h, yy, rr)
    c = np.sqrt(np.clip(1 - (x / rh) ** 2, 0, 1))
    h = .5 * h + .5 * (Y - RIM - rh * (RY / RX) * c)
rh = np.interp(h, yy, rr); c = np.sqrt(np.clip(1 - (x / rh) ** 2, 0, 1))
body = (h > 0) & (h < 346) & (np.abs(x) < rh)
al = (np.clip((rh - np.abs(x)) * S, 0, 1) * np.clip(h * S, 0, 1) * np.clip((346 - h) * S, 0, 1)).astype(np.float32)
th = np.arcsin(np.clip(x / rh, -1, 1)); slope = np.interp(h, yy, dr)
bump = np.zeros_like(X)
band = K.ss(70, 84, h) * K.ss(214, 200, h)               # a belt of leaves
t = (h - 74) / 136; cell = (th * 24 / math.pi) % 1 - .5   # 24 upright leaves in half a turn
w = .47 * np.sin(np.clip(t, 0, 1) * math.pi) ** .7 * (1 - .35 * t)
leaf = K.ss(0, .1, w - np.abs(cell))
bump += band * (leaf * (1.9 - 1.2 * np.exp(-(cell / .035) ** 2)) + leaf * .35 * np.cos((t * 9 - np.abs(cell) * 8) * 6.28))
bead = np.hypot(((th * 64 / math.pi) % 1 - .5) * 2, (h - 53) / 8)
bump += 3.2 * np.sqrt(np.clip(1 - bead ** 2, 0, 1))
bead = np.hypot(((th * 64 / math.pi) % 1 - .5) * 2, (h - 224) / 6)
bump += 2.4 * np.sqrt(np.clip(1 - bead ** 2, 0, 1))
bump += 1.2 * np.sin(np.clip((h - 318) / 7, 0, 4) * 3.14)
bump *= K.ss(.12, .5, c)
by, bx = np.gradient(bump * 3.2, 1 / S)
nx = np.sin(th) - bx * .9; ny = -slope * .75 + c * .24 - by * .9; nz = np.cos(th) * .9
k = 1 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-6)
sc = silver(nx * k, ny * k, nz * k, (K.noise(C.h, C.w, 70 * S, 6, 3) - .5) * .16)
pink = K.ss(60, 0, h) * .0 + .16 * np.clip(ny * k, 0, 1)
sc = sc * (1 - pink[..., None]) + K.rgb("#e2a3ae") * pink[..., None]
sc *= (.72 + .28 * np.cos(th - -.5).clip(0, 1))[..., None] * (1 - .25 * K.ss(.0, .5, .5 - leaf) * band)[..., None]
hl = np.clip(nx * k * K.HALF[0] + ny * k * K.HALF[1] + nz * k * K.HALF[2], 0, 1) ** 60
sc += (hl * .6)[..., None]
C.c = np.where(body[..., None], C.c * (1 - al[..., None]) + np.clip(sc, 0, 1) * al[..., None], C.c).astype(np.float32)
# Polished lip over the heap.
ths = np.linspace(0, math.pi, 90)
C.tube(np.stack([CX + np.cos(ths) * (RX + 3), RIM + 3 + np.sin(ths) * RY], 1), 6, "#d9d2d6", gloss=.8, shadow=(2, 5, 7, .25), pw=18)

# A few petals on the ledge and over the lip.
for x0, y0, L, a in [(70, 2096, 118, -18), (196, 2122, 92, 14), (872, 2110, 122, 196), (1010, 2068, 104, 166), (950, 2136, 84, 6)]:
    petal(x0, y0, L, a, sh=(9, 12, 12, .4))
for x0, y0, L, a in [(310, 1816, 118, 62), (722, 1814, 104, 100)]:
    petal(x0, y0, L, a, sh=(6, 12, 10, .45))

# The fall: dense by the right edge above the bowl, thinner upwards; the left and the middle stay open for the text.
fall = [(1010, 90, 128, 120), (870, 40, 100, 30), (1040, 300, 112, 200), (930, 220, 92, 75), (1000, 480, 134, 150), (1060, 660, 96, 100), (965, 780, 84, 40), (1030, 900, 120, 170),
        (985, 1090, 102, 95), (1055, 1230, 118, 205), (930, 1290, 110, 60), (1000, 1430, 128, 140), (870, 1560, 104, 20), (740, 1606, 92, 110), (960, 1690, 90, 170), (760, 70, 64, 140),
        (400, 1600, 76, 200), (60, 60, 92, 50), (160, 20, 70, 110), (30, 230, 64, 80), (1040, 1790, 96, 80), (34, 1660, 88, 20), (140, 1770, 76, 120)]
for x0, y0, L, a in fall:
    petal(x0, y0, L, a + R.normal(0, 12), sh=(26, 42, 34, .13))
C.image((1080, 2160)).save(OUT / "bowl.webp", quality=86, method=6)
