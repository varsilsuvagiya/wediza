"""Rajkumari: tulle falls from a small gold crown like a bed canopy. Every layer of net is thousands of threads; where a fold turns,
the threads crowd together and the net gets denser, as real tulle does.  python scripts/render/birthcard/bb-rajkumari.py [width=1080] [out]"""
import sys, pathlib
import numpy as np
from PIL import Image
root = pathlib.Path(__file__).resolve().parents[3]; T = root / "test-results/birthcard/a"
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1080; H = W * 2
OUT = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else root / "public/templates/birthcard/bb-rajkumari/scene.webp"
R = np.random.default_rng(5); F = np.float32
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
lin = lambda h: (np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255) ** 2.2
y = (np.arange(H) + .5) / W * 100                                   # cqw, down
X, Y = np.meshgrid((np.arange(W) + .5) / W * 100, y)

def wave(x, pts):
    p = np.array(pts, float); from_ = p[:, 0]; v = p[:, 1]          # smooth curve through points (monotone-ish cubic)
    m = np.gradient(v, from_); i = np.clip(np.searchsorted(from_, x) - 1, 0, len(p) - 2); h = from_[i + 1] - from_[i]; t = np.clip((x - from_[i]) / h, 0, 1)
    return (2*t**3-3*t*t+1)*v[i] + (t**3-2*t*t+t)*h*m[i] + (-2*t**3+3*t*t)*v[i+1] + (t**3-t*t)*h*m[i+1]

def noise(h, w, s, seed):
    r = np.random.default_rng(seed); g = r.random((int(h / s) + 3, int(w / s) + 3)).astype(F)
    im = Image.fromarray(g).resize((int(g.shape[1] * s), int(g.shape[0] * s)), Image.BICUBIC); return np.asarray(im)[:h, :w]

# ground: blush room, lighter in the middle where the light comes through the net
bg = lin("#f2d0d4") + (lin("#fffaf5") - lin("#f2d0d4")) * np.exp(-(((X - 50) / 44) ** 2 + ((Y - 112) / 78) ** 2))[..., None]
bg *= (1 - .20 * ss(60, -4, Y) * ss(0, 45, np.abs(X - 50)))[..., None]
C = bg.astype(F)

def net(left, right, folds, dens, seed, amp, y0=0., y1=200., tint=(1, .965, .955), shade=(.80, .50, .55), n=9000, mirror=False):
    """left(y), right(y): edges of the cloth. folds: [(count, strength)]. amp(y) 0..1: how deep the folds are."""
    global C
    r = np.random.default_rng(seed); u = np.sort(r.random(n)); w = (.55 + .9 * r.random(n)); ph = r.random(len(folds)) * 6.28; drift = r.normal(0, 1, (len(folds), 3))
    A = np.zeros((H, W + 1), F); S = np.zeros((H, W + 1), F); l, rr, am = left(y), right(y), amp(y)
    for j in range(H):
        if y[j] < y0 or y[j] > y1: continue
        wd = rr[j] - l[j]; x = l[j] + u * wd; z = np.zeros(n); t = y[j] / 200
        for k, (c, s) in enumerate(folds):
            q = u * c * 6.283 + ph[k] + drift[k, 0] * np.sin(t * 3 + drift[k, 1]) * 1.3 + .5 * np.sin(u * 7 + k); x = x + np.sin(q) * s * am[j] * abs(wd) / c; z = z + np.cos(q) * s
        px = x * W / 100; i = np.floor(px).astype(int); f = px - i; ok = (i >= 0) & (i < W); li = (.5 + .5 * np.tanh(z * .9))
        edge = 1 + 1.6 * np.exp(-np.minimum(u, 1 - u) * n / 90 * .35)
        ww = w * edge * (abs(wd) / 100 * W / n)**0 / (n / W)
        for o, k_ in ((0, 1 - f), (1, f)):
            A[j] += np.bincount((i + o)[ok], (ww * k_)[ok], W + 1)[:W + 1]; S[j] += np.bincount((i + o)[ok], (ww * k_ * li)[ok], W + 1)[:W + 1]
    A, S = A[:, :W], S[:, :W]; lit = S / np.maximum(A, 1e-5)
    mesh = 1 + .10 * np.sin(X * 11.5 + Y * 6.6) * np.sin(X * 11.5 - Y * 6.6)
    a = 1 - np.exp(-A * dens * mesh * 100 / 30)
    if mirror: a, lit = a[:, ::-1], lit[:, ::-1]
    lit = lit * (.82 + .18 * ss(200, 20, Y))
    col = (np.array(shade) ** 1.6)[None, None] * (1 - lit[..., None]) + np.array(tint)[None, None] * lit[..., None] * 1.02
    C = C * (1 - a[..., None]) + col.astype(F) * a[..., None]

const = lambda v: (lambda q: np.full_like(q, v))
TOP = 26.5
# the back of the canopy: a wide thin veil
net(lambda q: wave(q, [(0, 20), (TOP, 42), (45, 20), (90, 2), (150, -3), (200, -6)]), lambda q: wave(q, [(0, 80), (TOP, 58), (45, 80), (90, 98), (150, 103), (200, 106)]), [(7, .9), (17, .5)], .055, 3, lambda q: .35 + .65 * ss(TOP, 60, q), y0=TOP)
inner = lambda d: (lambda q: wave(q, [(0, 50), (TOP, 49 - d), (40, 40 - d), (62, 27 - d), (88, 15 - d), (112, 8.8 - d * .4), (122, 8.2 - d * .4), (134, 11 - d * .5), (160, 15.5 - d), (200, 20 - d)]))
outer = lambda d: (lambda q: wave(q, [(0, 42), (TOP, 38.5 + d * .3), (36, 20), (50, 2), (66, -10), (100, -8), (118, .5), (124, .5), (140, -8), (200, -18)]))
tied = lambda q: .8 * (.45 + .55 * ss(TOP, 52, q)) * (1 - .25 * np.exp(-((q - 119) / 12) ** 2))
for m in (False, True):
    net(outer(0), inner(7), [(6, 1.0), (13, .6), (29, .25)], .17, 11 + m, tied, y0=TOP, mirror=m)
    net(outer(2), inner(3), [(5, 1.05), (11, .6), (23, .3)], .17, 21 + m, tied, y0=TOP, mirror=m)
    net(outer(4), inner(0), [(4, 1.1), (9, .6), (21, .35)], .15, 31 + m, tied, y0=TOP, mirror=m)
# a short ruffle right under the crown
net(lambda q: wave(q, [(0, 40), (TOP, 37), (34, 31), (42, 24)]), lambda q: wave(q, [(0, 60), (TOP, 63), (34, 69), (42, 76)]), [(9, 1.0), (21, .6)], .11, 41, lambda q: .5 + .5 * ss(TOP, 36, q), y0=TOP, y1=200) if False else None

img = np.clip(C, 0, None); img = np.where(img < .7, img, .7 + .3 * np.tanh((img - .7) / .3))
img = img ** (1 / 2.2); img += (R.random((H, W, 1)) - .5) * .008
im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).convert("RGBA"); k = W / 100

def put(src, w, x, y_, rot=0, flip=False, shadow=None):
    s = Image.open(T / src).convert("RGBA"); s = s.resize((int(w * k), int(w * k * s.height / s.width)), Image.LANCZOS)
    if flip: s = s.transpose(Image.FLIP_LEFT_RIGHT)
    if rot: s = s.rotate(rot, Image.BICUBIC, expand=True)
    if shadow:
        from PIL import ImageFilter
        sh = Image.new("RGBA", im.size, (120, 50, 62, 0)); al = Image.new("L", im.size, 0); al.paste(s.getchannel("A").point(lambda v: int(v * shadow[2])), (int((x + shadow[0]) * k), int((y_ + shadow[1]) * k))); sh.putalpha(al.filter(ImageFilter.GaussianBlur(shadow[3] * k))); im.alpha_composite(sh)
    im.alpha_composite(s, (int(x * k), int(y_ * k)))
# pearls sewn into the net along its inner edge
for m in (0, 1):
    from PIL import ImageDraw
    d = ImageDraw.Draw(im, "RGBA"); pts = np.arange(44, 199, 3.1)
    for q, x in zip(pts, inner(0)(pts) - 3.2 - 4.4 * np.exp(-((pts - 66) / 17) ** 2)):
        x = 100 - x if m else x; r = .42
        d.ellipse([(x - r + .22) * k, (q - r + .3) * k, (x + r + .22) * k, (q + r + .3) * k], fill=(150, 80, 90, 40)); d.ellipse([(x - r) * k, (q - r) * k, (x + r) * k, (q + r) * k], fill=(244, 222, 214, 255)); d.ellipse([(x - r * .75) * k, (q - r * .8) * k, (x + r * .35) * k, (q + r * .3) * k], fill=(255, 250, 246, 255))
put("crown.webp", 41, 29.5, 3.6, shadow=(1, 2.2, .45, 1.6))
put("bow.webp", 23, -5, 110.5, rot=9, shadow=(.7, 1.4, .5, 1.1)); put("bow.webp", 23, 79.5, 110.5, rot=-9, flip=True, shadow=(.7, 1.4, .5, 1.1))
OUT.parent.mkdir(parents=True, exist_ok=True); im = im.convert("RGB"); im.save(OUT, quality=84, method=6) if OUT.suffix == ".webp" else im.save(OUT)
print(OUT, im.size, OUT.stat().st_size // 1024, "KB")
