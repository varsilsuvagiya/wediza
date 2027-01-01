"""Sevanti: a coral saree pallu with a zari border falls into a bed of sevanti (chrysanthemum). python bs-sevanti.py [scale=1.25]"""
import importlib.util, math, sys, pathlib
import numpy as np
here = pathlib.Path(__file__).parent
sp = importlib.util.spec_from_file_location("kit", here / "bs-jamun.kit.py"); K = importlib.util.module_from_spec(sp); sp.loader.exec_module(K)
S = float(sys.argv[1]) if len(sys.argv) > 1 else 1.25
OUT = here.parents[2] / "public/templates/babycard/bs-sevanti"
R = np.random.default_rng(21)
C = K.Canvas(s=S, bg="#fff4e9")
X, Y = C.grid()
n = K.noise(C.h, C.w, 500 * S, 1, 4); f = K.noise(C.h, C.w, 7 * S, 2, 3)
C.c *= (1 - .05 * (n - .5) - .035 * (f - .5))[..., None]
C.c *= 1 - (K.ss(500, 1700, np.hypot(X - 700, Y - 700)) * .1)[..., None] * np.array([.3, .9, 1.3], np.float32)

# ---- the pallu: pleats gathered at the shoulder, fanning out as they fall; a broad zari end above the flowers
edge = 205 + 185 * (np.clip(Y, 0, 1700) / 1700) ** 1.25 + 8 * np.sin(Y / 150) + 5 * np.sin(Y / 61)
sh = K.ss(70, -60, X - edge - 30)
C.c *= (1 - .34 * sh)[..., None] ** np.array([.7, 1.15, 1.2], np.float32)
u = X / edge                                                  # 0 at the card's edge, 1 at the hem
ph = 2 * math.pi * (u * 4.6 + .22 * np.sin(Y / 430) + .1 * np.sin(Y / 170 + u * 5))
deep = .62 + .3 * K.ss(900, 0, Y)
H = (np.sin(ph) + .28 * np.sin(2 * ph + .8)) * 15 * deep + (K.noise(C.h, C.w, 150 * S, 7, 3) - .5) * 26
cloth = u + .013 * np.sin(ph)                                 # the weave bends with the pleat
gy, gx = np.gradient(H, 1 / S)
nz = 1 / np.sqrt(1 + gx * gx + gy * gy); nx, ny = -gx * nz, -gy * nz
d = nx * K.LIGHT[0] + ny * K.LIGHT[1] + nz * K.LIGHT[2]
occ = K.ss(-20, 12, H)
coral = K.rgb("#d64a3e") * (.34 + .98 * np.clip(d, 0, 1))[..., None] ** np.array([.75, 1.25, 1.2], np.float32)
coral += K.rgb("#ff9a80") * (np.exp(-((d - .88) / .09) ** 2) * .3)[..., None]
coral *= (1 + .05 * np.sin(X * 2.4) * np.sin(Y * 2.4) + .06 * (f - .5))[..., None]

# Zari: a border of temple points and diamonds on the hem, small butis on the ground.
W = cloth * 330                                               # cloth coordinate in px
b = 330 - W                                                   # distance from the hem
z = np.zeros_like(X)
v = (Y / 46) % 1 - .5
z = np.maximum(z, K.ss(1.2, 0, np.abs(b - 9) - 5))
z = np.maximum(z, K.ss(1.2, 0, np.abs(b - 62) - 2.2)); z = np.maximum(z, K.ss(1.2, 0, np.abs(b - 22) - 1.6))
dia = np.abs(v) * 46 + np.abs(b - 42) * 1.15
z = np.maximum(z, K.ss(1.4, 0, np.abs(dia - 15) - 2.4)); z = np.maximum(z, K.ss(1.4, 0, dia - 6.5))
z = np.maximum(z, K.ss(1.4, 0, np.hypot((.5 - np.abs(v)) * 46, b - 42) - 3.4))
v2 = (Y / 23) % 1 - .5
z = np.maximum(z, K.ss(1.4, 0, (b - 66) + np.abs(v2) * 62 - 26) * (b > 64))
row = np.floor(Y / 92); gx2 = ((W + 46 * (row % 2)) / 92) % 1 - .5; gy2 = (Y / 92) % 1 - .5
px, py = gx2 * 92, gy2 * 92; rr = np.hypot(px, py); th = np.arctan2(py, px)
z = np.maximum(z, K.ss(1.6, 0, rr - 15 * np.abs(np.cos(th * 2.5 + 1.57)) ** .6 - 1) * (b > 118))
# The pallu's end: bands of zari across the cloth, sagging with each pleat.
q = Y + 9 * np.sin(ph) - 1290
end = K.ss(-1, 1, q)
e = np.zeros_like(X)
for y0, h in ((6, 5), (22, 2), (92, 2), (106, 4), (196, 2), (210, 5)):
    e = np.maximum(e, K.ss(1.2, 0, np.abs(q - y0) - h))
m1 = (W / 48) % 1 - .5
dd = np.abs(m1) * 48 * 1.25 + np.abs(q - 57)
e = np.maximum(e, K.ss(1.4, 0, np.abs(dd - 27) - 2.6)); e = np.maximum(e, K.ss(1.4, 0, dd - 16)); e = np.maximum(e, K.ss(1.4, 0, np.hypot((.5 - np.abs(m1)) * 48, np.abs(q - 57) - 22) - 4))
m2 = (W / 30) % 1 - .5                                        # a row of temple points
e = np.maximum(e, K.ss(1.4, 0, np.abs(m2) * 30 * 4.6 - (q - 118)) * (q < 190) * (q > 118))
m3 = (W / 20) % 1 - .5
e = np.maximum(e, (.5 + .5 * np.sign(np.sin(q / 4.5))) * K.ss(1.5, 0, np.abs(m3) * 20 - 7) * (q > 222))
z = z * (1 - end) + e * end
thread = .8 + .2 * np.sin((X + Y) * 1.1)
g = K.gold(nx * 1.1, ny, nz, (K.noise(C.h, C.w, 16 * S, 8, 3) - .5) * .7 - .06) * (thread * (.7 + .3 * occ))[..., None]
c = coral * (.74 + .26 * occ)[..., None]
c = c * (1 - z[..., None]) + g * z[..., None]
al = np.clip((edge - X) * S, 0, 1)[..., None]
c *= (1 - .3 * K.ss(1350, 1750, Y))[..., None]
C.c = (C.c * (1 - al) + np.clip(c, 0, 1) * al).astype(np.float32)

# ---- the flower bed
KIND = {"y": ("#c9761a", "#f6c440", "#ffe58c"), "c": ("#d9a24e", "#fdf0cf", "#fffaf0"), "r": ("#8f2320", "#dc5245", "#f59a82"), "o": ("#a84a16", "#ee8c3a", "#ffc27a")}


def sevanti(x, y, r, kind, tilt=.0):
    """Ring on ring of narrow petals, each a shallow spoon; the heart is still closed."""
    a, b, e = KIND[kind]
    turn = R.uniform(0, 360)
    for ring, (k, cnt) in enumerate([(1, 25), (.9, 25), (.78, 23), (.66, 20), (.53, 17), (.41, 14), (.3, 11), (.2, 8)]):
        for i in range(cnt):
            an = turn + ring * 37 + 360 * i / cnt + R.normal(0, 3.2)
            fl = 1 - tilt * (.5 - .5 * math.sin(math.radians(an)))      # seen a little from the front
            L = r * k * R.uniform(.9, 1.06) * fl
            s0 = r * .05 * (1 - k)
            ca, sa = math.cos(math.radians(an)), math.sin(math.radians(an))
            C.petal(x + ca * s0, y + sa * s0, L, r * (.205 - .03 * (1 - k)), an, a, b, edge=e, p=.75, q=.3, bend=R.uniform(-.07, .07), cup=-.75, curl=-.5 - .5 * (1 - k), vein=.1, ao=.62 - .1 * ring / 8,
                    gloss=.06, pw=12, shadow=(r * .018, r * .03, r * .05, .34), lip=.25, trans=.2, lit=1.06 - .012 * ring, seed=int(R.integers(999)))

    # The heart: petals still closed over each other.
    C.ball(x, y, r * .1, r * .1, 0, K.rgb(a) * .5 + K.rgb(b) * .4, gloss=.05, shadow=(1, 2, 3, .2))
    for i in range(9):
        an = turn + i * 40
        L = r * .15
        C.petal(x + math.cos(math.radians(an)) * L * .78, y + math.sin(math.radians(an)) * L * .78, L, r * .1, an + 180, b, b, edge=e, p=.5, q=.5, cup=.8, curl=.6, ao=.25, lip=.2, shadow=(1, 2, 3, .3), seed=i)


def leaf(x, y, L, a):
    """Sevanti leaves are lobed: a blade with side lobes."""
    g0, g1 = [("#2f4a24", "#6e8b4e"), ("#3a5a2c", "#86a35c"), ("#27401f", "#56763c")][R.integers(3)]
    ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
    for t, l in ((.25, .42), (.5, .4)):
        for sd in (-1, 1):
            C.petal(x + ca * L * t, y + sa * L * t, L * l, L * .17, a + sd * 44, g0, g1, p=.6, q=.55, cup=.5, rib=.4, veins=4, ao=.3, shadow=(5, 8, 9, .35), seed=int(R.integers(999)))
    C.petal(x, y, L, L * .26, a, g0, g1, p=.6, q=.6, bend=R.uniform(-.1, .1), cup=.5, rib=.5, veins=8, ao=.35, gloss=.1, shadow=(5, 8, 9, .35), seed=int(R.integers(999)))


top = lambda x: 1655 + 150 * K.ss(120, 900, np.float32(x)) + 24 * math.sin(x / 90)   # ridge of the bed
C.c *= (1 - .55 * K.ss(-10, 190, Y - (1655 + 150 * K.ss(120, 900, X))))[..., None] ** np.array([.8, .9, 1.2], np.float32)
for i in range(58):
    x = R.uniform(-30, 1110); leaf(x, top(x) + R.uniform(50, 130), R.uniform(130, 205), R.uniform(-165, -15))
F = [(70, 1640, 104, "o"), (262, 1664, 120, "y"), (446, 1738, 92, "r"), (604, 1772, 112, "c"), (792, 1806, 96, "y"), (948, 1822, 108, "r"), (1076, 1796, 84, "o"),
     (160, 1808, 128, "c"), (356, 1850, 124, "r"), (530, 1900, 116, "y"), (716, 1938, 128, "o"), (890, 1960, 112, "c"), (1050, 1972, 126, "y"),
     (36, 1950, 120, "y"), (226, 1996, 130, "o"), (420, 2040, 128, "c"), (610, 2066, 118, "r"), (796, 2096, 122, "y"), (980, 2110, 124, "r"), (90, 2120, 118, "r"), (300, 2144, 110, "y")]
for x, y, r, k in F:
    y += 48
    if R.random() < .6:
        leaf(x + R.uniform(-60, 60), y - r * .4, r * 1.25, R.uniform(-150, -30))
    sevanti(x, y, r, k, .22)
# Loose petals beside the cloth.
for x, y, a in [(500, 1650, 30), (640, 1690, 160), (870, 1735, 70), (1020, 1716, 20)]:
    C.petal(x, y, 62, 20, a, "#e09a2a", "#f6c440", edge="#ffe58c", p=.75, q=.3, cup=-.7, ao=.3, lip=.3, bend=.12, shadow=(6, 9, 9, .28))
C.image((1080, 2160)).save(OUT / "pallu.webp", quality=84, method=6)
