"""Aparajita: butterfly pea (Clitoria ternatea) in wet watercolour. numpy + PIL, no GPU.
python scripts/render/ecard/ec-aparajita.py [width=1080] [out]
Everything is pigment: each shape adds absorbance (density x pigment) to one RGB field, the paper is multiplied by
exp(-absorbance) at the end, so glazes darken and mix as transparent paint does. Units: cqw.
Botany: the flower hangs upside down, so the large banner petal points down and out, notched at its tip, with a
white and yellow throat; two small wings and a pale keel sit at its base; leaves are pinnate, 5 to 7 leaflets."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
F = np.float32
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1080
OUT = sys.argv[2] if len(sys.argv) > 2 else "public/templates/ecard/ec-aparajita/paint.webp"
H, K = W * 2, W / 100
rng = np.random.default_rng(56)
ABS = {k: np.array(v, F) for k, v in dict(
    blue=(1.95, 1.22, 0.24), violet=(1.15, 1.7, 0.36), indigo=(2.1, 1.66, 0.62), green=(1.35, 0.55, 1.3),
    teal=(1.7, 0.72, 0.8), olive=(0.9, 0.6, 1.7), yellow=(0.03, 0.2, 1.5), rose=(0.2, 1.2, 0.5)).items()}


def noise(size, seed, oct=4, h=H, w=W):
    """Smooth noise, about -1..1, feature size in cqw."""
    r = np.random.default_rng(seed); o = np.zeros((h, w), F); g = 0
    for k in range(oct):
        s = max(size * K / 2**k, 1.5); a = r.standard_normal((int(h / s) + 4, int(w / s) + 4)).astype(F)
        b = Image.fromarray(a).resize((int(a.shape[1] * s), int(a.shape[0] * s)), Image.BICUBIC)
        oy, ox = int(s), int(s); o += np.asarray(b)[oy:oy + h, ox:ox + w] * 0.55**k; g += 0.55 ** (2 * k)
    return o / np.sqrt(g)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def noise1(t, seed, n):
    """Periodic 1D noise over t in 0..1."""
    v = np.random.default_rng(abs(int(seed)) + 1000).standard_normal(n); x = (t % 1) * n; i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f)
    return (v[i % n] * (1 - f) + v[(i + 1) % n] * f).astype(F)


Y, X = np.mgrid[0:H, 0:W].astype(F) / K + 0.5 / K
A = np.zeros((H, W, 3), F)
N1, N2, N3 = noise(9, 1), noise(2.6, 2), noise(26, 3)
PAPER = noise(0.9, 4, 3) * 0.6 + noise(0.35, 5, 2) * 0.5      # cold-press tooth
GRAIN = np.clip(1 + 0.11 * PAPER + 0.05 * np.random.default_rng(6).standard_normal((H, W)).astype(F), 0.5, 1.6)  # pigment settles in the tooth
WET = ss(45, 60, Y + 4 * N1)                                   # how far the paint runs: dry at the top, wet near the pool


def box(x0, y0, x1, y1):
    c = lambda v, m: int(np.clip(v * K, 0, m)); return np.s_[c(y0, H):c(y1, H), c(x0, W):c(x1, W)]


def lay(s, D, mix, keep=0.0, mask=None):
    """Add density D in the slice. mix: {pigment: share or array}. mask+keep: paint that was there is lifted first."""
    if mask is not None: A[s] *= (1 - mask * (1 - keep))[..., None]
    D = D * GRAIN[s]
    for k, v in mix.items(): A[s] += (D * v)[..., None] * ABS[k]


def leaf(x0, y0, ang, L, B, seed, tone=1.0, cool=0.3, bend=0.0, fade=0.0):
    """One elliptic leaflet from its stalk at (x0, y0); ang in degrees, 0 = down."""
    a = np.radians(ang); s = box(x0 - L * 1.1, y0 - L * 1.1, x0 + L * 1.1, y0 + L * 1.1); x, y = X[s] - x0 + 0.16 * N2[s], Y[s] - y0 + 0.16 * N1[s]
    if x.size == 0: return
    v = (x * np.sin(a) + y * np.cos(a)) / L; u = (x * np.cos(a) - y * np.sin(a)) / (B / 2) - bend * (v * v) * 2
    w = np.sqrt(np.clip(np.sin(np.pi * np.clip(v, 0, 1) ** 0.86), 0, 1)) * (1 - 0.16 * v); inside = (v > 0) & (v < 1)
    e = np.where(inside, 1 - np.abs(u) / np.maximum(w, 1e-3), -1); soft = 0.05 * 10 / B * (0.35 + 4 * fade)
    m = ss(-0.01, soft + 0.02, e)
    side = np.where(u > 0, 1.0, 0.68); q = v * 7.5 - np.abs(u) * 1.5 + np.where(u > 0, 0.3, 0); vein = np.exp(-((((q % 1) - 0.5) / 0.1) ** 2)) * (1 - np.abs(u))
    mid = np.exp(-(u / 0.055) ** 2) * (v < 0.95)
    n = noise1(v * 0.7 + seed * 0.13, seed, 6)
    D = (0.5 + 0.22 * n + 0.28 * N2[s] * 0.6 + 0.35 * (1 - v)) * side + 0.35 * np.exp(-np.maximum(e, 0) / 0.07) - 0.2 * vein - 0.34 * mid
    D = np.clip(D, 0.1, 2) * m * tone * (1 - fade * ss(0.3, 1, v))
    c = np.clip(cool + 0.25 * N1[s], 0, 1)
    lay(s, D, dict(green=(1 - c) * 0.85, teal=c, olive=0.22 * (1 - v)), 0.12, m * (1 - fade))


def stroke(pts, w0, w1, D, mix, seed=0):
    """Brush line through the points, varied in width, slightly broken."""
    P = np.array(pts, float); q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for a, b, c, d in zip(q, q[1:], q[2:], q[3:]):
        t = np.linspace(0, 1, 150)[:, None]; o.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    p = np.vstack(o); n = len(p); g = 3; im = Image.new("L", (W * g, H * g)) if W < 700 else Image.new("L", (W * 2, H * 2)); g = im.width / W; dr = ImageDraw.Draw(im)
    wv = (np.linspace(w0, w1, n) * (1 + 0.28 * noise1(np.linspace(0, 1, n), seed + 9, 24))) * K * g / 2
    for (x, y), r in zip(p * K * g, wv): dr.ellipse((x - r, y - r, x + r, y + r), fill=255)
    m = np.asarray(im.resize((W, H), Image.LANCZOS), F) / 255; s = box(p[:, 0].min() - 2, p[:, 1].min() - 2, p[:, 0].max() + 2, p[:, 1].max() + 2)
    lay(s, m[s] * np.clip(D * (1 + 0.3 * N2[s]), 0.1, 3), mix, 0.2, m[s]); return p


def sprig(x0, y0, ang, L, n, seed, tone=1.0, cool=0.3, fade=0.0, bend=10, size=1.0):
    """Pinnate leaf: a stalk with n pairs of leaflets and one at the tip."""
    p = [(x0, y0)]; a = ang
    for k in range(n + 1): r = np.radians(a); p.append((p[-1][0] + np.sin(r) * L / (n + 1), p[-1][1] + np.cos(r) * L / (n + 1))); a += bend / (n + 1)
    for k in range(1, n + 1):
        for sd in (-1, 1): leaf(*p[k], ang + bend * k / (n + 1) + sd * (62 + 5 * np.sin(seed + k)), L * 0.52 * size * (1 - 0.05 * k), L * 0.3 * size, seed * 7 + k * 2 + sd, tone * (1 + 0.12 * sd), cool, 0.1 * sd, fade)
    leaf(*p[-1], a, L * 0.58 * size, L * 0.33 * size, seed * 7 + 99, tone, cool, 0.08, fade)
    stroke(p, 0.5, 0.3, 0.85 * tone, dict(green=0.8, olive=0.4), seed)


def petal(s, x, y, cx, cy, rx, ry, rot, seed, wob=0.05, notch=0.0, soft=0.02):
    """Radial outline: returns t (0 centre, 1 rim), mask."""
    c, n = np.cos(rot), np.sin(rot); px, py = (x - cx) * c + (y - cy) * n, -(x - cx) * n + (y - cy) * c
    th = np.arctan2(px / rx, py / ry); r = 1 + wob * noise1(th / (2 * np.pi) + 0.5, seed, 13) - notch * np.exp(-(th / 0.13) ** 2) - notch * 0.5 * np.exp(-(th / 0.34) ** 2)
    t = np.hypot(px / rx, py / ry) / r; return t, 1 - ss(1 - soft, 1 + soft * 0.3, t)


def flower(cx, cy, R, rot, seed, sq=1.0, lean=0.0, tone=1.0, wet=1.0):
    """Face view from the throat at (cx, cy); R = half width of the banner; rot in degrees, 0 = banner straight down."""
    a = np.radians(rot); s = box(cx - R * 2.6, cy - R * 2.6, cx + R * 2.6, cy + R * 2.6)
    X0, Y0 = X[s] - cx + 0.16 * N1[s], Y[s] - cy + 0.16 * N3[s]; run = WET[s] * wet * ss(-0.9, 0.5, N1[s] + 0.5 * N3[s])
    rotd = lambda X0, Y0: ((X0 * np.cos(a) - Y0 * np.sin(a)) / R / sq, (X0 * np.sin(a) + Y0 * np.cos(a)) / R)
    x, y = rotd(X0, Y0); x = x - lean * np.clip(y, 0, 2) ** 2 * 0.3; x = x + 0.03 * np.sin(3 * y + seed)
    xb, yb = rotd(X0 + 0.12 * N2[s] + run * 1.5 * N1[s], Y0 + run * (1.5 * N2[s] - 0.6))
    xb = (xb - lean * np.clip(yb, 0, 2) ** 2 * 0.3) / (0.8 + 0.2 * ss(-0.2, 1.1, yb))
    # calyx: a green tube with pointed lobes, behind the petals
    for d, l in ((-34, 0.52), (30, 0.5), (-5, 0.56)):
        b = np.radians(180 + d * 0.5); leaf(cx + R * 0.05 * np.sin(a), cy + R * 0.06 * np.cos(a), 180 + rot + d, R * l, R * 0.26, seed + int(d), 1.15, 0.1)
    soft = 0.018 + 0.2 * run
    th_t, m = petal(s, xb, yb, 0, 0.84, 1.0, 0.95, 0, seed, 0.045, 0.17, 0.02)
    m = 1 - ss(1 - soft, 1.004 + soft * 0.9, th_t)
    ph = np.arctan2(x, y + 0.16); rad = np.hypot(x, y + 0.16)
    fan = ph + 0.05 * noise1(rad * 0.45, seed + 1, 5) + 0.004 * N2[s]
    fold = noise1(fan / 3.4 + 0.5, seed + 2, 15); fold2 = noise1(fan / 3.4 + 0.5, seed + 3, 52)
    rim = np.clip(1 - th_t, 0, 1)
    vein = np.zeros_like(x)                                    # veins fan out of the throat and fork on the way
    for n, r0, wd, g in ((15, 0.3, 0.1, 1.0), (30, 0.75, 0.13, 0.7), (60, 1.2, 0.17, 0.45)):
        q = (fan / 3.0 * n) % 1 - 0.5; vein = np.maximum(vein, g * np.exp(-(q / wd) ** 2) * ss(r0, r0 + 0.3, rad))
    vein *= ss(0.0, 0.2, rim) * (0.6 + 0.4 * fold)
    # throat: a white tongue that widens, then ends in a feathered point, stained yellow inside
    yy = y + 0.07 * noise1(fan / 1.1 + 0.5, seed + 5, 60); tw = 0.27 * np.sqrt(np.clip(np.sin(np.pi * np.clip((yy + 0.1) / 1.2, 0, 1) ** 1.15), 0, 1)) + 1e-3
    thr = (1 - ss(0.55, 1.15, np.abs(x + 0.01) / tw)) * (yy > -0.09) * (yy < 1.05); halo = (1 - ss(0.9, 2.3, np.abs(x) / tw)) * (1 - ss(0.95, 1.3, y))
    lit = ss(-0.5, 1.0, -x * 0.8 - (y - 0.9) * 0.7 + 0.5 * fold)
    D = 0.72 + 0.34 * fold * ss(0.25, 1.0, rad) + 0.17 * fold2 * ss(0.45, 1.1, rad) + 0.1 * N2[s] - 0.36 * lit + 0.5 * halo + 0.5 * vein + 0.16 * N1[s]
    D += 0.42 * np.exp(-rim / 0.022) * (1 - run) + 0.25 * np.exp(-rim / 0.1) * (fold > 0) + 0.25 * np.exp(-((ph / 0.045) ** 2)) * ss(0.9, 1.3, rad)
    hi = np.exp(-(((th_t - 0.8) / 0.09) ** 2)) * ss(0.2, 1.1, -fold + 0.5 * fold2); D = D * (1 - 0.55 * hi)   # dry-brush lights near the rim
    D = np.clip(D, 0.16, 2.4) * (1 - 0.97 * thr)
    vio = np.clip(0.28 + 0.3 * N1[s] + 0.2 * fold, 0, 0.75)
    lay(s, D * m * tone, dict(blue=1 - vio, violet=vio, indigo=0.2 * halo), 0.1 + 0.5 * run.mean(), m)
    lay(s, m * thr * (0.42 * ss(0.3, 0.62, y) * (1 - ss(0.66, 0.92, y)) * (1 - ss(0.2, 0.8, np.abs(x) / tw)) + 0.05), dict(yellow=1.0, olive=0.14))
    lay(s, m * thr * 0.45 * np.exp(-(((fan * 7.5) % 1 - 0.5) / 0.1) ** 2) * ss(0.45, 0.85, y), dict(blue=0.6, violet=0.5))
    # keel, then the two wings that hug it
    t, k = petal(s, x, y, 0.015, 0.17, 0.085, 0.24, 0.1, seed + 11, 0.03); kd = 0.1 + 0.5 * np.exp(-(1 - np.clip(t, 0, 1)) / 0.12)
    lay(s, k * kd, dict(olive=0.35, violet=0.25), 0.0, k)
    for sd in (1, -1):
        t, k = petal(s, x, y, sd * 0.2, 0.25, 0.185, 0.36, -sd * 0.34, seed + 12 + sd, 0.05, 0.03, 0.05)
        r = np.clip(1 - t, 0, 1); q = np.exp(-((((x * sd - 0.2 + (y - 0.2) * 0.3) * 13 % 1) - 0.5) / 0.16) ** 2)
        d = 0.95 + 0.5 * np.exp(-r / 0.07) + 0.3 * N2[s] * 0.6 + 0.25 * q * ss(0.1, 0.5, r) - 0.75 * np.exp(-(((x * sd - 0.15) / 0.06) ** 2 + ((y - 0.3) / 0.17) ** 2)) + 0.35 * ss(0.35, 0.0, y)
        sh = np.exp(-((t - 1.0) / 0.16) ** 2) * (t > 1) * m * (y > 0.15)
        lay(s, sh * 0.3, dict(indigo=0.7, violet=0.3)); lay(s, k * np.clip(d, 0.15, 2.3) * tone, dict(blue=0.66, violet=0.36, indigo=0.12), 0.03, k)


def bud(x0, y0, ang, L, seed, tone=1.0):
    """Furled bud: a twisted blue spindle in its calyx."""
    a = np.radians(ang); s = box(x0 - L * 1.3, y0 - L * 1.3, x0 + L * 1.3, y0 + L * 1.3); x, y = X[s] - x0 + 0.15 * N2[s], Y[s] - y0 + 0.15 * N1[s]
    v = (x * np.sin(a) + y * np.cos(a)) / L; u = (x * np.cos(a) - y * np.sin(a)) / (L * 0.2)
    w = np.where((v > 0) & (v < 1), np.sin(np.pi * np.clip(v * 0.82 + 0.15, 0, 1)) ** 0.8, 1e-3); e = 1 - np.abs(u) / np.maximum(w, 1e-3); m = ss(0, 0.12, e) * (v > 0.02) * (v < 0.99)
    tw = np.sin((v * 2.3 + u * 0.35) * 2 * np.pi); D = 0.75 + 0.4 * tw + 0.4 * u / 1.2 + 0.5 * np.exp(-np.maximum(e, 0) / 0.15)
    lay(s, np.clip(D, 0.12, 2) * m * tone, dict(blue=0.68, violet=0.36), 0.05, m)
    for d in (-17, 15, 0): leaf(x0 - np.sin(a) * L * 0.16, y0 - np.cos(a) * L * 0.16, ang + d, L * (0.5 if d else 0.44), L * 0.19, seed + d, 1.1, 0.1)


def pool():
    """The bleed: one wet wash that starts in the petals, holds the words, and dries to a ragged edge with runs below."""
    top = 66 - 5 * np.exp(-((X - 20) / 14) ** 2) - 7.5 * np.exp(-((X - 59) / 12) ** 2) + 6 * np.exp(-((X - 97) / 12) ** 2)
    bot = 133 + 4 * np.sin(X * 0.062 + 2.2) + 1.6 * np.sin(X * 0.17)
    dt, db = Y - top + 3.4 * N1 + 1.1 * N2, bot - Y + 1.5 * N1 + 0.5 * N2 + 1.5 * N3
    m2 = ss(-10, 6, dt) * ss(0, 0.5, db + 5.5 + 1.6 * np.sin(X * 0.11) + 1.2 * N3)   # a pale first wash looks out below
    lay(np.s_[:, :], m2 * (0.2 + 0.05 * N1 + 0.16 * np.exp(-np.clip(db + 5.5 + 1.6 * np.sin(X * 0.11) + 1.2 * N3, 0, 99) / 0.5)), dict(blue=0.55, violet=0.6))
    m = ss(-9, 9, dt) ** 1.3 * ss(0, 0.45, db)
    D = (0.42 + 0.58 * ss(0, 15, dt)) * (1.08 + 0.12 * N3 + 0.13 * N1 + 0.06 * N2) + 0.42 * np.exp(-np.clip(db, 0, 99) / 0.5) + 0.14 * np.exp(-np.clip(db, 0, 99) / 3)
    D *= 1 - 0.25 * ss(122, 136, Y)
    # backruns: water dropped into drying paint pushes pigment into crinkled rims
    for bx, by, br, g in ((97, 76, 12, 0.8), (3, 84, 9, 0.7), (88, 131, 9, 0.9), (30, 138, 9, 0.75), (60, 143, 6, 0.6), (2, 122, 9, 0.7), (99, 104, 6, 0.6), (40, 60, 9, 0.6)):
        th = np.arctan2(X - bx, Y - by) / (2 * np.pi) + 0.5; r = np.hypot(X - bx, Y - by) / br / (1 + 0.13 * noise1(th, int(bx * 7 + by), 18) + 0.07 * noise1(th, int(bx * 3 + by), 47)) + 0.05 * N2
        D *= 1 - 0.5 * g * (1 - ss(0.55, 1.0, r)); D += 0.34 * g * np.exp(-((r - 1.02) / 0.05) ** 2) + 0.16 * g * np.exp(-np.clip(r - 1, 0, 9) / 0.18) * (r > 1)
    vio = np.clip(0.3 + 0.16 * N3 + 0.14 * N1 + 0.25 * ss(0.6, 1, X / 100) * ss(110, 140, Y), 0.05, 0.8)
    s = np.s_[:, :]; lay(s, np.clip(D, 0.05, 3) * m, dict(blue=(1 - vio) * 0.92, violet=vio, indigo=0.34))
    return m


def washes():
    """First pale wet-in-wet tints, before anything else."""
    for bx, by, rx, ry, d, p in ((70, 20, 42, 26, 0.17, "blue"), (22, 38, 30, 24, 0.14, "violet"), (18, 8, 30, 14, 0.12, "teal"), (84, 190, 26, 16, 0.2, "violet"), (100, 176, 16, 20, 0.16, "blue"), (8, 196, 22, 12, 0.12, "teal")):
        r = np.hypot((X - bx) / rx, (Y - by) / ry) + 0.2 * N1 + 0.06 * N2; m = 1 - ss(0.55, 1.05, r); lay(np.s_[:, :], m * d * (1 + 0.35 * N1) + 0.05 * np.exp(-((r - 0.86) / 0.025) ** 2) * (N3 > -0.2), {p: 1.0})


def spatter(n, x0, y0, x1, y1, seed, mix, big=0.7):
    r = np.random.default_rng(seed)
    for _ in range(n):
        x, y, q = r.uniform(x0, x1), r.uniform(y0, y1), big * r.uniform(0.25, 1) ** 2 + 0.12; s = box(x - 2, y - 2, x + 2, y + 2)
        if X[s].size == 0: continue
        d = np.hypot(X[s] - x, Y[s] - y) / q + 0.1 * N2[s]; lay(s, (1 - ss(0.8, 1.05, d)) * (0.4 + 0.5 * np.exp(-((d - 0.85) / 0.15) ** 2)) * r.uniform(0.4, 1), mix)


washes()
# vine
main = stroke([(104, 5), (88, 7), (70, 3.5), (52, 7), (36, 4), (20, 9), (10, 19), (7.5, 31)], 0.85, 0.4, 0.95, dict(green=0.75, olive=0.5), 1)
stroke([(36, 4.5), (29, -1), (16, -3)], 0.5, 0.3, 0.8, dict(green=0.8, olive=0.4), 2)
stroke([(7.5, 31), (6.2, 35), (8.6, 37.5), (9.6, 34.8), (7, 34.4), (5.2, 39), (6.4, 43)], 0.34, 0.16, 0.85, dict(green=0.8, olive=0.4), 3)  # the twining tip
sprig(87, 7, 28, 19, 2, 3, 0.95, 0.35, 0, -14)
sprig(90, 6.5, 152, 15, 2, 4, 0.55, 0.6, 0.2, 10)
sprig(44, 5.2, -18, 17, 2, 5, 0.9, 0.2, 0, 16)
sprig(20, 9, -62, 13, 2, 6, 0.75, 0.5, 0.15, 20)
sprig(30, 4.6, 168, 12, 2, 8, 0.5, 0.6, 0.2, -10)
pm = pool()
stroke([(70, 3.6), (68.5, 9), (66, 15)], 0.6, 0.75, 1.0, dict(green=0.7, olive=0.5), 4)
stroke([(15, 13), (20, 20), (22, 27)], 0.45, 0.6, 1.0, dict(green=0.7, olive=0.5), 5)
stroke([(52, 7), (48, 15), (43.5, 20)], 0.4, 0.5, 1.0, dict(green=0.7, olive=0.5), 6)
bud(43, 21.5, -18, 12, 3)
flower(23, 31, 13.5, -14, 21, 0.86, -0.25, 1.0, 0.75)
flower(65, 20, 23.5, 7, 7, 1.0, 0.0, 1.0, 0.85)
# the foot: one fallen bloom and a spray
sprig(103, 189, 292, 14, 2, 12, 0.85, 0.35, 0, 14)
flower(95.5, 178, 7.6, 30, 33, 0.9, 0.2, 0.9, 0.0)
spatter(26, 40, 50, 100, 62, 1, dict(blue=0.8, violet=0.3), 0.6); spatter(12, 2, 44, 30, 62, 2, dict(blue=0.7, violet=0.4), 0.5)
spatter(9, 88, 140, 99, 170, 3, dict(blue=0.6, violet=0.5), 0.6); spatter(6, 1, 176, 9, 198, 4, dict(blue=0.7, violet=0.3), 0.5)
gy, gx = np.gradient(PAPER + 0.5 * noise(1.6, 8, 2)); light = np.clip(1 + (gx + gy) * 0.05 * K / 10.8 * 1.0, 0.9, 1.1)
base = np.array([0.985, 0.978, 0.955], F) * (light * (1 + 0.008 * N3))[..., None]
im = np.clip(base * np.exp(-np.clip(A, 0, 9)), 0, 1)
os.makedirs(os.path.dirname(OUT) or ".", exist_ok=True)
Image.fromarray((im * 255 + 0.5).astype(np.uint8)).save(OUT, quality=82, method=6)
print(OUT, W, os.path.getsize(OUT) // 1024, "KB")
