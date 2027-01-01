"""Draws the eCard "Dil": a heart cut out of a folded magenta sheet, more paper sheets behind it, paper flowers on the
cut, and the cut-out heart lying below (the card prints the date on it).
  python scripts/render/ecard/ec-dil.py [outdir] [width = 1080] [oversampling = 1.5]
scene.webp has a hole where the photo shows through (with the paper's shadow on it); nest.webp fills it without a photo.
Every piece is a real layer: mask, colour, height. Light comes from the upper left, shadows grow with the height.
Units: 1 = 1% of the card width; the card is 100 x 200."""
import sys
import numpy as np
from PIL import Image, ImageDraw

OUT = sys.argv[1] if len(sys.argv) > 1 else "public/templates/ecard/ec-dil"
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1080
S = W / 100 * (float(sys.argv[3]) if len(sys.argv) > 3 else 1.5)  # working pixels per unit
RNG = np.random.default_rng(11)
F = np.float32
NX, NY = round(100 * S), round(200 * S)
LX, LY = -.62, -.78  # towards the light, on the page
WINE, DEEP, MAGENTA, ROSE, PINK, APRICOT, CREAM = [np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], F) / 255 for h in
    ("5e0834", "8c0d4c", "b3155f", "dc3d7c", "f6a3bd", "ffa06a", "fff0e2")]

TINT = np.array([.62, .10, .20], F)


def box(a, r):
    """One box blur pass along both axes."""
    for ax in (0, 1):
        p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in (0, 1)], mode="edge").cumsum(ax, dtype=np.float64)
        n = a.shape[ax]
        a = ((np.take(p, range(2 * r + 1, n + 2 * r + 1), ax) - np.take(p, range(0, n), ax)) / (2 * r + 1)).astype(F)
    return a


def blur(a, units):
    r = units * S * .62
    if r < .7: return a
    k = max(1, int(r // 6))  # blur wide shadows on a smaller copy
    if k > 1:
        h, w = a.shape
        s = np.asarray(Image.fromarray(a).resize((max(2, w // k), max(2, h // k)), Image.BOX), F)
        s = box(box(box(s, max(1, round(r / k))), max(1, round(r / k))), max(1, round(r / k)))
        return np.asarray(Image.fromarray(s).resize((w, h), Image.BICUBIC), F)
    for _ in range(3): a = box(a, max(1, round(r)))
    return a


def noise(shape, cell):
    h, w = shape
    g = RNG.standard_normal((int(h / cell[1]) + 3, int(w / cell[0]) + 3)).astype(F)
    return np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC), F)


def paper_grain():
    """Handmade paper lit from the side: fibres in all directions, soft clouds, a few long threads."""
    sh = (NY, NX)
    h = .55 * noise(sh, (.22 * S, .22 * S)) + .5 * noise(sh, (1.1 * S, .3 * S)) + .5 * noise(sh, (.3 * S, 1.0 * S)) + .9 * noise(sh, (.7 * S, .7 * S))
    im = Image.new("L", (NX, NY)); d = ImageDraw.Draw(im)
    for _ in range(1500):
        x, y, a, b = RNG.uniform(0, NX), RNG.uniform(0, NY), RNG.uniform(0, 6.3), RNG.normal(0, .5)
        pts = []
        for i in range(9): pts.append((x, y)); x += np.cos(a) * S * .32; y += np.sin(a) * S * .32; a += b * .35
        d.line(pts, fill=int(RNG.uniform(60, 190)), width=max(1, round(S * .07)))
    h += np.asarray(im, F) / 255 * 1.6
    gy, gx = np.gradient(h)
    lit = -(gx * -LX + gy * -LY)
    lit /= lit.std()
    return np.clip(lit, -3, 3) * .016 + noise(sh, (9 * S, 7 * S)) * .009


GRAIN = paper_grain()
Yg, Xg = np.mgrid[0:NY, 0:NX].astype(F)
Xg = (Xg + .5) / S; Yg = (Yg + .5) / S


class Canvas:
    """Premultiplied colour and alpha; shadows on the open window become transparent black."""
    def __init__(self): self.rgb = np.zeros((NY, NX, 3), F); self.a = np.zeros((NY, NX), F)

    def shadow(self, mask, sl, h, k=.5):
        """Shadow of a piece that floats h above what is below it. h: number or map of the same size as the mask."""
        m = mask
        top = float(np.max(h))
        for reach, soft, power in ((.35, .22, .42), (1., .55, .36), (1.9, 1.5, .26)):
            s = shift(blur(m, top * soft), -LX * top * reach, -LY * top * reach)
            if np.ndim(h): s = s * np.clip(.25 + .75 * h / top, 0, 1)
            s = np.clip(s * power * k * 2, 0, .9)[..., None]
            self.rgb[sl] = self.rgb[sl] * (1 - s) + np.array([.16, .0, .07], F) * s
            self.a[sl] = self.a[sl] * (1 - s[..., 0]) + s[..., 0]

    def put(self, mask, sl, col, light, rim=1.):
        """col: colour or map; light: brightness map round 1. The cut edge catches light on one side."""
        e = mask - shift(mask, -LX * .16, -LY * .16)
        li = (light + GRAIN[sl])[..., None]; col = np.broadcast_to(col, mask.shape + (3,))
        c = np.where(li < 1, col * (li + (1 - li) * TINT * li), col * li)  # paper glows in its own shade, never grey
        c = c + (np.clip(e, 0, 1) * .30 * rim)[..., None] * (1 - c) - (np.clip(-e * shift(mask, LX * .1, LY * .1), 0, 1) * .12)[..., None]
        c = c - np.clip(shift(mask, 0, 0) - shift(mask, LX * .16, LY * .16), 0, 1)[..., None] * .16 * c
        m = mask[..., None]
        self.rgb[sl] = self.rgb[sl] * (1 - m) + np.clip(c, 0, 1) * m
        self.a[sl] = self.a[sl] * (1 - mask) + mask

    def save(self, name, crop=None, alpha=True, q=84):
        a = np.clip(self.a, 0, 1); rgb = np.where(a[..., None] > .002, self.rgb / np.maximum(a, .002)[..., None], [.30, .02, .15])
        im = Image.fromarray((np.clip(np.dstack([rgb, a]), 0, 1) * 255 + .5).astype(np.uint8))
        if crop: im = im.crop([round(v * S) for v in crop])
        k = W / 100 / S; im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        if not alpha: im = im.convert("RGB")
        im.save(f"{OUT}/{name}", quality=q, method=6, alpha_quality=80); return im.size


def shift(a, dx, dy):
    dx, dy = round(dx * S), round(dy * S)
    return np.pad(a, 1, mode="edge")[np.clip(np.arange(a.shape[0]) - dy, -1, a.shape[0])[:, None] + 1, np.clip(np.arange(a.shape[1]) - dx, -1, a.shape[1])[None] + 1]


FULL = (slice(0, NY), slice(0, NX))


def region(x0, y0, x1, y1):
    return (slice(max(0, int(y0 * S)), min(NY, int(y1 * S))), slice(max(0, int(x0 * S)), min(NX, int(x1 * S))))


# --- the heart: one half as Bezier curves, mirrored at the fold ------------------------------------------------------
def heart(cx, cy, w, rot=0., n=90):
    """Outline of a heart of width w whose widest line sits at cy."""
    seg = [[(0, -.30), (.07, -.47), (.20, -.53), (.29, -.53)], [(.29, -.53), (.42, -.53), (.5, -.42), (.5, -.27)], [(.5, -.27), (.5, -.02), (.23, .17), (0, .42)]]
    t = np.linspace(0, 1, n)[:, None]; P = []
    for s in seg:
        a, b, c, d = map(np.array, s); P.append((1 - t) ** 3 * a + 3 * t * (1 - t) ** 2 * b + 3 * t * t * (1 - t) * c + t ** 3 * d)
    R = np.concatenate(P); pts = np.concatenate([R, (R * [-1, 1])[::-1]]) * w
    c, s = np.cos(rot), np.sin(rot)
    return pts @ np.array([[c, s], [-s, c]]) + [cx, cy]


def poly(pts, sl=FULL, holes=(), blobs=()):
    """Antialiased mask of an outline; blobs (x, y, r) are added to it, holes punched out."""
    k = 2; oy, ox = sl[0].start, sl[1].start; im = Image.new("L", ((sl[1].stop - ox) * k, (sl[0].stop - oy) * k)); d = ImageDraw.Draw(im)
    f = lambda p: ((p[0] * S - ox) * k, (p[1] * S - oy) * k)
    d.polygon([f(p) for p in pts], fill=255)
    for v, L in ((0, blobs), (255, holes)):
        for x, y, r in L: a, b = f((x - r, y - r)); c, e = f((x + r, y + r)); d.ellipse((a, b, c, e), fill=v)
    return np.asarray(im.resize((im.width // k, im.height // k), Image.BOX), F) / 255


def along(pts, step):
    """Evenly spaced points on a closed outline."""
    p = np.vstack([pts, pts[:1]]); L = np.r_[0, np.hypot(*np.diff(p, axis=0).T).cumsum()]; n = round(L[-1] / step)
    return np.stack([np.interp(np.arange(n) / n * L[-1], L, p[:, i]) for i in (0, 1)], 1)


CX, CY, HW = 50, 59.2, 79  # the window in the front sheet


def sheet(cv, pts, col, h, fold=0., lace=None, curl=.5):
    blobs, holes = (), ()
    if lace:
        q = along(pts, lace); r = lace * .56; blobs = [(x, y, r) for x, y in q]; holes = [(x, y, lace * .20) for x, y in q]
    hole = poly(pts, blobs=blobs, holes=holes)
    m = 1 - hole
    cv.shadow(m, FULL, h)
    b = blur(m, 2.2); gy, gx = np.gradient(b); light = 1 + curl * S * (gx * LX + gy * LY) * 1.1
    if fold:  # the sheet was folded down the middle: two planes that meet in a soft valley
        d = Xg - CX
        light = light + fold * (np.where(d < 0, -.35, .45) * np.exp(-np.abs(d) / 16) - .9 * np.exp(-(d / .28) ** 2) + .9 * np.exp(-((d - .42) / .2) ** 2))
        light *= 1.03 - .0007 * Yg
    cv.put(m, FULL, col, light)


# --- paper flowers and leaves -----------------------------------------------------------------------------------------
def petal(cv, x, y, ang, L, wid, col, h, cup=.5, tip=.5, notch=.0, peak=.62, fold=False, base=.35):
    """One curled petal from (x, y) outwards. cup bends it across, tip bends the end up."""
    R = L * 1.15 + h * 3; sl = region(x - R, y - R, x + R, y + R)
    X, Y = Xg[sl] - x, Yg[sl] - y; c, s = np.cos(ang), np.sin(ang); v = (X * c + Y * s) / L; u = -X * s + Y * c
    vv = np.clip(v, 1e-4, 1); p = np.log(.5) / np.log(peak)
    w = wid * np.sin(np.pi * vv ** p) ** (.62 if not fold else .9)
    end = 1 - notch * np.exp(-(u / (wid * .28)) ** 2)
    px = 1 / S
    m = np.clip((w - np.abs(u)) / px * .8 + .5, 0, 1) * np.clip((v - .0) * L / px + .5, 0, 1) * np.clip((end - v) * L / px + .5, 0, 1)
    if m.max() <= 0: return
    q = np.clip(u / (w + .02 * wid), -1.1, 1.1)
    z = (cup * wid * (q * q if not fold else -np.abs(q) * 1.2) + tip * L * vv ** 3.2 * .5) + .05 * wid * np.sin(q * 5 + L) * vv
    gy, gx = np.gradient(z * S)
    N = 1 / np.sqrt(1 + gx * gx + gy * gy)
    lam = (-gx * LX - gy * LY) * N * .62 + N * .75
    light = np.clip(.40 + .80 * lam, .35, 1.28) * (1 - base * np.exp(-vv / .22)) - .07 * np.exp(-(u / (.05 * wid + .05)) ** 2) * (vv < .8)
    cv.shadow(m, sl, h, .55)
    cv.put(m, sl, col, light, .7)


def flower(cv, x, y, r, c1, c2, turn=0., rings=((9, 1., .30), (8, .76, .5), (6, .5, .8)), stam=APRICOT, h=1.):
    for k, (n, size, cup) in enumerate(rings):
        col = c1 * (1 - k / 2.6) + c2 * (k / 2.6)
        order = RNG.permutation(n)
        for i in order:
            a = turn + (i + k * .5) * 2 * np.pi / n + RNG.normal(0, .07)
            petal(cv, x + np.cos(a) * r * .05, y + np.sin(a) * r * .05, a, r * size * RNG.uniform(.94, 1.05), r * size * 2.05 / n * RNG.uniform(.95, 1.1), col, h * (.45 + .28 * k), cup=cup * .8, tip=.25 + .35 * k, notch=.10, peak=.66)
    # fringed centre: short strips with a bright end
    for k in range(3):
        n = 16 - 4 * k
        for i in range(n):
            a = i * 2 * np.pi / n + k; L = r * (.25 - .065 * k) * RNG.uniform(.9, 1.1)
            petal(cv, x, y, a, L, r * .022, stam * (.86 + .1 * k), .22, cup=.3, tip=1.2, peak=.8, base=.5)
    sl = region(x - r, y - r, x + r, y + r); d = np.hypot(Xg[sl] - x, Yg[sl] - y) / (r * .075); m = np.clip((1 - d) * r * .075 * S + .5, 0, 1)
    cv.shadow(m, sl, .25); cv.put(m, sl, stam * .8, 1.1 - .25 * ((Xg[sl] - x) * -LX + (Yg[sl] - y) * -LY) / (r * .075))


def leaf(cv, x, y, ang, L, wid, col, h=.8): petal(cv, x, y, ang, L, wid, col, h, cup=.55, tip=.25, peak=.45, fold=True, base=.15)


def sprig(cv, x, y, ang, n, L, col, bend=.10, h=.7):
    """A stem with leaves in pairs, smaller towards the end."""
    a = ang; pts = [(x, y)]
    for i in range(n * 4): x += np.cos(a) * L * .125; y += np.sin(a) * L * .125; a += bend / 4; pts.append((x, y, a))
    ln = np.array([p[:2] for p in pts]); d = np.gradient(ln, axis=0); nn = np.stack([-d[:, 1], d[:, 0]], 1) / np.hypot(*d.T)[:, None]; t = np.linspace(.24, .08, len(ln))[:, None]
    sl = region(ln[:, 0].min() - 3, ln[:, 1].min() - 3, ln[:, 0].max() + 3, ln[:, 1].max() + 3)
    m = poly(np.vstack([ln + nn * t, (ln - nn * t)[::-1]]), sl); cv.shadow(m, sl, .4); cv.put(m, sl, col, np.full(m.shape, 1.05, F))
    for i in range(1, n + 1):
        px, py, pa = pts[i * 4]; k = 1 - .09 * i
        for s in ((1, -1) if i < n else (0,)): leaf(cv, px, py, pa + s * .85, L * .62 * k, L * .135 * k, col * RNG.uniform(.94, 1.08), h)


def cut_heart(cv, x, y, w, rot):
    """The piece that fell out: still a little folded, so its two wings stand up from the table."""
    sl = region(x - w * .75, y - w * .8, x + w * .8, y + w * .8); m = poly(heart(x, y, w, rot), sl)
    c, s = np.cos(rot), np.sin(rot); u = (Xg[sl] - x) * c + (Yg[sl] - y) * s
    lift = .5 + 3.0 * (np.abs(u) / (w / 2)) ** 1.25
    cv.shadow(m, sl, lift, .62)
    light = np.where(u < 0, .955, 1.015) + np.where(u < 0, -.10, .03) * np.exp(-np.abs(u) / (w * .16)) - .22 * np.exp(-(u / .16) ** 2) + .10 * np.exp(-((u - .3) / .16) ** 2)
    light = light - .05 * (np.abs(u) / (w / 2)) ** 3 * (u > 0) + .05 * (np.abs(u) / (w / 2)) ** 3 * (u < 0)
    cv.put(m, sl, CREAM * np.array([1, .965, .955], F), light)


def window_sheets(cv):
    sheet(cv, heart(CX + .3, CY + .4, HW * .80, .012), DEEP, 1.1)
    sheet(cv, heart(CX - .3, CY + .2, HW * .853, -.016), APRICOT, 1.0)
    sheet(cv, heart(CX + .2, CY, HW * .905, .010), ROSE, 1.2, lace=2.55)
    sheet(cv, heart(CX, CY, HW * .955, -.008), PINK, 1.0)
    sheet(cv, heart(CX, CY, HW), MAGENTA, 1.7, fold=.16)


# --- without a photo: the sheets go on, down to one last heart for the initials -----------------------------------------
n = Canvas(); n.rgb[:] = CREAM * np.array([1, .95, .94], F) * (1 + GRAIN[..., None]); n.a[:] = 1
n.rgb *= (1 - .12 * np.exp(-((Xg - CX) / .2) ** 2) - .07 * (Xg < CX) * np.exp(-np.abs(Xg - CX) / 9))[..., None]  # its fold
for k, (col, lace) in enumerate([(ROSE, None), (WINE, None), (PINK, 2.2), (MAGENTA, None)]): sheet(n, heart(CX, CY + .6 - .2 * k, HW * (.50 + .075 * k), (-1) ** k * .012), col, 1.2, lace=lace)
print("nest", n.save("nest.webp", (12, 16, 88, 92), alpha=False, q=82)); del n

c = Canvas(); window_sheets(c)
# lower right: the large group, growing along the cut; upper left: a small answer to it
sprig(c, 79.0, 75.4, 5.9, 4, 9, WINE, -.16); sprig(c, 73.2, 80.2, 2.5, 4, 9, DEEP * .8, .10); sprig(c, 83.8, 68.8, 4.95, 4, 8.5, DEEP * .9, -.10)
for a, l in ((.5, 12), (1.3, 10), (4.1, 11), (3.0, 12)): leaf(c, 79.0, 74.5, a, l, l * .2, ROSE * .9, .8)
flower(c, 86.7, 78.8, 7.4, PINK, CREAM, .3); flower(c, 70.3, 80.2, 5.8, APRICOT, CREAM, 1.1, rings=((8, 1., .35), (7, .74, .6), (5, .46, .8)), stam=ROSE); flower(c, 79.0, 68.8, 10.4, CREAM, PINK, .8)
sprig(c, 17.2, 31.5, 3.7, 3, 7.5, WINE, -.2); sprig(c, 15.3, 35.3, 1.9, 4, 7.5, DEEP * .85, -.12); leaf(c, 17.2, 32.5, 6.1, 9, 1.9, ROSE * .9)
flower(c, 16.2, 33.4, 6.4, APRICOT, CREAM, .2, rings=((8, 1., .35), (7, .74, .6), (5, .46, .8)), stam=ROSE)
cut_heart(c, 76, 173.5, 37, .11)
print("scene", c.save("scene.webp"))
