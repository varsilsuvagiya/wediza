"""Draws the eCard "Alpona": a floor painting in rice paste on smoothed terracotta clay.
  python scripts/render/ecard/ec-alpona.py [outdir] [width = 1080] [oversampling = 1.5]
Everything white is one hand-drawn mask (strokes of changing width, lotus petals, leaf dabs, a conch). The mask is bent a
little so no line is perfect, then turned into paste: thin in places, pooled at the rims, with a small shadow.
Units: 1 = 1% of the card width; the card is 100 x 200. Places the card relies on: border y 0-7, text y 8-46, conch row
y 46-57, text y 57-80, lotus round (50, 121.5) with a clear heart of radius 16, text from y 162."""
import sys
import numpy as np
from PIL import Image, ImageDraw

OUT = sys.argv[1] if len(sys.argv) > 1 else "public/templates/ecard/ec-alpona"
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1080
S = W / 100 * (float(sys.argv[3]) if len(sys.argv) > 3 else 1.5)
F = np.float32
NX, NY = round(100 * S), round(200 * S)
RNG = np.random.default_rng(7)
U = RNG.uniform


def col(h): return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], F) / 255
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def blur(a, units):
    h, w = a.shape; px = max(units * S, .3); k = max(1, int(px // 3))
    b = np.asarray(Image.fromarray(a.astype(F)).resize((w // k, h // k), Image.BOX), F) if k > 1 else a.astype(F)
    r = px / k; n = int(2.6 * r) + 1; g = np.exp(-np.arange(-n, n + 1) ** 2 / (2 * r * r)); g = (g / g.sum()).astype(F)
    for ax in (0, 1):
        p = np.pad(b, [(n, n) if i == ax else (0, 0) for i in (0, 1)], mode="edge"); o = np.zeros_like(b)
        for i, v in enumerate(g): o += v * (p[i:i + b.shape[0]] if ax == 0 else p[:, i:i + b.shape[1]])
        b = o
    return np.asarray(Image.fromarray(b).resize((w, h), Image.BICUBIC), F) if k > 1 else b


def noise(cx, cy=None):
    g = RNG.standard_normal((int(200 / (cy or cx)) + 3, int(100 / cx) + 3)).astype(F)
    return np.asarray(Image.fromarray(g).resize((NX, NY), Image.BICUBIC), F)


# --- the hand ---------------------------------------------------------------------------------------------------------
Q = 2                                                     # the mask is drawn finer and then reduced
mask = Image.new("L", (NX * Q, NY * Q)); D = ImageDraw.Draw(mask); K = S * Q


class At:
    """A place to draw: origin, turn, scale and mirror."""
    def __init__(self, x=0, y=0, a=0., s=1., m=1): self.x, self.y, self.c, self.n, self.s, self.m = x, y, np.cos(a), np.sin(a), s, m
    def __call__(self, p):
        p = np.asarray(p, float) * self.s; u, v = p[:, 0] * self.m, p[:, 1]
        return np.stack([self.x + u * self.c - v * self.n, self.y + u * self.n + v * self.c], 1)


def curve(p, n=14, closed=False):
    """Smooth line through the points (Catmull-Rom)."""
    p = np.asarray(p, float); q = np.concatenate([p[-1:], p, p[:2]]) if closed else np.concatenate([2 * p[:1] - p[1:2], p, 2 * p[-1:] - p[-2:-1]])
    t = np.linspace(0, 1, n, endpoint=False)[:, None]; o = []
    for i in range(len(q) - 3):
        a, b, c, d = q[i:i + 4]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.concatenate(o + ([] if closed else [p[-1:]]))


ZOOM = [1., 0., 0.]                                       # size factor and shift for everything drawn from here on
def put(p): p = np.asarray(p, float); return p * ZOOM[0] + ZOOM[1:]
def fill(p, v=255): D.polygon([(x * K, y * K) for x, y in put(p)], fill=v)


def line(p, w, v=255):
    """Stroke of the finger: w = widths spread over the length, round ends."""
    p = put(p); w = np.atleast_1d(w) * ZOOM[0]; seg = np.hypot(*np.diff(p, axis=0).T); L = np.concatenate([[0], np.cumsum(seg)]); n = max(2, int(L[-1] / .09))
    s = np.linspace(0, L[-1], n); x, y = np.interp(s, L, p[:, 0]), np.interp(s, L, p[:, 1])
    r = np.interp(s / L[-1], np.linspace(0, 1, len(w)), w) / 2 if len(w) > 1 else np.full(n, w[0] / 2)
    r = r * (1 + .09 * np.interp(s, np.arange(0, L[-1] + 2.5, 1.2), RNG.standard_normal(len(np.arange(0, L[-1] + 2.5, 1.2)))))
    for a, b, c in zip(x * K, y * K, r * K): D.ellipse([a - c, b - c, a + c, b + c], fill=v)


def dot(at, x, y, r): p = put(at([(x, y)]))[0]; r *= ZOOM[0] * at.s * U(.9, 1.1); D.ellipse([(p[0] - r) * K, (p[1] - r) * K, (p[0] + r) * K, (p[1] + r) * K], fill=255)
def drop(at, x, y, a, L, w):
    """Leaf dab: one press of the finger, pointed where it was lifted."""
    t = np.linspace(0, 1, 18); b = w * np.sin(np.pi * t ** .62) ** .9; c, s = np.cos(a), np.sin(a)
    u = np.concatenate([L * t, L * t[::-1]]); v = np.concatenate([b, -b[::-1]]) + .10 * L * np.sin(np.pi * u / L)
    fill(at(np.stack([x + u * c - v * s, y + u * s + v * c], 1)))
def curl(at, x, y, a, r, turn, w=.5, n=1.35):
    """Tendril that rolls up. a = direction it leaves in, turn = 1 or -1."""
    t = np.linspace(0, 1, 46); ang = a + turn * t * n * 2 * np.pi * (.55 + .45 * t); sp = (1 - t) ** .75 + .16
    p = np.cumsum(np.stack([np.cos(ang), np.sin(ang)], 1) * sp[:, None], 0) * r * .135
    line(at(p + [x, y]), [w * 1.15, w, w * .75]); q = p[-1] + [x, y]; dot(at, q[0], q[1], w * .78)


def petal(at, y0, y1, w, solid=True, tip=.85):
    """Lotus petal standing on y0 and pointing to y1. Solid ones keep a red gap inside the rim and a red midrib."""
    h = y1 - y0; t = np.linspace(0, 1, 30); b = w * np.sin(np.pi * t ** tip) ** .82 * (1 - .10 * t); b[0] = w * .22
    b *= 1 + .03 * RNG.standard_normal(); lean = U(-.03, .03) * h * t ** 2
    o = np.concatenate([np.stack([lean + b, y0 + h * t], 1), np.stack([lean - b, y0 + h * t], 1)[::-1]])
    line(at(np.concatenate([o[:30], [[lean[-1], y1 + np.sign(h) * .25]], o[30:]])), .46)
    if solid:
        g = np.array([(0, y0 + h * .5)]); q = (o - g) * [.66, .74] + g - [0, h * .02]; fill(at(q))
        line(at([(0, y0 + h * .14), (lean[15], y0 + h * .46), (lean[22], y0 + h * .74)]), [.5, .38, .2], 0)
        for s in (-1, 1): line(at([(s * .1 * w, y0 + h * .30), (s * .34 * w, y0 + h * .52), (s * .40 * w, y0 + h * .66)]), [.26, .24, .14], 0)
    else: line(at([(0, y0 + h * .2), (0, y0 + h * .62)]), [.3, .5, .3])


def lotus(at, n=5, L=8.5, w=2.1):
    """Lotus from the side, opening."""
    for i in sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2)):
        g = (i - (n - 1) / 2) / ((n - 1) / 2); q = At(*at([(g * 1.1, 0)])[0], np.arctan2(at.n, at.c) + at.m * g * .98, at.s * (1 - .16 * abs(g)), at.m)
        t = np.linspace(0, 1, 30); b = w * 1.16 * np.sin(np.pi * t ** .9) ** .8; fill(q(np.concatenate([np.stack([b, -L * t * 1.05], 1), np.stack([-b, -L * t * 1.05], 1)[::-1]])), 0)
        petal(q, 0, -L, w)
    line(at(curve([(-3.4, -.1), (-1.6, 1.1), (0, 1.5), (1.6, 1.1), (3.4, -.1)])), [.3, .8, .3])


def conch(at):
    """Shankha, lying, mouth down and to the right."""
    body = curve([(-7.4, -.5), (-6.5, -1.15), (-5.9, -1.45), (-5.2, -2.3), (-4.4, -2.7), (-3.2, -3.9), (-1., -4.6), (1.5, -4.1), (3.8, -2.7), (6., -1.75), (8.6, -1.5), (8.9, -.7), (6.9, .1), (4.9, 1.5), (2.6, 3.1), (0, 3.9), (-2.4, 3.5), (-4., 2.3), (-4.9, 1.3), (-5.7, .8), (-6.4, .25)], 10, True)
    fill(at(body))
    for p, w in (([(-5.25, -2.35), (-4.75, -.6), (-5.0, 1.25)], .42), ([(-4.1, -3.0), (-3.0, -.4), (-3.7, 2.4)], .5), ([(-6.2, -1.3), (-5.95, -.4), (-6.0, .5)], .34)): line(at(curve(p)), [w * .7, w, w * .7], 0)
    m = curve([(-1.3, 2.5), (.3, 1.0), (2.6, -.1), (5.2, -.75), (8.0, -1.0)]); lo = curve([(-1.3, 2.5), (1.0, 2.3), (3.3, 1.2), (5.6, -.1), (8.0, -1.0)]); fill(at(np.concatenate([m, lo[::-1]])), 0)
    line(at(curve([(-.5, 2.15), (1.4, 1.5), (3.4, .6), (5.6, -.45)])), [.12, .34, .12])
    for i, (a, b) in enumerate(((-1.9, -.9), (-.2, .35), (1.5, 1.7), (3.1, 3.2))): line(at(curve([(a, -3.9 + .35 * max(i - 1, 0) ** 1.25), (a + .95, -2.3 + .22 * i), (b + .55, -.55 - .22 * i)])), [.16, .36, .14], 0)


def vine(at, p, w=.55, gap=2.6, L=2.5, start=1, r=1.5, skip=()):
    """Creeper along p: leaves and tendrils by turns."""
    c = curve(p, 24); line(at(c), [w, w * 1.1, w * .7]); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(c, axis=0).T))]); s, i = gap * .6, 0
    while s < d[-1] - gap * .4:
        x, y = np.interp(s, d, c[:, 0]), np.interp(s, d, c[:, 1]); x2, y2 = np.interp(s + .2, d, c[:, 0]), np.interp(s + .2, d, c[:, 1]); a = np.arctan2(y2 - y, x2 - x); sd = start if i % 2 else -start
        k = U(.88, 1.1)
        if i % 3 == 2 and r: curl(at, x, y, a + sd * .5, r * k, sd, w * .8)
        else: drop(at, x, y, a + sd * .95, L * k, L * .25); drop(at, x, y, a + sd * .28, L * .72 * k, L * .17)
        s += gap * U(.92, 1.08); i += 1


O = At()
# border at the top: a swag of half lotuses with rice drops
line(O([(-1, .9), (30, 1.0), (70, .85), (101, .95)]), .7)
n = 9
for i in range(n + 1):
    x = 100 / n * i; q = At(x, 1.4)
    for a in (-1.02, -.52, 0, .52, 1.02): petal(At(x, 1.2, a), .3, 4.5 - abs(a) * .9, .98, False)
    if i < n:
        x += 50 / n; line(O(curve([(x - 2.2, 1.2), (x - 1.3, 2.9), (x, 3.5), (x + 1.3, 2.9), (x + 2.2, 1.2)])), .42)
        for y, r in ((2.1, .5), (4.7, .46), (6.0, .34)): dot(O, x, y, r)
# the row between the names
conch(At(50, 51.6, -.10, 1.02))
for m in (1, -1):
    q = At(50 + m * (11.3 if m > 0 else 10.2), 51.6, 0, 1, m)
    vine(q, [(0, .4), (5, -1.5), (11, 1.2), (17, -1.1), (23, .5), (27, -.2)], .62, 2.4, 3.1, m, 1.5); drop(q, 27, -.2, 0, 2.6, .6)
# the lotus round
cx, cy = 50, 120
z = .9; ZOOM[:] = [z, 50 * (1 - z), 121.5 - 120 * z]
def ring(r, w, c=.10):
    t = np.linspace(0, 2 * np.pi, 220) + U(0, 6); e = c * np.sin(2 * t + U(0, 6)) + c * .6 * np.sin(3 * t + U(0, 6)); line(np.stack([cx + (r + e) * np.cos(t), cy + (r + e) * np.sin(t)], 1), w)
ring(18.2, .45); ring(19.5, .8)
n = 14
def big(q, w, y0, y1):                                     # a petal that hides what lies behind it
    t = np.linspace(0, 1, 30); b = (w + .55) * np.sin(np.pi * t ** .88) ** .8; y = y0 + (y1 - y0) * 1.05 * t
    fill(q(np.concatenate([np.stack([b, y], 1), np.stack([-b, y], 1)[::-1]])), 0); petal(q, y0, y1, w)
for i in range(n): petal(At(cx, cy, 2 * np.pi * (i + .5) / n + U(-.01, .01)), -20.4, -30.4, 3.1)
for i in range(n): big(At(cx, cy, 2 * np.pi * i / n + U(-.01, .01)), 3.75, -20.2, -29.9)
for i in range(n): dot(At(cx, cy, 2 * np.pi * i / n), 0, -31.0, .36)
ring(31.9, .4); ring(32.8, .85)
ring(35.6, .45); n = 46
for i in range(n):                                         # an ear of rice that runs round
    g = 2 * np.pi * i / n + U(-.01, .01); x, y = cx + 35.6 * np.cos(g), cy + 35.6 * np.sin(g)
    for sd in (-1, 1): drop(O, x, y, g + np.pi / 2 + sd * .62, 3.0 * U(.93, 1.05), .62)
ring(38.3, .85)
n = 48
for i in range(n):
    q = At(cx, cy, 2 * np.pi * i / n); petal(q, -38.8, -41.2, .92, False); dot(At(cx, cy, 2 * np.pi * (i + .5) / n), 0, -41.3, .3)
# lotuses that grow out of the round towards the corners, a creeper on each side of them
for mx in (1, -1):
    for my in (1, -1):
        pt = lambda r, g: (50 - mx * r * np.cos(g), 120 - my * r * np.sin(g)); b = np.radians(36)
        out = np.arctan2(-mx * np.cos(b), my * np.sin(b))
        vine(O, [pt(44.6 + .9 * np.sin(k * 2.2), b + .17 + k * .075) for k in range(5)], .6, 2.5, 3.0, mx * my, 1.5)
        vine(O, [pt(44.6 + .7 * np.sin(k * 2.2), b - .17 - k * .07) for k in range(5)], .6, 2.5, 2.7, -mx * my, 1.3)
        lotus(At(*pt(44.9, b), out, .98), 5, 8.6, 2.15)
    for k, r in ((-3.4, .32), (-1.8, .44), (0, .6), (1.8, .44), (3.4, .32)): dot(At(50 + mx * 45.6, 120), mx * (1.0 - .07 * k * k), k, r)
# foot
ZOOM[:] = [1., 0., 0.]
line(O([(-1, 199.0), (40, 199.15), (101, 199.0)]), .7)

# --- from drawing to paste on clay ------------------------------------------------------------------------------------
M = np.asarray(mask.resize((NX, NY), Image.BOX), F) / 255; del mask, D
yy, xx = ((np.arange(NY, dtype=F) + .5) / S)[:, None], ((np.arange(NX, dtype=F) + .5) / S)[None]
iy = np.clip(np.arange(NY)[:, None] + (noise(9) * .15 + noise(1.6) * .035) * S, 0, NY - 1); ix = np.clip(np.arange(NX)[None] + (noise(9) * .15 + noise(1.6) * .035) * S, 0, NX - 1)
M = M[(iy + .5).astype(int), (ix + .5).astype(int)]; del ix, iy
M = blur(M, .045); grit = noise(.16) * .5 + noise(.34) * .5
M = np.clip((M - .5 + grit * .07) * 3.2 + .5, 0, 1)                                            # the rim follows the grain of the clay
# clay: smoothed by hand in wide arcs, with sand in it
ar = np.hypot(xx + 30, (yy - 230) * .8) + noise(14) * 1.3; line_n = np.interp(ar.ravel(), np.arange(0, 330, .5), RNG.standard_normal(660)).reshape(ar.shape).astype(F)
h = line_n * .020 + noise(5, 3) * .05 + noise(1.2) * .018 + noise(.35) * .011 + noise(.16) * .008 + noise(30) * .25; del ar, line_n
pits = np.clip(noise(.5) - 2.3, 0, 1); h -= pits * .07
film = np.clip(.95 + .035 * noise(4) + .05 * grit - .16 * np.clip(noise(1.5, 2.2) - 1.1, 0, 1), .6, 1)   # where the paste ran thin
pool = np.clip(M - blur(M, .22), 0, 1); th = M * (.055 + .10 * pool)
gy, gx = np.gradient(h); base = np.clip((gx + gy) * S * .55, -.3, .3)
ty, tx = np.gradient(blur(th, .05)); edge = np.clip((tx + ty) * S * 1.5, -.5, .5)
tone = .5 + .11 * noise(26, 30) + .06 * noise(7) + .20 * step(120, 0, np.hypot(xx - 12, yy * .75)) - .12 * step(.5, 1.15, np.hypot((xx - 46) / 62, (yy - 90) / 120))
clay = col("7a2214") * (1 - tone[..., None]) + col("b5452b") * tone[..., None]
clay = clay * (1 + base)[..., None] * (1 - .25 * pits)[..., None]; clay += (np.clip(noise(.3) - 2.2, 0, 1) * .10)[..., None] * col("ffc9a0")
sh = np.roll(blur(M, .16), (round(.16 * S), round(.14 * S)), (0, 1)); clay *= (1 - .42 * sh)[..., None]
paste = col("fbf0dd") * (.985 + .5 * base + edge)[..., None] * (1 - .05 * noise(3) * .5)[..., None]; paste = paste + (pool * .10)[..., None]
a = (M * np.clip(film + pool * .5, 0, 1))[..., None]
img = np.clip(clay * (1 - a) + paste * a, 0, 1)
im = Image.fromarray((img * 255 + .5).astype(np.uint8)).resize((W, 2 * W), Image.LANCZOS)
im.save(f"{OUT}/card.webp", quality=72, method=6)
