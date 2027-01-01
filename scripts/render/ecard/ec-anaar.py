"""Art of the eCard "Anaar": a pomegranate bough in flower and fruit, tied round by a gold band that carries the names.
  python scripts/render/ecard/ec-anaar.py [width=1080] [oversample=1.6] [out dir]
Modelled as parametric surfaces and lit by the small renderer of "Chameli" (ec-chameli.mesh.py). Units: cqw, y down."""
import importlib.util, sys, os
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("mesh", os.path.join(here, "ec-chameli.mesh.py")); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
F = np.float32
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1080
SS = float(sys.argv[2]) if len(sys.argv) > 2 else 1.6
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, "../../../public/templates/ecard/ec-anaar")
PX = W / 100 * SS
rng = np.random.default_rng(21)
L = np.array([-0.55, -0.62, 0.70], F); L /= np.linalg.norm(L)
hx = lambda h: (np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], F) / 255) ** 2.2  # all colours are mixed as linear light
PETAL, ROOT, EDGE = hx("#98102e"), hx("#4c081c"), hx("#cf3a52")
WAX, WAX2 = hx("#9c1a24"), hx("#d4553a")
GREEN, GREEN2, BRONZE, RIB = hx("#47683a"), hx("#7d9650"), hx("#8a4a33"), hx("#b9c184")
TWIG, CREAM, RIND, BLUSH = hx("#6d4a38"), hx("#eed9a4"), hx("#98182c"), hx("#d07a48")
PETALM, LEAFM, GOLD, ARIL, WAXM, MATT = 1, 2, 3, 5, 6, 7
BAND = (94.0, 114.5)
mix = lambda a, b, k: a * (1 - k) + b * k
unit = lambda v: v / (np.linalg.norm(v) + 1e-9)


def frame(d, spin=0.0):
    """Rotation that turns the local y axis into direction d."""
    d = unit(np.array(d, F)); u = unit(np.cross(d, [0.13, 0.21, 1.0])); w = np.cross(u, d); c, s = np.cos(spin), np.sin(spin)
    return np.stack([c * u + s * w, d, -s * u + c * w], 1).astype(F)


def put(st, P, R, at, size, col, mat): st.surf((P * size) @ R.T + np.asarray(at, F), col, mat)
def grid(a0, a1, b0, b1, a, b): return np.meshgrid(np.linspace(a0, a1, a, dtype=F), np.linspace(b0, b1, b, dtype=F), indexing="ij")


def crumple(s, v, n=9, f=9):
    """Folds of tissue: a few ridged waves that fan out from the root."""
    o = 0 * s
    for _ in range(n):
        a, b, c = rng.uniform(0.2, f * 0.7), rng.uniform(-f, f), rng.uniform(0, 6.3); o += (1 - 2 * np.sqrt(np.sin(a * s + b * v * (0.4 + 0.6 * s) + c) ** 2 + .035)) / (1.5 + (abs(a) + abs(b)) * 0.32)
    return o / n * 2.4


def flower(st, at, d, size, open_=1.0, spin=None, stamens=46, dropped=False):
    """at: foot of the calyx. d: where the mouth looks. size: length of the calyx with its teeth."""
    R = frame(d, rng.uniform(0, 1) if spin is None else spin)
    t, a = grid(0, 1, 0, 2 * np.pi, 40, 60)
    r = np.interp(t, [0, .05, .15, .32, .5, .68, .84, 1], [.04, .09, .15, .205, .195, .20, .245, .25 + .09 * open_]) * (1 + .035 * np.cos(6 * a) * t)
    k = (0.5 + 0.5 * np.cos(a * 6))[..., None] * 0.18 + np.clip(1 - t * 2.4, 0, 1)[..., None] * 0.5
    put(st, np.stack([r * np.cos(a), t * .64, r * np.sin(a)], -1), R, at, size, mix(WAX, WAX2, k), WAXM)
    rim = .25 + .09 * open_
    for i in range(6):  # the thick pointed teeth of the calyx
        q = i * np.pi / 3; s, v = grid(0, 1, -1, 1, 26, 15); wd = rim * .60 * (1 - s ** 1.5) ** .8 + .004; flare = rng.uniform(.8, 1.15) * open_
        rad = rim + flare * (.10 * s + .25 * s ** 2) - .32 * wd * v ** 2; y = .63 + .36 * s - flare * .16 * s ** 2.2 - .05 * np.abs(v) * s * (1 - s)
        e1, e2 = np.array([np.cos(q), 0, np.sin(q)], F), np.array([-np.sin(q), 0, np.cos(q)], F)
        put(st, rad[..., None] * e1 + (v * wd)[..., None] * e2 + y[..., None] * np.array([0, 1, 0], F), R, at, size, mix(WAX, WAX2, (.15 + .7 * np.abs(v) ** 3 * (1 - s) + .35 * s)[..., None]), WAXM)
    for j, n in ((0, 6), (1, 5)) if open_ > .35 else ():  # crumpled petals, an outer and an inner ring
        for i in range(n):
            q = (i + .5 + .25 * j) * 2 * np.pi / n + rng.uniform(-.13, .13); s, v = grid(0, 1, -1, 1, 84, 76)
            ln = (.66 - .16 * j) * rng.uniform(.9, 1.1); edge = 1 - .30 * np.abs(v) ** 3 + .045 * np.sin(v * 7 + i) + .022 * np.sin(v * 19 + 2 * i); S = s * edge
            wd = (.10 + .50 * np.sin(np.pi * np.clip(.06 + .70 * s, 0, 1)) ** .8) * (1 - .12 * j); f = crumple(s, v); out = open_ * rng.uniform(.85, 1.1) * (1 - .45 * j)
            rad = .19 + ln * S * .88 * out - .10 * v ** 2 * s; y = .52 + ln * (S * (1.05 - .45 * out) - .42 * out * S ** 2.4) + .05 * v ** 2
            amp = (.085 * s ** .7)[...] * f; e1, e2 = np.array([np.cos(q), 0, np.sin(q)], F), np.array([-np.sin(q), 0, np.cos(q)], F)
            P = (rad + amp * .55)[..., None] * e1 + (v * wd)[..., None] * e2 + (y + amp * .8)[..., None] * np.array([0, 1, 0], F)
            vein = np.exp(-((v * 4.5 + .3 * f) % 1 - .5) ** 2 * 30) * (1 - s) * .5
            c = mix(ROOT, PETAL, np.clip(s * 1.5 + .1, 0, 1)[..., None]); c = mix(c, EDGE, np.clip(.25 * f + .42 * s ** 3, 0, .7)[..., None]); c = mix(c, ROOT, (vein * .5)[..., None])
            put(st, P, R, at, size, c, PETALM)
    if open_ > .35:
        for i in range(stamens):
            q, rr_ = rng.uniform(0, 6.28), np.sqrt(rng.random()); b0 = .17 * rr_; b1 = b0 + .16 * rr_ * open_ + rng.uniform(-.02, .03); h = rng.uniform(.84, 1.08) - .10 * rr_
            p = np.array([[b0 * np.cos(q), .5, b0 * np.sin(q)], [b0 * 1.1 * np.cos(q + .1), (h + .5) / 2 + .06, b0 * 1.1 * np.sin(q + .1)], [b1 * np.cos(q + .2), h, b1 * np.sin(q + .2)]], F)
            p = (p * size) @ R.T + np.asarray(at, F); st.tube(p, [.0085 * size, .006 * size], hx("#d4503f"), MATT, 5, 5)
            g = unit(p[2] - p[1] + rng.normal(0, .35, 3)); st.tube([p[2] - g * .018 * size, p[2] + g * .002, p[2] + g * .02 * size], np.array([.007, .019, .006]) * size, mix(hx("#e0a02c"), hx("#f6d878"), rng.random()), MATT, 6, 5)


def leaf(st, x, y, z, ang, ln, tilt=0.0, roll=0.0, young=0.0, wide=.155, bend=0.0):
    """Oblong glossy leaf with a pale midrib; roll turns it about its length, tilt lifts the tip."""
    s, v = grid(0, 1, -1, 1, 70, 29); wd = wide * np.sin(np.pi * (.03 + .97 * s) ** .86).clip(0) ** .72 + .006 * (1 - s); ph = rng.uniform(0, 6)
    Z = .11 * np.sin(s * 2.6) - .20 * s ** 2.4 + .35 * wd * np.abs(v) ** 1.3 + .012 * np.sin(s * 15 + ph + np.sign(v) * 1.1) * np.abs(v) ** 2
    side = np.abs(np.sin(np.pi * (s * 9 - np.abs(v) * 1.5))) ; Z = Z + .0035 * side * (np.abs(v) > .06) - .012 * np.exp(-(v / .07) ** 2)
    P = np.stack([s, v * wd + bend * s ** 2 * .3, Z], -1); R = M.rot(0, 0, ang) @ M.rot(0, -tilt, 0) @ M.rot(roll, 0, 0)
    tone_ = rng.uniform(0, .45); c = mix(GREEN, GREEN2, (tone_ + .25 * s * np.abs(v))[..., None]); c = mix(c, GREEN * .6, (.35 * (1 - s) ** 3)[..., None]); c = mix(c, BRONZE, np.clip(young * (.5 + .7 * s), 0, .95)[..., None])
    c = mix(c, RIB if young < .5 else hx("#c9705a"), np.clip(np.exp(-(v / .055) ** 2) * (1 - .55 * s) + .16 * np.exp(-((side) / .22) ** 2) * (1 - np.abs(v)), 0, .9)[..., None]); c = mix(c, hx("#9a4a36"), (.45 * np.abs(v) ** 14)[..., None])
    st.surf((P * ln) @ R.T + np.array([x, y, z], F), c, LEAFM)


def aril(st, p, r, d=None, col=None):
    """One seed: a blunt, faceted drop."""
    t, a = grid(0, 1, 0, 2 * np.pi, 34, 22); t = np.pi * (t - np.sin(2 * np.pi * t) / 6.6).clip(.0004, .9996); R = frame(rng.normal(0, 1, 3) * [1, 1, .5] if d is None else d, rng.uniform(0, 6)); n = 5
    q = .86 + .14 * np.cos(((a * n / (2 * np.pi)) % 1 - .5) * 2 * np.pi / n * 1.0) / np.cos(np.pi / n); w = np.sin(t) ** .72 * q * (1 - .22 * np.cos(t))
    c = mix(hx("#8a0620"), hx("#c41a38"), rng.random()) if col is None else col
    for k, o in ((1, 0), (.99, .11), (.98, .2)): put(st, np.stack([w * np.cos(a + o), -1.28 * np.cos(t), w * np.sin(a + o)], -1), R, p, r * k, c, ARIL)  # the inner copies close gaps between samples


class Canvas(M.Stage):
    def holed(s, P, N, C, keep, mat):
        """A dense grid splatted as it is, with some points left out."""
        x, y = (P[..., 0] * s.px).astype(int).ravel(), ((P[..., 1] - s.y0) * s.px).astype(int).ravel(); z = P[..., 2].ravel()
        k = np.flatnonzero(keep.ravel() & (x >= 0) & (x < s.W) & (y >= 0) & (y < s.H)); k = k[np.argsort(z[k], kind="stable")]; i = y[k] * s.W + x[k]; ok = z[k] >= s.z.ravel()[i]; k, i = k[ok], i[ok]
        s.z.reshape(-1)[i] = z[k]; s.n.reshape(-1, 3)[i] = N.reshape(-1, 3)[k]; s.c.reshape(-1, 3)[i] = C.reshape(-1, 3)[k]; s.m.reshape(-1)[i] = mat


def fruit(st, at, R0, d):
    """Ripe fruit, crown along d, its rind burst open towards the viewer."""
    at = np.asarray(at, F); R = frame(d, 0.35); n = int(R0 * st.px * 8.6); t, a = grid(.002, np.pi - .002, 0, 2 * np.pi, n // 2, n)
    shape = lambda t, a: 1 + .028 * np.cos(6 * a) * np.sin(t) ** 2 - .05 * np.cos(t) ** 6 + .02 * np.cos(3 * a + 1)
    def point(t, a, k=1.0): r = shape(t, a) * k; return np.stack([r * np.sin(t) * np.cos(a), -.94 * r * np.cos(t), r * np.sin(t) * np.sin(a)], -1)
    P = point(t, a); N = np.cross(np.gradient(P, axis=0), np.gradient(P, axis=1)); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9; N *= np.sign((N * P).sum(-1, keepdims=True))
    pn, wn = P @ R.T, N @ R.T
    # the burst: a torn almond in the plane of the picture
    c0, ax = np.array([-.13, .03], F), np.array([np.cos(-1.12), np.sin(-1.12)], F); u = (pn[..., 0] - c0[0]) * ax[0] + (pn[..., 1] - c0[1]) * ax[1]; v = -(pn[..., 0] - c0[0]) * ax[1] + (pn[..., 1] - c0[1]) * ax[0]
    def half(u): return .37 * np.sqrt(np.clip(1 - (u / .66) ** 2, 0, 1)) * (1 - .22 * u) * (1 + .10 * np.sin(u * 13 + 1) + .05 * np.sin(u * 31))
    gap = np.abs(v + .05 * np.sin(u * 5)) - half(u); keep = (gap > 0) | (pn[..., 2] < 0) | (np.abs(u) > .66)
    g = rng.standard_normal((40, 80)).astype(F); cloud = np.asarray(Image.fromarray(g).resize((n, n // 2), Image.BICUBIC)); g = rng.standard_normal((n // 9, n // 5)).astype(F); speck = np.asarray(Image.fromarray(g).resize((n, n // 2), Image.BICUBIC))
    c = mix(RIND, BLUSH, np.clip(.04 + .10 * cloud + .50 * np.exp(-((a - 3.7) / .9) ** 2) * np.sin(t) + .35 * np.cos(t) ** 8, 0, .85)[..., None]); c = mix(c, hx("#6a2a1c"), np.clip(speck - 1.5, 0, .55)[..., None]); c = mix(c, hx("#5e0c1c"), .5 * np.exp(-np.abs(gap) / .035)[..., None])
    wn = wn + (speck * .018)[..., None]; wn /= np.linalg.norm(wn, axis=-1, keepdims=True); st.holed(pn * R0 + at, wn, c, keep, WAXM)
    for m in np.linspace(0, 2, 12):  # thickness of the rind, then the pale pith
        kp = (gap > -.022 * (m + 1)) & (gap < .05) & (pn[..., 2] > 0) & (np.abs(u) < .70); st.holed(pn * R0 * (.985 - .035 * m) + at, wn, np.broadcast_to(mix(CREAM, hx("#e59a6a"), .35 - .15 * m), P.shape), kp, MATT)
    zz = np.sqrt(np.clip(1 - pn[..., 0] ** 2 - pn[..., 1] ** 2, 0, 1)); st.holed(np.stack([pn[..., 0], pn[..., 1], zz * .74], -1) * R0 + at, wn, np.broadcast_to(hx("#d9a070"), P.shape), (pn[..., 2] > 0) & (gap < .03) & (np.abs(u) < .70), MATT)
    step = .145
    for i, uu in enumerate(np.arange(-.66, .66, step * .86)):
        for vv in np.arange(-.48, .48, step) + (i % 2) * step / 2:
            uu2, vv2 = uu + rng.uniform(-.018, .018), vv + rng.uniform(-.018, .018)
            if abs(vv2) > half(np.array(uu2)) - .018 or abs(uu2) > .64: continue
            p = np.array([c0[0] + uu2 * ax[0] - vv2 * ax[1], c0[1] + uu2 * ax[1] + vv2 * ax[0]]); z = .80 * np.sqrt(max(0, 1 - (p ** 2).sum())) + rng.uniform(-.02, .03); aril(st, at + np.array([p[0], p[1], z]) * R0, .083 * R0, [p[0] + rng.normal(0, .3), p[1] + rng.normal(0, .3), .9])
    s, b = grid(0, 1, 0, 2 * np.pi, 18, 40); r = .26 - .04 * np.sin(s * 3) + .05 * s ** 2; put(st, np.stack([r * np.cos(b), .84 + .17 * s, r * np.sin(b)], -1), R, at, R0, mix(RIND, WAX2, .2), WAXM)
    for i in range(6):  # crown
        q = i * np.pi / 3 + .2; s, v = grid(0, 1, -1, 1, 24, 13); wd = .165 * (1 - s ** 1.6) ** .8 + .003; fl = rng.uniform(.5, 1.3); rad = .27 + .05 * s + .16 * fl * s ** 2 - .4 * wd * v ** 2
        e1, e2 = np.array([np.cos(q), 0, np.sin(q)], F), np.array([-np.sin(q), 0, np.cos(q)], F); put(st, rad[..., None] * e1 + (v * wd)[..., None] * e2 + (.99 + .27 * s - .05 * fl * s ** 2)[..., None] * np.array([0, 1, 0], F), R, at, R0, mix(RIND, hx("#c9825a"), (.15 + .6 * s ** 2)[..., None]), WAXM)
    for i in range(26): q, r = rng.uniform(0, 6.3), .2 * np.sqrt(rng.random()); st.tube((np.array([[r * np.cos(q), .85, r * np.sin(q)], [r * np.cos(q), 1.0, r * np.sin(q)], [r * 1.1 * np.cos(q + .3), 1.12, r * 1.1 * np.sin(q + .3)]], F) * R0) @ R.T + at, [.012 * R0, .016 * R0], hx("#a8763c"), MATT, 5, 5)


def twig(st, pts, r, col=TWIG): return st.tube(pts, r, col, MATT, 10, 16)


def band(st):
    """Flat ring band: softly domed, a raised thread at each edge, lightly hammered. Names are set in HTML on top."""
    y0, y1 = BAND; h = y1 - y0; ys = np.linspace(y0, y1, int(h * st.px * 1.3), dtype=F); xs = np.linspace(-.5, 100.5, int(101 * st.px * 1.3), dtype=F); y, x = np.meshgrid(ys, xs, indexing="ij")
    q = (y - y0) / h * 2 - 1; bump = M.noise(y.shape, 2.6 * st.px * 1.3, rng, 2); e = np.minimum(y - y0, y1 - y); th = lambda c, w: np.sqrt(np.clip(1 - ((e - c) / w) ** 2, 0, 1))
    z = 3.4 + .9 * (1 - np.abs(q) ** 3.2) + .42 * th(.62, .5) + .16 * th(1.5, .2) + bump * .018 * (e > 1.9); gy, gx = np.gradient(z, ys[1] - ys[0], xs[1] - xs[0]); N = np.stack([-gx, -gy, np.ones_like(z)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True)
    st.holed(np.stack([x, y, z], -1), N, np.broadcast_to(np.array([1, .78, .42], F), N.shape), np.ones_like(z, bool), GOLD)


def scene(st):
    # the bough comes in at the upper right, arches to the left and passes under the band
    twig(st, [(104, 9, 2), (90, 20, 2.2), (77, 28.5, 2.4), (61, 34, 2.6), (44, 41, 2.6), (30, 51, 2.4), (20, 64, 2), (11, 80, 1.6), (6, 100, 1)], [1.2, 1.05, .9, .78, .66, .56, .48, .4])
    twig(st, [(80, 27, 2.4), (83.5, 36, 3), (82.5, 44, 4.4), (81, 51, 5)], [.6, .46, .5, .6]); twig(st, [(54, 36.8, 2.6), (55, 44, 3.4), (51, 50, 4)], [.42, .3, .34]); twig(st, [(36, 46, 2.5), (22, 42, 3), (12.5, 45.5, 3.2)], [.4, .28, .3])
    twig(st, [(23, 60, 2.2), (26, 66, 2), (29, 75, 2)], [.36, .3, .34]); twig(st, [(92, 18.5, 2.2), (88, 10, 2.4), (77, 5, 2.4)], [.5, .34, .2]); twig(st, [(16, 77, 1.8), (8, 80, 2.6), (3, 79, 3)], [.3, .24, .2])
    for a in [(96, 15, 1.5, 1.9, 15, .2, .4), (88, 21.5, 1.6, 2.6, 15, .1, -.3), (86, 9, 2, -2.3, 12, .2, .3), (77, 5, 2.4, 3.0, 13, .1, .3), (78, 5, 2.4, 2.35, 11, .2, -.5), (80, 28, 2, -1.9, 15, .1, .4), (77, 29, 2.6, -2.75, 16, .15, .35), (69, 31.5, 2.5, 1.15, 15, .1, -.4), (66, 32.5, 2.6, -1.3, 12, .2, .5), (61, 34, 2.6, -2.75, 13, .1, .3), (47, 39.8, 2.5, -2.0, 13, .25, -.4), (45, 41, 2.6, 1.9, 14, .1, .4), (38, 45, 2.5, -2.45, 14, .15, .4), (30, 51, 2.4, -3.05, 15, .1, -.3), (26, 56, 2.2, .35, 15, .1, .4), (20, 66, 2, 2.75, 17, .1, .4), (18, 71, 2, .5, 15, .05, -.3), (16, 78, 1.8, .15, 15, 0, .4), (14, 84, 1.7, 2.4, 14, 0, .3), (83, 35, 3, .3, 14, .1, .3), (83, 36, 2.6, 2.3, 13, .1, -.4), (55, 43, 3, .35, 13, .15, .3), (91, 19.5, 2.4, .9, 15, .1, .3), (50, 38.8, 2.4, -.95, 11, .2, .4), (57, 36, 2.6, .75, 15, .1, .4), (82.5, 42, 3.6, .55, 15, .2, .4), (83, 41, 3, 2.75, 14, .1, .3), (28, 68, 3, -.2, 14, .2, .4), (29, 71, 3, .25, 17, .2, -.3), (11, 80, 1.6, 2.9, 14, .1, .3), (96, 15.5, 2.2, 1.2, 14, .1, -.3), (70, 31, 2.6, .55, 14, .1, .4)]:
        leaf(st, *a[:5], tilt=a[5], roll=a[6], bend=rng.uniform(-.5, .5), young=max(0, rng.uniform(-1.6, .5)))
    for a in [(3, 79, 3, 3.0, 9, .2, .3), (4, 79, 3, -2.3, 10, .2, .3), (22, 42, 3, -1.7, 10, .2, .3), (12.5, 45.5, 3, -2.6, 9, .3, .3)]: leaf(st, *a[:5], tilt=a[5], roll=a[6], young=.9)
    fruit(st, (79, 66.5, 8), 16.6, (-.18, 1, .30))
    flower(st, (51, 49.5, 4.2), (-.34, .84, .46), 18.5, .95)
    flower(st, (12.8, 45.3, 3.4), (-.25, .95, .10), 12, .2)
    flower(st, (28.5, 75, 1.5), (-.16, .22, .92), 22, 1.05, stamens=80)
    band(st)


def foot(st):
    """What has dropped from the bough: one flower and a few seeds."""
    flower(st, (5, 194, 1.6), (.84, -.26, .48), 13, .95)
    for x, y, r in [(91.5, 186.5, 1.15), (94.6, 191.8, 1.2), (87.4, 192.4, 1.1), (82.4, 195.6, 1.1), (90.3, 196.6, 1.15), (74.5, 194.3, 1.0), (96.6, 181.3, 1.0), (30.5, 195.8, 1.0)]: aril(st, (x, y, r), r)


def light(st):
    hit = st.z > -50; z = np.where(hit, st.z, 0).astype(F); sh = M.shadow(z, L, PX, 13, 130, .20); ao = M.occlusion(z, PX); n = st.n; m = st.m; nl = n @ L; sky = .5 - .5 * n[..., 1]
    soft = np.where(m == PETALM, .55, .22).astype(F); wrap = np.clip((nl + soft) / (1 + soft), 0, 1); s_ = (.08 + .92 * sh)
    col = st.c * (np.array([1.22, 1.14, .98], F) * (wrap * s_)[..., None] + np.array([.34, .37, .36], F) * ((.55 + .75 * sky) * ao)[..., None])
    col += (st.c ** .72 * np.array([.16, .05, .05], F) * np.where(m == PETALM, ao, 0)[..., None])  # light that comes through the tissue
    h = unit(L + np.array([0, 0, 1], F)); sp = np.clip(n @ h, 0, 1); fres = (1 - np.clip(n[..., 2], 0, 1)) ** 3
    for mat, g, p, f in ((LEAFM, .15, 22, .10), (WAXM, .30, 42, .10), (PETALM, .05, 10, .05), (MATT, .05, 14, .02)): k = m == mat; col[k] += ((g * sp[k] ** p * s_[k]) + f * fres[k] * ao[k])[:, None] * np.array([1, .97, .92], F)
    k = m == ARIL; back = np.clip(-(n[k] @ (L * [1, 1, -.2])) * .9 + .25, 0, 1); col[k] = st.c[k] * (.30 + .55 * wrap[k] * s_[k])[:, None] + hx("#ff3b4c") * (back ** 2 * .55 * ao[k])[:, None] + (np.clip(sp[k] ** 90, 0, 1) * .95 * s_[k] + .08 * sp[k] ** 8)[:, None]
    k = m == GOLD; e = n[k]; X = np.nonzero(k)[1] / st.px; u = -(2 * e[:, 2] * e[:, 1]) * .95 - 2 * e[:, 2] * e[:, 0] * .5 + .10 * np.sin(X * .085 + .6) + .05 * np.sin(X * .21)
    v = np.interp(u, [-1.1, -.6, -.28, -.08, .08, .3, .6, 1.1], [.20, .34, .62, .80, .88, 1.06, 1.22, .75]).astype(F); v *= .42 + .58 * sh[k]; gold = np.array([1.0, .70, .30], F); col[k] = gold ** (1.45 - .75 * np.clip(v, 0, 1))[:, None] * v[:, None] * .95 + np.clip(v - .95, 0, 1)[:, None] * .7
    return col, hit, sh, ao


def down(a):
    im = [Image.fromarray(a[..., i].astype(F)) for i in range(a.shape[-1])]; return np.stack([np.asarray(i.resize((W, int(round(a.shape[0] / SS))), Image.LANCZOS)) for i in im], -1)
def tone(c): c = np.clip(c, 0, None); c = np.where(c > .8, .8 + .2 * np.tanh((c - .8) / .22), c); return np.clip(c, 0, 1) ** (1 / 2.2)


# ground: pistachio cotton paper
H = W * 2; yy, xx = np.meshgrid(np.linspace(0, 200, H, dtype=F), np.linspace(0, 100, W, dtype=F), indexing="ij")
k = W / 1080; pulp = M.noise((H, W), 26 * k, rng, 3); tooth = M.blur(rng.standard_normal((H, W)).astype(F), 1.1 * k) * 2.2 * k; hgt = pulp * .10 + tooth * .22; gy, gx = np.gradient(hgt); relief = 1 + .10 * (gx * -L[0] + gy * -L[1]) * -1
sun = np.exp(-(((xx - 20) / 85) ** 2 + ((yy - 30) / 130) ** 2)); flat = hx("#cdd1b2") * (.90 + .22 * sun + M.noise((H, W), 420 * k, rng, 2) * .018)[..., None] * relief[..., None]
edge = np.minimum(np.minimum(xx, 100 - xx), np.minimum(yy, 200 - yy)); flat *= (1 - .10 * np.exp(-edge / 9))[..., None]
for top, hh, draw in ((0.0, 140, scene), (168.0, 32, foot)):
    st = Canvas(100, hh, PX, top); draw(st); col, hit, sh, ao = light(st); a = down(hit[..., None].astype(F)).clip(0, 1); c = down(np.where(hit[..., None], col, 0)); s = (down(np.stack([sh, ao], -1) * ~hit[..., None]) / np.maximum(1 - a, .04)).clip(0, 1); i = int(round(top * W / 100)); n = min(a.shape[0], H - i)
    q = ((.34 + .66 * s[..., :1]) * (.45 + .55 * s[..., 1:])) ** np.array([1.05, 1.0, 1.05], F); flat[i:i + n] = (flat[i:i + n] * q[:n]) * (1 - a[:n]) + np.clip(c[:n], 0, None); del st, col, hit, sh, ao
os.makedirs(OUT, exist_ok=True); img = Image.fromarray((tone(flat) * 255 + rng.random((H, W, 1)) * 1.6 - .3).clip(0, 255).astype(np.uint8))
if W < 1000: img.save(OUT + "/draft.png")
else: img.save(OUT + "/scene.webp", quality=88, method=6); print("scene.webp", os.path.getsize(OUT + "/scene.webp") // 1024, "KB")
