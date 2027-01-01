"""Basant: palash and amaltas in transparent watercolour: washes, blooms, hard drying edges and granulation. python bs-basant.py [scale=1]"""
import importlib.util, math, sys, pathlib
import numpy as np
from PIL import Image, ImageDraw
here = pathlib.Path(__file__).parent
sp = importlib.util.spec_from_file_location("kit", here / "bs-jamun.kit.py"); K = importlib.util.module_from_spec(sp); sp.loader.exec_module(K)
S = float(sys.argv[1]) if len(sys.argv) > 1 else 1.
OUT = here.parents[2] / "public/templates/babycard/bs-basant"
R = np.random.default_rng(8)
W, H = int(1080 * S), int(2160 * S)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32); X /= S; Y /= S
fine, mid, big = K.noise(H, W, 5 * S, 1, 2), K.noise(H, W, 60 * S, 2, 4), K.noise(H, W, 340 * S, 3, 4)
tooth = K.noise(H, W, 9 * S, 4, 3)
ink = np.zeros((H, W, 3), np.float32)          # optical density: washes add up as real glazes do


def warp(m, amp, seed, cell=46):
    a, b = K.noise(H, W, cell * S, seed, 4) - .5, K.noise(H, W, cell * S, seed + 50, 4) - .5
    iy = np.clip(np.arange(H)[:, None] + a * amp * S * 2, 0, H - 1).astype(np.int32)
    ix = np.clip(np.arange(W)[None] + b * amp * S * 2, 0, W - 1).astype(np.int32)
    return m[iy, ix]


def wash(draw, color, k=1., *, wob=10, soft=1.5, edge=.7, bleed=0., seed=1, vary=.6):
    """draw(d) paints a mask. soft: blur of its rim; edge: pigment pushed to the drying edge; bleed: wet halo around it."""
    im = Image.new("L", (W, H)); draw(ImageDraw.Draw(im))
    m = warp(np.asarray(im, np.float32) / 255, wob, seed)
    m = K.blur(m, soft * S)
    rim = np.clip(m - K.blur(m, 7 * S), 0, 1)
    v = warp(big if seed % 2 else mid, 30, seed + 9)
    d = m * (1 - vary + vary * 2 * np.clip((v - .25) * 1.2, 0, 1)) * (.86 + .28 * tooth) + edge * rim
    if bleed:
        d = d + bleed * K.blur(m, 26 * S) * np.clip((mid - .3) * 2.6, 0, 1.3)
    ink[...] += (k * d)[..., None] * -np.log(np.clip(K.rgb(color), .02, 1))


def blot(d, x, y, r, a=None, ratio=.7):
    """A brush dab: a fat drop with a tail."""
    a = R.uniform(0, 6.28) if a is None else a
    t = np.linspace(0, 2 * math.pi, 16, endpoint=False)
    u = np.cos(t) * r * (1 + .3 * np.cos(t)); v = np.sin(t) * r * ratio * (1 - .35 * np.cos(t)) * R.uniform(.85, 1.15, 16)
    d.polygon([((x + math.cos(a) * p - math.sin(a) * q) * S, (y + math.sin(a) * p + math.cos(a) * q) * S) for p, q in zip(u, v)], fill=int(R.uniform(175, 255)))


def blots(pts, r, color, k, **o):
    def f(d):
        for p in pts:
            blot(d, p[0], p[1], r * R.uniform(.55, 1.25), p[2] if len(p) > 2 else None)
    wash(f, color, k, **o)


def cloud(list_, color, k, **o):
    def f(d):
        for x, y, rx, ry in list_:
            d.ellipse([(x - rx) * S, (y - ry) * S, (x + rx) * S, (y + ry) * S], fill=255)
    wash(f, color, k, **o)


# ---- far washes: warm air behind the trees
cloud([(740, 1690, 330, 170), (480, 1730, 250, 110), (960, 1600, 190, 130)], "#f5c9c6", .5, wob=90, soft=40, edge=.1, seed=11)
cloud([(150, 110, 300, 130), (880, 60, 330, 110)], "#f8e3a4", .6, wob=80, soft=36, edge=.1, seed=12)
cloud([(540, 1985, 640, 46), (250, 2040, 420, 50), (850, 2050, 420, 60)], "#bcd6bd", .8, wob=44, soft=9, edge=.5, seed=13)
cloud([(330, 2110, 480, 60), (900, 2130, 360, 50)], "#8fbd9f", .6, wob=40, soft=4, edge=.6, seed=14)
# a far line of trees, almost gone
cloud([(60 + i * 46, 1930 - abs(R.normal(0, 26)), 44, R.uniform(28, 74)) for i in range(9)], "#a9cdb9", .5, wob=34, soft=8, edge=.25, seed=15)

# ---- trees
tips = []


def grow(x, y, a, L, w, depth, segs):
    """Palash wood is crooked: every limb turns several times before it forks."""
    for i in range(4):
        a2 = a + R.normal(0, .26) + (-.07 if a > -math.pi / 2 else .07) * .6
        nx, ny = x + math.cos(a2) * L / 4, y + math.sin(a2) * L / 4
        segs.append((x, y, nx, ny, w * (1 - i * .07), w * (1 - (i + 1) * .07)))
        x, y = nx, ny
        if depth <= 3:
            tips.append((x, y, depth))
    if depth == 0:
        return
    for s in ((-1, 1) if R.random() < .8 or depth > 3 else (-1, 0, 1)):
        grow(x, y, a + s * R.uniform(.3, .62) + R.normal(0, .08), L * R.uniform(.68, .86), w * .66, depth - 1, segs)


def wood(segs, color, k, seed):
    def f(d):
        for x0, y0, x1, y1, a, b in segs:
            n = math.hypot(x1 - x0, y1 - y0) + 1e-3; px, py = -(y1 - y0) / n / 2, (x1 - x0) / n / 2
            d.polygon([((x0 + px * a) * S, (y0 + py * a) * S), ((x0 - px * a) * S, (y0 - py * a) * S), ((x1 - px * b) * S, (y1 - py * b) * S), ((x1 + px * b) * S, (y1 + py * b) * S)], fill=230)
            d.ellipse([(x1 - b / 2) * S, (y1 - b / 2) * S, (x1 + b / 2) * S, (y1 + b / 2) * S], fill=230)
    wash(f, color, k, wob=5, soft=.8, edge=1., seed=seed, vary=.75)


def palash(x, y, size, w, seed, depth=5, a=-1.62, fade=1.):
    global R
    R = np.random.default_rng(seed); tips.clear(); segs = []
    grow(x, y, a, size, w, depth, segs)
    for dx in (-.95, -.35, .4, 1.):                               # roots flare into the grass
        segs.append((x + dx * w * .22, y - w * .7, x + dx * w * .95, y + w * .28 * (1.2 - abs(dx)), w * .62, w * .16))
    c = [(t[0], t[1]) for t in tips]
    c = [p for p in c if p[1] < y - size * .9]
    J = lambda n, s: [(p[0] + R.normal(0, s), p[1] + R.normal(0, s) - 5) for p in c for _ in range(n)]
    pick = [c[i] for i in R.choice(len(c), min(len(c), 46), False)]
    cloud([(p[0], p[1], R.uniform(26, 54), R.uniform(20, 42)) for p in pick], "#f4a58c", .42 * fade, wob=40, soft=11, edge=.35, bleed=.5, seed=seed)
    wood(segs, "#6b5148", 1.0 * fade, seed + 1)
    wood([s for s in segs if s[4] > w * .3], "#4f4a5c", .55 * fade, seed + 2)
    blots(J(2, 17), 15, "#f0794f", .52 * fade, wob=7, edge=.9, bleed=.3, seed=seed + 3)
    blots(J(2, 20), 12, "#de4a44", .5 * fade, wob=6, edge=.9, bleed=.25, seed=seed + 4)
    blots(J(1, 20), 10.5, "#b83368", .62 * fade, wob=5, edge=1., seed=seed + 5)
    blots(J(1, 24)[::2], 6, "#7c1f47", .6 * fade, wob=4, edge=.6, seed=seed + 6)
    blots(J(1, 26)[::3], 8, "#f6b25a", .7 * fade, wob=5, edge=.7, seed=seed + 7)
    return segs


palash(165, 1985, 80, 13, 31, 4, -1.5, .5)
palash(740, 2084, 152, 38, 45, 5, -1.7)
R = np.random.default_rng(3)
# Petals on the ground and in the air, grass strokes at the foot.
blots([(R.normal(740, 230), R.normal(2062, 24)) for _ in range(70)], 10, "#d9484c", .7, wob=5, edge=.9, bleed=.3, seed=61)
blots([(R.normal(700, 260), R.normal(2070, 30)) for _ in range(34)], 9, "#b83368", .7, wob=5, edge=.9, seed=62)
blots([(400, 1760), (350, 1830), (470, 1860), (330, 1900), (540, 1930), (900, 1900)], 9, "#de5a4c", .7, wob=4, edge=.9, seed=63)


def grass(d):
    for _ in range(150):
        x, y = R.uniform(0, 1080), R.uniform(2050, 2175); h = R.uniform(18, 58); b = R.normal(0, 12)
        d.line([(x * S, y * S), ((x + b * .4) * S, (y - h * .6) * S), ((x + b) * S, (y - h) * S)], fill=210, width=max(1, int(2.6 * S)))


wash(grass, "#5fa57b", .75, wob=4, soft=.7, edge=.6, seed=64)

# ---- amaltas: golden chains from the top edge
def chain(x, y, L, sway):
    pts = []
    for i in range(int(L / 9)):
        t = i / (L / 9)
        cx, cy = x + sway * t * t * L * .3 + 5 * math.sin(i * .6), y + L * t
        sp = 27 * (1 - t) ** .7 + 3
        for _ in range(3 if t < .6 else 2):
            pts.append((cx + R.normal(0, sp), cy + R.normal(0, 7), t))
    return pts


C0 = [(70, 60, 380, .2), (170, 30, 290, -.1), (255, 50, 210, .2), (-5, 110, 440, .1), (345, 10, 130, .2), (1010, 50, 330, -.2), (920, 20, 220, .1), (1075, 70, 420, -.1), (835, 10, 130, -.2), (745, -20, 90, 0)]
C0 = [(x, y, L * .84, sw) for x, y, L, sw in C0]
stems = []
for x, y, L, sw in C0:
    for i in range(10):
        t0, t1 = i / 10, (i + 1) / 10
        stems.append((x + sw * t0 * t0 * L * .3, y + L * t0, x + sw * t1 * t1 * L * .3, y + L * t1, 3.6 - 2.4 * t0, 3.6 - 2.4 * t1))
twig = lambda p: [(*p[i], *p[i + 1], 13 - i * 1.6, 11.6 - i * 1.6) for i in range(len(p) - 1)]
wood(twig([(-40, 120), (70, 52), (180, 24), (290, 34), (400, -6)]) + twig([(1130, 90), (1010, 42), (900, 12), (780, -20)]), "#7a6150", .9, 71)
leaf = [(R.uniform(-20, 400), R.normal(40, 42), R.uniform(.6, 2.4)) for _ in range(34)] + [(R.uniform(740, 1100), R.normal(30, 40), R.uniform(.7, 2.6)) for _ in range(30)]
blots(leaf, 30, "#7fb98f", .6, wob=8, edge=.8, bleed=.25, seed=72)
blots(leaf[::2], 24, "#3f8a68", .55, wob=7, edge=.8, seed=73)
wood(stems, "#8fa35a", .8, 74)
P = [p for c in C0 for p in chain(*c)]
blots([(p[0], p[1]) for p in P], 15, "#fadb62", .85, wob=6, edge=.9, bleed=.3, seed=75)
blots([(p[0] + 2, p[1] + 3) for p in P[::2]], 12, "#f2b52c", .7, wob=5, edge=.9, seed=76)
blots([(p[0] + R.normal(0, 5), p[1] + R.normal(0, 5)) for p in P[::4]], 6, "#a87b14", .75, wob=4, edge=.7, seed=77)
blots([(x + R.normal(0, 26), y + L + R.uniform(20, 120)) for x, y, L, _ in C0 for _ in range(2)], 7, "#f2c14a", .8, wob=4, edge=.9, seed=78)
# Spatter from the brush.
def spat(d):
    for x0, y0, s, n in ((740, 1600, 220, 60), (180, 330, 150, 26), (960, 330, 110, 20)):
        for _ in range(n):
            x, y, r = R.normal(x0, s), R.normal(y0, s * .8), R.exponential(1.7) + .8
            if not (50 < x < 1030 and 180 < y < 1500):
                d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=230)
wash(spat, "#d4605a", .6, wob=1, soft=.6, edge=.8, seed=80)

# ---- cold-pressed paper: pigment settles in the hollows, light catches the tooth
gy, gx = np.gradient(tooth * 2.2 + fine * .7)
paper = K.rgb("#f9f6f4") * (1 - .03 * (big - .5) + .055 * (gx + gy) * S)[..., None]
ink *= (.8 + .42 * (1 - tooth) + .12 * (fine - .5))[..., None]
img = np.clip(paper * np.exp(-ink), 0, 1)
Image.fromarray((img * 255 + .5).astype(np.uint8)).resize((1080, 2160), Image.LANCZOS).save(OUT / "trees.webp", quality=82, method=6)
