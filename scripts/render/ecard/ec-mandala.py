"""Rajat Mandala card art. Run: python scripts/render/ecard/ec-mandala.py   (numpy + Pillow, under a minute)

Two kundan half mandalas modelled as one height map in card units (card = 100 x 200), then lit:
height -> normals -> metal reflecting a small studio, stones with their own facets, pearls, cast shadow on silk.
Writes public/templates/ecard/ec-mandala/card.webp (the whole background, 1080 x 2160).
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[3] / "public/templates/ecard/ec-mandala"
W, SS = 1080, 3
S = W * SS / 100            # pixels per card unit while drawing
BAND = 45                   # height of each mandala strip, card units
CY = 12.2                   # the mandala centre sits this far outside the card edge
LIGHT = np.array([-0.52, -0.62, 0.59], np.float32); LIGHT /= np.linalg.norm(LIGHT)
SILK, SILVER, GOLD, PEARL, POLKI, GARNET, EMERALD, OXID = range(8)
F = np.float32


def blur(a, r):
    """Three box passes, close to a gaussian of radius r (pixels)."""
    r = max(1, int(round(r)))
    for _ in range(3):
        for ax in (0, 1):
            p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)], mode="edge").astype(np.float64)
            c = np.cumsum(p, ax)
            n = a.shape[ax]
            a = ((np.take(c, range(2 * r + 1, 2 * r + 1 + n), ax) - np.take(c, range(0, n), ax)) / (2 * r + 1)).astype(F)
    return a


def step(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def shift(a, dy, dx):
    """Move down and right, repeating the edge."""
    return np.pad(a, ((dy, 0), (dx, 0)), mode="edge")[:a.shape[0], :a.shape[1]]


def hash1(k, s=0.0):
    v = np.sin(k * 127.1 + s * 311.7) * 43758.5453
    return (v - np.floor(v)).astype(F)


class Relief:
    def __init__(self, bottom):
        h, w = int(BAND * S), int(100 * S)
        y, x = np.mgrid[0:h, 0:w].astype(F)
        self.x = (x + .5) / S - 50
        y = (y + .5) / S
        self.y = (BAND - y + CY) if bottom else (y + CY)   # distance from the centre, into the card
        self.r = np.hypot(self.x, self.y)
        self.th = np.arctan2(self.x, self.y)               # 0 on the card's axis
        self.flip = -1 if bottom else 1
        self.seed = 17.0 if bottom else 3.0
        self.H = np.zeros((h, w), F)
        self.M = np.zeros((h, w), np.uint8)
        self.nx = np.zeros((h, w), F); self.ny = np.zeros((h, w), F)   # facet normals of stones
        self.glow = np.zeros((h, w), F)                                # light inside a stone

    def zone(self, r0, r1):
        self.i = np.nonzero(((self.r > r0) & (self.r < r1)).ravel())[0]
        self.zr, self.zth = self.r.ravel()[self.i], self.th.ravel()[self.i]

    def fold(self, n, off=0.0, rc=0.0):
        """Local coordinates of the nearest of n copies: x along the ring, y outward from radius rc."""
        t = self.zth * n / (2 * np.pi) - off
        k = np.round(t)
        d = (t - k) * 2 * np.pi / n
        return self.zr * np.sin(d), self.zr * np.cos(d) - rc, k, (k + off) * 2 * np.pi / n

    def put(self, d, h, mat):
        """Lay a shape (d < 0 inside) with its own height map on top."""
        m = d < 0
        j = self.i[m]
        self.H.ravel()[j] = (h[m] if isinstance(h, np.ndarray) else h)
        self.M.ravel()[j] = mat
        return m, j

    def wire(self, c, rad, mat, base=0.0, squash=1.0):
        self.put(np.abs(c) - rad, base + squash * np.sqrt(np.maximum(rad * rad - c * c, 0)), mat)

    def dome(self, d, width, height, mat, base=0.0):
        t = np.clip(-d / width, 0, 1)
        self.put(d, base + height * np.sqrt(1 - (1 - t) ** 2), mat)

    def beads(self, n, rc, rad, mat, base=0.0, off=0.0, only=None):
        x, y, k, _ = self.fold(n, off, rc)
        d = np.hypot(x, y) - rad * (1 + .07 * (hash1(k, self.seed) - .5))
        if only is not None: d = np.where(only(k), d, 1)
        self.put(d, base + np.sqrt(np.maximum(rad * rad - x * x - y * y, 0)), mat)

    def rope(self, rc, rad, n, mat, base=0.0):
        c = self.zr - rc
        tw = np.sin(self.zth * n + c / rad * 1.9)
        self.put(np.abs(c) - rad * (.9 + .1 * tw), base + np.sqrt(np.maximum(rad * rad - c * c, 0)) * (.82 + .3 * np.abs(tw) ** .7), mat)

    def stone(self, d, x, y, k, ang, hw, hh, depth, mat, base, facets=8):
        """A kundan-set stone: irregular hand-cut facets round a table. (x, y) from its centre, ang = its turn."""
        m = d < 0
        j = self.i[m]
        x, y, k, d = x[m] / hw, y[m] / hh, k[m], d[m]
        t = np.clip(-d / depth, 0, 1)
        a = np.arctan2(x, y)
        q = a * facets / (2 * np.pi) + .35 * (hash1(k, 5.1 + self.seed) - .5)
        f = np.round(q)
        fa = (f - .35 * (hash1(k, 5.1 + self.seed) - .5)) * 2 * np.pi / facets
        seed = k * 13.0 + np.mod(f, facets)
        r1, r2 = hash1(seed, 1.3 + self.seed), hash1(seed, 7.7 + self.seed)
        edge = .30 + .16 * r1
        tab = t > edge + .1
        star = (t > edge) & ~tab
        slope = np.where(tab, .05, np.where(star, .32, .75 + .25 * r2))
        fx, fy = np.sin(fa) * slope, np.cos(fa) * slope
        # a table of an uncut stone is never quite flat: a few broad planes
        g = np.floor(1.25 * (x * np.cos(k * 2.1) + y * np.sin(k * 2.1)) + .5 + .3 * hash1(k, 3.3))
        fx = fx + np.where(tab, .34 * (hash1(k * 7 + g, 2.9) - .5), 0)
        fy = fy + np.where(tab, .34 * (hash1(k * 7 + g, 8.3) - .5), 0)
        ca, sa = np.cos(ang[m]), np.sin(ang[m])
        nx = fx * ca + fy * sa
        ny = (-fx * sa + fy * ca) * self.flip
        self.H.ravel()[j] = base + .35 * depth * np.sqrt(t)
        self.M.ravel()[j] = mat
        self.nx.ravel()[j], self.ny.ravel()[j] = nx, ny
        px = (x * hw * ca + y * hh * sa) / max(hw, hh)
        py = (-x * hw * sa + y * hh * ca) * self.flip / max(hw, hh)
        # light enters upper left and gathers at the far side, broken by the facets
        self.glow.ravel()[j] = np.clip(.42 + .55 * (px * .64 + py * .76) + .55 * (r1 - .5) + .3 * (hash1(k * 7 + g, 4.4) - .5) * tab, 0, 1.3) * step(t, 0, .22)

    def setting(self, d, x, y, k, ang, hw, hh, rim, mat, base, rimmat=SILVER, facets=8, lip=.2):
        """Raised bezel, then the stone pressed inside it."""
        t = np.clip(-d / rim, 0, 1)
        self.put(d, base + lip * np.sqrt(np.maximum(1 - (2 * t - 1) ** 2, 0)) + .25 * t, rimmat)
        self.stone(d + rim, x, y, k, ang, hw - rim, hh - rim, min(hw, hh) - rim, mat, base + .22, facets)


def petal(x, y, L, wmax, p=.62, tip=.9):
    """Distance to a pointed petal growing from y=0 to y=L."""
    def w(t):
        t = np.clip(t, 0, 1)
        return wmax * np.sin(np.pi * t ** p).clip(0) ** tip
    t = y / L
    w0 = w(t); dw = (w(t + .01) - w(t - .01)) / (.02 * L)
    d = (np.abs(x) - w0) / np.sqrt(1 + np.minimum(dw * dw, 9))
    return np.where((t <= 0) | (t >= 1), np.maximum(np.abs(x), .05) + np.maximum(-y, y - L).clip(0), d)


def chain(x, y, pts):
    """Distance to a tapering curved stroke given as (x, y, radius) points, densely interpolated."""
    d = np.full_like(x, 9)
    for (ax, ay, ar), (bx, by, br) in zip(pts[:-1], pts[1:]):
        vx, vy = bx - ax, by - ay
        t = np.clip(((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy + 1e-9), 0, 1)
        d = np.minimum(d, np.hypot(x - ax - t * vx, y - ay - t * vy) - (ar + t * (br - ar)))
    return d


def smooth_path(ctrl, n=18):
    """Catmull-Rom through control points."""
    c = np.array([ctrl[0], *ctrl, ctrl[-1]], float); out = []
    seg = len(ctrl) - 1
    for u in np.linspace(0, seg - 1e-6, n):
        i = int(u); t = u - i; a, b, e, g = c[i:i + 4]
        out.append(.5 * (2 * b + (e - a) * t + (2 * a - 5 * b + 4 * e - g) * t * t + (3 * b - a - 3 * e + g) * t ** 3))
    return [tuple(map(float, q)) for q in out]


def ellipse(x, y, a, b):
    q = np.hypot(x / a, y / b)
    return (q - 1) * np.minimum(a, b) * np.where(q > 1, 1, 1)


def build(bottom):
    R = Relief(bottom)
    # 1. heart: lotus of garnet petals, silver bezels
    R.zone(0, 15.6)
    R.put(R.zr - 15.2, .25, OXID)
    R.beads(36, 7.6, .55, PEARL, .3)
    R.wire(R.zr - 8.5, .2, GOLD, .4)
    x, y, k, a = R.fold(16, .5, 8.6)
    d = petal(x, y, 6.3, 1.5)
    R.setting(d, x, y - 3.3, k + 40, a, 1.5, 3.1, .3, POLKI, .3, SILVER, 7)
    x, y, k, a = R.fold(16, 0, 8.4)
    d = petal(x, y, 5.9, 1.72, .7)
    R.setting(d, x, y - 3.4, k, a, 1.72, 2.9, .34, GARNET, .75, GOLD, 9)
    R.beads(32, 14.55, .26, GOLD, .3, .5)
    # 2. gold rope and fine beading
    R.zone(14.8, 17)
    R.put(np.abs(R.zr - 15.9) - .95, .3, SILVER)
    R.rope(15.55, .5, 60, GOLD, .45)
    R.beads(144, 16.45, .29, SILVER, .4)
    # 3. pierced scallops, silk shows through
    R.zone(16.4, 23.4)
    x, y, k, a = R.fold(24, 0, 16.6)
    for rad, wd, mat, b in ((1.92, .33, SILVER, .25), (1.3, .17, GOLD, .2)):
        # an arch: straight legs, round head
        c = np.where(y > 2.3, np.hypot(x, y - 2.3), np.abs(x)) - rad
        R.wire(np.where(y > 0, c, 9), wd, mat, b)
    d = petal(x, y - .1, 3.6, .92, .75)
    R.setting(d, x, y - 2.1, k + 80, a, .92, 1.75, .2, EMERALD, .2, GOLD, 7)
    x, y, k, a = R.fold(24, .5, 20.4)
    R.put(np.hypot(x, y) - .78, .3, GOLD)
    R.put(np.hypot(x, y) - .62, .35 + np.sqrt(np.maximum(.62 ** 2 - x * x - y * y, 0)), PEARL)
    R.beads(24, 21.35, .24, SILVER, .25)
    R.wire(R.zr - 21.95, .22, SILVER, .3)
    R.beads(168, 22.5, .27, GOLD, .2)
    # 4. facing paisleys
    R.zone(22.6, 33.4)
    R.wire(R.zr - 23.05, .2, SILVER, .2)
    for off, L, m in ((0, 2.5, GOLD), (.5, 2.0, SILVER)):
        x, y, k, a = R.fold(64, off, 23.2)
        d = petal(x, y, L, .98, .72)
        t = np.clip(-d / .7, 0, 1)
        R.put(d, .12 + .42 * np.sqrt(1 - (1 - t) ** 2) - .16 * np.exp(-(x / .11) ** 2), m)
    x, y, k, a = R.fold(16, .5, 23)
    sx = np.abs(x); sgn = np.sign(x) + (x == 0)
    k2 = k * 2 + (sgn > 0)
    body = smooth_path([(2.75, 3.1, 2.05), (2.55, 4.6, 1.75), (1.95, 6.1, 1.12), (1.75, 7.3, .62), (2.3, 8.0, .36), (3.0, 7.75, .22), (3.05, 7.2, .14)], 22)
    d = chain(sx, y, body)
    R.dome(d, .45, .55, GOLD, .25)
    R.put(d + .42, .42, OXID)
    # granulation that follows the contour
    R.wire(d + .62, .1, GOLD, .45)
    ang = np.arctan2(sx - 2.7, y - 3.3)
    tt = ang * 22 / (2 * np.pi); dd = (tt - np.round(tt)) * 2 * np.pi / 22 * np.hypot(sx - 2.7, y - 3.3)
    dot = np.hypot(dd, d + .9) - .15
    R.put(np.where(y < 5.1, dot, 1), .45 + np.sqrt(np.maximum(.15 ** 2 - dd * dd - (d + .9) ** 2, 0)) * 1.3, SILVER)
    inner = chain(sx, y, smooth_path([(2.72, 3.0, .98), (2.55, 4.3, .74), (2.05, 5.6, .3), (1.9, 6.1, .12)], 10))
    gx = (sx - 2.55) * sgn
    R.setting(inner, gx, y - 3.5, k2, a, 1.02, 1.9, .2, GARNET, .5, GOLD, 9)
    for yy, rr in ((6.75, .24), (7.32, .19), (7.78, .15)):
        xx = {6.75: 1.82, 7.32: 1.84, 7.78: 2.2}[yy]
        q = np.hypot(sx - xx, y - yy); R.put(q - rr, .5 + np.sqrt(np.maximum(rr * rr - q * q, 0)), PEARL)
    # between a facing pair: a marquise stone on a pearl
    q = petal(x, y - 4.1, 4.2, .95, .85)
    R.setting(q, x, y - 6.5, k + 120, a, .95, 2.1, .2, POLKI, .3, SILVER, 7)
    for yy, rr in ((3.45, .44),):
        q = np.hypot(x, y - yy); R.put(q - rr, .25 + np.sqrt(np.maximum(rr * rr - q * q, 0)), PEARL if yy > 3 else GOLD)
    # back to back: emerald drop held by silver scrolls
    x, y, k, a = R.fold(16, 0, 23)
    sx = np.abs(x)
    sc = chain(sx, y, smooth_path([(.14, 3.5, .24), (.95, 4.6, .3), (1.75, 5.7, .3), (2.45, 7.0, .28), (2.2, 8.1, .25), (1.5, 8.05, .2), (1.5, 7.4, .24)], 24))
    R.dome(sc, .28, .42, SILVER, .2)
    q = petal(x, y - 4.5, 4.0, 1.12, .58)
    R.setting(q, x, y - 6.2, k + 160, a, 1.12, 1.95, .24, EMERALD, .35, GOLD, 8)
    for yy, rr in ((3.3, .48),):
        q = np.hypot(x, y - yy); R.put(q - rr, .25 + np.sqrt(np.maximum(rr * rr - q * q, 0)), PEARL if yy > 3 else GOLD)
    # 5. pearl strand between two gold wires
    R.zone(31.6, 35)
    R.put(np.abs(R.zr - 33.2) - 1.1, .25, OXID)
    R.wire(R.zr - 32.2, .24, GOLD, .35)
    R.beads(116, 33.2, .86, PEARL, .25)
    R.wire(R.zr - 34.25, .24, GOLD, .35)
    # 6. large polki petals over plain gold ones
    R.zone(33.9, 41.3)
    x, y, k, a = R.fold(32, .5, 34.2)
    d = petal(x, y, 6.1, 2.0, .7)
    t = np.clip(-d / 1.1, 0, 1)
    R.put(d, .2 + .75 * np.sqrt(1 - (1 - t) ** 2) - .22 * np.exp(-(x / .16) ** 2) + .05 * np.sin((y * 1.0 - np.abs(x) * 1.3) * 9), GOLD)
    R.beads(32, 39.75, .36, GARNET and PEARL, .5, .5)
    x, y, k, a = R.fold(32, 0, 34.3)
    d = petal(x, y, 5.6, 2.6, .74, .8)
    R.setting(d, x, y - 2.9, k + 200, a, 2.55, 2.75, .46, POLKI, .7, SILVER, 9, .26)
    # 7. the bangle: a round silver hoop, gold wraps, set stones, granulated edge
    R.zone(39.2, 47.5)
    rc, hw = 42.6, 2.25
    c = (R.zr - rc) / hw
    flute = 1 - 2 * np.abs(np.sin(np.abs(R.zth) * 88 + 1.5 * c)) ** 1.6   # twisted strands, mirrored on the axis
    R.put(np.abs(c) - 1, .3 + 1.9 * np.sqrt(np.maximum(1 - c * c, 0)) + .13 * flute * np.sqrt(np.maximum(1 - c * c, 0)), SILVER)
    x, y, k, a = R.fold(64, .5, rc)
    for o in (-.34, 0, .34):
        m = np.abs(x - o) - .17
        R.put(np.where(np.abs(c) < 1, m, 1), .36 + 1.98 * np.sqrt(np.maximum(1.03 - c * c, 0)) + np.sqrt(np.maximum(.17 ** 2 - (x - o) ** 2, 0)) * .8, GOLD)
    x, y, k, a = R.fold(32, 0, rc)
    even = np.mod(k, 2) == 0
    d = ellipse(x, y, 1.45, 1.2)
    R.put(np.where(even, d - .22, 1), 1.9, GOLD)
    R.setting(np.where(even, d, 1), x, y, k + 240, a, 1.45, 1.2, .2, GARNET, 2.0, GOLD, 10)
    d = np.abs(x) * .78 + np.abs(y) * .78 - 1.02
    R.setting(np.where(even, 1, d), x, y, k + 280, a, 1.3, 1.3, .2, POLKI, 2.0, SILVER, 4)
    R.beads(232, rc - 2.42, .32, GOLD, .3)
    R.wire(R.zr - rc - 2.35, .3, SILVER, .15)
    R.beads(252, rc + 2.42, .34, SILVER, .3)
    x, y, k, a = R.fold(64, .5, 45.0)
    R.wire(np.where(y > -.2, np.hypot(x / 1.5, y) - .95, 9), .17, GOLD, .15)
    q = np.hypot(x, y - .34); R.put(q - .4, .15 + np.sqrt(np.maximum(.16 - q * q, 0)), PEARL)
    R.beads(64, 46.3, .32, GOLD, .15, .5)
    R.beads(64, 45.35, .3, GOLD, .15)
    # 8. the clasp on the axis, where the two halves would meet
    R.zone(38, 52)
    m = np.abs(R.zth) < .2; R.i, R.zr, R.zth = R.i[m], R.zr[m], R.zth[m]
    x, y = R.zr * np.sin(R.zth), R.zr * np.cos(R.zth) - 42.9
    k = np.full_like(x, 300); a = np.zeros_like(x)
    sx = np.abs(x)
    wing = chain(sx, y, smooth_path([(1.2, .2, 1.5), (3.0, .5, 1.2), (4.6, .9, .7), (5.7, 1.9, .36), (5.3, 2.7, .26), (4.7, 2.4, .22)], 20))
    R.dome(wing, .6, .7, GOLD, 1.9)
    q = ellipse(sx - 3.35, y - .5, 1.0, .8)
    R.setting(q, (sx - 3.35) * np.sign(x), y - .5, k + np.sign(x), a, 1.0, .8, .18, EMERALD, 2.5, GOLD, 8)
    d = petal(x, y + 3.3, 7.2, 2.75, .8, .85)
    R.dome(d - .28, .3, .5, GOLD, 2.3)
    R.setting(d, x, y - .1, k + 9, a, 2.75, 3.4, .46, GARNET, 2.6, SILVER, 11, .28)
    for yy, rr in ((4.55, .5), (5.4, .34)):
        q = np.hypot(x, y - yy); R.put(q - rr, 1 + np.sqrt(np.maximum(rr * rr - q * q, 0)), PEARL if yy < 5 else SILVER)
    return R


def env(rx, ry, rz):
    """The little studio the metal reflects: soft box upper left, thin strip right, dark maroon floor."""
    k = rx * LIGHT[0] + ry * LIGHT[1] + rz * LIGHT[2]
    k2 = rx * .80 + ry * .28 + rz * .53
    v = .07 + .50 * step(k, -.25, .95) + .95 * step(k, .74, .97) + .34 * step(k2, .80, .97)
    return v * (1 - .45 * step(ry, .3, .9) * (rz < .5))


def render(R, silk, rng):
    H, M = R.H, R.M
    h, w = H.shape
    hp = blur(H, 1)
    rough = blur(rng.standard_normal((h, w)).astype(F), 3) * .030 + blur(rng.standard_normal((h, w)).astype(F), 14) * .16
    gy, gx = np.gradient(hp + rough * np.isin(M, (SILVER, GOLD, OXID)) / 3, 1 / S)
    nx, ny = -gx, -gy
    gem = np.isin(M, (POLKI, GARNET, EMERALD))
    nx, ny = np.where(gem, R.nx, nx), np.where(gem, R.ny, ny)
    nz = 1 / np.sqrt(1 + nx * nx + ny * ny); nx *= nz; ny *= nz
    rx, ry, rz = 2 * nz * nx, 2 * nz * ny, 2 * nz * nz - 1
    e = env(rx, ry, rz)
    spec = rx * LIGHT[0] + ry * LIGHT[1] + rz * LIGHT[2]
    diff = np.clip(nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2], 0, 1)
    # cavities: dark where the surface sits below its surroundings
    ao = np.clip(1 - .95 * np.clip(blur(H, S * .28) - H, 0, .8) - .28 * np.clip(blur(H, S * 1.1) - H, 0, 1.2), .12, 1)
    # cast shadow by walking toward the light
    sh = np.zeros((h, w), F)
    for s in np.linspace(.12, 3.4, 26):
        ox, oy = int(round(LIGHT[0] * s * S * .8)), int(round(LIGHT[1] * s * S * .8))
        src = np.zeros_like(H)
        src[-oy:, -ox:] = H[:h + oy, :w + ox]
        sh = np.maximum(sh, step(src - s * .62 - H, 0, .28))
    sh = blur(sh, S * .09)
    col = np.zeros((h, w, 3), F)

    def paint(mat, rgb):
        m = M == mat
        col[m] = np.stack([np.broadcast_to(c, (h, w))[m] for c in rgb], -1)
    lit = ao * (1 - .48 * sh)
    bounce = np.clip(rx * .5 + ry * .7, 0, 1) * (1 - nz)
    v = e * lit * 1.12
    paint(SILVER, (v * .99 + .10 * bounce, v * .965 + .012 * bounce, v * .945 + .02 * bounce))
    v = e * lit * 1.12 + .03
    paint(GOLD, (v ** .88 * 1.03, v ** 1.12 * .80, v ** 1.55 * .47))
    v = e * lit * .42
    paint(OXID, (v * .95 + .02, v * .80, v * .82))
    # pearl: soft body, sharp glint, warm rim
    p = (.40 + .64 * diff) * (1 - .42 * sh) * np.clip(ao + .35, 0, 1)
    rim = (1 - nz) ** 2
    gl = step(spec, .955, .99) * .6
    paint(PEARL, (p * (1.0 - .18 * rim) + gl + .10 * bounce, p * (.955 - .36 * rim) + gl, p * (.90 - .30 * rim) + gl))
    g = R.glow; fl = e * 1.0; hot = step(spec, .90, .985)
    dim = 1 - .4 * sh
    v = np.clip(.24 + 1.0 * g ** 1.15 + .7 * (fl - .3), .12, 1.15) * dim
    paint(POLKI, (v * .99 + hot * .4, v ** 1.04 * .97 + hot * .4, v ** 1.1 * .945 + hot * .4))
    paint(GARNET, ((.13 + .72 * g ** 1.5 + .16 * fl) * dim + hot * .75, (.004 + .075 * g ** 2.4 + .07 * fl) * dim + hot * .6, (.02 + .13 * g ** 2 + .09 * fl) * dim + hot * .62))
    paint(EMERALD, ((.003 + .06 * g ** 2.4 + .08 * fl) * dim + hot * .6, (.07 + .50 * g ** 1.5 + .16 * fl) * dim + hot * .72, (.04 + .29 * g ** 1.7 + .12 * fl) * dim + hot * .65))
    # silk under it: cast shadow plus a soft contact shadow
    solid = (M != SILK).astype(F)
    contact = blur(solid, S * .5) * .5 + shift(blur(solid, S * 1.3), int(S * .7), int(S * .6)) * .32
    sk = silk * ((1 - .74 * sh) * (1 - np.clip(contact, 0, .8)))[..., None]
    m = M == SILK; col[m] = sk[m]
    return np.clip(col, 0, None)


def silk_sheet(rng):
    """Deep maroon satin at final size: long slubs in the weave, slow rolling sheen, falling off to the corners."""
    h, w = W * 2, W
    y, x = np.mgrid[0:h, 0:w].astype(F); x /= w; y /= w
    n = lambda ry, rx: (lambda a: a / a.std())(blur_xy(rng.standard_normal((h, w)).astype(F), ry, rx))
    weave = .55 * n(0, 26) + .45 * n(18, 0)
    fold = n(150, 210)
    roll = np.sin((x * .9 + y * .62 + .05 * fold) * 5.2 + .6)
    light = .70 + .44 * np.exp(-(((x - .34) / .62) ** 2 + ((y - .86) / .62) ** 2)) + .085 * roll + .04 * fold
    # small rosettes woven tone on tone, half-drop repeat
    u, q = x * 100 / 12.5, y * 100 / 11
    col = np.round(u); q = q + .5 * np.mod(col, 2)
    u, q = (u - col) * 12.5, (q - np.round(q)) * 11
    rr, aa = np.hypot(u, q), np.arctan2(u, q)
    buti = step(.95 + .75 * np.abs(np.cos(4 * aa)) ** .6 - rr, -.05, .05) * step(rr, .5, .6) * step(np.abs(np.cos(4 * aa)) * rr, .18, .3) + step(.3 - rr, -.05, .05)
    light = light * (1 + .14 * np.clip(buti, 0, 1))
    vig = 1 - .34 * step(np.hypot((x - .5) * 1.25, (y - 1) * .78), .42, 1.02)
    v = light * vig * (1 + .04 * weave)
    sheen = np.clip(v - .78, 0, 1)
    return np.stack([.285 * v + .17 * sheen, .024 * v + .045 * sheen, .050 * v + .06 * sheen], -1)


def blur_xy(a, ry, rx):
    for ax, r in ((0, ry), (1, rx)):
        if not r: continue
        for _ in range(2):
            c = np.cumsum(np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)], mode="wrap").astype(np.float64), ax)
            n = a.shape[ax]
            a = ((np.take(c, range(2 * r + 1, 2 * r + 1 + n), ax) - np.take(c, range(0, n), ax)) / (2 * r + 1)).astype(F)
    return a


def down(a):
    h, w, _ = a.shape
    return a.reshape(h // SS, SS, w // SS, SS, 3).mean((1, 3))


def main():
    rng = np.random.default_rng(7)
    card = silk_sheet(rng)
    bh = int(BAND * S) // SS
    for bottom in (False, True):
        sl = slice(-bh, None) if bottom else slice(0, bh)
        under = card[sl].repeat(SS, 0).repeat(SS, 1)
        card[sl] = down(np.clip(render(build(bottom), under, rng), 0, 1.15))
    # the numbers above are display values; a soft shoulder keeps highlights from clipping flat
    v = np.where(card > .8, .8 + .2 * np.tanh((card - .8) / .2), card)
    v = v + rng.normal(0, .0045, v.shape[:2])[..., None]
    im = Image.fromarray((np.clip(v, 0, 1) * 255 + .5).astype(np.uint8))
    OUT.mkdir(parents=True, exist_ok=True)
    im.save(OUT / "card.webp", quality=90, method=6)
    if len(sys.argv) > 1: im.save(sys.argv[1])
    print((OUT / "card.webp").stat().st_size // 1024, "KB")


main()
