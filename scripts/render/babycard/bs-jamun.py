"""Jamun: burgundy silk in soft folds with gold-leaf jamun branches and glossy fruit. python bs-jamun.py [scale=1.5]"""
import importlib.util, math, sys, pathlib
import numpy as np
here = pathlib.Path(__file__).parent
sp = importlib.util.spec_from_file_location("kit", here / "bs-jamun.kit.py"); K = importlib.util.module_from_spec(sp); sp.loader.exec_module(K)
S = float(sys.argv[1]) if len(sys.argv) > 1 else 1.5
OUT = here.parents[2] / "public/templates/babycard/bs-jamun"
R = np.random.default_rng(6)
C = K.Canvas(s=S, bg="#4a0e1f")
X, Y = C.grid()

# Silk: long diagonal folds that bunch in the lower right corner; the sheen follows the slope.
w = (K.noise(C.h, C.w, 1300 * S, 2, 2) - .5) * 620
u = X * .86 - Y * .5 + w
v = X * .5 + Y * .86
near = .42 + .58 * K.ss(500, 2100, X * .5 + Y)  # folds are deep low down, quiet behind the text
k = K.noise(C.h, C.w, 520 * S, 8, 2)
ph = u / 44 + np.sin(v / 380 + k * 3) * 1.1
H = (1 - np.abs(np.sin(ph / 2)) ** 1.5) * 52 * near * K.ss(.1, .6, k) + np.sin(u / 21 + 6 * k) * 4.5 * near * k + np.sin(v / 190 + k * 5) * 16
gy, gx = np.gradient(H, 1 / S)
nz = 1 / np.sqrt(1 + gx * gx + gy * gy); nx, ny = -gx * nz, -gy * nz
d = nx * K.LIGHT[0] + ny * K.LIGHT[1] + nz * K.LIGHT[2]
sheen = np.exp(-((d - .84) / .085) ** 2)
weave = (np.sin(X * 2.1) * np.sin(Y * 2.1)) * .5 + (K.noise(C.h, C.w, 5 * S, 9, 2) - .5)
base = K.rgb("#3a0a18") * (.45 + .9 * np.clip(d, 0, 1))[..., None]
C.c = base + K.rgb("#8f2a45") * (sheen * (.13 + .03 * near))[..., None] + K.rgb("#d98a86") * (sheen ** 5 * .05 * near)[..., None]
C.c *= (1 + weave * .045)[..., None]
C.c *= (1 - .38 * K.ss(500, 1350, np.hypot(X - 480, (Y - 980) * .75)))[..., None]
C.c = np.clip(C.c, 0, 1).astype(np.float32)


def leaf(x, y, a, L, metal=True):
    a += R.normal(0, 5)
    C.petal(x, y, L, L * .36, a, "#000", "#000", p=.62, q=.95, bend=R.uniform(-.13, .13), cup=.55 * R.choice([-1, 1]), curl=R.uniform(-.5, .5), rib=.5,
            veins=int(8 + L / 40), vein=.13, ao=.3, metal=metal, seed=int(R.integers(999)), shadow=(9, 15, 15, .5))
    ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))


def fruit(x, y, r, a):
    a += R.normal(0, 9)
    C.ball(x, y, r * 1.28, r, a, K.rgb("#4b1546") * R.uniform(.75, 1.15), gloss=.85, pw=70, rim="#b0426a", bloom=.1, seed=int(R.integers(999)), shadow=(10, 16, 16, .55))
    ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
    # The little crown at the free end of a jamun, in gold.
    ex, ey = x + ca * r * 1.13, y + sa * r * 1.13
    for k in range(5):
        C.petal(ex - ca * 2, ey - sa * 2, r * .3, r * .22, a + (k - 2) * 42, "#000", "#000", metal=True, ao=.1, seed=k, shadow=(1, 2, 2, .3))


def bunch(x, y, a, n=8, r=27, size=1.):
    """A hanging cluster: gold stalks first, then fruit from back to front."""
    ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
    L = 190 * size
    C.tube(K.spline([(x, y), (x + ca * L * .5 + sa * 8, y + sa * L * .5), (x + ca * L, y + sa * L)]), 3.4, "#000", metal=True)
    it = []
    for i in range(n):
        t = .22 + .7 * i / (n - 1)
        side = (-1) ** i
        b = a + (side * (66 - 40 * t) + R.normal(0, 13)) * (1 if i < n - 1 else 0)
        px, py = x + ca * L * t, y + sa * L * t
        l = (58 - 24 * t) * size * R.uniform(.55, 1.2)
        it.append((px, py, px + math.cos(math.radians(b)) * l, py + math.sin(math.radians(b)) * l, b))
    for px, py, fx, fy, b in it:
        C.tube([(px, py), (fx, fy)], 2.5, "#000", metal=True, shadow=(4, 7, 6, .35))
    for px, py, fx, fy, b in it:
        rr = r * size * R.uniform(.88, 1.1)
        fruit(fx + math.cos(math.radians(b)) * rr, fy + math.sin(math.radians(b)) * rr, rr, b)


def blossom(x, y, r):
    """Jamun flowers are brushes of stamens."""
    for i in range(46):
        a = R.uniform(0, 360); l = r * R.uniform(.55, 1)
        ex, ey = x + math.cos(math.radians(a)) * l, y + math.sin(math.radians(a)) * l
        C.tube([(x, y), (ex, ey)], [1.5, .9], "#f0d9a8", gloss=.3, shadow=(2, 3, 3, .18))
        C.ball(ex, ey, 2.9, 2.9, 0, "#ffe9b4", gloss=.4, shadow=(1, 2, 2, .2))
    C.ball(x, y, r * .2, r * .2, 0, "#000", metal=True, shadow=(1, 2, 3, .3))


def branch(pts, r0, leaves, L):
    c = K.spline(pts)
    C.tube(c, np.linspace(r0, 2.6, len(c)), "#000", metal=True, shadow=(9, 15, 13, .5))
    for t, side, k in leaves:
        i = min(len(c) - 2, int(t * (len(c) - 1)))
        a = math.degrees(math.atan2(*(c[i + 1] - c[i])[::-1]))
        leaf(c[i][0], c[i][1], a + side * 46, L * k)
    return c


# Upper branch: enters at the top right, arches over the head of the card.
branch([(1130, 250), (930, 190), (720, 205), (520, 150), (330, 170)], 9,
       [(.06, -1, 1.1), (.1, 1, 1), (.25, -1, 1.15), (.44, -1, 1.1), (.5, 1, .78), (.62, -1, 1), (.7, 1, .86), (.8, -1, .9), (.88, 1, .74), (.99, -.2, .86)], 215)
branch([(1110, 120), (1010, 330), (985, 520), (1030, 640)], 8, [(.3, 1, .95), (.45, -1, .8), (.62, 1, .95), (.78, -1, .74), (.9, 1, .8), (.99, .1, .85)], 200)
bunch(800, 205, 84, 12, 27, 1.)
bunch(1000, 430, 118, 9, 24, .86)
blossom(566, 160, 50); blossom(505, 196, 38)
# Lower branch: rises from the bottom right, under the last lines.
branch([(1120, 2120), (900, 2010), (700, 2040), (500, 2000), (330, 2045)], 9,
       [(.1, 1, 1.05), (.16, -1, 1.1), (.3, -1, 1), (.34, 1, .9), (.5, -1, .8), (.56, 1, .88), (.72, -1, .76), (.76, 1, .8), (.9, -1, .7), (.99, 0, .8)], 205)
branch([(1110, 2000), (1020, 1830), (1015, 1660), (1040, 1540)], 7, [(.3, -1, .9), (.4, 1, .8), (.62, -1, .78), (.75, 1, .7), (.99, 0, .8)], 190)
bunch(905, 2000, 200, 11, 27, .9)
blossom(1010, 1790, 44)
C.image((1080, 2160)).save(OUT / "silk.webp", quality=84, method=6)
