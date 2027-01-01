"""Art of the "Poonam" eCard: a full moon set as the stone of a gold ring, over a still lake.

Run:  python scripts/render/ecard/ec-poonam.py        (needs numpy and Pillow, about 45 s)
Out:  public/templates/ecard/ec-poonam/scene.webp     (1290 x 2580, the whole card without text)
      public/templates/ecard/ec-poonam/glint.webp     (moon path highlights, for the slow shimmer)

All positions are in card units: the card is 100 wide and 200 tall, y down (the same as cqw in card.css).
"""
import math
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parents[3] / "public/templates/ecard/ec-poonam"
W, H = 1290, 2580
U = W / 100
SS = 3  # supersampling of the drawn layers
rng = np.random.default_rng(15)
rnd = random.Random(15)

MOON = (50.0, 20.2, 14.0)   # x, y, radius
RING = (50.0, 71.3, 37.2)   # x, y, radius
HORIZON = 173.0
TOP = 138.0                 # drawn layers start here

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
X, Y = (xx + 0.5) / U, (yy + 0.5) / U


# ---------- helpers ----------
def rgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


def smooth(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


TABLES = [rng.random((256, 256), dtype=np.float32) for _ in range(8)]


def noise(x, y, k=0):
    """Smooth value noise, 0..1, on any coordinates."""
    x0, y0 = np.floor(x), np.floor(y)
    fx, fy = x - x0, y - y0
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    i, j = x0.astype(np.int32) & 255, y0.astype(np.int32) & 255
    i1, j1 = (i + 1) & 255, (j + 1) & 255
    t = TABLES[k % 8]
    return (t[j, i] * (1 - fx) + t[j, i1] * fx) * (1 - fy) + (t[j1, i] * (1 - fx) + t[j1, i1] * fx) * fy


def fbm(x, y, octaves=5, k=0, gain=0.5):
    s, a, n = 0, 1.0, 0
    for o in range(octaves):
        s = s + a * noise(x * 2 ** o + 17.3 * o, y * 2 ** o + 9.1 * o, k + o)
        n += a
        a *= gain
    return s / n


def over(dst, color, alpha):
    a = alpha[..., None] if alpha.ndim == 2 else alpha
    return dst * (1 - a) + color * a


def screen(dst, light):
    return 1 - (1 - dst) * (1 - np.clip(light, 0, 1))


def blur(a, r):
    """Gaussian blur of a float image, r in card units."""
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(r * U)), np.float32) / 255


def curve(pts, closed=True, n=10):
    """Catmull-Rom through the points."""
    p = [np.array(q, float) for q in pts]
    m = len(p)
    out = []
    for i in range(m if closed else m - 1):
        a, b, c, d = (p[(i + o) % m] for o in (-1, 0, 1, 2)) if closed else (p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, m - 1)])
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed:
        out.append(p[-1])
    return [tuple(q) for q in out]


class Layer:
    """Colour plus coverage for y >= TOP, drawn at SS times the size."""

    def __init__(self, base):
        size = (W * SS, int((200 - TOP) * U * SS))
        self.base = base
        self.c = Image.new("RGB", size, base)
        self.m = Image.new("L", size, 0)
        self.dc, self.dm = ImageDraw.Draw(self.c), ImageDraw.Draw(self.m)

    def px(self, pts):
        k = U * SS
        return [(x * k, (y - TOP) * k) for x, y in pts]

    def poly(self, pts, col=None):
        q = self.px(pts)
        self.dc.polygon(q, fill=col or self.base)
        self.dm.polygon(q, fill=255)

    def rect(self, x0, y0, x1, y1, col=None):
        self.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], col)

    def hole(self, pts):
        self.dm.polygon(self.px(pts), fill=0)

    def line(self, pts, w, col=None, mask=True):
        q, k = self.px(pts), max(1, round(w * U * SS))
        self.dc.line(q, fill=col or self.base, width=k, joint="curve")
        if mask:
            self.dm.line(q, fill=255, width=k, joint="curve")

    def taper(self, pts, w0, w1, col=None):
        """Limb or branch: a stroke whose width changes along the way."""
        n = len(pts)
        left, right = [], []
        for i, (x, y) in enumerate(pts):
            a, b = pts[max(i - 1, 0)], pts[min(i + 1, n - 1)]
            dx, dy = b[0] - a[0], b[1] - a[1]
            d = math.hypot(dx, dy) or 1
            w = (w0 + (w1 - w0) * i / (n - 1)) / 2
            left.append((x - dy / d * w, y + dx / d * w))
            right.append((x + dy / d * w, y - dx / d * w))
        self.poly(left + right[::-1], col)
        for (x, y), w in ((pts[0], w0 / 2), (pts[-1], w1 / 2)):
            self.dot(x, y, w, w, col)

    def dot(self, x, y, rx, ry, col=None):
        k = U * SS
        b = [(x - rx) * k, (y - ry - TOP) * k, (x + rx) * k, (y + ry - TOP) * k]
        self.dc.ellipse(b, fill=col or self.base)
        self.dm.ellipse(b, fill=255)

    def done(self):
        h = H - int(round(TOP * U))
        c = np.asarray(self.c.resize((W, h), Image.BOX), np.float32) / 255
        m = np.asarray(self.m.resize((W, h), Image.BOX), np.float32) / 255
        col = np.zeros((H, W, 3), np.float32)
        col[:] = np.array(self.base, np.float32) / 255
        msk = np.zeros((H, W), np.float32)
        col[H - h:], msk[H - h:] = c, m
        return col, msk


# ---------- sky ----------
def paint_sky():
    stops = [(0, "#0a1633"), (35, "#0f2147"), (95, "#122a56"), (135, "#1b3b6b"), (158, "#3a608f"), (173, "#7f9fbd"), (200, "#7f9fbd")]
    ys = [s[0] for s in stops]
    img = np.stack([np.interp(Y, ys, [rgb(s[1])[c] for s in stops]) for c in range(3)], -1).astype(np.float32)
    # large, slow unevenness so the sky is air and not a gradient
    img *= (0.90 + 0.20 * fbm(X / 46 + 3, Y / 38, 4, 1))[..., None]
    d = np.hypot(X - MOON[0], Y - MOON[1])
    # thin high cloud, stretched, only visible where the moon lights it
    warp = fbm(X / 30, Y / 16, 4, 2)
    cl = fbm(X / 34 + warp * 1.7, Y / 8.5 + warp * 2.2 + X / 60, 6, 3, 0.55)
    cl = smooth(0.47, 0.80, cl)
    lit = np.exp(-(d / 34) ** 2) * 0.62 + 0.10 * np.exp(-((Y - 150) / 26) ** 2) + 0.05
    img = screen(img, (cl * lit)[..., None] * rgb("#b9cbe2"))
    # aureole in the haze and the faint corona ring
    img = screen(img, (0.46 * np.exp(-np.maximum(d - MOON[2], 0) / 4.2) + 0.20 * np.exp(-np.maximum(d - MOON[2], 0) / 15))[..., None] * rgb("#c6d2dd"))
    img = screen(img, (0.055 * np.exp(-((d - 24.5) / 1.5) ** 2))[..., None] * rgb("#e6d6b4"))
    # a full moon washes out most stars: few, small, uneven
    stars = np.zeros((H, W), np.float32)
    for _ in range(330):
        sx, sy = rnd.uniform(0, 100), rnd.triangular(0, 150, 22)
        md = math.hypot(sx - MOON[0], sy - MOON[1])
        if md < 24 + rnd.random() * 14:
            continue
        b = min(1, 0.10 + 0.9 * rnd.random() ** 6) * (1 - sy / 175)
        r = 0.5 + 0.9 * b
        cx, cy = sx * U, sy * U
        x0, x1, y0, y1 = int(cx) - 4, int(cx) + 5, int(cy) - 4, int(cy) + 5
        if x0 < 0 or y0 < 0 or x1 > W or y1 > H:
            continue
        g = np.exp(-((xx[y0:y1, x0:x1] - cx) ** 2 + (yy[y0:y1, x0:x1] - cy) ** 2) / (2 * r * r)) * b
        stars[y0:y1, x0:x1] = np.maximum(stars[y0:y1, x0:x1], g)
    img = screen(img, (stars * (1 - 0.8 * cl))[..., None] * rgb("#dfe8f6"))
    return img


# ---------- moon ----------
MARIA = [  # x, y (north up), rx, ry, turn, depth : the real seas, simplified
    (-0.27, 0.52, 0.31, 0.27, 0, 1.0), (0.27, 0.46, 0.19, 0.17, 0, 1.0), (0.47, 0.15, 0.24, 0.20, -0.4, 1.05),
    (0.80, 0.29, 0.085, 0.11, 0, 1.0), (0.72, -0.08, 0.12, 0.20, 0.1, 0.8), (0.54, -0.27, 0.10, 0.10, 0, 0.7),
    (-0.70, 0.25, 0.19, 0.44, 0.12, 0.9), (-0.52, 0.02, 0.26, 0.20, 0.3, 0.75), (-0.27, -0.35, 0.24, 0.18, 0.2, 0.75),
    (-0.60, -0.40, 0.12, 0.12, 0, 0.9), (0.06, 0.22, 0.09, 0.08, 0, 0.7), (-0.02, 0.83, 0.42, 0.045, 0.05, 0.6), (-0.06, 0.05, 0.10, 0.07, 0, 0.5),
]


def paint_moon(img):
    cx, cy, r = MOON
    x, y = (X - cx) / r, -(Y - cy) / r
    box = (np.abs(x) < 1.06) & (np.abs(y) < 1.06)
    rows, cols = np.any(box, 1), np.any(box, 0)
    sl = np.ix_(rows, cols)
    x, y = x[sl], y[sl]
    rr = np.hypot(x, y)
    z = np.sqrt(np.clip(1 - rr ** 2, 0, 1))
    def shake(k, f, o):
        return fbm(x * f + 9 + o, y * f + 31 - o, 5, k, 0.58) - 0.5
    wx, wy = x + 0.34 * shake(4, 2.6, 0), y + 0.34 * shake(5, 2.6, 7)
    low = np.zeros_like(x)
    for mx, my, a, b, t, k in MARIA:
        dx, dy = wx - mx, wy - my
        u, v = (dx * math.cos(t) + dy * math.sin(t)) / a, (-dx * math.sin(t) + dy * math.cos(t)) / b
        low += k * np.exp(-(u * u + v * v) * 0.95)          # basins flow into each other
    low += 0.30 * shake(6, 6, 3)
    sea = smooth(0.30, 0.72, low) * (0.62 + 0.38 * smooth(0.5, 1.2, low))
    sea *= 0.80 + 0.40 * fbm(x * 8, y * 8, 4, 6)
    tone = 0.90 - 0.29 * sea + 0.16 * (fbm(x * 8, y * 8, 6, 7, 0.66) - 0.5)
    # bright young craters and their rays
    for tx, ty, size, ray in ((-0.14, -0.70, 0.026, 0.95), (-0.33, 0.165, 0.026, 0.34), (-0.61, 0.14, 0.016, 0.2), (-0.68, 0.40, 0.018, 0.12), (0.83, -0.30, 0.014, 0.22)):
        dx, dy = x - tx, y - ty
        q = np.hypot(dx, dy)
        ang = np.arctan2(dy, dx)
        spokes = (0.35 + 0.65 * smooth(0.35, 0.9, noise(ang * 3.2 + 40 + 0.7 * fbm(x * 9, y * 9, 3, 1), q * 3 + tx * 9, 2))) * fbm(x * 18, y * 18, 4, 3)
        tone += 0.20 * spokes * np.exp(-q / max(ray * 0.55, 0.05)) * smooth(size, size * 2.4, q)
        tone += 0.10 * np.exp(-(q / size) ** 2) - 0.05 * np.exp(-((q - size * 1.5) / (size * 0.4)) ** 2)
    # small craters in the highlands
    cr = np.random.default_rng(4)
    for _ in range(190):
        a, q0 = cr.random() * 6.283, math.sqrt(cr.random()) * 0.97
        px, py, s = q0 * math.cos(a), q0 * math.sin(a), 0.008 + 0.03 * cr.random() ** 3
        fore = max(0.35, math.sqrt(1 - q0 * q0))
        dx, dy = x - px, y - py
        u, v = (dx * math.cos(a) + dy * math.sin(a)) / fore, -dx * math.sin(a) + dy * math.cos(a)
        q = np.hypot(u, v) / s
        tone += (0.034 * np.exp(-((q - 1) / 0.35) ** 2) - 0.034 * np.exp(-(q / 0.7) ** 2)) * (0.4 + 0.6 * cr.random())
    tone *= 0.70 + 0.30 * z ** 0.45                       # slight limb darkening
    tone *= 1 + 0.05 * (x * -0.3 + y * 0.9)
    warm, cool = rgb("#fff5de"), rgb("#b6bcc6")
    t = np.clip(tone, 0, 1)[..., None]
    col = np.clip(t * (cool * (1 - t) + warm * t) * 1.10, 0, 1)
    edge = smooth(1.0, 1.0 - 1.6 / (r * U), rr)[..., None]
    img[sl] = img[sl] * (1 - edge) + col * edge
    return img


# ---------- ring (sphere traced, so the metal reflects like metal) ----------
def paint_ring(img):
    cx, cy, R = RING
    k = 2
    x0, x1, y0, y1 = cx - R - 4, cx + R + 4, MOON[1] - 2, cy + R + 4
    nx, ny = int((x1 - x0) * U * k), int((y1 - y0) * U * k)
    gx, gy = np.meshgrid(x0 + (np.arange(nx) + 0.5) / (U * k), y0 + (np.arange(ny) + 0.5) / (U * k))
    px, py = (gx - cx).astype(np.float32), (cy - gy).astype(np.float32)
    mx, my, mr = 0.0, cy - MOON[1], MOON[2]
    near = (np.abs(np.hypot(px, py) - R) < 2.6) | ((np.abs(np.hypot(px - mx, py - my) - mr) < 3.4) & (py < my - 1.5)) | ((np.abs(px) < 9) & (py > R - 2) & (py < R + 7))
    px, py = px[near], py[near]
    tilt = math.radians(-14)
    ct, st = math.cos(tilt), math.sin(tilt)

    def claws():
        out = []
        # four claws follow the rim of the stone; only their tips bend in over it
        for a, bite, z0, wid in ((-68, 0.9, 0.2, 0.40), (68, 0.9, 0.2, 0.40), (-36, 1.9, 1.1, 0.42), (36, 1.9, 1.1, 0.42)):
            pts = []
            for t in np.linspace(0, 1, 18):
                ang = math.radians(-90 + a * t)
                q = mr + 0.36 - bite * max(0, (t - 0.62) / 0.38) ** 2
                pts.append((mx + q * math.cos(ang), my + q * math.sin(ang), z0 + 0.9 * t, wid * (1.25 - 0.55 * t + 0.35 * max(0, t - 0.9) / 0.1)))
            out.append(pts)
        return out

    prongs = claws()

    def sdf(x, y, z, claw):
        # band, tilted so that the inside of its foot shows
        y2, z2 = y * ct - z * st, y * st + z * ct
        rho = np.hypot(x, y2)
        up = np.clip(y2 / np.maximum(rho, 1e-3), -1, 1)
        s = 1.0 - 0.30 * smooth(0.55, 1.0, up)            # shoulders narrow towards the stone
        a, b, rd = 0.60 * s, 1.75 * s, 0.50 * s
        q0, q1 = np.abs(rho - R) - a + rd, np.abs(z2) - b + rd
        d = np.hypot(np.maximum(q0, 0), np.maximum(q1, 0)) + np.minimum(np.maximum(q0, q1), 0) - rd
        # milled groove near each edge
        d = d + 0.10 * np.exp(-((np.abs(z2) - b * 0.60) / 0.10) ** 2)
        c = np.full_like(d, 9.0)
        for pts in prongs if claw else ():
            for p, n in zip(pts, pts[1:]):
                ax, ay, az, w0 = p
                bx, by, bz = n[0] - ax, n[1] - ay, n[2] - az
                h = np.clip(((x - ax) * bx + (y - ay) * by + (z - az) * bz) / (bx * bx + by * by + bz * bz), 0, 1)
                e = np.sqrt((x - ax - bx * h) ** 2 + (y - ay - by * h) ** 2 + (z - az - bz * h) ** 2) - (w0 + (n[3] - w0) * h)
                c = np.minimum(c, e)
        if claw:                                            # soldered: a soft joint between claws and band
            m = np.clip(0.5 + 0.5 * (d - c) / 0.5, 0, 1)
            d = d * (1 - m) + c * m - 0.5 * m * (1 - m)
        return d

    def trace(px, py, claw):
        z = np.full_like(px, 12.0)
        live = np.arange(px.size)
        for _ in range(60):                                 # only points still moving are traced on
            step = sdf(px[live], py[live], z[live], claw)
            z[live] -= 0.82 * step
            live = live[(step > 0.004) & (z[live] > -14)]
            if not live.size:
                break
        e = 0.02
        n = np.stack([sdf(px + e, py, z, claw) - sdf(px - e, py, z, claw), sdf(px, py + e, z, claw) - sdf(px, py - e, z, claw), sdf(px, py, z + e, claw) - sdf(px, py, z - e, claw)], -1)
        return z, sdf(px, py, z, claw) < 0.03, n / (np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9)

    z, hit, n = np.empty_like(px), np.zeros(px.shape, bool), np.empty(px.shape + (3,), np.float32)
    for claw in (True, False):                              # the claws cost most, so only their own area pays
        w = (py > 30) == claw
        z[w], hit[w], n[w] = trace(px[w], py[w], claw)
    # fine polish marks
    n[:, 2] += 0.05 * (noise(np.arctan2(py, px) * 120, z * 9, 1) - 0.5)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    # mirror direction of a viewer looking along -z
    rx, ry, rz = 2 * n[:, 2] * n[:, 0], 2 * n[:, 2] * n[:, 1], 2 * n[:, 2] ** 2 - 1
    # surroundings: night sky, a big soft moon above, pale horizon, dark water
    lx, ly, lz = mx - px, my - py, 5 - z
    ld = np.sqrt(lx * lx + ly * ly + lz * lz)
    cosm = (rx * lx + ry * ly + rz * lz) / ld
    size = np.arctan(mr / ld)
    moon = smooth(np.cos(size * 1.5 + 0.30), np.cos(size * 0.7), cosm) * 1.55
    diff = np.clip((n[:, 0] * lx + n[:, 1] * ly + n[:, 2] * lz) / ld, 0, 1)
    env = 0.24 + 0.36 * smooth(-0.1, 1.0, ry) + 0.62 * np.exp(-((ry + 0.10) / 0.16) ** 2) * (0.4 + 0.6 * np.abs(rx)) + 0.20 * smooth(0.5, 1, rz)
    env = env - 0.14 * smooth(0.15, 0.7, -ry)
    light = env + moon * (0.55 + 0.45 * np.exp(-ld / 60)) + 0.26 * diff
    fres = (1 - np.clip(n[:, 2], 0, 1)) ** 4
    gold = np.stack([np.clip(light * g, 0, 4) for g in (1.0, 0.745, 0.40)], -1)
    gold = gold * (1 - 0.35 * fres[:, None]) + 0.35 * fres[:, None] * light[:, None] * np.array([0.75, 0.85, 1.0])
    gold = 1 - np.exp(-gold * 1.7)                        # soft shoulder, no clipped yellow
    buf = np.zeros((ny, nx, 4), np.float32)
    buf[near] = np.concatenate([gold * hit[:, None], hit[:, None].astype(np.float32)], -1)
    buf = buf[: ny // k * k, : nx // k * k].reshape(ny // k, k, nx // k, k, 4).mean((1, 3))
    oy, ox = int(round(y0 * U)), int(round(x0 * U))
    part = img[oy:oy + buf.shape[0], ox:ox + buf.shape[1]]
    img[oy:oy + buf.shape[0], ox:ox + buf.shape[1]] = part * (1 - buf[..., 3:]) + buf[..., :3]
    # contact shade of the claws and the seat on the moon is left out on purpose: the moon is the light
    return img


# ---------- far shore ----------
def paint_far(img):
    x = X[0]
    # two ranges of old, worn hills
    for base, amp, col, a, s in ((167.2, 7.5, "#6d8fb3", 0.55, 3), (169.4, 5.0, "#55789f", 0.62, 11)):
        ridge = base - amp * (fbm(x / 27 + s, x * 0 + s, 6, s, 0.45) - 0.42) * 2
        cover = smooth(-0.05, 0.05, Y - ridge[None, :]) * (Y < HORIZON)
        img = over(img, rgb(col), cover * a * (1 - 0.75 * smooth(ridge.min(), HORIZON, Y)))
    far = Layer((52, 80, 116))
    # low tree line of the other bank, made of crowns of different size
    for _ in range(1500):
        cx = rnd.uniform(-2, 102)
        h = 1.0 + 2.5 * noise(np.float32(cx / 6), np.float32(4.2), 5) ** 1.6
        y = HORIZON - rnd.uniform(0, h)
        w = rnd.uniform(0.2, 0.6)
        far.dot(cx, y, w, rnd.uniform(0.15, 0.4))
        far.rect(cx - w * 0.8, y, cx + w * 0.8, HORIZON)
    far.rect(-1, HORIZON - 0.5, 101, HORIZON)
    # a small shikhara temple and a ghat on the far bank
    t = 66.0
    sp = [(-1.5, 0), (-1.5, -1.5), (-1.25, -1.7), (-1.15, -3.0), (-0.85, -4.3), (-0.42, -5.4), (-0.3, -5.5), (-0.38, -5.75), (-0.1, -6.0), (0, -6.8)]
    far.poly([(t + a, HORIZON + b) for a, b in sp] + [(t - a, HORIZON + b) for a, b in sp[::-1]])
    far.poly([(t - 4.2, HORIZON), (t - 4.2, HORIZON - 1.5), (t - 3.8, HORIZON - 2.2), (t - 2.9, HORIZON - 3.0), (t - 2.1, HORIZON - 2.2), (t - 1.3, HORIZON - 1.5), (t - 1.3, HORIZON)])
    far.line([(t, HORIZON - 6.7), (t, HORIZON - 7.9)], 0.07)
    far.poly([(t, HORIZON - 7.9), (t + 0.9, HORIZON - 7.6), (t, HORIZON - 7.3)])
    c, m = far.done()
    img = over(img, c, m * 0.72)
    # mist lying on the lake
    mist = np.exp(-((Y - HORIZON + 0.6) / 2.6) ** 2) * (0.30 + 0.55 * fbm(X / 22, Y / 3.4, 4, 2))
    img = over(img, rgb("#a9bfd2"), np.clip(mist, 0, 1) * (Y < HORIZON + 0.02))
    return img


# ---------- water ----------
def ripple():
    """Side and up-down slope of the still lake, in perspective."""
    d = np.maximum(Y - HORIZON, 0.04)
    depth = 1 / (d + 0.9)
    wx, wz = (X - 50) * (depth * 2.4 + 0.07), depth * 60 - d * 0.75
    s = (noise(wx * 1.0 + 7, wz * 1.6, 0) - 0.5) + 0.6 * (noise(wx * 2.7, wz * 3.9 + 5, 1) - 0.5) + 0.35 * (noise(wx * 6.1, wz * 8.3, 2) - 0.5)
    return s, d


def paint_water(img, s, d):
    iy = np.clip(2 * HORIZON - Y + s * (0.6 + d * 0.16) * 2.2, 0, HORIZON - 0.35)
    ix = np.clip(X + s * 0.5, 0, 99.9)
    mirror = img[(iy * U).astype(int), (ix * U).astype(int)]
    dark = np.stack([np.interp(Y, [HORIZON, 178, 188, 200], [v[c] for v in (rgb("#7c9ab7"), rgb("#31547f"), rgb("#16305a"), rgb("#0a1a38"))]) for c in range(3)], -1).astype(np.float32)
    k = np.interp(d, [0, 3, 14, 27], [0.78, 0.60, 0.42, 0.30])[..., None]
    water = mirror * k + dark * (1 - k)
    water *= (1 + 0.55 * s * smooth(0, 4, d))[..., None]
    return np.where((Y >= HORIZON)[..., None], water, img)


def glitter(s, d):
    """Moon path: broken into flat dashes, tight far away, loose near the foot."""
    wid = 3.4 + d * 0.34
    depth = 1 / (d + 0.9)
    wx, wz = (X - MOON[0]) * (depth * 5.0 + 0.13), depth * 150 - d * 1.5
    f = 0.55 * noise(wx, wz, 3) + 0.30 * noise(wx * 2.3 + 11, wz * 2.1, 4) + 0.15 * noise(wx * 5, wz * 4, 5)
    near = 1 - smooth(0, 1, np.abs(X - MOON[0] + s * 2.5) / (wid * 2.0))
    lim = 0.72 - 0.40 * near
    body = smooth(lim, lim + 0.15, f) * near ** 0.7
    return np.clip(body, 0, 1) * (Y >= HORIZON) * np.interp(d, [0, 1.5, 10, 27], [0.55, 0.95, 0.80, 0.50])


# ---------- right bank: tree, palms ----------
def palm(L, x, base, top, lean, size, col):
    n = 14
    stem = [(x + lean * (i / n) ** 1.8, base + (top - base) * i / n) for i in range(n + 1)]
    L.taper(stem, 0.62 * size, 0.36 * size, col)
    hx, hy = stem[-1]
    for i in range(17):
        a = math.radians(-200 + i * 220 / 16 + rnd.uniform(-7, 7))
        ln = size * rnd.uniform(4.3, 5.6)
        droop = size * rnd.uniform(1.6, 3.0)
        rib = []
        for t in np.linspace(0, 1, 15):
            rib.append((hx + math.cos(a) * ln * t, hy + math.sin(a) * ln * t * 0.72 + droop * t * t))
        L.line(rib, 0.09 * size, col)
        for j in range(2, 15):                              # leaflets hang from the rib
            px, py = rib[j]
            l = size * 1.35 * math.sin(math.pi * min(1, j / 14 * 0.82 + 0.16))
            for sgn in (-1, 1):
                dx = sgn * l * 0.42 + math.cos(a) * l * 0.55
                L.line([(px, py), (px + dx * 0.6, py + l * 0.30), (px + dx, py + l * 0.80)], 0.065 * size, col)
    for _ in range(5):
        L.dot(hx + rnd.uniform(-0.5, 0.5) * size, hy + rnd.uniform(0.15, 0.6) * size, 0.26 * size, 0.3 * size, col)


def tree(L):
    """Old banyan: forked trunk, hanging roots, crown of leaf clumps lit from the upper left."""
    bark = (13, 25, 48)
    tips = []

    def grow(x, y, a, ln, w, depth):
        bend = rnd.uniform(-0.25, 0.25)
        pts = [(x + math.cos(a + bend * t) * ln * t, y + math.sin(a + bend * t) * ln * t) for t in np.linspace(0, 1, 6)]
        L.taper(pts, w, w * 0.68, bark)
        ex, ey = pts[-1]
        if depth == 0 or w < 0.16:
            tips.append((ex, ey))
            return
        if depth <= 3:
            tips.append((ex, ey))
        for da in ([-0.55, 0.42] if rnd.random() < 0.45 else [-0.62, 0.02, 0.58]):
            na = a + da + rnd.uniform(-0.16, 0.16)
            na = na * 0.93 + (-math.pi / 2) * 0.07
            grow(ex, ey, na, ln * rnd.uniform(0.66, 0.84), w * 0.64, depth - 1)

    for bx, a, w in ((89.0, -1.72, 1.9), (90.4, -1.30, 2.2), (91.6, -1.0, 1.5)):
        grow(bx, 181.5, a, 7.2, w, 5)
    L.poly(curve([(85.5, 183), (88.0, 180.6), (89, 177), (91.5, 177), (92.8, 180.4), (96, 183)]), bark)
    for _ in range(26):                                     # aerial roots
        x = rnd.triangular(80, 100, 91)
        y0 = rnd.uniform(165, 169)
        y1 = y0 + rnd.uniform(3, 15)
        L.line(curve([(x, y0), (x + rnd.uniform(-0.3, 0.3), (y0 + y1) / 2), (x + rnd.uniform(-0.3, 0.3), min(y1, 181.5))], False), rnd.uniform(0.05, 0.14), bark)
    clumps = [(x + rnd.uniform(-1, 1), y + rnd.uniform(-1, 0.6), rnd.uniform(1.1, 2.3)) for x, y in tips for _ in range(1) if y < 171]
    clumps.sort(key=lambda c: -c[1])
    for cx, cy, r in clumps:
        for _ in range(int(40 * r)):
            a, q = rnd.uniform(0, 6.283), math.sqrt(rnd.random())
            x, y = cx + math.cos(a) * q * r * 1.25, cy + math.sin(a) * q * r * 0.8
            up = (-(x - cx) * 0.45 - (y - cy) * 1.1) / r    # facing the moon
            t = max(0, min(1, 0.30 + 0.42 * up + rnd.uniform(-0.18, 0.18))) ** 1.7
            c = tuple(int(u + (v - u) * t) for u, v in zip((9, 21, 42), (78, 110, 142)))
            s = rnd.uniform(0.16, 0.34)
            b = rnd.uniform(-0.9, 0.9)
            dx, dy = math.cos(b) * s, math.sin(b) * s
            L.poly([(x - dx, y - dy), (x - dy * 0.42, y + dx * 0.42), (x + dx, y + dy), (x + dy * 0.42, y - dx * 0.42)], c)


def grass(L, x0, x1, y, n, h, col):
    for _ in range(n):
        x = rnd.uniform(x0, x1)
        hh = h * rnd.uniform(0.3, 1)
        b = rnd.uniform(-0.5, 0.5) * hh
        L.taper(curve([(x, y + 0.3), (x + b * 0.3, y - hh * 0.6), (x + b, y - hh)], False, 5), 0.12, 0.03, col)


def right_bank():
    back = Layer((45, 72, 106))
    palm(back, 72.6, 177, 158.2, -1.4, 0.92, None)
    palm(back, 77.6, 178, 154.0, 1.6, 1.05, None)
    back.poly(curve([(66, 178.3), (72, 177.2), (82, 176.4), (104, 175.6), (104, 181), (82, 179.2), (70, 178.5)]))
    grass(back, 68, 84, 177.6, 110, 1.3, None)
    near = Layer((11, 23, 45))
    near.poly(curve([(73, 183.0), (79, 181.8), (87, 180.9), (104, 180.2), (104, 186.5), (90, 185), (80, 183.8)]))
    tree(near)
    grass(near, 75, 101, 182.6, 260, 1.7, None)
    return back.done(), near.done()


# ---------- left: pavilion on the ghat, and the couple ----------
DARK, STONE, EDGE, LIT = (12, 23, 45), (26, 43, 73), (58, 84, 118), (150, 172, 194)
DECK, FOOT = 183.2, 191.2


def dome(L, cx, y, r, h, ribs=True):
    """Ribbed dome with lotus petals at its neck and a kalash on top."""
    prof = []
    for t in np.linspace(0, 1, 26):
        a = t * math.pi / 2
        prof.append((math.cos(a) ** 0.80 * (1 + 0.075 * math.sin(min(1, t * 2.6) * math.pi)) * r, -h * math.sin(a) ** 1.06))
    for i in range(30):                                     # vertical slices carry the round shading
        u0, u1 = -1 + i / 15, -1 + (i + 1) / 15
        m = (u0 + u1) / 2
        lam = max(0, 0.52 * m + 0.62 * math.sqrt(max(0, 1 - m * m)) * 0.55)
        if ribs and i % 3 == 0:
            lam *= 0.62
        col = tuple(int(a + (b - a) * min(1, lam * 1.15)) for a, b in zip(DARK, (88, 114, 146)))
        L.poly([(cx + p * u0, y + q) for p, q in prof] + [(cx + p * u1, y + q) for p, q in prof[::-1]], col)
    L.rect(cx - r * 1.04, y - 0.28, cx + r * 1.04, y + 0.15, EDGE)
    n = max(9, int(r * 3.2))
    for i in range(n):
        x = cx - r + (i + 0.5) * 2 * r / n
        L.poly(curve([(x - r / n, y), (x, y - 0.75), (x + r / n, y)], False, 6), STONE)
    k = r * 0.16
    top = y - h
    L.poly([(cx - 2.1 * k, top + 0.35), (cx - 1.5 * k, top - 0.2), (cx + 1.5 * k, top - 0.2), (cx + 2.1 * k, top + 0.35)], STONE)
    for dy, w, hh in ((-0.55 * k - 0.15, 1.25, 0.62), (-1.9 * k - 0.1, 0.78, 0.66), (-3.0 * k - 0.1, 0.42, 0.5)):
        L.dot(cx, top + dy, w * k, hh * k, EDGE)
    L.taper([(cx, top - 3.0 * k), (cx, top - 5.6 * k)], 0.34 * k, 0.05, EDGE)


def pillar(L, x, y0, y1, w, face, lit):
    L.rect(x - w, y0, x + w, y1, face)
    L.rect(x + w * 0.35, y0, x + w, y1, lit)
    for a, b, k in ((0, 0.42, 1.65), (0.42, 0.72, 1.3), (-0.95, -0.55, 1.25), (-0.55, 0, 1.75)):   # capital (top), base (bottom)
        yy0, yy1 = (y0 + a, y0 + b) if a >= 0 else (y1 + a, y1 + b)
        L.rect(x - w * k, yy0, x + w * k, yy1, face)
        L.line([(x - w * k, yy0), (x + w * k, yy0)], 0.05, lit)
    ym = (y0 + y1) / 2
    L.rect(x - w * 1.22, ym - 0.22, x + w * 1.22, ym + 0.22, face)


def arch(x0, x1, spring, crown, foils=7):
    """Cusped arch outline between two pillars (the open part)."""
    cx, r, h = (x0 + x1) / 2, (x1 - x0) / 2, spring - crown
    pts = []
    for i in range(foils):
        a0, a1 = math.pi - math.pi * i / foils, math.pi - math.pi * (i + 1) / foils
        for t in np.linspace(0, 1, 9, endpoint=False):
            a = a0 + (a1 - a0) * t
            bulge = 0.84 + 0.15 * math.sin(math.pi * t) ** 0.8
            point = 1 + 0.13 * math.exp(-((a - math.pi / 2) / 0.20) ** 2)
            pts.append((cx + math.cos(a) * r * bulge, spring - math.sin(a) * h * bulge * point))
    return pts


def pavilion(L):
    x0, x1 = 3.4, 31.0
    floor, head = DECK - 1.5, 167.0
    # inside: far pillars against the lake, drawn first and paler
    for x in (8.8, 15.0, 20.2, 26.0):
        pillar(L, x, head + 0.3, floor, 0.33, (38, 60, 92), (52, 76, 108))
    L.rect(x0, floor - 2.0, x1, floor - 1.75, (38, 60, 92))
    # plinth
    L.rect(x0 - 1.7, floor, x1 + 1.7, floor + 0.35, EDGE)
    L.rect(x0 - 1.3, floor + 0.35, x1 + 1.3, DECK, STONE)
    for i in range(40):
        x = x0 - 1.0 + i * (x1 - x0 + 2) / 39
        L.line([(x, floor + 0.55), (x, DECK - 0.3)], 0.05, DARK)
    # front pillars, cusped arches
    cols = [x0 + 0.9, 12.3, 22.1, x1 - 0.9]
    for a, b in zip(cols, cols[1:]):
        xa, xb = a + 0.5, b - 0.5
        crown, spring = head + 0.75, head + 4.4 + (0.5 if b - a > 9.5 else 0)
        pts = arch(xa, xb, spring, crown)
        mid = len(pts) // 2
        L.poly([(xa, head), (xa, spring)] + pts[:mid + 1] + [((xa + xb) / 2, head)], STONE)
        L.poly([(xb, head), (xb, spring)] + pts[mid:][::-1] + [((xa + xb) / 2, head)], STONE)
        L.line(pts, 0.10, EDGE)
        for sx in (-1, 1):                                  # rosettes in the spandrels
            rx = (xa + xb) / 2 + sx * (xb - xa) * 0.36
            L.dot(rx, head + 1.05, 0.34, 0.34, EDGE)
            L.dot(rx, head + 1.05, 0.15, 0.15, DARK)
        # lattice railing in the side bays only, the middle one is the way in
        if a != cols[1]:
            for i in range(13):
                x = xa + i * (xb - xa) / 12
                L.line([(x, floor - 2.0), (min(x + 1.5, xb), floor - 0.2)], 0.09, STONE)
                L.line([(x, floor - 2.0), (max(x - 1.5, xa), floor - 0.2)], 0.09, STONE)
            L.rect(xa, floor - 2.25, xb, floor - 1.95, EDGE)
            L.rect(xa, floor - 0.28, xb, floor, STONE)
    for x in cols:
        pillar(L, x, head, floor, 0.56, STONE, EDGE)
    # entablature, deep sloping eave on brackets, parapet
    L.rect(x0 - 0.3, head - 0.7, x1 + 0.3, head + 0.05, STONE)
    for i in range(23):
        x = x0 + 0.3 + i * (x1 - x0 - 0.6) / 22
        L.poly([(x - 0.16, head - 0.7), (x + 0.16, head - 0.7), (x + 0.16, head + 0.1), (x - 0.1, head + 0.3)], EDGE if i % 2 else STONE)
    L.poly([(x0 - 0.4, head - 2.0), (x1 + 0.4, head - 2.0), (x1 + 2.5, head - 0.72), (x1 + 2.5, head - 0.5), (x0 - 2.5, head - 0.5), (x0 - 2.5, head - 0.72)], (44, 68, 100))
    for i in range(46):
        t = i / 45
        L.line([(x0 - 0.4 + t * (x1 - x0 + 0.8), head - 2.0), (x0 - 2.5 + t * (x1 - x0 + 5), head - 0.7)], 0.045, STONE, mask=False)
    L.line([(x0 - 2.5, head - 0.72), (x1 + 2.5, head - 0.72)], 0.10, LIT, mask=False)
    L.rect(x0 - 0.5, head - 2.9, x1 + 0.5, head - 2.0, STONE)
    L.line([(x0 - 0.5, head - 2.9), (x1 + 0.5, head - 2.9)], 0.12, EDGE)
    for i in range(34):                                     # kangura cresting
        x = x0 - 0.3 + i * (x1 - x0 + 0.6) / 33
        L.poly(curve([(x - 0.36, head - 2.85), (x - 0.2, head - 3.35), (x, head - 3.72), (x + 0.2, head - 3.35), (x + 0.36, head - 2.85)], False, 4), STONE)
    # corner kiosks and the main dome
    for cx in (x0 + 2.6, x1 - 2.6):
        b = head - 2.9
        for dx in (-1.55, -0.5, 0.5, 1.55):
            L.rect(cx + dx - 0.15, b - 2.5, cx + dx + 0.15, b, STONE if dx < 1 else EDGE)
        L.rect(cx - 1.9, b - 0.55, cx + 1.9, b, STONE)
        L.poly([(cx - 1.7, b - 2.9), (cx + 1.7, b - 2.9), (cx + 2.4, b - 2.35), (cx - 2.4, b - 2.35)], EDGE)
        dome(L, cx, b - 2.9, 1.65, 1.75)
    c = (x0 + x1) / 2
    L.rect(c - 6.0, head - 4.4, c + 6.0, head - 2.9, STONE)
    for i in range(15):
        x = c - 5.5 + i * 11 / 14
        L.poly(curve([(x - 0.25, head - 3.0), (x - 0.25, head - 3.7), (x, head - 4.05), (x + 0.25, head - 3.7), (x + 0.25, head - 3.0)], False, 4), DARK)
    L.rect(c - 6.3, head - 4.7, c + 6.3, head - 4.35, EDGE)
    dome(L, c, head - 4.7, 5.5, 5.6)


def ghat(L):
    """Stone landing with a moulded edge and steps into the lake."""
    L.rect(-1, DECK, 63.2, FOOT + 0.6, (17, 31, 57))
    L.rect(-1, DECK, 64.0, DECK + 0.55, (74, 100, 132))
    L.rect(-1, DECK + 0.55, 63.6, DECK + 0.95, DARK)
    y = DECK + 0.95
    for row, h in enumerate((1.7, 1.9, 2.0, 2.1)):          # coursed blocks, each a little different
        x = -1 - rnd.random() * 2
        while x < 63.2:
            w = rnd.uniform(3.2, 6.2)
            k = rnd.uniform(0.92, 1.12) * (1 - row * 0.12)
            L.rect(x + 0.05, y + 0.06, min(x + w - 0.05, 63.2), y + h - 0.04, tuple(int(v * k) for v in (24, 41, 70)))
            L.line([(x + 0.1, y + 0.08), (min(x + w - 0.1, 63.2), y + 0.08)], 0.05, tuple(int(v * k) for v in (44, 66, 98)))
            x += w
        y += h
    for i in range(7):                                      # steps at the end, seen from the front
        yy0 = DECK + 1.15 * (i + 1)
        L.rect(62.6, yy0, 65.4 + i * 1.35, FOOT + 0.8, (15, 28, 52))
        L.rect(62.6, yy0, 65.4 + i * 1.35, yy0 + 0.3, (66, 92, 124))


def figure(L, pts, ox, k, face, col=None, closed=True):
    L.poly(curve([(ox + face * x * k, DECK - y * k) for x, y in pts], closed, 9), col)


def limb(L, pts, ox, k, face, w0, w1, col=None):
    L.taper(curve([(ox + face * x * k, DECK - y * k) for x, y in pts], False, 8), w0 * k, w1 * k, col)


def couple(L, ox, height):
    k = height / 100
    ink, cloth, fold = (10, 19, 38), (17, 31, 56), (40, 60, 90)
    # --- him, facing right ---
    f = 1
    limb(L, [(-3.4, 34), (-4.2, 20), (-4.4, 4)], ox, k, f, 7.6, 4.0, ink)
    limb(L, [(3.0, 34), (3.4, 20), (3.8, 4)], ox, k, f, 7.8, 4.1, ink)
    figure(L, [(-7.0, 4.2), (-2.6, 4.8), (1.0, 2.1), (4.2, 1.7), (3.6, 0), (-6.8, 0)], ox, k, f, ink)
    figure(L, [(1.3, 4.2), (5.6, 4.8), (9.2, 2.1), (12.6, 2.1), (11.8, 0), (1.4, 0)], ox, k, f, ink)
    figure(L, [(-3.8, 85.6), (-8.8, 82.6), (-11.0, 76.5), (-10.4, 67), (-8.8, 58.5), (-9.6, 46), (-11.2, 27.5), (-11.1, 27.1), (-3, 25.8), (4, 25.9), (11.3, 27.2), (11.4, 27.6), (9.9, 46), (8.7, 58.5), (9.9, 68), (9.6, 75.5), (7.0, 81.6), (3.0, 85.2)], ox, k, f, cloth)
    limb(L, [(-7.2, 79.5), (-10.9, 66), (-9.4, 53)], ox, k, f, 5.8, 3.8, cloth)
    limb(L, [(-9.4, 53), (-8.2, 48.4)], ox, k, f, 3.3, 2.3, ink)
    figure(L, [(-3.8, 90.5), (2.8, 88.5), (3.6, 83.6), (-5.0, 83.8)], ox, k, f, ink)
    figure(L, [(-3.9, 86.4), (3.2, 86.6), (3.8, 84.2), (-4.9, 83.6)], ox, k, f, fold)
    # head with combed-back hair, brow, nose, short beard
    figure(L, [(-0.8, 101.0), (3.0, 101.2), (5.6, 99.4), (5.3, 96.6), (5.5, 94.4), (6.0, 93.0), (7.3, 91.1), (6.1, 90.4), (6.3, 89.2), (6.1, 88.0), (5.7, 86.0), (3.6, 85.2), (0.8, 86.6), (-2.6, 87.0), (-5.0, 89.0), (-6.3, 93), (-5.6, 97.6), (-3.6, 100.2)], ox, k, f, ink)
    # stole over the far shoulder, falling behind
    figure(L, [(-1.5, 85.4), (-7.2, 84.4), (-11.4, 77), (-13.0, 60), (-14.0, 41), (-14.6, 37.4), (-14.5, 37.1), (-9.7, 39.2), (-9.6, 39.5), (-9.0, 58), (-7.2, 72), (-3.6, 79.5)], ox, k, f, (30, 48, 78))
    for x in (-2.5, 1.2, 5.0):
        L.line(curve([(ox + x * k * 0.8, DECK - 57 * k), (ox + x * k, DECK - 45 * k), (ox + x * k * 1.15, DECK - 27.5 * k)], False), 0.05, fold, mask=False)
    # --- her, facing left ---
    hx, h2, f = ox + 27.5 * k, 0.93, -1
    s = k * h2
    figure(L, [(3.4, 62.5), (5.4, 57), (8.6, 42), (12.8, 22), (15.8, 2.4), (11, 0.6), (4, -0.2), (-4, -0.3), (-12, 0.4), (-19.2, 2.0), (-16.2, 18), (-11.2, 38), (-6.8, 55), (-4.0, 62.5)], hx, s, f, cloth)
    for a, b in ((-15, -4.6), (-10.5, -3.2), (-5.5, -1.8), (-0.5, -0.2), (4.6, 1.4), (9.6, 2.8)):   # pleats
        L.line(curve([(hx + f * b * s, DECK - 58 * s), (hx + f * (b * 0.45 + a * 0.45) * s, DECK - 32 * s), (hx + f * a * s, DECK - 2 * s)], False), 0.055, fold, mask=False)
    hem = [(-18.2, 5.6), (-10, 3.6), (0, 2.9), (8, 3.6), (15.2, 5.8)]
    L.line(curve([(hx + f * x * s, DECK - y * s) for x, y in hem], False), 0.10, (92, 108, 124), mask=False)
    figure(L, [(-2.8, 85.0), (-7.0, 82.4), (-7.8, 76.5), (-6.0, 69), (-4.6, 61), (4.0, 61), (5.0, 66.5), (7.5, 72.6), (6.7, 77.8), (4.2, 82.2), (1.9, 84.6)], hx, s, f, ink)
    figure(L, [(-2.5, 90.5), (2.0, 88.5), (2.5, 83.2), (-3.5, 83.4)], hx, s, f, ink)
    figure(L, [(-0.4, 99.8), (3.0, 99.0), (5.2, 96.2), (5.3, 93.9), (5.8, 92.6), (6.7, 91.0), (5.7, 90.2), (5.9, 89.1), (5.5, 87.9), (4.8, 86.4), (2.8, 86.2), (0.4, 87.6), (-2.6, 88), (-5.2, 90.6), (-5.9, 94), (-4.2, 98)], hx, s, f, ink)
    figure(L, [(-4.6, 95.5), (-8.0, 95.8), (-9.8, 92.6), (-8.4, 89.4), (-5.2, 89.2)], hx, s, f, ink)
    # odhni: from the crown over the bun and down her back, lighter and thin
    figure(L, [(1.4, 100.6), (-3.4, 100.4), (-8.6, 97.4), (-11.0, 91.5), (-10.4, 84), (-11.6, 74), (-14.2, 56), (-18.0, 36), (-21.6, 20), (-17.0, 21.5), (-12.6, 25), (-9.0, 44), (-6.0, 62), (-4.6, 76), (-5.0, 84), (-6.4, 90), (-5.4, 95.4), (-2.0, 98.6)], hx, s, f, (52, 73, 104))
    for q in ([(-9.2, 90), (-9.0, 76), (-11.4, 56), (-15.4, 36), (-18.6, 22)], [(-7.4, 84), (-7.0, 70), (-9.6, 50), (-13.4, 30)]):
        L.line(curve([(hx + f * x * s, DECK - y * s) for x, y in q], False), 0.05, (78, 101, 132), mask=False)
    # joined hands
    limb(L, [(3.4, 79), (8.0, 67.5), (14.2, 60.2)], ox, k, 1, 5.2, 2.5, cloth)
    limb(L, [(1.0, 80), (5.0, 69), (12.6, 64.8)], hx, s, f, 4.8, 2.4, ink)
    L.dot(ox + 14.6 * k, DECK - 60.1 * k, 1.5 * k, 1.35 * k, ink)


def lamps():
    """A few diyas left along the landing: x, y, strength."""
    return [(36.4, DECK - 0.42, 1.0), (40.1, DECK - 0.42, 0.75), (62.3, DECK - 0.42, 0.9), (17.2, 170.9, 0.9)]


def left_side():
    L = Layer(DARK)
    ghat(L)
    pavilion(L)
    for x, y, _ in lamps()[:3]:
        L.poly(curve([(x - 0.55, y - 0.02), (x - 0.35, y + 0.35), (x, y + 0.44), (x + 0.35, y + 0.35), (x + 0.55, y - 0.02)], False, 5), (60, 48, 44))
    L.line([(17.2, 167.6), (17.2, 170.3)], 0.05, DARK)
    L.poly([(16.8, 171.5), (16.7, 170.6), (17.2, 170.1), (17.7, 170.6), (17.6, 171.5)], (70, 54, 44))
    couple(L, 47.6, 16.4)
    return L.done()


# ---------- put together ----------
def place(img, layer, base, s, d, edge=0.5, light=(4, -3), strength=0.6, reflect=0.6, pull=1.0):
    """Reflection first, then the layer itself with its moonlit edge."""
    col, m = layer
    iy = 2 * base - Y + s * 2.0 * pull
    ix = np.clip(X + s * 1.0, 0, 99.9)
    ok = (iy > TOP) & (iy < 199.9) & (Y > base - 0.2)
    a, b = (np.clip(iy, 0, 199.9) * U).astype(int), (ix * U).astype(int)
    rm = np.where(ok, m[a, b], 0)
    fade = reflect * np.exp(-np.maximum(Y - base, 0) / 22)
    img = over(img, col[a, b] * 0.62 + rgb("#0c1d3d") * 0.38, rm * fade)
    shade = np.clip(m - np.roll(m, (-light[1], -light[0]), (0, 1)), 0, 1)     # thin edge that faces the moon
    c = screen(col, (shade * strength)[..., None] * rgb("#c9d6e2"))
    return over(img, c, m)


def main():
    img = paint_sky()
    img = paint_moon(img)
    img = paint_far(img)
    s, d = ripple()
    img = paint_water(img, s, d)
    g = glitter(s, d)
    img = screen(img, (0.30 * np.exp(-((X - 50) / (5 + d * 0.5)) ** 2) * (Y >= HORIZON))[..., None] * rgb("#c9d3d8"))
    img = screen(img, g[..., None] * rgb("#fff3d8"))
    back, near = right_bank()
    img = place(img, back, 178.4, s, d, strength=0.14, reflect=0.5, light=(-1, -1))
    mist = np.exp(-((Y - 179.0) / 2.4) ** 2) * (0.16 + 0.5 * fbm(X / 17 + 4, Y / 2.6, 4, 6)) * smooth(56, 76, X)
    img = over(img, rgb("#90a9c3"), np.clip(mist, 0, 1) * 0.8)
    img = place(img, near, 184.2, s, d, strength=0.26, reflect=0.7, light=(-1, -1))
    left = left_side()
    img = place(img, left, FOOT, s, d, strength=0.50, reflect=0.72, light=(1, -2))
    # thin glints return in front of the landing, where the moon still reaches the water
    front = g * (Y > FOOT + 0.5) * smooth(FOOT, 199, Y)
    img = screen(img, (front * 0.75)[..., None] * rgb("#fff0d0"))
    # lamp light: a small flame, its glow, its streak on the water
    for x, y, k in lamps():
        q = np.hypot(X - x, (Y - y) * 1.0)
        img = screen(img, (k * (0.50 * np.exp(-(q / 1.1) ** 2) + 0.16 * np.exp(-(q / 4.0) ** 2)))[..., None] * rgb("#ff9a3c"))
        fl = np.exp(-(((X - x) / 0.17) ** 2 + ((Y - y + 0.42) / np.where(Y < y - 0.42, 0.52, 0.28)) ** 2) ** 1.4)
        img = over(img, rgb("#ffe7a6"), np.clip(fl * 1.1, 0, 1))
        ry_ = 2 * FOOT - y
        streak = np.exp(-((X - x + s * 1.6) / 0.42) ** 2) * np.exp(-((Y - ry_) / 2.4) ** 2) * (Y > FOOT) * (0.5 + s)
        img = screen(img, (np.clip(streak, 0, 1) * 0.55 * k)[..., None] * rgb("#ffab55"))
    img = paint_ring(img)
    # lens: soft vignette, fine grain
    v = 1 - 0.30 * smooth(0.55, 1.15, np.hypot((X - 50) / 62, (Y - 96) / 122))
    img = img * v[..., None]
    grain = rng.normal(0, 1, (H, W)).astype(np.float32)
    img = img + (grain * 0.0060)[..., None]
    # a second set of moon dashes for the slow shimmer, cut where the landing and the couple stand in front
    g2 = glitter(s, d + 3.1) * (Y >= HORIZON) * (1 - left[1]) * smooth(HORIZON, HORIZON + 2, Y) * 0.8
    top, x0, x1 = int(HORIZON * U), int(20 * U), int(80 * U)
    al = Image.fromarray((np.clip(g2[top:, x0:x1], 0, 1) * 255).astype(np.uint8))
    gl = Image.new("RGB", al.size, (255, 243, 216))
    gl.putalpha(al)
    OUT.mkdir(parents=True, exist_ok=True)
    out = Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8))
    out.save(OUT / "scene.webp", quality=84, method=5)
    gl.resize((gl.width // 2, gl.height // 2), Image.BOX).save(OUT / "glint.webp", quality=60, method=5)
    if len(sys.argv) > 1:
        out.save(sys.argv[1])
    print("scene.webp", (OUT / "scene.webp").stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
