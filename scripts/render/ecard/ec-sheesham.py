"""Draws the Sheesham card: a carved sheesham panel with an inlaid brass plate and brass-wire (tarkashi) inlay.
python scripts/render/ecard/ec-sheesham.py [px per unit, default 16.2] [out.webp]
Units are 1/100 of the card width (the card is 100 x 200). Everything is one height map, lit from the upper left;
the grain is a solid texture read at (x, y, height), so it bends over the carving as it does in real wood."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

F = np.float32
K = float(sys.argv[1]) if len(sys.argv) > 1 else 16.2
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parents[3] / "public/templates/ecard/ec-sheesham/card.webp"
W, H = round(100 * K), round(200 * K)
rng = np.random.default_rng(52)
U = rng.uniform
Y, X = np.meshgrid((np.arange(H, dtype=F) + .5) / K, (np.arange(W, dtype=F) + .5) / K, indexing="ij")

def col(h): return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], F) / 255
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def box(a, r, ax):
    n = a.shape[ax]; r = min(r, n // 2 - 1)
    if r < 1: return a
    pad = [(0, 0)] * a.ndim; pad[ax] = (r + 1, r)
    c = np.cumsum(np.pad(a, pad, mode="edge"), axis=ax, dtype=np.float64)
    hi, lo = [slice(None)] * a.ndim, [slice(None)] * a.ndim; hi[ax], lo[ax] = slice(2 * r + 1, None), slice(None, -2 * r - 1)
    return ((c[tuple(hi)] - c[tuple(lo)]) / (2 * r + 1)).astype(F)
def blur(a, units, uy=None):
    for _ in range(3): a = box(box(a, round(units * K), 1), round((units if uy is None else uy) * K), 0)
    return a
def noise(cx, cy=None):
    """Smooth value noise, about -1..1, with cells of cx by cy units."""
    cy = cy or cx
    g = rng.standard_normal((int(200 / cy) + 4, int(100 / cx) + 4)).astype(F) * .6
    return np.asarray(Image.fromarray(g).resize((W, H), Image.BICUBIC), F)

def spline(pts, n=26):
    p = np.asarray(pts, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); o = []
    for i in range(1, len(p) - 2):
        t = np.linspace(0, 1, n, endpoint=False)[:, None]; a, b, c, d = p[i - 1:i + 3]
        o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    q = np.vstack(o + [p[-2:-1]]); s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
    return q, s
def even(pts, step_=.8, n=26):
    q, s = spline(pts, n); m = max(6, int(s[-1] / step_)); t = np.linspace(0, s[-1], m)
    return np.stack([np.interp(t, s, q[:, 0]), np.interp(t, s, q[:, 1])], 1), s[-1]

Z = np.zeros((H, W), F)          # height in units; 0 is the polished face of the panel
GOUGE = np.zeros((H, W), F)      # 1 on carved work: sharper light, waxed high points

def local(q, pad):
    """Pixels near the polyline q: window, place along it (0..1), signed distance from it."""
    x0, y0 = np.floor((q.min(0) - pad) * K).astype(int); x1, y1 = np.ceil((q.max(0) + pad) * K).astype(int)
    w = (slice(max(y0, 0), min(y1, H)), slice(max(x0, 0), min(x1, W)))
    x, y = X[w], Y[w]; best = np.full(x.shape, 1e9, F); t = np.zeros_like(x); d = np.zeros_like(x)
    n = len(q) - 1
    for i in range(n):
        a, e = q[i], q[i + 1] - q[i]; l2 = e @ e + 1e-9
        u = ((x - a[0]) * e[0] + (y - a[1]) * e[1]) / l2; c = np.clip(u, 0, 1)
        dx, dy = x - a[0] - c * e[0], y - a[1] - c * e[1]; r = dx * dx + dy * dy; m = r < best
        best = np.where(m, r, best); t = np.where(m, (i + c) / n, t)
        d = np.where(m, np.sign(e[0] * dy - e[1] * dx) * np.sqrt(r), d)
    return w, t.astype(F), d.astype(F)
def lay(w, m, z):
    Z[w] = np.where(m, z, Z[w]); GOUGE[w] = np.where(m, 1, GOUGE[w])

def leaf(pts, wid, z0, h, teeth=0, tip=.5, fold=1., rise=.5):
    """A carved leaf: two swelling cheeks, a cut midrib, gouged side veins and a toothed edge."""
    q, L = even(pts, .7); w, t, d = local(q, wid * 1.3 + .4)
    ww = wid * np.sin(np.pi * .9999 * np.clip(t, 0, 1) ** (.62 + .25 * (1 - tip))) ** .8 + .02
    s0 = np.abs(d) / (wid + .01)
    if teeth: ww = ww * (1 - .30 * ((t * teeth - s0 * .45) % 1) ** 1.6)
    s = np.abs(d) / ww; m = s < 1
    cheek = .55 * np.sqrt(np.clip(1 - s ** 2.6, 0, 1)) + .55 * np.sin(np.pi * np.clip(s, 0, 1) ** .8)
    rib = np.exp(-(d / (.16 + .05 * wid)) ** 2)
    vein = np.abs(((t * (teeth or 5) - s0 * .45) % 1) - .5) * 2
    z = h * (cheek - .5 * fold * rib * (1 - t * .6) - .22 * step(.55, 1, vein) * step(.05, .4, s)) + rise * h * np.sin(t * 2.4)
    lay(w, m, z0 + z)
def petal(pts, wid, z0, h, round_=.5, rise=.6):
    """A hollowed petal with a rolled rim, as a gouge leaves it."""
    q, L = even(pts, .7); w, t, d = local(q, wid * 1.3 + .4)
    ww = wid * np.sin(np.pi * .9999 * np.clip(t, 0, 1) ** (.9 + round_)) ** .62 * (.55 + .45 * step(0, .6, t)) + .02
    s = np.abs(d) / ww; m = s < 1
    rim = np.exp(-((s - .80) / .17) ** 2) + np.exp(-((t - .95) / .05) ** 2) * .5
    z = h * (.35 * (1 - s) + .75 * rim * step(0, .3, t) + .32 * np.exp(-(d / (.10 * wid + .12)) ** 2)) * np.sqrt(np.clip(1.02 - s ** 8, 0, 1)) + rise * h * t
    lay(w, m, z0 + z)
def stem(pts, r0, r1, z0, h):
    q, L = even(pts, .9); w, t, d = local(q, r0 * 1.4 + .3)
    r = r0 + (r1 - r0) * t; s = np.abs(d) / r; m = s < 1
    lay(w, m, z0 + h * (np.sqrt(np.clip(1 - s * s, 0, 1)) - .28 * np.exp(-((s - .42) / .13) ** 2)))
def ball(x, y, r, z0, h, hatch=False):
    w = (slice(max(int((y - r) * K), 0), int((y + r) * K) + 2), slice(max(int((x - r) * K), 0), int((x + r) * K) + 2))
    a, b = (X[w] - x) / r, (Y[w] - y) / r; q = a * a + b * b; z = h * np.sqrt(np.clip(1 - q, 0, 1))
    if hatch:
        for u in (a + b, a - b): z = z - .16 * h * np.exp(-((((u * 1.9) % 1) - .5) / .17) ** 2)
    lay(w, q < 1, z0 + z)
def ray(x, y, a, r0, r1, bend=0.):
    a = np.radians(a); u, v = np.array([np.cos(a), np.sin(a)]), np.array([-np.sin(a), np.cos(a)]); o = np.array([x, y])
    return [o + u * r0, o + u * (r0 + r1) / 2 + v * bend, o + u * r1]
def rosette(x, y, R, z0, n=8, turn=0., h=.62):
    for i in range(n): petal(ray(x, y, turn + (i + .5) * 360 / n, R * .2, R, 0), R * .42, z0, h * .8, .55)
    for i in range(n): petal(ray(x, y, turn + i * 360 / n + U(-2, 2), R * .15, R * .72, 0), R * .30, z0 + .5, h * .8, .5)
    ball(x, y, R * .25, z0 + .75, .8, True)

# ---------------------------------------------------------------- the carved fields
def rect(x0, y0, x1, y1): return np.maximum(np.abs(X - (x0 + x1) / 2) - (x1 - x0) / 2, np.abs(Y - (y0 + y1) / 2) - (y1 - y0) / 2)
def scoop(x0, y0, x1, y1, r):
    d = rect(x0, y0, x1, y1)
    for cx in (x0, x1):
        for cy in (y0, y1): d = np.maximum(d, r - np.hypot(X - cx, Y - cy))
    return d
DEEP = -2.0
crest, foot = rect(7.6, 7.6, 92.4, 48.4), scoop(7.6, 182.6, 92.4, 192.4, 2.2)
for d in (crest, foot):
    Z += DEEP * step(.25, -.35, d); Z -= .22 * np.exp(-((d - 1.0) / .2) ** 2)
punched = np.minimum(crest, foot) < -.3
# matted ground: hand-set punch marks
g = Image.new("L", (W, H), 0); dr = ImageDraw.Draw(g)
for y in np.r_[np.arange(7.6, 48.6, .74), np.arange(182.6, 192.6, .74)]:
    for x in np.arange(7.6, 92.6, .74):
        a, b, r = x + U(-.2, .2), y + U(-.2, .2), U(.17, .27); dr.ellipse([(a - r) * K, (b - r) * K, (a + r) * K, (b + r) * K], fill=255)
Z -= .26 * blur(np.asarray(g, F) / 255, .06) * punched

def both(fn, pts, *a, **k): p = np.asarray(pts, float); fn(p, *a, **k); fn(p * [-1, 1] + [100, 0], *a, **k)
def along(pts, at, side, L, wid, z0, h, lean=34, curl=.28, teeth=5):
    """A leaf growing out of a stem at place `at` (0..1), leaning towards the stem's tip and curling back."""
    q, l = even(pts, .5); i = int(at * (len(q) - 2)); p = q[i]; e = q[i + 1] - q[i]; a = np.degrees(np.arctan2(e[1], e[0])) + side * lean
    u = np.array([np.cos(np.radians(a)), np.sin(np.radians(a))]); v = np.array([-u[1], u[0]]) * side
    c = [p, p + u * L * .36 + v * L * .06, p + u * L * .72 + v * L * curl * .6, p + u * L * .95 + v * L * curl * 1.5]
    both(leaf, c, wid, z0, h, teeth)

def spiral(cx, cy, r0, r1, a0, turn, n=15):
    a = np.radians(a0 + np.linspace(0, turn, n)); r = r0 + (r1 - r0) * np.linspace(0, 1, n) ** .9
    return [(cx + np.cos(b) * k, cy + np.sin(b) * k) for b, k in zip(a, r)]

G = DEEP + .05
def crest_work():
    # the main scroll leaves the lotus, rolls over and closes on a rosette
    big = [(47, 46.2), (41, 45.7), (34, 43)] + spiral(28.6, 28.4, 13.2, 8.4, 100, 285)
    low = [(38, 45), (30, 45.8), (22, 44.8), (16.4, 42), (13.2, 37.6)]
    top = [(37.5, 19.4), (39.6, 14.6), (43, 12), (46, 12.6)]
    for p, r in ((low, .9), (top, .75)): both(stem, p, r, .45, G, 1.0)
    for at, sd, L, w in ((.97, -1, 7.5, 2.3), (.97, 1, 7.5, 2.4), (.66, 1, 5.5, 1.9), (.64, -1, 6.5, 2.1), (.36, -1, 4.0, 1.4)): along(low, at, sd, L, w, G + .1, .95)
    for at, sd, L, w in ((.30, -1, 7.6, 2.5), (.02, -1, 5.5, 1.9), (.5, 1, 5.6, 1.9)): along(top, at, sd, L, w, G + .1, .95)
    for at, L, w in ((.20, 6, 2.0), (.29, 8.4, 2.7), (.38, 9.2, 3.0), (.47, 9.4, 3.1), (.555, 9.4, 3.1), (.64, 9.2, 3.0), (.72, 8.0, 2.6)):
        along(big, at, 1, L, w, G + .1, 1.05, 34, .22, 6)
    both(stem, big, 1.2, .55, G + .3, 1.2)
    for at, L, w in ((.14, 5.5, 1.9), (.34, 6.4, 2.1), (.46, 6.6, 2.1), (.58, 6.4, 2.0), (.70, 6.0, 1.9), (.81, 5.2, 1.6)): along(big, at, -1, L, w, G + .4, .95, 26, .2, 5)
    for x in (28.6, 71.4): rosette(x, 28.4, 6.9, G + .5, 8, 11 if x < 50 else -11, .8)
    sprig = [(8.5, 18.5), (10.5, 12.5), (16, 9.6), (22, 9.4)]        # fills the outer corner
    both(stem, sprig, .6, .4, G, .9)
    for at, sd, L, w in ((.97, -1, 5, 1.7), (.97, 1, 5, 1.7), (.62, 1, 5.2, 1.8), (.3, 1, 5.4, 1.9), (.62, -1, 3.4, 1.2), (.03, 1, 5.0, 1.8)): along(sprig, at, sd, L, w, G + .1, .9, 36, .2)
    rosette(50, 13.4, 3.7, G + .3, 6, 0, .6)
    # lotus in the middle, seen from the side
    for i, a in enumerate((-172, -8, -158, -22)): petal(ray(50, 44, a, 2, 13.5, 2 * (1 if a < -90 else -1)), 2.9, G + .1 + i * .02, .8, .3)
    for i, a in enumerate((-140, -40, -122, -58, -106, -74, -90)): petal(ray(50, 44.5, a, 3, 24 - abs(a + 90) * .07), 4.1, G + .25 + i * .05, .9, .35)
    for i, a in enumerate((-148, -32, -130, -50, -111, -69, -90)): petal(ray(50, 46, a, 2, 17.5 - abs(a + 90) * .05), 3.5, G + .75 + i * .05, .85, .35)
    for a in (-120, -60, -90): petal(ray(50, 47, a, 1, 11.5), 2.7, G + 1.3 + (a == -90) * .1, .7, .35)
    for a in (168, 12): leaf(ray(50, 46.6, a, 1, 9, -1.4 if a > 90 else 1.4), 1.6, G + 1.0, .6, 4)
    ball(50, 46.6, 1.7, G + 1.25, .9, True)
keep = Z.copy(), GOUGE.copy(); crest_work()

def foot_work():
    n = 5; wave = [(50 - 2 - i * 3.9, 187.5 + (2.35 if i % 2 else -2.35)) for i in range(0, 11)]; wave[0] = (48, 187.5)
    both(stem, wave, .62, .4, G, .9)
    for i in range(9):
        at = (i + .55) / 10; sd = 1 if i % 2 else -1
        along(wave, at, sd, 4.4, 1.6, G + .15, .85, 40, .3, 4); along(wave, min(at + .03, .99), -sd, 3.4, 1.3, G + .1, .75, 34, 0, 3)
    rosette(50, 187.5, 4.2, G + .3, 8, 0, .55)
foot_work()
spill = step(-.5, .05, np.minimum(crest, foot)); Z = Z + (np.where(spill > .99, keep[0], np.minimum(Z, .15)) - Z) * spill; GOUGE *= 1 - spill; del keep   # nothing grows over the rails

# ---------------------------------------------------------------- frame: flat rail, then a carved rope
edge = np.minimum(np.minimum(X, 100 - X), np.minimum(Y, 200 - Y))
run = np.where(np.minimum(X, 100 - X) < np.minimum(Y, 200 - Y), Y, X)
Z += 1.5 * step(3.3, 2.9, edge); Z -= .5 * step(.5, 0, edge)
s = (edge - 4.35) / .98; inside = np.abs(s) < 1
tw = (run * .62 + s * .42 * np.where(X > 50, 1, -1) * np.where(Y > 100, 1, -1)) % 1
Z = np.where(inside, 1.05 * np.sqrt(np.clip(1 - s * s, 0, 1)) * (.55 + .5 * np.sin(np.pi * tw) ** .7) - .1, Z); GOUGE = np.where(inside, 1, GOUGE)
Z -= .35 * np.exp(-((edge - 3.15) / .16) ** 2) + .35 * np.exp(-((edge - 5.5) / .16) ** 2)

# ---------------------------------------------------------------- brass plate and wire
PX0, PY0, PX1, PY1 = 7.2, 70.2, 92.8, 107.8
pd = scoop(PX0, PY0, PX1, PY1, 3.4); plate = step(.04, -.04, pd)
pins = [(PX0 + .5, PY0 + .5), (PX1 - .5, PY0 + .5), (PX0 + .5, PY1 - .5), (PX1 - .5, PY1 - .5)]
Z = np.where(pd < .28, -.5, Z); Z = np.where(pd < 0, -.05 + .30 * step(0, -.5, pd) - .20 * step(-.9, -1.15, pd), Z)
for c, r, k in ((-1.9, .10, .09), (-2.5, .05, .05)): Z -= k * np.exp(-((pd - c) / r) ** 2)
pin = np.full((H, W), 9., F)
for x, y in pins: pin = np.minimum(pin, np.hypot(X - x, Y - y))
Z = np.where(pin < 1.75, -.3, Z); Z = np.where(pin < 1.5, -.1 + .75 * np.sqrt(np.clip(1 - (pin / 1.5) ** 2, 0, 1)), Z)

S = 2 if K < 12 else 1       # wire is drawn larger in drafts
wire = Image.new("L", (W * S, H * S), 0); wd = ImageDraw.Draw(wire); k = K * S
def line(p, w, closed=False): p = [(float(a) * k, float(b) * k) for a, b in p]; wd.line(p + p[:1] if closed else p, fill=255, width=max(1, round(w * k)), joint="curve")
def wleaf(p, a, L, w):
    a = np.radians(a); u, v = np.array([np.cos(a), np.sin(a)]), np.array([-np.sin(a), np.cos(a)]); t = np.linspace(0, 1, 14); ww = np.sin(np.pi * t ** .75) * w
    b = np.array(p) + np.outer(t * L, u) + np.outer(np.sin(t * np.pi) * L * .1, v); wd.polygon([(x * k, y * k) for x, y in np.vstack([b + ww[:, None] * v, (b - ww[:, None] * v)[::-1]])], fill=255)
def frame(x0, y0, x1, y1, r, w):
    p = []
    for cx, cy, a in ((x0, y0, 90), (x1, y0, 180), (x1, y1, 270), (x0, y1, 360)):
        t = np.radians(np.linspace(a, a - 90, 12)); p += list(zip(cx + r * np.cos(t), cy + r * np.sin(t)))
    line(p, w, True)
TX0, TY0, TX1, TY1 = 8.2, 112.6, 91.8, 177.8
frame(TX0, TY0, TX1, TY1, 3.6, .26); frame(TX0 + 4.6, TY0 + 4.6, TX1 - 4.6, TY1 - 4.6, 3.6, .16)
def meander(a, b, n, amp=.95):
    a, b = np.array(a, float), np.array(b, float); u = (b - a) / np.hypot(*(b - a)); v = np.array([-u[1], u[0]]); L = np.hypot(*(b - a)); t = np.linspace(0, 1, 40 * n)
    f = lambda t: a + np.outer(t * L, u) + np.outer(np.sin(t * np.pi * n) * amp, v)
    line(f(t), .15); th = np.degrees(np.arctan2(u[1], u[0]))
    for i in range(n):
        c, sg = (i + .5) / n, 1 if i % 2 == 0 else -1
        for dt, an, l, w in ((-.10, 62, 1.9, .34), (.02, 20, 1.5, .28)): wleaf(f(np.array([c + dt / n * 2]))[0], th + sg * an * -1, l, w)
        q = f(np.array([c]))[0] - v * sg * 1.55; wd.ellipse([(q[0] - .24) * k, (q[1] - .24) * k, (q[0] + .24) * k, (q[1] + .24) * k], fill=255)
mx, my = (TX0 + TX0 + 4.6) / 2, (TY0 + TY0 + 4.6) / 2
for x in (mx, 100 - mx): meander((x, 145.2), (x, TY0 + 6), 8); meander((x, 145.2), (x, TY1 - 6), 8)
for y in (my, TY1 - 2.3): meander((50, y), (TX0 + 6, y), 9); meander((50, y), (TX1 - 6, y), 9)
for x, y in ((mx, 145.2), (100 - mx, 145.2), (50, my), (50, TY1 - 2.3)):
    for i in range(8): wleaf((x, y), i * 45 + 22.5, 1.65, .36)
WIRE = np.asarray(wire.resize((W, H), Image.LANCZOS), F) / 255
Z += .05 * WIRE

# ---------------------------------------------------------------- light
n1 = noise(.5)
gy, gx = np.gradient(blur(Z, .03)); gx *= K; gy *= K
nz = 1 / np.sqrt(1 + gx * gx + gy * gy); nx, ny = -gx * nz, -gy * nz
L = np.array([-.52, -.60, .61], F)
dif = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, None)
def shifted(a, dx, dy):
    o = np.roll(a, (dy, dx), (0, 1)); return o
sh = np.zeros_like(Z)        # cast shadow: does anything between here and the light stand higher?
for i in range(1, 27):
    r = .17 * i; h_ = shifted(Z, round(r * .655 * K), round(r * .755 * K)) - Z - r * .77; sh = np.maximum(sh, step(0, .22, h_))
sh = blur(sh, .09)
ao = np.ones_like(Z)
for r, g_ in ((.35, .65), (1.0, .55), (2.8, .36)): ao *= 1 - np.clip(g_ * (blur(Z, r) - Z) / (r ** .5), 0, .62)
hv = L + np.array([0, 0, 1], F); hv /= np.linalg.norm(hv); ndh = np.clip(nx * hv[0] + ny * hv[1] + nz * hv[2], 0, 1)

# ---------------------------------------------------------------- sheesham
def table(seed, n, lo): r = np.random.default_rng(seed).standard_normal(n); return np.interp(np.arange(n * 16) / 16, np.arange(n), r) if lo else r
T = [np.random.default_rng(s).standard_normal(900) for s in (3, 8, 21)]
def rings(u, f, j): return np.interp(u * f + 300, np.arange(900), T[j]).astype(F)
u = X + 7.5 * noise(46, 150) + 1.6 * noise(16, 60) + .22 * noise(3, 14) + .55 * (Z - .3 * blur(Z, .3))
u = u + 9 * np.exp(-((X - 63) / 17) ** 2) * ((Y - 130) / 75) ** 2 * .55      # a cathedral figure in the lower panel
a = rings(u, .22, 0); b = rings(u, .9, 1); c = rings(u, 3.4, 2)
tone = .46 + .17 * a + .13 * b + .065 * c + .05 * noise(5, 40)
dark = step(.55, 1.5, .8 * a + .75 * b + .25 * c)                            # the near-black streaks sheesham is known for
ramp = np.stack([col("2b140c"), col("4f2717"), col("744326"), col("9a6338")])
t = np.clip(tone, 0, 1) * 3; i0 = np.clip(t.astype(int), 0, 2); fr = (t - i0)[..., None]
wood = ramp[i0] * (1 - fr) + ramp[i0 + 1] * fr; del i0, fr, t
wood *= 1 - (dark * (1 - .45 * GOUGE))[..., None] * np.array([.55, .66, .70], F)   # carved parts show less of them
pore = step(.75, 1.5, noise(.13, 2.6) + .35 * noise(.3, 9)); wood *= (1 - .36 * pore)[..., None]
flat = step(.15, 0, np.abs(Z)) * (1 - GOUGE)
wood *= (1 - .46 * blur(flat * (edge > 5.6), .5))[..., None]                 # the plain panels are stained darker for the lettering
wood *= (1 - .50 * step(-1.45, -1.9, blur(Z, .1)))[..., None]                  # dark stain left in the ground
light = .10 + .24 * nz + 1.50 * dif * (1 - .86 * sh)
wax = ndh ** 26 * (.30 + .25 * GOUGE) + ndh ** 90 * .35 * GOUGE
fall = 1.10 - .30 * ((X - 30) / 100) ** 2 - .22 * np.clip((Y - 60) / 140, 0, 1)
img = (wood ** 1.9) * (light * ao * fall)[..., None] * np.array([1.50, 1.36, 1.22], F) * 1.25
img += (wax * (1 - .85 * sh) * ao * fall * (1 - .5 * pore))[..., None] * np.array([.30, .215, .145], F) * (.35 + GOUGE[..., None] * .9)
img += .020 * (np.clip(-Z - .4, 0, 1.6) * 0)[..., None]

# ---------------------------------------------------------------- brass
def brass(nx, ny, nz, soft):
    """Reflects a warm room: window up left, dark floor below."""
    e = .46 + .34 * np.clip(-ny * 1.6 - nx * .9, -1, 1) + .42 * np.exp(-((nx + .30) ** 2 + (ny + .36) ** 2) / soft)
    lo, mid, hi = col("3c2208") ** 2.2, col("c0934a") ** 2.2, col("fff0c0") ** 2.2
    e = e[..., None]; return np.where(e < .5, lo + (mid - lo) * e * 2, mid + (hi - mid) * np.clip(e * 2 - 1, 0, 1.2))
brush = noise(7, .09) + .6 * noise(2.2, .07)
pat = noise(9, 7) * .6 + noise(2.6) * .4
by, bx = ny + .030 * brush + .05 * noise(26, 18), nx + .02 * n1 + .07 * (X - 50) / 50
m = brass(bx, by, nz, .05)
m *= (1.0 + .17 * np.cos((X * .62 - Y) * .105 + 1.5 + .5 * noise(30, 16)) + .035 * brush - .10 * step(.2, 1.3, pat) - .13 * step(-8, -1, pd) * step(-.6, 1, pat) - .22 * step(-1.1, 0, pd) * (pd < 0) - .20 * np.exp(-((pd + 1.9) / .16) ** 2) - .10 * np.exp(-((pd + 2.5) / .1) ** 2))[..., None]
m *= (ao * (1 - .55 * sh) * (1.06 - .10 * (X / 100)))[..., None]
a = np.clip(plate + (pin < 1.5), 0, 1)[..., None]; img = img * (1 - a) + m * a
wb = brass(nx * 2 + .10 * noise(3), ny * 2 + .10 * noise(4), nz, .1) * 1.0
a = (WIRE * (.86 + .1 * n1)).clip(0, 1)[..., None]; img = img * (1 - a) + wb * a

img *= (1 - .33 * step(.62, 1.25, np.hypot((X - 46) / 74, (Y - 92) / 128)))[..., None]
img = np.clip(img, 0, None); img = np.where(img > .72, .72 + .28 * np.tanh((img - .72) / .28), img) ** (1 / 2.2)
img += (rng.standard_normal((H, W)).astype(F) * .006)[..., None]
im = Image.fromarray((np.clip(img, 0, 1) * 255 + .5).astype("u1"))
OUT.parent.mkdir(parents=True, exist_ok=True)
if K > 10.8: im = im.resize((1080, 2160), Image.LANCZOS)
im.save(OUT, quality=74, method=6) if OUT.suffix == ".webp" else im.save(OUT)
print(OUT, im.size, OUT.stat().st_size // 1024, "KB")
