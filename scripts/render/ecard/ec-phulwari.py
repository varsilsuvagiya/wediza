"""Art for the Phulwari eCard: hand block print on cotton (cover) and on paper (inner page).

Run: python scripts/render/ecard/ec-phulwari.py [preview-dir]
Every colour is its own "block" (plate): stamps are drawn per plate with a small register error, then the plates
are inked onto a woven ground with Beer-Lambert mixing. Units are cqw (1% of the card width).
"""
import math, random, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parents[3] / "public/templates/ecard/ec-phulwari"
S = 20            # drawing pixels per cqw
PX = 10.8         # output pixels per cqw (1080 px card)
tau = math.tau
INK = {           # colour of each ink at full strength on white
    "G": (92, 125, 62), "Y": (222, 160, 52), "P": (224, 130, 118), "T": (62, 148, 152),
    "R": (172, 42, 44), "B": (38, 66, 122), "K": (34, 32, 58),
}
rng = np.random.default_rng(7)


# ---------- plates and carving tools ----------
class Print:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.im = {k: Image.new("L", (round(w * S), round(h * S)), 0) for k in INK}
        s.d = {k: ImageDraw.Draw(v) for k, v in s.im.items()}
        s.stamp(0, 0)

    def stamp(s, x, y, rot=0.0, k=1.0, flip=1, seed=None, slip=0.13):
        """Place the next block: position, angle, size, and how far each colour misses its mark."""
        r = random.Random(seed)
        c, n = math.cos(rot) * k, math.sin(rot) * k
        s.m = np.array([[c * flip, -n], [n * flip, c]])
        s.t = np.array([x, y], float)
        s.off = {p: np.array([r.gauss(0, slip), r.gauss(0, slip)]) if seed is not None else np.zeros(2) for p in INK}
        s.ink = {p: r.randint(205, 255) for p in INK}
        s.k = k

    def xy(s, p, pts):
        return [tuple(q) for q in ((np.asarray(pts, float) @ s.m.T + s.t + s.off[p]) * S)]

    def poly(s, p, pts, v=1.0):
        if len(pts) > 2: s.d[p].polygon(s.xy(p, pts), fill=int(s.ink[p] * v))

    def cut(s, p, pts): s.d[p].polygon(s.xy(p, pts), fill=0)

    def clear(s, pts):
        for p in INK: s.d[p].polygon(s.xy("K", pts), fill=0)

    def dot(s, p, x, y, r, v=1.0):
        a = np.linspace(0, tau, 18, endpoint=False)
        w = 1 + 0.07 * np.sin(a * 2 + x * 9 + y * 5)
        s.poly(p, np.c_[x + np.cos(a) * r * w, y + np.sin(a) * r * w], v)

    def stroke(s, p, pts, w0, w1=None, belly=0.0, cut=False):
        """A carved line that swells and tapers."""
        pts = np.asarray(pts, float); w1 = w0 if w1 is None else w1
        u = np.linspace(0, 1, len(pts)); w = (w0 + (w1 - w0) * u + belly * np.sin(np.pi * u)) / 2
        t = np.gradient(pts, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9
        n = np.c_[-t[:, 1], t[:, 0]] * w[:, None]
        q = np.r_[pts + n, (pts - n)[::-1]]
        s.cut(p, q) if cut else s.poly(p, q)

    def outline(s, pts, w=0.3, p="K"):
        """Closed contour, heavier on its lower right like a knife-cut block."""
        pts = np.asarray(pts, float); a = pts; b = np.roll(pts, -1, 0)
        t = np.roll(pts, -1, 0) - np.roll(pts, 1, 0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9
        n = np.c_[-t[:, 1], t[:, 0]]; area = np.sum(a[:, 0] * b[:, 1] - b[:, 0] * a[:, 1])
        if area > 0: n = -n
        h = (w / 2) * (1 + 0.45 * (n @ s.m.T @ np.array([0.6, 0.8]) / s.k))
        o, i = pts + n * h[:, None], pts - n * h[:, None]
        o2, i2 = np.roll(o, -1, 0), np.roll(i, -1, 0)
        for j in range(len(pts)): s.poly(p, [o[j], o2[j], i2[j], i[j]])


def curve(pts, n=28):
    """Smooth line through points."""
    p = np.asarray(pts, float); p = np.r_[[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]]; out = []
    for i in range(1, len(p) - 2):
        u = np.linspace(0, 1, n, endpoint=False)[:, None]
        out.append(0.5 * (2 * p[i] + (p[i + 1] - p[i - 1]) * u + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * u**2
                          + (3 * p[i] - p[i - 1] - 3 * p[i + 1] + p[i + 2]) * u**3))
    return np.r_[np.concatenate(out), [p[-2]]]


def turn(pts, a, x=0.0, y=0.0):
    c, n = math.cos(a), math.sin(a); pts = np.asarray(pts, float)
    return np.c_[pts[:, 0] * c - pts[:, 1] * n + x, pts[:, 0] * n + pts[:, 1] * c + y]


# ---------- motifs ----------
def petal(g, x, y, a, L, W, ink, r0=0.0, p=0.9, q=0.38, notch=0.0, veins=3, gap=0.24, tipink=None, line=0.3, hatch=True):
    """One petal from (x, y) towards angle a. p/q shape base and tip; veins are left unprinted."""
    u = np.sin(np.linspace(0, np.pi / 2, 20)) ** 1.15
    h = u**p * (1 - u)**q; h *= W / 2 / h.max()
    def shape(h, l0, l1):
        xx = l0 + (l1 - l0) * u; top = np.c_[xx, h]
        pts = np.r_[top, top[::-1][1:] * [1, -1]]
        if notch: pts[:, 0] -= notch * L * np.exp(-(pts[:, 1] / (W * 0.13))**2) * (pts[:, 0] / l1)**6
        return turn(pts, a, x, y)
    full = shape(h, r0, L)
    g.clear(full)
    g.poly(ink, shape(np.maximum(h - gap, 0), r0 + gap, L - gap * 1.3))
    for i in range(veins):
        f = (i - (veins - 1) / 2) / max(veins, 2) * 1.25
        v = np.linspace(0.3, 0.82 - 0.14 * abs(f), 9)
        ln = np.c_[r0 + (L - r0) * v, f * W * 0.72 * v**1.1]
        g.stroke(ink, turn(ln, a, x, y), 0.08, 0.2, 0.06, cut=True)
    if hatch:
        for i in range(5):
            f = (i - 2) / 5
            v = np.linspace(0.05, 0.42 - abs(f) * 0.3, 6)
            g.stroke("K", turn(np.c_[r0 + (L - r0) * v, f * W * 0.8 * v**0.8], a, x, y), 0.24, 0.05)
    if tipink:
        for i in range(7):
            f = (i - 3) / 7
            v = np.linspace(0.93 - abs(f) * 0.28, 0.6, 5)
            g.stroke(tipink, turn(np.c_[r0 + (L - r0) * v, f * W * 0.86 * np.ones(5)], a, x, y), 0.3, 0.05)
    g.outline(full, line)


def fan(g, x, y, a, L, spread, ink, teeth=5, gap=0.26, line=0.3, tipink=None):
    """Pinked carnation petal."""
    def shape(L0, L1, sp):
        b = np.linspace(-sp, sp, teeth * 8 + 1)
        z = np.abs(((b / (2 * sp) + 0.5) * teeth) % 1 - 0.5) * 2
        r = L1 * (1 - 0.1 * (b / sp)**2) - z * L1 * 0.13
        arc = np.c_[np.cos(b) * r, np.sin(b) * r]
        side = np.linspace(0, 1, 9)[1:-1, None]
        lo = np.array([[L0, 0]])
        l = lo + (arc[0] - lo) * side; l[:, 1] += np.sin(side[:, 0] * np.pi) * L1 * 0.05
        r_ = arc[-1] + (lo - arc[-1]) * side; r_[:, 1] -= np.sin(side[:, 0] * np.pi) * L1 * 0.05
        return turn(np.r_[lo, l, arc, r_], a, x, y)
    full = shape(0, L, spread); g.clear(full)
    g.poly(ink, shape(gap * 3, L - gap * 1.25, spread * 0.87))
    for i in range(teeth):
        b = ((i + 0.5) / teeth - 0.5) * 2 * spread * 0.8
        r = np.linspace(0.45, 0.8, 7) * L
        g.stroke(ink, turn(np.c_[np.cos(b) * r, np.sin(b) * r], a, x, y), 0.08, 0.24, cut=True)
        r = np.linspace(0.12, 0.45, 6) * L
        g.stroke("K", turn(np.c_[np.cos(b) * r, np.sin(b) * r], a, x, y), 0.24, 0.05)
        if tipink:
            r = np.linspace(0.93, 0.7, 5) * L; bb = b + spread * 0.13
            g.stroke(tipink, turn(np.c_[np.cos(bb) * r, np.sin(bb) * r], a, x, y), 0.34, 0.06)
    g.outline(full, line)


def leaf(g, x, y, a, L, W, bend=0.25, teeth=0, ink="G"):
    """Curved leaf: green block, one half overprinted with indigo hatching, veins left as bare cloth."""
    u = np.linspace(0, 1, 25)
    mid = np.c_[u * L, bend * L * u**2]
    t = np.gradient(mid, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; n = np.c_[-t[:, 1], t[:, 0]]
    h = np.sin(np.pi * u**0.8)**0.85 * W / 2 * (1 - 0.25 * u)
    if teeth: h = h * (1 + 0.16 * (1 - ((u * teeth) % 1)))
    def side(k, d): return mid + n * (np.maximum(h - d, 0) * k)[:, None]
    full = turn(np.r_[side(1, 0), side(-1, 0)[::-1][1:-1]], a, x, y)
    g.clear(full)
    for k in (1, -1):
        gap = 0.1
        inner = mid + n * k * gap
        e = np.maximum(h - 0.24, gap)
        pts = np.r_[inner[1:-1], (mid + n * (e * k)[:, None])[::-1][1:-1]]
        g.poly(ink, turn(pts, a, x, y))
        m = max(4, int(L * 0.8))
        for i in range(m):
            j = int(2 + (i + 0.3) / m * 17); w = h[j]
            e_ = min(j + 3, 22); tip = mid[e_] + n[e_] * k * max(h[e_] - 0.42, 0.1)
            c = np.array([mid[j], (mid[j] + tip) / 2 + t[j] * 0.1 * w, tip])
            if k > 0: g.stroke(ink, turn(c, a, x, y), 0.16, 0.1, cut=True)
            else: g.stroke("B", turn(c, a, x, y), 0.3, 0.06)
    g.stroke("K", turn(mid, a, x, y), 0.32, 0.1)
    g.outline(full, 0.25)


def centre(g, r, dots=10, ring="K"):
    a = np.linspace(0, tau, 40, endpoint=False); c = np.c_[np.cos(a), np.sin(a)] * r
    g.clear(c); g.poly("Y", c * 0.88); g.outline(c, 0.28)
    for i in range(dots): g.dot(ring, math.cos(i / dots * tau) * r * 0.66, math.sin(i / dots * tau) * r * 0.66, r * 0.1)
    g.dot("R", 0, 0, r * 0.34); g.dot("K", 0, 0, r * 0.12)


def rosette(g, r=9.0):
    """Madder rose, full face."""
    for i in range(9): petal(g, 0, 0, i * tau / 9 + 0.1, r * (1 + 0.03 * math.sin(i * 5)), r * 0.78, "R", r0=r * 0.3, notch=0.13, p=0.7, q=0.3, veins=3)
    for i in range(9): petal(g, 0, 0, (i + 0.5) * tau / 9 + 0.1, r * 0.7, r * 0.52, "P", r0=r * 0.2, notch=0.1, p=0.7, q=0.34, veins=0, tipink="R")
    for i in range(12): petal(g, 0, 0, i * tau / 12, r * 0.43, r * 0.21, "T", r0=r * 0.14, q=0.7, veins=1, gap=0.16, line=0.24, hatch=False)
    centre(g, r * 0.22)


def aster(g, r=8.8):
    """Indigo aster, full face."""
    for i in range(16): petal(g, 0, 0, i * tau / 16, r * (1 if i % 2 else 0.93), r * 0.37, "B", r0=r * 0.35, p=0.9, q=0.55, veins=1, hatch=False)
    for i in range(12): petal(g, 0, 0, (i + 0.5) * tau / 12, r * 0.68, r * 0.33, "T", r0=r * 0.2, q=0.5, veins=1, gap=0.2)
    for i in range(8): petal(g, 0, 0, i * tau / 8, r * 0.43, r * 0.3, "R", r0=r * 0.1, q=0.35, veins=1, gap=0.18, line=0.26, hatch=False)
    centre(g, r * 0.19, 8)


def calyx(g, r, n=3):
    for i in range(n):
        f = i - (n - 1) / 2
        petal(g, 0, 0.1 * r, -math.pi / 2 + f * 0.72, r * (1 - 0.12 * abs(f)), r * 0.46, "G", q=0.85, veins=1, gap=0.18, hatch=False, line=0.26)
    a = np.linspace(0, tau, 20, endpoint=False); c = np.c_[np.cos(a) * r * 0.26, np.sin(a) * r * 0.2 + 0.1 * r]
    g.clear(c); g.poly("G", c * [0.8, 0.9]); g.outline(c, 0.26)


def carnation(g, r=10.5, back="B", front="T", tip=None):
    """Carnation in profile, growing up from its calyx at (0, 0)."""
    up = -math.pi / 2
    for f in (-2, 2, -1, 1, 0): fan(g, 0, -r * 0.16, up + f * 0.5, r * (1 - 0.06 * abs(f)), 0.34, back, 5, tipink=tip)
    for f in (-1, 1, 0): fan(g, 0, -r * 0.1, up + f * 0.52, r * (0.68 - 0.03 * abs(f)), 0.33, front, 4)
    calyx(g, r * 0.4)


def lotus(g, r=10.5):
    """Lotus in profile."""
    up = -math.pi / 2
    for f in (-1.5, 1.5, -0.5, 0.5): petal(g, 0, 0, up + f * 0.52, r * (1 - 0.05 * abs(f)), r * 0.42, "R", p=0.9, q=0.66, veins=2)
    for f in (-2, 2, -1, 1, 0): petal(g, 0, 0, up + f * 0.56, r * (0.84 - 0.04 * abs(f)), r * 0.4, "P", p=0.95, q=0.62, veins=0, tipink="R")
    for f in (-1, 1, 0): petal(g, 0, 0, up + f * 0.5, r * 0.5, r * 0.31, "T", p=0.9, q=0.6, veins=1, gap=0.2)
    calyx(g, r * 0.3, 4)


def small(g, r, ink, n=5):
    for i in range(n): petal(g, 0, 0, i * tau / n - 1.57, r, r * (4.9 / n) * 0.98, ink, r0=r * 0.12, p=0.8, q=0.34, notch=0.1 if r > 2.5 else 0, veins=1, gap=0.2, line=0.25, hatch=r > 2.3)
    g.dot("K", 0, 0, r * 0.27); g.dot("Y", 0, 0, r * 0.2)
    a = np.linspace(0, tau, 14, endpoint=False); g.cut("K", np.c_[np.cos(a), np.sin(a)] * r * 0.19)


def bud(g, r, ink):
    """Closed bud pointing up, base at (0, 0)."""
    up = -math.pi / 2
    for f in (-1, 1, 0): petal(g, 0, 0, up + f * 0.3, r * (1 - 0.1 * abs(f)), r * 0.5, ink, q=0.6, veins=1, gap=0.18, line=0.26, hatch=False)
    for f in (-1, 1): petal(g, 0, 0.1, up + f * 0.62, r * 0.58, r * 0.26, "G", q=0.85, veins=0, gap=0.14, line=0.24, hatch=False)


def sprig(g, L, ink):
    """Small free buti: a bud on a leafy stalk, centred on (0, 0)."""
    st = curve([(0.1 * L, 0.5 * L), (-0.06 * L, 0.2 * L), (0, -0.1 * L)], 10); g.stroke("K", st, 0.38, 0.22)
    leaf(g, 0.01 * L, 0.3 * L, -0.5, L * 0.42, L * 0.2, -0.3); leaf(g, -0.04 * L, 0.18 * L, math.pi + 0.55, L * 0.42, L * 0.2, 0.3)
    bud2(g, 0, -0.08 * L, L * 0.45, ink)


def bud2(g, x, y, r, ink):
    t = g.t.copy(); g.t = g.t + g.m @ np.array([x, y]); bud(g, r, ink); g.t = t


# ---------- layout of the cloth: a vine in half-drop ----------
CW, LAM = 35.5, 42.0          # column width; one wave of the vine. The repeat is two waves, dropped by one.
AMP = 6.2
stem_x = lambda y: AMP * np.sin(tau * np.asarray(y) / LAM)
FLOWERS = [("rosette", 9.9), ("carnation", 12.4), ("aster", 9.5), ("lotus", 12.6)]


def plan():
    """Pack leaves, buds and butis around the big flowers on the repeating lattice."""
    r = random.Random(21); occ = []
    lat = [(CW * i, LAM * i + 2 * LAM * j) for i in range(-2, 3) for j in range(-3, 4)]
    lat = np.array(lat, float)
    def free(cs, pad):
        o = np.array(occ)
        for x, y, q in cs:
            d = o[None, :, :2] + lat[:, None] - [x, y]
            if np.any(np.hypot(d[..., 0], d[..., 1]) < o[None, :, 2] + q + pad): return False
        return True
    for y in np.arange(0, 2 * LAM, 0.9): occ.append((float(stem_x(y)), y, 0.35))
    big, branches, parts = [], [], []
    for k, (kind, size) in enumerate(FLOWERS):
        yc = LAM * (k / 2 + 0.25); s = 1 if k % 2 == 0 else -1          # stem bulges to side s: flower sits opposite
        fx = -s * 5.6
        face = kind in ("rosette", "aster")
        by, rot = (yc, 0.0) if face else (yc + 6.2, -s * 0.2)
        big.append((kind, size, fx, by, rot))
        if face: occ.append((fx, yc, size))
        else:
            for f in np.linspace(-1, 1, 7):
                a = -math.pi / 2 + rot + f * 1.1
                for q in (0.3, 0.55, 0.8): occ.append((fx + math.cos(a) * size * q, by + math.sin(a) * size * q, size * 0.2))
        y0 = yc + 15.5
        b = curve([(float(stem_x(y0)), y0), (fx * 0.15 + float(stem_x(y0 - 4)) * 0.55, y0 - 4.5), (fx + (0.5 * s), by + (4 if face else 2.4)), (fx, by)], 12)
        branches.append(b)
        occ += [(x, y, 0.3) for x, y in b[::4]]
    # leaves that grow from the vine and the branches
    lines = [np.c_[stem_x(y := np.arange(0, 2 * LAM, 0.5)), y]] + branches
    for L in (13, 11.5, 10, 8.5, 7, 5.5, 4.2):
        for _ in range(420):
            ln = r.choice(lines + [lines[0]] * 3); i = r.randrange(2, len(ln) - 2)
            if ln is not lines[0] and i > len(ln) * 0.7: continue
            x, y = ln[i]; d = ln[i - 1] - ln[i + 1] if ln is lines[0] else ln[i + 1] - ln[i - 1]
            sd = r.choice((-1, 1)); a = math.atan2(d[1], d[0]) + sd * r.uniform(0.55, 1.15)
            bend = -sd * r.uniform(0.05, 0.38) if r.random() < 0.7 else sd * 0.15
            kind = "bud" if L <= 8.5 and r.random() < 0.3 else "leaf"
            W = L * (0.4 if kind == "leaf" else 0.36)
            cs = [(x + math.cos(a) * L * u - math.sin(a) * bend * L * u * u, y + math.sin(a) * L * u + math.cos(a) * bend * L * u * u, W * 0.5 * math.sin(math.pi * min(u, 0.97)**0.8)) for u in (0.3, 0.45, 0.6, 0.75, 0.9, 1.0)]
            if not free(cs, 0.35): continue
            occ += cs; parts.append((kind, x, y, a, L, W, bend, r.choice("RPT")))
    # free-standing butis, largest gaps first
    frees = []
    for kind, q, tries in (("sprig", 4.0, 1500), ("flower", 3.3, 1500), ("flower", 2.5, 1800), ("flower", 1.8, 2500), ("tri", 1.15, 2500), ("dot", 0.42, 3200), ("pin", 0.2, 9000)):
        for _ in range(tries):
            x, y = r.uniform(0, CW), r.uniform(0, 2 * LAM)
            if not free([(x, y, q)], 0.4 if q > 0.6 else 0.5 if q > 0.3 else 0.62): continue
            occ.append((x, y, q)); frees.append((kind, x, y, q, r.uniform(-0.5, 0.5), r.choice("TBRPT"), r.choice((-1, 1))))
    return big, branches, parts, frees


def cloth(g, x0, y0, x1, y1, cx, cy):
    big, branches, parts, frees = plan(); cells = []
    for i in range(-4, 5):
        for j in range(-4, 5): cells.append((cx + CW * i, cy + LAM * i + 2 * LAM * j, i * 50 + j))
    def near(x, y, r=14): return x0 - r < x < x1 + r and y0 - r < y < y1 + r
    jit = lambda sd, k=0.16: (random.Random(sd).gauss(0, k), random.Random(sd + 1).gauss(0, k))
    for ox, oy, sd in cells:
        for y in range(0, int(2 * LAM), 11):                            # the vine is a long block stamped end to end
            if not near(ox, oy + y): continue
            ys = np.linspace(y - 0.15, y + 11.15, 30); jx, jy = jit(sd * 97 + y, 0.07); g.stamp(ox + jx, oy + jy, seed=sd * 97 + y)
            ln = np.c_[stem_x(ys), ys]
            g.stroke("K", ln, 0.95); g.stroke("K", ln, 0.42, cut=True); g.stroke("G", ln, 0.5)
        for n, b in enumerate(branches):
            if near(ox + b[0][0], oy + b[0][1]): g.stamp(ox, oy, seed=sd * 31 + n, slip=0.07); g.stroke("K", b, 0.8, 0.6); g.stroke("K", b, 0.3, 0.2, cut=True); g.stroke("G", b, 0.4, 0.3)
    for ox, oy, sd in cells:
        for n, (kind, x, y, a, L, W, bend, ink) in enumerate(parts):
            if not near(ox + x, oy + y): continue
            e = sd * 1009 + n; jx, jy = jit(e, 0.1)
            if kind == "leaf": g.stamp(ox + x + jx, oy + y + jy, seed=e); leaf(g, 0, 0, a, L, W, bend, teeth=6 if L > 8 else 0)
            else:
                g.stamp(ox + x + jx, oy + y + jy, a + math.pi / 2, seed=e)
                g.stroke("K", curve([(0, 0), (0.06 * L, -L * 0.25), (0, -L * 0.5)], 8), 0.4, 0.3); bud2(g, 0, -L * 0.45, L * 0.56, ink)
        for n, (kind, x, y, q, a, ink, fl) in enumerate(frees):
            if not near(ox + x, oy + y): continue
            e = sd * 2003 + n; jx, jy = jit(e); g.stamp(ox + x + jx, oy + y + jy, a, flip=fl, seed=e)
            if kind == "sprig": sprig(g, q * 2.05, ink)
            elif kind == "flower": small(g, q, ink, 5 if q > 2 else 6)
            elif kind == "tri":
                for b in range(3): g.dot("RB"[fl > 0], math.cos(b * tau / 3 - 1.57) * q * 0.62, math.sin(b * tau / 3 - 1.57) * q * 0.62, 0.42)
            elif kind == "dot": g.dot("K" if fl > 0 else "R", 0, 0, 0.36)
            else: g.dot("B", 0, 0, 0.17)
        for n, (kind, size, x, y, rot) in enumerate(big):
            if not near(ox + x, oy + y): continue
            e = sd * 3001 + n; jx, jy = jit(e, 0.2); g.stamp(ox + x + jx, oy + y + jy, rot + random.Random(e).gauss(0, 0.03), seed=e, slip=0.17)
            globals()[kind](g, size)


# ---------- printing ----------
def noise(w, h, cell, seed):
    r = np.random.default_rng(seed); im = Image.fromarray(r.random((max(2, int(h / cell) + 2), max(2, int(w / cell) + 2))).astype(np.float32), "F")
    a = np.asarray(im.resize((w, h), Image.BICUBIC)); return (a - a.mean()) / (a.std() + 1e-6)

def blur(a, r): return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), np.float32) / 255

def cotton(w, h):
    """Plain weave: height of the threads and the cloth colour, lit from the upper left."""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); pitch = 4.0
    x = x + 0.7 * noise(w, h, 60, 1); y = y + 0.7 * noise(w, h, 60, 2)
    cx, cy = np.sin(np.pi * x / pitch), np.sin(np.pi * y / pitch); over = np.sign(cx * cy)
    r = np.random.default_rng(3); warp = np.asarray(Image.fromarray(r.normal(0, 1, (h // 90 + 2, w // 4 + 1)).astype(np.float32), "F").resize((w, h), Image.BILINEAR))
    weft = np.asarray(Image.fromarray(r.normal(0, 1, (h // 4 + 1, w // 90 + 2)).astype(np.float32), "F").resize((w, h), Image.BILINEAR))
    ht = np.where(over > 0, np.abs(cx) + 0.25 * warp, np.abs(cy) + 0.25 * weft)
    ht = (ht - ht.mean()) / ht.std()
    shade = 1 + 0.013 * ht + 0.012 * np.where(over > 0, warp, weft) + 0.014 * noise(w, h, 260, 4)
    return ht, np.array([247, 236, 214], np.float32)[None, None] / 255 * shade[..., None]

def paper(w, h, base=(251, 246, 235), seed=11):
    n = 0.5 * noise(w, h, 1.6, seed) + 0.7 * noise(w, h, 5, seed + 1) + 0.5 * noise(w, h, 18, seed + 2)
    gy, gx = np.gradient(n); shade = 1 + 0.008 * (gx + gy) + 0.0025 * noise(w, h, 300, seed + 3) + 0.0035 * np.random.default_rng(seed).normal(0, 1, (h, w))
    return n, np.array(base, np.float32)[None, None] / 255 * shade[..., None]

def load(g, w, h):
    return {k: np.asarray(v.resize((w, h), Image.LANCZOS), np.float32) / 255 for k, v in g.im.items()}

def ink(ground, grain, plates, seed=40, dry=1.0):
    """Press the plates onto the ground: uneven load, darker rims, dry specks where the threads dip."""
    h, w = grain.shape; d = np.zeros((h, w, 3), np.float32)
    for n, (k, m) in enumerate(plates.items()):
        if m.max() <= 0: continue
        sd = seed + n * 7; rough = 1.5 * noise(w, h, 3.2, sd)                       # ragged edge
        m = np.clip((m - 0.5) * 2.1 + 0.5 + 0.13 * rough * (m > 0.03) * (m < 0.97), 0, 1) * np.maximum(m, 0.6)
        mott = 0.1 * noise(w, h, 90, sd + 1) + 0.06 * noise(w, h, 14, sd + 2) + 0.05 * noise(w, h, 2.5, sd + 3)
        load_ = (0.86 + mott + 0.32 * (m - blur(m, 7)))
        load_ *= 1 - dry * (0.17 if k != "K" else 0.1) * np.clip(-grain - 0.25, 0, 1.6)
        load_ *= 1 - dry * 0.65 * np.clip(0.9 * noise(w, h, 2.2, sd + 4) + 0.6 * noise(w, h, 40, sd + 5) - 2.15, 0, 1)
        d += (m * np.clip(load_, 0, 1.35))[..., None] * -np.log(np.array(INK[k], np.float32) / 255)
    return ground * np.exp(-d)

def save(a, name, q=78):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
    if im.width == 1080: im = im.resize((1000, 2000), Image.LANCZOS)      # still over 2.5x on a phone
    im.save(OUT / name, quality=q, method=6, alpha_quality=70)
    print(name, im.size, (OUT / name).stat().st_size // 1024, "KB"); return im

def ticket(x0, y0, x1, y1, c, d):
    """Rectangle with hollow corners, like an old cloth merchant's label, drawn d inside its edge."""
    R = c + d; a0 = math.asin(d / R); a = np.linspace(a0, np.pi / 2 - a0, 16)
    q = np.c_[np.cos(a), np.sin(a)] * R
    return np.r_[
        [x0, y0] + q, [x0, y1] + (q * [1, -1])[::-1], [x1, y1] - q, [x1, y0] + (q * [-1, 1])[::-1]]


def band(g, x0, y0, x1, y1, c, d0, d1, step, seed=5):
    """Indigo border with flowers and dots left bare (resist work), and a madder heart in each flower."""
    r = random.Random(seed); g.stamp(0, 0, seed=seed, slip=0.06)
    g.poly("B", ticket(x0, y0, x1, y1, c, d0)); g.cut("B", ticket(x0, y0, x1, y1, c, d1))
    m = (d0 + d1) / 2; w = (d1 - d0) / 2; off = c + d1 + 0.4
    for (ax, ay), (bx, by) in (((x0 + off, y0 + m), (x1 - off, y0 + m)), ((x0 + off, y1 - m), (x1 - off, y1 - m)), ((x0 + m, y0 + off), (x0 + m, y1 - off)), ((x1 - m, y0 + off), (x1 - m, y1 - off))):
        L = math.hypot(bx - ax, by - ay); n = round(L / step)
        for i in range(n + 1):
            x, y = ax + (bx - ax) * i / n, ay + (by - ay) * i / n; g.stamp(x, y, r.gauss(0, 0.06), slip=0)
            for k in range(6):
                u = np.linspace(0, 1, 9); h = np.sin(np.pi * u**0.7) * w * 0.2; l = w * (0.2 + 0.56 * u)
                g.cut("B", turn(np.r_[np.c_[l, h], np.c_[l, -h][::-1]], k * tau / 6))
            g.dot("R", r.gauss(0, 0.06), r.gauss(0, 0.06), w * 0.2)
            if i < n:
                g.stamp(ax + (bx - ax) * (i + 0.5) / n, ay + (by - ay) * (i + 0.5) / n, slip=0)
                ux, uy = (bx - ax) / L, (by - ay) / L
                for f in (-0.5, 0, 0.5):
                    a = np.linspace(0, tau, 10, endpoint=False); q = w * (0.13 if f else 0.17)
                    g.cut("B", np.c_[-uy * f * w + np.cos(a) * q, ux * f * w + np.sin(a) * q])


    q = (c + m) / math.sqrt(2)
    for x, y in ((x0 + q, y0 + q), (x1 - q, y0 + q), (x1 - q, y1 - q), (x0 + q, y1 - q)):
        g.stamp(x, y, 0.4, slip=0)
        for k in range(8):
            u = np.linspace(0, 1, 9); h = np.sin(np.pi * u**0.7) * w * 0.17; l = w * (0.24 + 0.6 * u)
            g.cut("B", turn(np.r_[np.c_[l, h], np.c_[l, -h][::-1]], k * tau / 8))
        g.dot("R", 0, 0, w * 0.22)


def spray(g, x, y, s, seed, flower="lotus"):
    """Mirrored spray: one flower, two bending stems with leaves and buds."""
    for f in (-1, 1):
        g.stamp(x, y, 0, s, f, seed=seed + f, slip=0.1)
        st = curve([(0, 1.5), (7, 3.2), (15, 1.2), (23, -2.6)], 14); g.stroke("K", st, 0.7, 0.4); g.stroke("G", st, 0.3, 0.1)
        g.stroke("K", curve([st[19], (11.4, -2.4), (12.4, -6)], 8), 0.4, 0.3)
        for i, a, L, b in ((11, 0.75, 7.5, -0.2), (9, -0.75, 7, 0.2), (26, 0.5, 7, -0.25), (30, -1.15, 7.5, 0.25)): leaf(g, *st[i], a, L, L * 0.4, b)
        g.stamp(x + f * 23 * s, y - 2.4 * s, f * 1.15, s, f, seed=seed + 5 + f, slip=0.1); bud(g, 6, "R")
        g.stamp(x + f * 12.6 * s, y - 6.6 * s, f * 0.2, s, f, seed=seed + 9 + f, slip=0.1); small(g, 2.5, "T")
    g.stamp(x, y + 1.2 * s, 0, s, seed=seed + 20, slip=0.12); globals()[flower](g, 11)


def buta(g, x, y, s, seed):
    """The single tree-like flower stamped at the head of the inner page; (x, y) is its foot."""
    g.stamp(x, y, 0, s, seed=seed, slip=0.1)
    st = curve([(1.5, 0), (-1.6, -5), (0.6, -12), (0, -20)], 14); g.stroke("K", st, 1.0, 0.7); g.stroke("K", st, 0.45, 0.3, cut=True); g.stroke("G", st, 0.5, 0.4)
    for f, y0, pts, ink in ((-1, -4, [(-1.4, -4.5), (-7, -7.5), (-11.5, -14)], "T"), (1, -7.5, [(-0.9, -7.5), (6.5, -9.5), (11.5, -16)], "B")):
        b = curve(pts, 12); g.stroke("K", b, 0.6, 0.4); g.stroke("G", b, 0.24, 0.1)
        g.stamp(x + pts[-1][0] * s, y + pts[-1][1] * s, f * 0.3, s, seed=seed + 3 + f, slip=0.1); bud(g, 7, ink); g.stamp(x, y, 0, s, seed=seed, slip=0.1)
    for bx, by, a, L, b in ((-0.6, -2, 0.02, 11, -0.28), (-0.9, -2.5, math.pi - 0.1, 11, 0.28), (4.5, -8.8, 0.15, 8.5, -0.2), (-5, -6.3, math.pi - 0.2, 9, 0.2), (9, -12, -0.1, 7, -0.2), (-9.4, -10.2, math.pi + 0.1, 6.5, 0.2), (0.4, -11, -0.75, 7.5, 0.2), (0.2, -10.5, math.pi + 0.75, 7.5, -0.2)): leaf(g, bx, by, a, L, L * 0.4, b)
    g.stamp(x, y - 25 * s, 0, s, seed=seed + 11, slip=0.14); rosette(g, 9.2)


def bel(g, x0, y0, x1, y1, seed=70):
    """Narrow running-vine border."""
    r = random.Random(seed); cor = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    for e in range(4):
        (ax, ay), (bx, by) = cor[e], cor[(e + 1) % 4]; L = math.hypot(bx - ax, by - ay); rot = math.atan2(by - ay, bx - ax); n = round(L / 12.4); p = L / n
        for i in range(n):
            g.stamp(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, rot, seed=seed * 9 + e * 40 + i, slip=0.07)
            u = np.linspace(0, p, 40); g.stroke("K", np.c_[u, 1.05 * np.sin(tau * u / p)], 0.34)
            for q, sd in ((0.07, -1), (0.57, 1)): leaf(g, q * p, 1.05 * math.sin(tau * q), sd * 0.42, 3.5, 1.5, sd * -0.1)
            for q, sd, k in ((0.25, -1, "R"), (0.75, 1, "B")):
                g.stamp(*(np.array([ax + (bx - ax) * (i + q) / n, ay + (by - ay) * (i + q) / n]) + np.array([-math.sin(rot), math.cos(rot)]) * sd * 0.75), rot, seed=seed * 7 + e * 40 + i * 2 + sd, slip=0.07)
                small(g, 1.35, k, 5); g.stamp(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, rot, seed=seed * 9 + e * 40 + i, slip=0.07)
    for i, (x, y) in enumerate(cor): g.stamp(x, y, seed=seed + i, slip=0.08); small(g, 2.3, "T", 6)
    g.stamp(0, 0, seed=seed, slip=0.05)
    for d, w, k in ((-3.0, 0.5, "B"), (-3.8, 0.18, "B"), (3.0, 0.34, "R")):
        g.outline(np.array([(x0 + d, y0 + d), (x1 - d, y0 + d), (x1 - d, y1 - d), (x0 + d, y1 - d)]), w, k)


LABEL = (16, 47, 84, 149)     # the calm label on the cover: x0, y0, x1, y1

def cover():
    w, h = 1080, 2160; g = Print(100, 200)
    cloth(g, 0, 0, 100, 200, 32.25, 20)
    grain, ground = cotton(w, h); art = ink(ground, grain, load(g, w, h))
    # label: a printed paper ticket laid on the cloth
    g = Print(100, 200); band(g, *LABEL, 4, 1.0, 5.0, 4.6)
    g.stamp(0, 0, seed=2, slip=0.05); g.outline(ticket(*LABEL, 4, 5.9), 0.34, "R")
    spray(g, 50, 67.6, 0.84, 90)
    pg, pp = paper(w, h); lab = ink(pp, pg, load(g, w, h), 140, 0.7)
    m = Image.new("L", (w * 2, h * 2), 0); ImageDraw.Draw(m).polygon([tuple(q) for q in ticket(*LABEL, 4, 0) * PX * 2], fill=255); m = m.resize((w, h), Image.LANCZOS)
    a = np.asarray(m, np.float32) / 255
    for dx, dy, bl, k in ((2, 3, 2, 0.4), (7, 12, 14, 0.38)): art = art * (1 - k * np.roll(blur(a, bl), (dy, dx), (0, 1)) * (1 - a))[..., None] * 1.0
    rim = np.clip(a - np.roll(a, (2, 2), (0, 1)), 0, 1) * 0.05 - np.clip(a - np.roll(a, (-2, -2), (0, 1)), 0, 1) * 0.14
    art = art * (1 - a[..., None]) + (lab * (1 + rim[..., None])) * a[..., None]
    return save(art, "cover.webp", 38)

def inner():
    w, h = 1080, 2160; g = Print(100, 200)
    bel(g, 6, 6, 94, 194); spray(g, 50, 174.6, 0.7, 300, "carnation")
    pg, pp = paper(w, h); return save(ink(pp, pg, load(g, w, h), 200, 0.7), "inner.webp", 46)

def cutout(g, cw, ch, name, seed):
    """Ink only, on transparent ground, so it can sit on the page paper."""
    w, h = round(cw * PX * 1.15), round(ch * PX * 1.15); pg, _ = paper(w, h)
    c = np.clip(ink(np.ones((h, w, 3), np.float32), pg, load(g, w, h), seed, 0.7), 0, 1)
    a = 1 - c.min(2); rgb = np.where(a[..., None] > 0.004, (c - (1 - a[..., None])) / np.maximum(a[..., None], 0.004), 1)
    save(np.dstack([rgb, a]), name, 55)


if __name__ == "__main__":
    cover(); inner()
    g = Print(36, 37); buta(g, 18, 36, 1, 410); cutout(g, 36, 37, "buta.webp", 500)
    g = Print(36, 40); band(g, 0, 0, 36, 40, 2.2, 0.4, 3.4, 3.6, 8); g.stamp(0, 0, seed=3, slip=0.04); g.outline(ticket(0, 0, 36, 40, 2.2, 3.9), 0.3, "R"); cutout(g, 36, 40, "frame.webp", 600)
