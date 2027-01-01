"""Draws the Tulsi card: mint writing paper, a holy basil plant in watercolour, a stamp and its postmark.
python scripts/render/ecard/ec-tulsi.py [px per unit, default 21.6] [out.webp]
Units are 1/100 of the card width (the card is 100 x 200). Every leaf is painted pixel by pixel in its own
coordinates (place along the midrib, distance from it), so veins, teeth and pooled pigment follow its shape.
Botany (Ocimum tenuiflorum): opposite, ovate, shallow-toothed leaves on short stalks, each pair turned a quarter from
the last; purple stems; slender spikes of spaced whorls, old cups below, small pink two-lipped flowers, buds on top."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

F = np.float32
K = float(sys.argv[1]) if len(sys.argv) > 1 else 21.6
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parents[3] / "public/templates/ecard/ec-tulsi/card.webp"
W, H = round(100 * K), round(200 * K)
rng = np.random.default_rng(53)
U = rng.uniform
X = ((np.arange(W, dtype=F) + .5) / K)[None, :]; Y = ((np.arange(H, dtype=F) + .5) / K)[:, None]

def col(h): return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], F) / 255
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def noise(cx, cy=None, seed=None):
    r = rng if seed is None else np.random.default_rng(seed); cy = cy or cx
    g = r.standard_normal((int(200 / cy) + 4, int(100 / cx) + 4)).astype(F) * .6
    return np.asarray(Image.fromarray(g).resize((W, H), Image.BICUBIC), F)
def spline(pts, n=18):
    p = np.asarray(pts, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); o = []
    for i in range(1, len(p) - 2):
        t = np.linspace(0, 1, n, endpoint=False)[:, None]; a, b, c, d = p[i - 1:i + 3]
        o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(o + [p[-2:-1]])
def even(q, m):
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; t = np.linspace(0, s[-1], m)
    return np.stack([np.interp(t, s, q[:, 0]), np.interp(t, s, q[:, 1])], 1), s[-1]

# ---------------------------------------------------------------- paper
WET, GRAIN, MOT = noise(5, 5, 1) * .6 + noise(1.7, None, 2) * .4, noise(.16, None, 3), noise(.55, None, 4)
art = np.empty((H, W, 3), F); art[:] = col("dff0e4")
art *= (1 + .016 * noise(34, 50, 5) + .010 * WET)[..., None]
laid = np.sin(Y * 2 * np.pi / .62) * .0045 + .010 * np.exp(-((((X + 4) % 12.5) - 6) / .10) ** 2)     # laid paper: fine ribs and chain lines
rel = np.diff(GRAIN + .7 * MOT, axis=1, prepend=0) * (K / 21.6) ** .3
art *= (1 + laid + .012 * GRAIN + .03 * np.clip(rel, -1, 1))[..., None]
# the sheet was folded once in three
for y in (67.2, 133.6): art *= (1 + .035 * np.exp(-((Y - y + .35) / .5) ** 2) - .055 * np.exp(-((Y - y - .18) / .28) ** 2) - .018 * np.exp(-np.clip(Y - y, 0, None) / 3) * (Y > y))[..., None]

def wash(x, y, rx, ry, c, a, seed):
    d = np.hypot((X - x) / rx, (Y - y) / ry) + .30 * noise(14, None, seed) + .12 * noise(4, None, seed + 1)
    m = step(1, .55, d) * .7 + .5 * np.exp(-((d - .94) / .05) ** 2) * step(-.4, .8, noise(18, None, seed + 2))
    art[:] *= 1 - (m * a * (1 + .25 * WET))[..., None] * (1 - col(c))
wash(8, 128, 26, 62, "8cc7a4", .34, 70); wash(18, 182, 36, 26, "7dbb98", .36, 80); wash(6, 78, 20, 22, "d6a9c4", .22, 90)

# ---------------------------------------------------------------- brush
M, TILT, SIZE = np.array([0., 0.]), 0., 1.      # where a plant is placed: used by the stamp
def place(p):
    c, s = np.cos(TILT), np.sin(TILT); return np.asarray(p, float) @ np.array([[c, s], [-s, c]]) * SIZE + M
def local(q, pad):
    x0, y0 = np.floor((q.min(0) - pad) * K).astype(int); x1, y1 = np.ceil((q.max(0) + pad) * K).astype(int)
    w = (slice(max(y0, 0), max(min(y1, H), 0)), slice(max(x0, 0), max(min(x1, W), 0))); x, y = X[:, w[1]], Y[w[0]]
    if x.size == 0 or y.size == 0: return None
    sh = (y.shape[0], x.shape[1]); best = np.full(sh, 1e9, F); t = np.zeros(sh, F); d = np.zeros(sh, F); n = len(q) - 1
    for i in range(n):
        a, e = q[i], q[i + 1] - q[i]; l2 = e @ e + 1e-9
        c = np.clip(((x - a[0]) * e[0] + (y - a[1]) * e[1]) / l2, 0, 1)
        dx, dy = x - a[0] - c * e[0], y - a[1] - c * e[1]; r = dx * dx + dy * dy; m = r < best
        t = np.where(m, (i + c) / n, t); d = np.where(m, np.sign(e[0] * dy - e[1] * dx) * np.sqrt(r), d); best = np.where(m, r, best)
    return w, t.astype(F), d.astype(F)
def put(w, a, c): art[w] += (c - art[w]) * np.clip(a, 0, 1)[..., None]
def mixc(a, b, t): return a + (b - a) * np.clip(t, 0, 1)[..., None]

GREEN = [col(c) for c in ("2c5a3c", "4f8350", "86ad62", "c3d690")]      # deep, body, young, light on the veins
PLUM = [col(c) for c in ("4d2440", "7d4468", "b0769a")]
def leaf(p, ang, L, wid, bend=0., tone=0., plum=0., near=1., far=1., teeth=15, pal=GREEN, ink="35492f"):
    """p: base of the blade; ang in degrees; near/far squeeze one half, as when a leaf turns away."""
    a = np.radians(ang); t = np.linspace(0, 1, 9); h = a + np.radians(bend) * (t - .15)
    q = np.array(p) + np.r_[[[0, 0]], np.cumsum(np.stack([np.cos(h), np.sin(h)], 1)[1:] * L / 8, 0)]
    q, L = even(place(q), 12); wid = wid * SIZE; r = local(q, wid * 1.2 + .3)
    if r is None: return
    w, t, d = r; side = np.where(d > 0, near, far); px = 1.2 / K
    u = np.clip(t, 0, 1); ww = wid * np.sin(np.pi * .9999 * u ** .72) ** (.84 + .42 * step(.35, .95, u)) * side
    s0 = np.clip(np.abs(d) / (wid * side), 0, 1)
    ww = ww * (1 - .05 * ((u * teeth - s0 * 1.6) % 1)) + .01; s = np.abs(d) / ww
    m = step(px, -px, np.abs(d) - ww) * (t > 0) * (t < 1)
    wet, g = WET[w], GRAIN[w]
    # side veins leave the midrib at an angle and bow towards the tip
    f = (u - .30 * s0 ** 1.25) * 6.6; v = np.abs((f % 1) - .5) * 2; vein = step(.84 - .05 * (1 - s0), 1, v) * step(1.02, .75, s) * step(.03, .1, u) * step(.97, .8, u)
    puff = np.sin((f % 1) * np.pi) * np.sin(np.pi * np.clip(s, 0, 1))      # the blade swells between veins
    rib = np.exp(-(d / (.045 * wid + .05 * SIZE)) ** 2)
    lit = .52 + tone + .40 * wet + .10 * g + .22 * np.exp(-((u - .55) / .26) ** 2 - ((d / (wid * side) + .5) / .3) ** 2) + .16 * puff - .20 * (d > 0) - .18 * np.exp(-u * 7) + .15 * u - .15 * np.exp(-((1 - s) / .09) ** 2)
    c = mixc(pal[0], pal[1], lit * 2); c = mixc(c, pal[2], lit * 2 - 1); c = mixc(c, pal[3], .62 * vein * (1 - .4 * s) + .85 * rib)
    c = mixc(c, PLUM[1], plum * (.45 + .5 * step(.5, 1, s) + .25 * wet) + .5 * rib * step(.35, 0, u))
    c *= (1 - .13 * np.exp(-(((d + .09 * wid) / (.06 * wid)) ** 2)) + .035 * g)[..., None]           # shadow in the fold
    put(w, m * .965, c)
    line = np.exp(-((np.abs(d) - ww) / (.045 * min(1, SIZE + .35) + .2 / K)) ** 2) * (t > 0) * (t < 1) * (.45 + .5 * step(-.5, .6, wet + .5 * np.sin(u * 9)))
    put(w, line * .75, col(ink))
def stroke(pts, r0, r1, c0, c1, hair=0., raw=False):
    q = spline(pts); q, L = even(q if raw else place(q), max(8, int(len(q) / 2))); r0, r1 = (r0, r1) if raw else (r0 * SIZE, r1 * SIZE)
    g = local(q, r0 + .4)
    if g is None: return
    w, t, d = g; r = r0 + (r1 - r0) * t; s = d / r; m = step(1.1 / K, -1.1 / K, np.abs(d) - r)
    c = mixc(col(c0), col(c1), .5 - .55 * s + .25 * WET[w]); c = c * (1 - .22 * np.exp(-((s - .15) / .16) ** 2))[..., None]     # square stem: one dark corner
    if hair: m = np.maximum(m, step(1.9, 1, np.abs(s)) * (GRAIN[w] > .55) * hair)
    put(w, m * .97, c)
def petal(p, ang, L, wid, c0, c1, k=.9, edge=.35, bend=0.):
    a = np.radians(ang); b = a + np.radians(bend); q = place([p, np.array(p) + np.array([np.cos(a), np.sin(a)]) * L * .5, np.array(p) + (np.array([np.cos(a), np.sin(a)]) + np.array([np.cos(b), np.sin(b)])) * L * .5])
    g = local(even(q, 6)[0], wid * SIZE + .2)
    if g is None: return
    w, t, d = g; ww = wid * SIZE * np.sin(np.pi * .9999 * np.clip(t, .001, 1) ** k) ** .7 + .005; s = np.abs(d) / ww
    m = step(1.1 / K, -1.1 / K, np.abs(d) - ww) * (t > 0) * (t < 1)
    c = mixc(col(c0), col(c1), t + .3 * WET[w] - .25 * (d > 0)); put(w, m * .96, c * (1 - edge * np.exp(-((1 - s) / .16) ** 2))[..., None])

def bloom(p, a, k, age):
    """One flower on its stalk. age 0: bud, .5: open, 1: only the old cup is left."""
    a_ = np.radians(a); e = np.array([np.cos(a_), np.sin(a_)]); n = np.array([-e[1], e[0]]) * (1 if e[0] > 0 else -1)   # n points down the spike
    p = np.array(p, float); b = p + e * 1.0 * k; stroke([p, p + e * .55 * k - n * .12 * k, b], .11, .09, "6b3a55", "a5738c")
    if age < .3: petal(b, a, 1.35 * k, .55 * k, "6c4a5e", "a98298", .8); return
    if .3 <= age < .74:
        c = b + e * 1.05 * k
        for da, l in ((-62, 1.05), (-38, 1.25), (-12, 1.15)): petal(c, a + da * (1 if e[0] > 0 else -1), l * k, .42 * k, "c983ad", "f3d3e3", 1.2, .25)
        petal(c, a + 34 * (1 if e[0] > 0 else -1), 1.6 * k, .48 * k, "b76a9a", "eebfd6", 1.3, .28)
        for da in (4, 17):
            r = np.radians(a + da * (1 if e[0] > 0 else -1)); z = c + np.array([np.cos(r), np.sin(r)]) * 2.1 * k
            stroke([c, (c + z) / 2 - n * .1 * k, z], .05, .045, "b57a9c", "dcb0c8"); petal(z - e * .15 * k, a, .42 * k, .2 * k, "c88f28", "f0cc62", .8)
    # the cup: a broad round upper lip and a pointed lower one
    up = -1 if e[0] > 0 else 1
    petal(b, a + 16 * -up, 1.75 * k, .46 * k, "5b4a49", "8b9a68", .9); petal(b - e * .1 * k, a + 20 * up, 1.75 * k, .72 * k, "5d3550", "94708a" if age < .74 else "9aa26f", 1.15)

def spike(pts, n, k=1.):
    """A raceme: whorls close up towards the tip."""
    q, L = even(spline(pts), 120); stroke(pts, .30 * k, .12 * k, "5a2f4a", "a5788e", .5)
    for i in range(n):
        t = .05 + .93 * (1 - (1 - i / (n - 1)) ** 1.35); j = min(int(t * 119), 118); p = q[j]; e = q[j + 1] - q[j]; up = np.degrees(np.arctan2(e[1], e[0])); g = k * (1.0 - .52 * t ** 1.5); age = 1.05 - 1.12 * t
        for sgn in (-1, 1):                          # back pair, side pair, front pair
            bloom(p, up + sgn * (50 + U(-6, 6) - 14 * t), g * .85, age + U(-.06, .06))
        for sgn in (-1, 1): bloom(p, up + sgn * (84 + U(-8, 8) - 34 * t), g, age + U(-.14, .14))
        bloom(p + np.array([U(-.25, .25), 0]) * k, up + U(140, 170) * (1 if i % 2 else -1) * (1 - .8 * t), g * .8, age + U(-.1, .1))
    petal(q[-2], up, 1.5 * k, .5 * k, "6c4a5e", "a98298", .8)

def stalked(p, a, L, wid, pet=.16, **o):
    e = np.array([np.cos(np.radians(a)), np.sin(np.radians(a))]); p = np.array(p, float); b = p + e * L * pet
    stroke([p, p + e * L * pet * .5 + [0, -.1 * L * pet], b], .20 + L * .008, .14 + L * .005, "6a3d55", "a67f86"); leaf(b, a, L * (1 - pet), wid, **o)

def plant():
    stem_ = [(33, 206), (24, 184), (16.2, 160), (12.8, 136), (13.2, 113), (15.6, 96)]; top = [(15.6, 96), (17, 84), (17.6, 71), (19.6, 55)]
    q, L = even(spline(stem_), 300)
    nodes = [(.10, 25, 0), (.245, 24, 1), (.38, 24, 0), (.51, 22, 1), (.63, 20, 0), (.75, 16.5, 1), (.865, 13.5, 0), (.985, 7, 1)]
    info = []
    for at, l, turned in nodes:
        j = int(at * 298); e = q[j + 1] - q[j]; info.append((q[j], np.degrees(np.arctan2(e[1], e[0])), l, turned))
    # the leaf of each turned pair that points away from us
    for p, up, l, turned in info[::-1]:
        if turned: stalked(p, up + 24 + U(-4, 4), l * .74, l * .20, tone=-.26, bend=18, near=.9, far=.7)
    # two side shoots carry their own spikes
    a, b = info[5][0], info[6][0]
    left = [a, a + [-3.6, -8], a + [-6.4, -18]]; right = [b, b + [4.6, -6], b + [8.6, -14]]
    for s_, tip in ((left, [(-1, -11), (-.2, -23)]), (right, [(2.2, -8), (3.2, -19)])):
        s_ = [np.array(v, float) for v in s_]; stroke(s_, .42, .32, "5a2f4a", "a5788e", .6)
        spike([s_[-1]] + [s_[-1] + np.array(v, float) for v in tip], 11, .88)
        for sg in (-1, 1): stalked(s_[-1], -95 + sg * 58, 5.4, 1.5, tone=.12, plum=.25, bend=sg * 14)
    stroke(top, .46, .32, "5a2f4a", "a5788e", .6); spike([(16.6, 88), (17.2, 79), (17.9, 69), (20.2, 54.5)], 15, 1.08)
    stroke(stem_, 1.05, .46, "54304a", "a98a86", .6)
    for i, (p, up, l, turned) in enumerate(info):
        if not turned:
            for sg in (1, -1): stalked(p, up + sg * (64 + U(-5, 5)), l, l * .285, tone=U(-.06, .12), plum=.10 if i < 4 else .22, bend=sg * U(10, 26), near=1 if sg > 0 else .82, far=.82 if sg > 0 else 1)
        else:
            stalked(p, up - 158 + (i % 3) * 14, l * .60, l * .22, tone=.16, plum=.08, bend=-22, near=.95, far=.8)
            for sg in (1, -1): stalked(p, up + sg * 44, l * .40, l * .105, tone=.22, plum=.35, bend=sg * 12)      # young shoots in the angles
for _ in range(46):          # flicked paint
    x, y, r = U(1, 44), U(60, 198), U(.06, .2) * (1 + 2 * (U() > .93)); petal((x - r, y), U(-40, 40), r * 2, r, "5f9a70" if U() > .35 else "a9688f", "8fc09a" if U() > .35 else "c99ab8", 1., .5)
plant()

# a cut sprig lies at the foot of the letter
def cutting():
    s_ = [(103, 190), (92, 189.6), (82, 191.6), (74, 191)]; q, L = even(spline(s_), 100); stroke(s_, .55, .34, "5a2f4a", "a5788e", .6)
    spike([(74, 191), (67, 189.6), (60, 190.6), (52.5, 188.6)], 12, .86)
    for at, l in ((.30, 13.5), (.66, 10.5), (.98, 6)):
        p = q[int(at * 99)]
        for sg in (1, -1): stalked(p, 180 + sg * (52 + U(-5, 5)), l, l * .28, tone=U(0, .14), plum=.15, bend=-sg * 20)
cutting()

# ---------------------------------------------------------------- stamp
SX, SY, SW, SH, SA = 78.5, 25.5, 25.5, 33.0, np.radians(3.2)
rx = (X - SX) * np.cos(SA) + (Y - SY) * np.sin(SA); ry = -(X - SX) * np.sin(SA) + (Y - SY) * np.cos(SA)
def perf(ox=0., oy=0.):
    x, y = rx - ox, ry - oy; d = np.maximum(np.abs(x) - SW / 2, np.abs(y) - SH / 2); p = 1.5
    nx, ny = SW / round(SW / p), SH / round(SH / p)
    hx = np.hypot(np.abs(y) - SH / 2, ((x + SW / 2) % nx) - nx / 2); hy = np.hypot(np.abs(x) - SW / 2, ((y + SH / 2) % ny) - ny / 2)
    return np.maximum(d, .47 - np.minimum(hx, hy))
for o, r, k in ((.30, .35, .20), (.9, 1.5, .16)): art *= 1 - (k * step(r, -r, perf(o * .8, o)))[..., None]
d = perf(); a = step(.05, -.05, d); paper = col("fbf7ee") * (1 + .012 * GRAIN + .03 * np.exp(-((d + .1) / .12) ** 2))[..., None]; art += (paper - art) * a[..., None]
inner = np.maximum(np.abs(rx) - SW / 2 + 2.1, np.abs(ry) - SH / 2 + 2.1); i_ = step(.05, -.05, inner)
hatch = .5 + .5 * np.sin((ry + .15 * np.sin(rx * .5)) * 2 * np.pi / .42)                       # engraver's lines on the ground
gr = mixc(col("84506f"), col("5c2c4b"), .35 * hatch + .5 * step(0, 1, np.hypot(rx / 12, (ry + 2) / 16)) + .1 * WET)
art += (gr - art) * (i_ * .97)[..., None]; del gr, paper
M, TILT, SIZE = np.array([SX - .1, SY + 1.3]), SA, .72
def small():
    pal = [col(c) for c in ("3f6f4c", "7fae78", "b9d49a", "f0f5d2")]; o = dict(pal=pal, ink="2b1426")
    s_ = [(1.5, 15.5), (.2, 8), (0, 0), (.3, -7)]; spike([(.3, -7), (.2, -12), (.6, -17), (1.2, -21.5)], 9, 1.02)
    stroke(s_, .55, .34, "d9b3c6", "f2dde6")
    for x, y, l, t in ((.1, -6.5, 7, 0), (.0, .2, 11.5, 0), (.4, 7.8, 13, 0)):
        for sg in (1, -1): stalked((x, y), -90 + sg * (56 + U(-3, 3)), l, l * .29, bend=sg * 18, tone=.05, **o)
    for x, y, l in ((.1, -3, 5), (.2, 4.2, 6.5)):
        for sg in (1, -1): stalked((x, y), -90 + sg * 30, l, l * .2, bend=sg * 10, tone=.2, **o)
small(); M, TILT, SIZE = np.array([0., 0.]), 0., 1.

# ---------------------------------------------------------------- postmark, pressed by hand: ink is thin in places
CX, CY, R = 31.5, 30.5, 20.5
ink = np.zeros((H, W), F); qx, qy = X - CX, Y - CY; rr = np.hypot(qx, qy); th = np.arctan2(qy, qx)
px = .7 / K
for r, w_ in ((R, .30), (R - 3.9, .17)): ink = np.maximum(ink, step(w_ + px, w_ - px, np.abs(rr - r)))
n = 30; ta = ((th / (2 * np.pi) * n) % 1) - .5                                              # opposite leaves between the rings
u = (ta * 2 * np.pi * (R - 1.95) / n) / 1.55 + .5; v = np.abs(rr - (R - 1.95))
vv = v - .12 - np.clip(u, 0, 1) * .62; ink = np.maximum(ink, step(px, -px, np.abs(vv) - .36 * np.sin(np.pi * .9999 * np.clip(u, 0, 1)) ** .8) * (u > 0) * (u < 1)); ink = np.maximum(ink, step(.07 + px, .07 - px, v))
for i in range(6):           # wavy bars run on over the stamp
    y0 = -8.6 + i * 3.5; yy = Y - (CY + y0) - .75 * np.sin((X - CX) * 2 * np.pi / 9.5) + (X - CX) * .035
    x0 = np.sqrt(R * R - y0 * y0) + 1.0; ink = np.maximum(ink, step(.24 + px, .24 - px, np.abs(yy)) * step(x0 - .1, x0 + .1, X - CX) * step(97.5 - i * .5, 96.8 - i * .5, X))
press = np.clip(.84 + .30 * noise(9, None, 31) + .20 * GRAIN + .18 * MOT, .18, 1); a = (ink * press * (.90 - .10 * step(58, 66, X)))[..., None]
art = art * (1 - a) + art * col("5a1f45") * a * 1.02

art *= (1 - .10 * step(.7, 1.3, np.hypot((X - 46) / 72, (Y - 92) / 125)))[..., None]
im = Image.fromarray((np.clip(art, 0, 1) * 255 + .5).astype("u1"))
OUT.parent.mkdir(parents=True, exist_ok=True)
if K > 10.8: im = im.resize((1080, 2160), Image.LANCZOS)
im.save(OUT, quality=80, method=6) if OUT.suffix == ".webp" else im.save(OUT)
print(OUT, im.size, OUT.stat().st_size // 1024, "KB")
