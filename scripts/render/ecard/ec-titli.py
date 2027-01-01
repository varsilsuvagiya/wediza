# Second half of ec-titli.mjs: paper, soft shadows, lavender layers and the glass wings.
# Units: cqw, y down. Wing shapes are given for the right side, from the thorax, and mirrored.
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

D = Path(sys.argv[1]); M = json.load(open(D / "meta.json")); K, W, H, F = M["K"], M["W"], M["H"], M["fly"]
OUT = Path(__file__).resolve().parents[3] / "public/templates/ecard/ec-titli"; OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(4); Y, X = (np.mgrid[0:H, 0:W].astype("f4") + .5) / K
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def blur(a, r):                                       # three box passes, about a gaussian; r in px
    n = int(round(r))
    if n < 1: return a
    for _ in range(3):
        for ax in (0, 1):
            p = np.pad(a, [(n + 1, n) if x == ax else (0, 0) for x in (0, 1)] + [(0, 0)] * (a.ndim - 2), "edge").astype("f8").cumsum(ax)
            a = ((p[2 * n + 1:] - p[:-2 * n - 1]) if ax == 0 else (p[:, 2 * n + 1:] - p[:, :-2 * n - 1])).astype("f4") / (2 * n + 1)
    return a
def noise(c, w=W, h=H, k=K):
    g = rng.random((int(h / k / c) + 3, int(w / k / c) + 3)).astype("f4"); return np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC))
def shift(a, dx, dy):
    dx, dy = round(dx * K), round(dy * K); o = np.zeros_like(a); o[dy:, dx:] = a[:H - dy, :W - dx]; return o
def load(n): a = np.frombuffer((D / f"{n}.bin").read_bytes(), "u1").reshape(H, W, 4).astype("f4") / 255; return a   # premultiplied

# --- wings, drawn flat on their own canvas (right side), then mirrored and tilted
Q = K * 1.5; w, h = round(50 * Q), round(60 * Q); oy = 28
def cr(P, n=24, closed=False):
    P = np.array(P, float); E = np.vstack([P[-1:], P, P[:2]]) if closed else np.vstack([P[:1] * 2 - P[1:2], P, P[-1:] * 2 - P[-2:-1]]); o = []; t = np.linspace(0, 1, n, endpoint=False)[:, None]
    for i in range(len(E) - 3):
        a, b, c, d = E[i:i + 4]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    return np.vstack(o + [P[:1] if closed else P[-1:]])
px = lambda P: [(x * Q, (y + oy) * Q) for x, y in P]
def line(im, P, w0, w1, f=.74):                              # a vein that tapers
    d = ImageDraw.Draw(im); C = cr(P, 60); n = len(C)
    for i, (x, y) in enumerate(C): r = f * (w0 + (w1 - w0) * i / n) / 2 * Q + .04 * Q; d.ellipse([x * Q - r, (y + oy) * Q - r, x * Q + r, (y + oy) * Q + r], fill=255)
def wing(edge, band, veins, patch, seed):
    """edge: outline points with the width of the scaled border there."""
    E = np.array(edge, float); C = cr(E[:, :2], 40, True); bw = cr(np.column_stack([E[:, 2], E[:, 2]]), 40, True)[:, 0]
    m = Image.new("L", (w, h)); ImageDraw.Draw(m).polygon(px(C), fill=255); mask = blur(np.asarray(m, "f4") / 255, 1)
    ink = Image.new("L", (w, h)); d = ImageDraw.Draw(ink)
    for (x, y), b in zip(C, bw): r = b * Q; d.ellipse([x * Q - r, (y + oy) * Q - r, x * Q + r, (y + oy) * Q + r], fill=255)
    for v in veins: line(ink, *v)
    a = np.asarray(ink, "f4") / 255; a = blur(a + 0, .16 * Q); a += (noise(.16, w, h, Q) - .5) * .16; raw = a; ink = S(.36, .56, a)   # soft threshold rounds the vein junctions
    # scales: fine rows across the border, russet inside, near black at the rim
    yy, xx = (np.mgrid[0:h, 0:w].astype("f4")) / Q; yy -= oy
    rim = Image.new("L", (w, h)); ImageDraw.Draw(rim).line(px(C), fill=255, width=round(1.5 * Q)); dark = np.clip(blur(np.asarray(rim, "f4") / 255, .4 * Q) * 1.25, 0, 1)
    sc = .5 * noise(.10, w, h, Q) + .5 * noise(.28, w, h, Q); row = .5 + .5 * np.sin((np.hypot(xx + 4, yy) * 2.2) * 2 * np.pi)
    col = np.array([.25, .085, .030]) * (1 - dark)[..., None] + np.array([.055, .026, .018]) * dark[..., None]; col = col * (.45 + .95 * sc + .22 * row)[..., None]
    col = col + (S(.66, .8, sc) * (1 - dark) * .16)[..., None] * np.array([1., .55, .25])
    gy, gx = np.gradient(blur(raw, .10 * Q), 1 / Q); lit = np.clip(-(gx * .62 + gy * .74), -1.4, 1.4); col = np.clip(col * (1 + .5 * lit[..., None]), 0, 1) + (np.clip(lit - .35, 0, 1) * .16)[..., None]
    # glass: nearly clear, a milky veil so the text is easy to read, bands of thin-film colour
    veil = .17 + .10 * noise(6, w, h, Q); film = xx * .8 + yy * 1.5 + 3 * noise(9, w, h, Q)
    sheen = np.exp(-((film - 6) / 3.2) ** 2) * .34 + np.exp(-((film - 19) / 2.2) ** 2) * .26 + np.exp(-((film - 31) / 4) ** 2) * .26 + np.exp(-((film + 9) / 2.6) ** 2) * .26
    phase = film * .42; irid = np.stack([.5 + .5 * np.cos(phase), .5 + .5 * np.cos(phase - 2.1), .5 + .5 * np.cos(phase - 4.2)], -1)
    gcol = .93 + .07 * irid - np.array([.035, .01, .0]); ga = np.clip(veil + sheen, 0, .85)
    p = np.exp(-(((xx - patch[0]) * patch[4] + (yy - patch[1]) * patch[5]) / patch[2]) ** 2 - ((-(xx - patch[0]) * patch[5] + (yy - patch[1]) * patch[4]) / patch[3]) ** 2) * (.7 + .5 * noise(.3, w, h, Q)) if patch else 0
    ga = np.clip(ga + .55 * np.clip(p, 0, 1), 0, .92)
    al = ink * .985; A = al + ga * (1 - al); C3 = (col * al[..., None] + gcol * (ga * (1 - al))[..., None]) / np.maximum(A, 1e-3)[..., None]
    return np.dstack([C3, A * mask]).astype("f4"), (ink * mask * .9 + .16 * mask * (1 - ink)).astype("f4")
def over(a, b):                                       # b over a (straight alpha)
    A = b[..., 3:] + a[..., 3:] * (1 - b[..., 3:]); return np.dstack([(b[..., :3] * b[..., 3:] + a[..., :3] * a[..., 3:] * (1 - b[..., 3:])) / np.maximum(A, 1e-4), A])
hind = wing([(1.2, -.5, .5), (8, -1.2, .45), (18, -.6, .5), (27, 2.2, .8), (32.6, 7.5, 1.3), (33, 14, 1.55), (29, 20.6, 1.6), (22, 25.2, 1.6), (14, 26.6, 1.5), (7.5, 23.6, 1.3), (3.6, 15.5, .9), (1.2, 6, .6)], 0,
    [([(1, 1.5), (9, 1.6), (19, 2.9), (25.5, 5.6), (32, 8.6)], .7, .42), ([(1, 3), (4.6, 9.5), (10.5, 15.6), (17.5, 18.6)], .62, .42), ([(25.5, 5.6), (26, 9), (23.6, 13.5), (17.5, 18.6)], .36, .36), ([(26, 9), (33, 14.5)], .36, .3), ([(24.4, 12.8), (29.5, 20)], .36, .3), ([(21, 16.3), (23.5, 24.6)], .36, .3), ([(17.5, 18.6), (17.2, 26)], .36, .3), ([(10.5, 15.6), (10.8, 25.5)], .36, .3), ([(2, 5), (4.2, 12), (6.4, 22)], .42, .3)], None, 1)
fore = wing([(1.2, -4.6, .5), (9, -9.6, .62), (19, -16, .68), (30, -21.4, .8), (39, -24, 1.2), (44.6, -22.8, 2.3), (46.3, -18, 2.1), (44.6, -11.6, 1.6), (41.3, -5, 1.45), (39, 1, 1.5), (34.5, 4.2, 1.2), (24, 3.2, .7), (12, 1.6, .5), (1.2, .4, .5)], 0,
    [([(1, -3.6), (10, -9.1), (20, -15.2), (32, -20.6), (43, -22)], .85, .5), ([(1, -1.6), (10, -.7), (20, .1), (31.6, -1.4)], .7, .42), ([(33, -20.6), (35.4, -15.6), (33.6, -10.4), (34.2, -6), (31.6, -1.4)], .55, .36), ([(35.3, -15.2), (45, -17)], .4, .3), ([(33.6, -10.8), (44, -11.8)], .4, .3), ([(34.2, -6), (42, -5.6)], .4, .3), ([(31.6, -1.4), (39.5, .6)], .4, .3), ([(23, 0), (33.5, 3.6)], .4, .3), ([(1, -.2), (14, .9), (26, 3)], .4, .25)], (39.4, -12.5, 1.5, 7.5, .93, .36), 2)
# forewing lies over the hindwing and shades it a little
hc = hind[0].copy(); sb = blur(fore[0][..., 3], .5 * Q); hc[..., :3] *= (1 - .22 * np.roll(sb, round(.5 * Q), 0))[..., None]
pair = over(hc, fore[0]); ink = np.maximum(hind[1], fore[1])
full = np.concatenate([pair[:, ::-1], pair], 1); fink = np.concatenate([ink[:, ::-1], ink], 1)
t = np.radians(F["tilt"]); c, s = np.cos(t) * 1.5 / .95, np.sin(t) * 1.5 / .95
def place(a): return np.asarray(Image.fromarray(a.astype("f4")).transform((W, H), Image.AFFINE, (c, s, w - (c * F["x"] + s * F["y"]) * K, -s, c, oy * Q + (s * F["x"] - c * F["y"]) * K), Image.BICUBIC))
wa = np.clip(place(full[..., 3]), 0, 1); wc = np.dstack([place(full[..., i] * full[..., 3]) for i in range(3)]); wi = np.clip(place(fink), 0, 1)   # wc premultiplied

# --- paper: pale sage wall, light from up left
lin = lambda v: np.power(np.clip(v, 0, 1), 2.2)
fib = .5 * noise(.35) + .3 * noise(.14) + .2 * noise(1.1); gy, gx = np.gradient(fib, 1 / K)
tone = 1.05 - .22 * S(20, 190, np.hypot(X - 12, (Y - 10) * .85)) + (noise(34) - .5) * .05 + np.clip(gx + gy, -2, 2) * .0055 + (rng.random((H, W)).astype("f4") - .5) * .018
img = np.array([.800, .810, .735], "f4") * tone[..., None]
back, front, fly = load("back"), load("front"), load("fly")
def shade(a, dx, dy, r, k, img): m = blur(shift(a, dx, dy), r * K / 2.2); return img * (1 - k * m[..., None] * np.array([1., .93, .80], "f4"))
def lay(img, L, mixc=None, haze=0):
    c_ = lin(L[..., :3] / np.maximum(L[..., 3:], 1e-3)); c_ = c_ if mixc is None else c_ * (1 - haze) + np.array(mixc) * haze; return img * (1 - L[..., 3:]) + c_ * L[..., 3:]
img = shade(back[..., 3], 5, 6, 4.5, .22, img)
img = lay(img, blur(back, .28 * K), (.60, .61, .60), .42)      # further away: softer, paler
img = shade(front[..., 3], 3.6, 4.4, 2.6, .30, img); img = shade(wi, 4.5, 5.6, 2.2, .34, img)
img = lay(img, front)
img = shade(wi, 1.3, 1.7, .7, .42, img); img = shade(fly[..., 3], 1.2, 1.6, .8, .5, img)
wl = lin(np.clip(wc / np.maximum(wa, 1e-3)[..., None], 0, 1)); img = img * (1 - wa[..., None]) + wl * wa[..., None]
img = shade(fly[..., 3], .5, .6, .5, .4, img); img = lay(img, fly)
o = np.clip(img, 0, 1) ** (1 / 2.2) * 255 + (rng.random((H, W, 1)) - .5) * 1.5
im = Image.fromarray(o.round().clip(0, 255).astype("u1")); im.save(D / "scene.png"); im.save(OUT / "scene.webp", quality=86, method=6); print("scene.webp", im.size, (OUT / "scene.webp").stat().st_size // 1024, "KB")
