"""Draws the eCard "Kaagaz": a light box of cut paper. Sheets of a banyan, its hanging roots, a swing and the ground,
the palest sheet at the back with a lamp behind it, the darkest in front.
  python scripts/render/ecard/ec-kaagaz.py [outdir] [width = 1080] [oversampling = 1.5]
Every sheet is a mask that is cut with a knife (slits for veins and bark), throws a soft shadow on the sheets behind
and lets some of the lamp through. Units: 1 = 1% of the card width; the card is 100 x 200.
Places the card relies on: clear paper x 13-71, y 37-101; swing seat x 4-80, y 102-112; clear below it to y 134; ground from there."""
import sys
import numpy as np
from PIL import Image, ImageDraw

OUT = sys.argv[1] if len(sys.argv) > 1 else "public/templates/ecard/ec-kaagaz"
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1080
S = W / 100 * (float(sys.argv[3]) if len(sys.argv) > 3 else 1.5)
F = np.float32
NX, NY = round(100 * S), round(200 * S)
R = np.random.default_rng(42)
U = R.uniform


def col(h): return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], F) / 255
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def blur(a, units):
    px = max(units * S, .6); k = max(1, int(px // 3)); h, w = a.shape
    b = np.asarray(Image.fromarray(a).resize((w // k, h // k), Image.BOX), F) if k > 1 else a
    r = px / k; n = int(2.6 * r) + 1; g = np.exp(-np.arange(-n, n + 1) ** 2 / (2 * r * r)); g = (g / g.sum()).astype(F)
    for ax in (0, 1):
        p = np.pad(b, [(n, n) if i == ax else (0, 0) for i in (0, 1)], mode="edge"); o = np.zeros_like(b)
        for i, q in enumerate(g): o += q * (p[i:i + b.shape[0]] if ax == 0 else p[:, i:i + b.shape[1]])
        b = o
    return np.asarray(Image.fromarray(b).resize((w, h), Image.BICUBIC), F) if k > 1 else b


def noise(cell, cy=None):
    g = R.standard_normal((int(200 / (cy or cell)) + 3, int(100 / cell) + 3)).astype(F)
    return np.asarray(Image.fromarray(g).resize((NX, NY), Image.BICUBIC), F)


# --- the knife --------------------------------------------------------------------------------------------------------
class Sheet:
    def __init__(self): self.im = Image.new("L", (NX, NY)); self.d = ImageDraw.Draw(self.im)
    def poly(self, p, v=255): self.d.polygon([(x * S, y * S) for x, y in p], fill=v)
    def cut(self, p): self.poly(p, 0)

    def strand(self, pts, w, v=255):
        """A long tapering piece along pts; w is a list of widths, spread over the length."""
        p = smooth(pts); n = len(p); ww = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(w)), w) / 2
        t = np.gradient(p, axis=0); t /= np.linalg.norm(t, axis=1)[:, None] + 1e-6
        m = np.stack([-t[:, 1], t[:, 0]], 1) * ww[:, None]
        self.poly(np.concatenate([p + m, (p - m)[::-1]]), v)
        return p

    def leaf(self, x, y, a, L, veins=True):
        """Banyan leaf: broad oval, short tip, the midrib and some side veins cut out."""
        t = np.linspace(0, 1, 26)
        w = L * .29 * np.sin(np.pi * t ** .82) ** .72 * (1 - .25 * t ** 6); w[-3:] *= np.array([.72, .38, 0])
        bend = L * .07 * np.sin(np.pi * t) * (1 if (x * 7 + y * 3) % 2 < 1 else -1)
        c, s = np.cos(a), np.sin(a)
        q = lambda u, v: (x + u * c - v * s, y + u * s + v * c)
        self.poly([q(L * (i + .09), b + k) for i, b, k in zip(t, bend, w)] + [q(L * (i + .09), b - k) for i, b, k in zip(t[::-1], bend[::-1], w[::-1])])
        g = L * .012 + .035
        if veins:
            self.cut([q(L * (.17 + .74 * i), np.interp(.08 + .74 * i, t, bend) + g * k) for i, k in ((0, -.6), (0, .6), (.5, 1), (1, 0), (.5, -1))])
            for i in (.26, .42, .57, .71):
                for sd in (-1, 1):
                    b = np.interp(i, t, bend); e = np.interp(i + .13, t, w) * .74
                    u0, v0, u1, v1 = L * (i + .09), b + sd * g * 2.4, L * (i + .22), b + sd * e
                    self.cut([q(u0, v0), q((u0 + u1) / 2 + g * 1.1, (v0 + v1) / 2), q(u1, v1), q((u0 + u1) / 2 - g * 1.1, (v0 + v1) / 2)])
        self.strand([(x, y), q(L * .12, 0)], [L * .035, L * .03])

    def sprig(self, x, y, a, n, L):
        """A twig with leaves left and right, turning a little."""
        k = U(-.10, .10); pts = [(x, y)]
        for i in range(n):
            x += np.cos(a) * L * .42; y += np.sin(a) * L * .42; a += k; pts.append((x, y))
            self.leaf(x, y, a + (1 if i % 2 else -1) * U(.65, 1.05), L * U(.78, 1.08) * (1 - .3 * i / n))
        self.leaf(x, y, a + U(-.2, .2), L * .8)
        self.strand(pts, [L * .07, L * .03])

    def mask(self): return np.asarray(self.im, F) / 255


def smooth(pts, n=24):
    p = np.array(pts, float)
    if len(p) < 3: return np.linspace(p[0], p[-1], n)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); o = []
    for i in range(1, len(q) - 2):
        t = np.linspace(0, 1, n)[:, None]; a, b, c, d = q[i - 1:i + 3]
        o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(o)


# --- light ------------------------------------------------------------------------------------------------------------
Y, X = np.mgrid[0:NY, 0:NX].astype(F); X = (X + .5) / S; Y = (Y + .5) / S
LAMP = np.exp(-(((X - 42) / 44) ** 2 + ((Y - 84) / 58) ** 2))
FIBRE = noise(.25) * .35 + noise(1.4, .35) * .3 + noise(.35, 1.4) * .3 + noise(3) * .5 + noise(9) * .6   # paper seen against light
gx = np.gradient(noise(.22) + .7 * noise(.6)); TOOTH = np.clip((gx[0] + gx[1]), -3, 3)                 # paper seen from the front
img = np.ones((NY, NX, 3), F)
c = [col(h) for h in ("fff6dc", "ffe7ac", "f0c978", "b9a95c")]
t = LAMP[..., None]
img = c[3] + (c[2] - c[3]) * step(.0, .3, t); img = img + (c[1] - img) * step(.2, .65, t); img = img + (c[0] - img) * step(.55, .98, t)
img *= (1 + .011 * FIBRE)[..., None]


def lay(m, tone, through, h, warm=.5, k=.62):
    """Glue a sheet on top. tone: its colour, through: how much lamp it lets pass, h: distance to what is behind."""
    global img
    if isinstance(m, Sheet): m = m.mask()
    dy, dx = round(h * .8 * S), round(h * .35 * S)
    s = blur(m, h * .55); s = np.pad(s, ((dy, 0), (dx, 0)), mode="edge")[:NY, :NX] * .72 + blur(m, h * 1.9) * .28
    img *= 1 - (k * s * (1 - m))[..., None] * np.array([.74, .80, 1.0], F)
    g = through * LAMP * (1 + .10 * FIBRE)
    c = tone * (.80 + .20 * LAMP)[..., None] + np.array([.62, .50, .14], F) * warm * g[..., None]
    c *= (1 + .012 * TOOTH + .012 * FIBRE)[..., None]
    i, o = blur(m, .09), blur(m, .55)
    c += (np.clip(m - i, 0, 1) * (.20 + .5 * through))[..., None] * np.array([1, .93, .7], F)   # the cut edge catches light
    c += (np.clip(m - o, 0, 1) * through * LAMP * .45)[..., None] * np.array([1, .85, .45], F)  # and light creeps round it
    img = img * (1 - m[..., None]) + c * m[..., None]


T = [col(h) for h in ("dcd695", "b3c17a", "7fa565", "579160", "2d6e55", "13463c", "0a2f2c")]


def canopy(edge, n, L, depth):
    """A sheet closed at the top whose lower edge is foliage. edge(x) = where it ends."""
    s = Sheet()
    xs = np.linspace(-4, 104, 60)
    s.poly([(-5, -5)] + [(x, edge(x) - depth) for x in xs] + [(105, -5)])
    for i in range(n):
        x = -4 + 108 * (i + U(0, 1)) / n
        s.sprig(x, edge(x) - depth - L * .2, np.pi / 2 + U(-.75, .75) + (.35 if x < 42 else -.35) * (abs(x - 42) / 50), int(U(2, 5)), L * U(.85, 1.15))
    return s


def litter(box, n, L, dens=1.0):
    """Sprigs laid on top of a sheet, so that the closed part is foliage as well."""
    s = Sheet()
    for _ in range(n):
        x, y = U(box[0], box[2]), U(box[1], box[3](0) if callable(box[3]) else box[3])
        s.sprig(x, y, U(0, 2 * np.pi), int(U(2, 5)), L * U(.8, 1.2))
    return s


def ground(line, blades, h, lean=.25):
    s = Sheet()
    xs = np.linspace(-3, 103, 80)
    s.poly([(x, line(x)) for x in xs] + [(104, 205), (-4, 205)])
    for _ in range(blades):                                     # grass in tufts
        x = U(-2, 102); f = (.35 + .65 * abs(np.sin(x * .31 + h))) * h
        for _ in range(4):
            a, l = U(-.5, .5), f * U(.5, 1.1); x0 = x + U(-.9, .9)
            s.strand([(x0, line(x0) + .6), (x0 + a * l * .4, line(x0) - l * .55), (x0 + a * l * 1.1, line(x0) - l)], [.42, .30, .03])
    return s


def root(s, x, y, y1, w, sway=.8):
    n = 5; pts = [(x + U(-sway, sway) * i / n, y + (y1 - y) * i / n) for i in range(n + 1)]
    p = s.strand(pts, [w, w * .7, w * .6, w * .45])
    for a in (-.35, .05, .4):                                   # split tips
        ex, ey = p[-1]; l = U(1.5, 3.4)
        s.strand([(ex, ey - .6), (ex + a * l * .6, ey + l * .5), (ex + a * l, ey + l)], [w * .4, w * .28, .04])


# --- far sheets
far = Sheet(); xs = np.linspace(-3, 103, 90)
far.poly([(x, 133 + 3.2 * np.sin(x * .07 + 1) + 1.1 * np.sin(x * .23)) for x in xs] + [(104, 205), (-4, 205)])
for x, r in ((2, 7), (9, 4), (77, 5), (83, 7)):   # far trees
    y = 133 + 3.2 * np.sin(x * .07 + 1)
    far.strand([(x, y + 2), (x, y - r * .8)], [r * .2, r * .12])
    for _ in range(26):
        a, q = U(0, 6.3), r * np.sqrt(U(0, 1)); far.leaf(x + np.cos(a) * q, y - r * 1.25 + np.sin(a) * q * .62, U(0, 6.3), r * .42, False)
lay(far, T[0], .35, .9)
lay(canopy(lambda x: 22 - 5 * np.cos((x - 42) * .055) + abs(x - 42) ** 1.7 * .035, 30, 7.2, 5), T[1], .55, 1.4)
s = Sheet()
for x, y in ((3, 92), (8.5, 66), (15, 46), (71, 43), (83, 80), (94, 70), (77.5, 62)): root(s, x, 5, y, U(.7, 1.1))
lay(s, T[2], .45, 1.1)
lay(canopy(lambda x: 23.5 - 4 * np.cos((x - 40) * .06) + abs(x - 42) ** 1.7 * .036, 30, 7.6, 5), T[2], .45, 1.5)

lay(litter((-2, -2, 102, 22), 46, 6.4), T[2] * .92, .5, .7)
lay(litter((-2, -2, 102, 20), 40, 6.8), T[3] * 1.06, .4, .8)

# --- the tree: fused strands at the right, a long bough to the left
s = Sheet()
s.strand([(99, 66), (91, 45), (75, 32.5), (50, 27.5), (26, 27), (-4, 32)], [16, 11, 8, 6.2, 5, 3.4])
s.strand([(97, 50), (88, 30), (80, 8)], [9, 6, 4]); s.strand([(62, 30), (50, 19), (44, 2)], [3.6, 2.6, 1.6]); s.strand([(30, 27.5), (20, 17), (14, 2)], [3, 2.2, 1.4])
s.strand([(97, 48), (93, 90), (95, 132), (92, 150)], [17, 15, 18, 26])
for a, b in ((84, 74), (79, 64)): s.strand([(91, 126), (a, 138), (b, 146)], [7, 4.5, 1.2])
lay(s, T[2] * 1.06, .5, 1.7)
s = Sheet()                                                     # bark: a second skin with long openings
s.strand([(101, 65), (92, 46.5), (75, 33.8), (50, 28.7), (26, 28.1), (-4, 32.8)], [9, 6.4, 4.6, 3.6, 2.8, 1.8])
for x, w in ((88.2, 3.0), (92.6, 4.2), (98.5, 5.5)):
    s.strand([(x + 2, 44), (x - .6, 72), (x + U(-1, 1), 100), (x - .6, 126), (x - 4 - (98 - x) * .5, 148)], [w, w * .85, w * .8, w * .95, w * 1.5])
for _ in range(42):
    x, y, l = U(86, 100), U(50, 136), U(3, 9); s.cut([(x - .2, y), (x + .6, y + l * .4), (x, y + l), (x - .75, y + l * .5)])
for _ in range(20):
    x = U(4, 84); y = np.interp(x, [-4, 26, 50, 74, 84], [32.8, 28.1, 28.7, 33.4, 39]); l = U(2, 5); sl = .0 if x < 55 else .3
    s.cut([(x, y), (x + l * .5, y + sl * l * .5 + .34), (x + l, y + sl * l), (x + l * .5, y + sl * l * .5 - .22)])
lay(s, T[4], .22, .8)
s = Sheet()
for x, y in ((1, 118), (78.3, 96), (82, 124), (85.3, 110), (30, 35), (54, 34.5)): root(s, x, 28 if x < 75 else 37, y, U(1.0, 2.0), .6)
lay(s, T[4], .25, 1.2)

# --- the swing, the one piece in another colour
CLAY, CLAY2, LIGHT = col("b5452a"), col("8e2f1f"), col("f2b65a")
s = Sheet()
for x in (9.5, 74.5):                                           # brass rods with links between, as on a hichko
    s.strand([(x, 27.5), (x, 104)], [.42, .42])
    for y in np.arange(36.2, 101, 9.2):
        s.poly([(x + np.cos(a) * 1.0, y + np.sin(a) * 1.0) for a in np.linspace(0, 6.3, 30)]); s.cut([(x + np.cos(a) * .42, y + np.sin(a) * .42) for a in np.linspace(0, 6.3, 20)])
        for d in (-1, 1): s.poly([(x - .62, y + d * 1.5), (x, y + d * 1.0), (x + .62, y + d * 1.5), (x, y + d * 2.6)])
    s.poly([(x - 2.6, 103), (x, 97.2), (x + 2.6, 103)]); s.cut([(x - 1.35, 102), (x, 99.2), (x + 1.35, 102)])
lay(s, CLAY2, .10, 1.1, .3)
s = Sheet()                                                     # valance under the seat
for i in range(19):
    x = 6.6 + i * 3.94; s.poly([(x - 1.97, 110)] + [(x - 1.97 * np.cos(a), 111.5 + 2.9 * np.sin(a)) for a in np.linspace(0, np.pi, 16)] + [(x + 1.97, 110)])
    s.cut([(x + .55 * np.cos(a), 112.6 + .75 * np.sin(a)) for a in np.linspace(0, 6.3, 16)])
lay(s, LIGHT, .25, 1.2, .3)
s = Sheet(); s.d.rounded_rectangle([5 * S, 103 * S, 79 * S, 111 * S], 1 * S, fill=255)
lay(s, LIGHT, .25, .8, .3)
s = Sheet(); s.d.rounded_rectangle([4 * S, 102 * S, 80 * S, 112 * S], 1.1 * S, fill=255)
for i in range(37):
    x = 6 + i * 2; s.cut([(x - .42, 111), (x, 110.1), (x + .42, 111)])
for x in (8.6, 75.4):                                           # a flower at each end
    for a in np.linspace(0, 2 * np.pi, 9)[:-1]:
        ca, sa = np.cos(a), np.sin(a); s.cut([(x + u * ca - v * sa, 106.6 + u * sa + v * ca) for u, v in ((.55, 0), (1.3, .46), (2.3, 0), (1.3, -.46))])
lay(s, CLAY, .08, 1.0, .3)
s = Sheet(); s.d.rounded_rectangle([3 * S, 101.2 * S, 81 * S, 103.1 * S], .9 * S, fill=255)
lay(s, CLAY * 1.12, .12, .5, .3)

# --- near sheets
lay(canopy(lambda x: 13.5 - 3 * np.cos((x - 42) * .06) + abs(x - 42) ** 1.75 * .037, 27, 8.4, 5), T[4], .25, 2.0)
for i in range(2): lay(litter((-2, -2, 102, 15), 26, 7), T[4] * (1.12 + .1 * i), .3, .8)
for b in ((-2, 14, 9, 34), (84, 16, 102, 44)): lay(litter(b, 9, 7), T[4] * 1.16, .3, .8)
lay(canopy(lambda x: 5 - 2 * np.cos((x - 42) * .06) + abs(x - 42) ** 1.8 * .034, 24, 9.6, 5), T[5], .12, 2.4)
for i in range(2): lay(litter((-2, -4, 102, 5), 17, 8.6), T[5] * (1.22 + .2 * i), .15, .9)
for b in ((-3, 2, 7, 20), (92, 2, 103, 26)): lay(litter(b, 7, 8.4), T[5] * 1.34, .15, .9)
lay(ground(lambda x: 139 + 2.4 * np.sin(x * .06 + 2.6) - step(60, 100, x) * 3, 46, 4.6), T[3], .25, 1.6)
lay(ground(lambda x: 144.5 + 1.9 * np.sin(x * .075 + .4), 50, 4.2), T[4], .15, 1.8)
lay(ground(lambda x: 150 + 1.6 * np.sin(x * .06 + 4) - 8 * step(30, 0, x) * .5, 44, 3.6), T[5], .06, 2.2)
s = Sheet()                                                     # leaves that frame the lower corners
for x, y, a, n in ((-3, 176, -.9, 4), (-3, 190, -.35, 4), (4, 204, -1.1, 3), (103, 166, -2.3, 4), (103, 182, -2.7, 4), (97, 204, -2.0, 4), (103, 194, -3.0, 3)): s.sprig(x, y, a, n, 8.6)
lay(s, T[5] * 1.28, .05, 1.3)
s = Sheet()
for x, y, a, n in ((-4, 199, -.6, 3), (-4, 184, -1.2, 2), (104, 200, -2.5, 3), (104, 176, -2.0, 2)): s.sprig(x, y, a, n, 9.6)
lay(s, T[6] * 1.1, .03, 1.5)

img *= (1 - .20 * step(.62, 1.25, np.hypot((X - 46) / 62, (Y - 96) / 112)))[..., None]
Image.fromarray((np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)).resize((W, 2 * W), Image.LANCZOS).save(f"{OUT}/scene.webp", quality=82, method=6)
