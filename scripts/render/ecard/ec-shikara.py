"""Art of the eCard "Shikara": seen from under the canopy of one shikara, another one lies on Dal lake at dusk.
  python scripts/render/ecard/ec-shikara.py [width=1080] [oversample=1.5] [out file]
Lake, hills and mirror image are painted in numpy; boat, curtain, valance, lantern and carved rail are surfaces drawn
with the small renderer of "Chameli" (ec-chameli.mesh.py). Units: cqw (card 100 x 200), y down, z to the viewer."""
import importlib.util, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("mesh", os.path.join(here, "ec-chameli.mesh.py")); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
F, TAU = np.float32, 2 * np.pi
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1080
SS = float(sys.argv[2]) if len(sys.argv) > 2 else 1.5
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, "../../../public/templates/ecard/ec-shikara/card.webp")
H, K = W * 2, W / 100
rng = np.random.default_rng(12)
V = lambda *c: np.array(c, F)
SHORE, WATER = 108.5, 123.5 # far shore; waterline of the boat
GOLD, WOOD, RED, CREAM = V(0.95, 0.70, 0.30), V(0.34, 0.185, 0.10), V(0.56, 0.065, 0.10), V(0.88, 0.80, 0.63)
yy, xx = np.meshgrid((np.arange(H, dtype=F) + 0.5) / K, (np.arange(W, dtype=F) + 0.5) / K, indexing="ij")
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
ramp = lambda v, stops: np.stack([np.interp(v, [s[0] for s in stops], [s[1][i] / 255 for s in stops]) for i in range(3)], -1).astype(F)
grid = lambda a, b: np.meshgrid(np.linspace(0, 1, a, dtype=F), np.linspace(0, 1, b, dtype=F), indexing="ij")


def blend(dst, col, a): dst += (np.asarray(col, F) - dst) * a[..., None]


# ---- sky, hills, far shore ---------------------------------------------------------------------------------------
def line(seed, size, amp, oct_=5): return M.noise((4, W), W * size, np.random.default_rng(seed), oct_)[1] * amp


sky = ramp(yy + 3.5, [(0, (12, 42, 50)), (40, (17, 58, 65)), (66, (30, 78, 83)), (83, (42, 86, 90)), (89, (74, 114, 112)), (95, (170, 156, 130)), (102, (236, 180, 134)), (112, (252, 214, 166))])
cl = M.noise((H, W // 3), W * 0.10, rng, 4); cl = np.asarray(Image.fromarray(cl).resize((W, H), Image.BICUBIC)); blend(sky, V(0.96, 0.70, 0.54), sm(0.5, 2.0, cl) * sm(68, 90, yy) * 0.35); blend(sky, V(0.20, 0.42, 0.44), sm(0.5, 2, -cl) * sm(20, 50, yy) * 0.22)
rock = sum(0.5**o * (1 - 1.6 * np.abs(M.noise((H, W), W * 0.085 / 1.9**o, rng, 1))) for o in range(5)) * 1.1 - xx * 0.02; gy, gx = np.gradient(rock); relief = np.clip(M.blur(-gx * 1.3 - gy * 0.7, W / 900) * W * 0.0105, -1, 1)
for seed, base, amp, size, dark, lit, haze in [(3, 89.0, 3.6, 0.42, (122, 138, 138), (250, 208, 178), (232, 190, 152)), (8, 97.0, 2.6, 0.34, (56, 96, 99), (150, 142, 122), (206, 178, 144)), (21, 102.8, 1.5, 0.22, (28, 66, 68), (74, 96, 86), (126, 134, 116))]:
    top = base - line(seed, size, amp) + (4.2 if seed == 3 else 1.5) * sm(55, 100, xx); a = np.clip((yy - top) * K * 0.8, 0, 1); t = sm(-0.75, 1.05, relief + 0.22 - (yy - top) * 0.02)
    c = np.asarray(dark, F) / 255 * (1 - t[..., None]) + np.asarray(lit, F) / 255 * t[..., None]; blend(c, np.asarray(haze, F) / 255, sm(0, 11, yy - top) * 0.8); blend(sky, c, a)
im = Image.new("L", (W * 2, int(24 * K * 2)), 0); d = ImageDraw.Draw(im); q = lambda x, y: (x * K * 2, (y - 88) * K * 2) # poplars and round chinars on the far shore
for i in range(150):
    x = rng.uniform(-2, 102); tall = rng.random() < 0.32 and not 44 < x < 82; h = rng.uniform(4.5, 8.0) if tall else rng.uniform(1.0, 3.0); w = h * (0.085 if tall else rng.uniform(0.5, 0.8))
    for _ in range(70): t = rng.random() ** 0.8; r = w * np.sin(np.pi * min(1, 0.12 + t * 0.9)) ** 0.7; a, b = x + rng.normal() * r * 0.55, SHORE - t * h; e = w * 0.24; d.ellipse([*q(a - e, b - e), *q(a + e, b + e)], fill=255)
d.rectangle([*q(-1, SHORE - 0.5), *q(101, SHORE + 1)], fill=255)
tree = np.zeros((H, W), F); y0 = int(88 * K); tr = np.asarray(im.resize((W, int(24 * K)), Image.LANCZOS), F) / 255; tree[y0 : y0 + tr.shape[0]] = tr
blend(sky, V(0.075, 0.185, 0.185) + 0.10 * V(1, 0.8, 0.55) * (sm(-0.1, 0.8, relief))[..., None], tree * 0.96)
blend(sky, V(0.86, 0.72, 0.56), np.exp(-((yy - SHORE + 1.2) / 1.9) ** 2) * (0.34 + 0.12 * np.clip(cl, -1, 1))) # mist on the water's edge
im = Image.new("RGBA", (W * 2, H // 4 * 2), (0, 0, 0, 0)); d = ImageDraw.Draw(im); q = lambda x, y: (x * K * 2, (y - 80) * K * 2)
for x, s in [(21, 1.0), (40.5, 0.8), (93, 0.9)]: # houseboats with lit windows
    w, b = 8.4 * s, SHORE + 0.5; d.polygon([q(x - w - 1, b - 1.1 * s), q(x - w, b), q(x + w, b), q(x + w + 1, b - 1.1 * s)], fill=(30, 34, 30, 255)); d.rectangle([*q(x - w * 0.86, b - 3.3 * s), *q(x + w * 0.80, b - 0.9 * s)], fill=(64, 50, 36, 255)); d.polygon([q(x - w * 0.95, b - 3.3 * s), q(x - w * 0.85, b - 4.1 * s), q(x + w * 0.80, b - 4.1 * s), q(x + w * 0.9, b - 3.3 * s)], fill=(42, 44, 38, 255))
    for i in range(7): u = x - w * 0.78 + i * w * 0.235; d.rectangle([*q(u, b - 2.7 * s), *q(u + w * 0.125, b - 1.35 * s)], fill=(250, 188, 104, 255) if i not in (2, 5) else (150, 100, 58, 255))
hb = np.asarray(im.resize((W, im.height // 2), Image.LANCZOS), F) / 255; y0 = int(80 * K); part = sky[y0 : y0 + len(hb)]; blend(part, hb[..., :3], hb[..., 3])


# ---- light on the surfaces ---------------------------------------------------------------------------------------
def shade(st, L, key, amb, points=(), ground=-5.0, reach=10.0):
    L = V(*L) / np.linalg.norm(L); hit = st.z > -50; z = np.where(hit, st.z, ground); sh = M.shadow(z, L, st.px, reach, 30); ao = M.occlusion(z, st.px, (0.35, 1.0, 3.0))
    n = st.n; X = (np.arange(st.W, dtype=F) + 0.5) / st.px; Y = st.y0 + (np.arange(st.H, dtype=F) + 0.5) / st.px; h = L + V(0, 0, 1); h /= np.linalg.norm(h)
    cloth = st.m == 1; wrap = np.clip((n @ L + 0.22) / 1.22, 0, 1) * (0.12 + 0.88 * sh); sky_ = 0.6 - 0.4 * n[..., 1]; gold = 1.0 * (st.m == 3)
    E = V(*key) * wrap[..., None] + V(*amb) * (sky_ * ao)[..., None]; S = V(*key) * (np.clip(n @ h, 0, 1) ** np.where(cloth, 9, 46) * np.where(cloth, 0.10, 0.22) * sh)[..., None]
    for px_, py, pz, c, p, r in points:
        dx, dy, dz = px_ - X[None, :], py - Y[:, None], pz - z; dist = np.sqrt(dx * dx + dy * dy + dz * dz) + 1e-3; f = p / (1 + (dist / r) ** 2); nl = np.clip((n[..., 0] * dx + n[..., 1] * dy + n[..., 2] * dz) / dist * 0.8 + 0.2, 0, 1)
        E += V(*c) * (f * nl * (0.35 + 0.65 * ao))[..., None]; hz = (dz / dist + 1); hn = np.sqrt((dx / dist) ** 2 + (dy / dist) ** 2 + hz**2); S += V(*c) * (f * np.clip((n[..., 0] * dx / dist + n[..., 1] * dy / dist + n[..., 2] * hz) / hn, 0, 1) ** 24 * np.where(cloth, 0.06, 0.25))[..., None]
    col = st.c * E + S; g = st.m == 3
    if g.any(): e = n[g]; u = -(2 * e[:, 2:] * e)[:, 1] * 0.8 + (2 * e[:, 2:] * e)[:, 0] * 0.4; v = np.interp(u, [-1.3, -0.5, -0.1, 0.15, 0.45, 0.7, 1.2], [0.10, 0.28, 0.14, 0.55, 0.30, 1.15, 0.5])[:, None]; col[g] = st.c[g] ** 1.3 * (v * 0.95 + E[g] * 0.30) + S[g] + np.clip(v - 0.9, 0, 1) * 0.5
    lamp = st.m == 5; col[lamp] = st.c[lamp]; return col, hit, sh, ao


def small(a, w, h): return np.stack([np.asarray(Image.fromarray(a[..., i].astype(F)).resize((w, h), Image.LANCZOS)) for i in range(a.shape[-1])], -1)


def lathe(st, prof, place, col, mat, n=28, flute=0):
    """Turned shape: prof = [(radius, height), ...]; place maps local (x, y up, z) to the card."""
    p = np.asarray(prof, F); q = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T) + 1e-4)]; t = np.linspace(0, q[-1], 400 if q[-1] > 50 else 90); p = np.stack([np.interp(t, q, p[:, i]) for i in (0, 1)], -1).astype(F); a = np.linspace(0, TAU, n, dtype=F)[None]; r = p[:, :1] * (1 + flute * np.cos(a * 8)); st.surf(place(np.stack([r * np.cos(a), np.broadcast_to(p[:, 1:], r.shape), r * np.sin(a)], -1)), col, mat)


# ---- the boat ----------------------------------------------------------------------------------------------------
def boat(cx, size):
    y0, h = 92, 36; st = M.Stage(100, h, K * max(2, SS), y0); R = M.rot(0.20, -0.36, 0)
    def at(P): q = (np.asarray(P, F) * size) @ R.T; return np.stack([cx + q[..., 0], WATER - q[..., 1] + 0.55 * size, q[..., 2]], -1)
    u, s = grid(110, 40); u = u * 2 - 1; s2 = s * 2 - 1; au = np.abs(u); wide = lambda u: 3.1 * (1 - np.abs(u) ** 2.6) ** 0.9 + 0.10; top = lambda u: 1.75 + 4.4 * np.abs(u) ** 3.6; low = lambda u: -0.9 + 5.0 * np.abs(u) ** 2.5; X = lambda u: u * 27
    for sd in (1, -1): # hull sides: plain planks below, a painted strake above
        z = sd * wide(u) * (0.72 + 0.28 * s**0.8); y = low(u) + (top(u) - low(u)) * s; c = np.broadcast_to(V(0.50, 0.27, 0.13), (*u.shape, 3)).copy(); c *= (0.82 + 0.18 * np.cos(s * 19) ** 2)[..., None]
        band = (s > 0.60) & (s < 0.93); c[band] = V(0.93, 0.66, 0.20); dia = np.abs((u * 30) % 1 - 0.5) * 2 + np.abs((s - 0.765) / 0.13); c[band & (dia < 0.8)] = V(0.66, 0.08, 0.10); c[(s > 0.93) | ((s > 0.55) & (s <= 0.60))] = V(0.10, 0.36, 0.34); st.surf(at(np.stack([X(u), y, z], -1)), c * 1.75, 2)
    u, s = grid(110, 9); u = u * 2 - 1; s = s * 2 - 1; st.surf(at(np.stack([X(u), top(u) - 0.45 + 0 * s, s * wide(u) * 0.96], -1)), V(0.60, 0.36, 0.19) * (0.86 + 0.14 * np.cos(s * 14) ** 2)[..., None], 2) # deck
    for sd in (1, -1): U = np.linspace(-1, 1, 41); st.tube(at(np.stack([X(U), top(U) + 0.05, sd * wide(U)], -1)), [0.20 * size], V(0.80, 0.52, 0.20), 2, 8, 3)
    # mattress, bolster and back rest
    def box(x0, x1, y0, y1, z0, z1, c, puff=0.35):
        a, b = grid(14, 40); a = a * np.pi - np.pi / 2; b = b * TAU; e = lambda t: np.sign(np.sin(t)) * np.abs(np.sin(t)) ** puff; f = lambda t: np.sign(np.cos(t)) * np.abs(np.cos(t)) ** puff
        st.surf(at(np.stack([(x0 + x1) / 2 + (x1 - x0) / 2 * f(a) * f(b), (y0 + y1) / 2 + (y1 - y0) / 2 * e(a), (z0 + z1) / 2 + (z1 - z0) / 2 * f(a) * e(b)], -1)), c, 1, 3)
    box(-8.5, 7, 1.5, 2.7, -2.5, 2.6, V(0.72, 0.10, 0.13)); box(6.6, 8.0, 2.0, 6.4, -2.4, 2.4, V(0.74, 0.11, 0.14)); box(-9.6, -8.2, 2.0, 4.6, -2.2, 2.2, V(0.74, 0.11, 0.14))
    for x, z, c in [(4.9, 1.1, V(0.95, 0.70, 0.28)), (5.0, -1.2, V(0.12, 0.45, 0.42)), (-6.6, 0.9, V(0.95, 0.70, 0.28))]: box(x - 0.7, x + 0.8, 2.6, 4.5, z - 1.0, z + 1.0, c, 0.6)
    post = [-10.6, -3.7, 3.7, 10.6]; roof = 12.4
    for sd in (-1, 1):
        for x in post: lathe(st, [(0.30, 1.5), (0.34, 2.2), (0.20, 2.6), (0.24, 4.4), (0.34, 5.2), (0.20, 5.7), (0.19, 9.4), (0.32, 10.0), (0.22, 10.5), (0.28, roof)], lambda P, x=x, sd=sd: at(P + V(x, 0, sd * 2.75)), V(0.64, 0.36, 0.15), 2, 12)
        for x, dr in zip(post, (1, -1, 1, -1)): # curtains tied back to the posts
            v, w = grid(60, 60); ed = np.interp(v, [0, 0.35, 0.62, 0.74, 1], [3.3, 2.5, 0.95, 1.2, 1.5]); y = roof - 0.2 - v * 9.6; fold = np.sin(w * 26 + 2 * v + x) * (0.20 + 0.14 * v)
            edge = (w > 0.9)[..., None]; st.surf(at(np.stack([x + dr * w * ed, y, sd * 2.75 + fold], -1)), np.where(edge, V(0.96, 0.76, 0.36), V(0.93, 0.86, 0.72) * (0.92 + 0.08 * np.cos(w * 26)[..., None])), 1)
            t = np.linspace(0, TAU, 14); st.tube(at(np.stack([x + dr * (0.45 + 0.62 * np.cos(t)), roof - 6.2 - 0.12 * np.cos(t), sd * 2.75 + 0.45 * np.sin(t)], -1)), [0.12 * size], GOLD, 3, 6, 3)
    a, b = grid(70, 40); a = a * 2 - 1; b = b * 2 - 1; ry = roof + 1.9 * (1 - b**2) ** 0.8 + 0.5 * np.abs(a) ** 5 # roof: embroidered cloth over a low ridge
    c = np.broadcast_to(V(0.68, 0.085, 0.12), (*a.shape, 3)).copy(); c[np.abs(b) > 0.86] = V(0.95, 0.70, 0.28); c[np.abs(a) > 0.95] = V(0.95, 0.70, 0.28); m = np.hypot((a * 9) % 1 - 0.5, (b * 2.2) % 1 - 0.5) < 0.17; c[m] = V(0.96, 0.78, 0.42); st.surf(at(np.stack([a * 12.6, ry, b * 3.5], -1)), c, 1)
    for sd in (-1, 1): # scalloped valance with a fringe
        a, b = grid(420, 16); dp = 1.25 + 0.95 * np.abs(np.sin(a * np.pi * 11)); fr = b > 0.78; c = np.where(fr[..., None], V(0.97, 0.78, 0.40) * (0.75 + 0.25 * np.cos(a * 900))[..., None], V(0.95, 0.88, 0.72)); mo = np.hypot(((a * 11) % 1 - 0.5) * 1.5, (b - 0.42) * 1.1) < 0.22; c = np.where(mo[..., None], V(0.70, 0.09, 0.12), c)
        st.surf(at(np.stack([a * 25.4 - 12.7, roof + 0.25 - b * dp + 0.5 * np.abs(a * 2 - 1) ** 5, sd * (3.55 + 0.10 * np.sin(a * 70))], -1)), c, 1)
    for x in (-12.8, 12.8): lathe(st, [(0.0, 0), (0.45, 0.3), (0.2, 0.8), (0.34, 1.2), (0.0, 2.3)], lambda P, x=x: at(P + V(x, roof + 0.9, 0)), GOLD, 3, 12)
    lamps = []
    for x in (-12.2, 12.2, 0.0): # three lanterns under the roof
        y = roof - 3.1 if x else roof - 2.9; place = lambda P, x=x, y=y: at(P + V(x, y, 2.2 if x else 0)); lathe(st, [(0.50, -0.95), (0.78, -0.5), (0.80, 0.35), (0.52, 0.85)], place, V(1.25, 0.90, 0.46), 5, 14); lathe(st, [(0.6, 0.8), (0.34, 1.25), (0.08, 1.6), (0.05, 2.9)], place, GOLD, 3, 12); lathe(st, [(0.0, -1.5), (0.16, -1.2), (0.62, -0.95), (0.56, -0.8)], place, GOLD, 3, 12); lamps.append(at(V(x, y, 2.2 if x else 0)))
    # paddle with the heart-shaped blade of the lake, laid against the bow deck
    P = at(np.array([[-13.5, 4.6, 1.2], [-18, 3.9, 2.0], [-22.5, 3.0, 2.6]])); st.tube(P, [0.20 * size], V(0.72, 0.46, 0.22), 2, 8, 6)
    pts = [(l[0], l[1], l[2] + 1.0, (1.0, 0.64, 0.28), 1.35, 3.4 * size) for l in lamps]; col, hit, *_ = shade(st, (-0.45, -0.55, 0.62), (0.66, 0.53, 0.44), (0.24, 0.33, 0.36), pts, -9, 6)
    out = np.zeros((H, W, 4), F); n = int(h * K); o = small(np.concatenate([np.where(hit[..., None], col, 0), hit[..., None]], -1), W, n); i = int(round(y0 * K)); out[i : i + n] = o; out[yy > WATER + 0.25] = 0; return out.clip(0, 2), lamps


SIZE = 1.14; B, lamps = boat(59.5, SIZE); scene = sky * (1 - B[..., 3:]) + B[..., :3]
glow = lambda x, y, r: np.exp(-np.sqrt((xx - x) ** 2 + (yy - y) ** 2) / r)
for l in lamps: scene += V(1.0, 0.56, 0.22)[None, None] * (glow(l[0], l[1], 2.6) * 0.34)[..., None]

# ---- still water: everything above mirrored, broken by long flat ripples --------------------------------------------
dist = np.clip(yy - SHORE, 0, None); rip = np.asarray(Image.fromarray(M.noise((H, W // 7), W * 0.016, rng, 4)).resize((W, H), Image.BICUBIC)); fine = np.asarray(Image.fromarray(M.noise((H, W // 5), W * 0.006, rng, 2)).resize((W, H), Image.BICUBIC)); calm = sm(-0.6, 0.9, np.asarray(Image.fromarray(M.noise((H, W // 12), W * 0.07, rng, 3)).resize((W, H), Image.BICUBIC)))
wob = (rip * 0.75 + fine * 0.35) * (0.10 + 0.045 * dist) * (0.35 + 0.65 * calm)
def mirror(src, line_, squash, gain=1.0):
    sy = line_ - (yy - line_) * squash - wob * gain * 1.7; sx = xx + wob * gain * 0.55; fy, fx = np.clip(sy * K, 0, H - 2), np.clip(sx * K, 0, W - 2); iy, ix = fy.astype(int), fx.astype(int); ty, tx = (fy - iy)[..., None], (fx - ix)[..., None]
    return (src[iy, ix] * (1 - tx) + src[iy, ix + 1] * tx) * (1 - ty) + (src[iy + 1, ix] * (1 - tx) + src[iy + 1, ix + 1] * tx) * ty
lake = mirror(sky, SHORE, 0.80); blend(lake, V(0.045, 0.165, 0.18), 0.22 + 0.44 * sm(8, 52, dist)); Br = mirror(B, WATER, 0.94, 0.45); Br[yy < WATER - 0.4] = 0; lake = lake * (1 - Br[..., 3:] * 0.94) + Br[..., :3] * V(0.60, 0.62, 0.60) * 0.94
for x, y, p in [(l[0], l[1], 1.0) for l in lamps]: # lantern light drawn out on the water
    d = yy - (2 * WATER - y); s = np.exp(-(((xx - x - wob * 1.3) / (0.55 + 0.022 * np.clip(d, 0, 60))) ** 2)) * sm(-7, 0, d) * np.exp(-np.clip(d, 0, None) / 6.5) * np.clip(0.75 + rip * 0.55 + fine * 0.35, 0, 1.6); lake += V(1.0, 0.58, 0.22) * (s * 0.85 * p)[..., None]
lake += V(0.95, 0.72, 0.52) * (np.clip(rip * calm - 0.75, 0, 1) * 0.20 * np.exp(-dist / 24))[..., None]
w = sm(SHORE + 0.3, SHORE + 0.9, yy); scene = np.where((B[..., 3:] > 0.02) & (yy < WATER + 0.25)[..., None], lake * w[..., None] * (1 - B[..., 3:]) + sky * (1 - w[..., None]) * (1 - B[..., 3:]) + B[..., :3], scene * (1 - w[..., None]) + lake * w[..., None])
for l in lamps: scene += V(1.0, 0.56, 0.22)[None, None] * (glow(l[0], l[1], 2.2) * 0.30 * (yy < WATER))[..., None]
scene *= 1 - 0.5 * np.exp(-((yy - WATER - 0.1) / 0.45) ** 2)[..., None] * sm(0.02, 0.5, np.roll(B[..., 3], int(1.2 * K), 0))[..., None]
del B, Br, lake


# ---- needlework textures -------------------------------------------------------------------------------------------
def thread(d, p, c, w, k): # one stitched line: short strokes, each a little lighter or darker
    for (x0, y0), (x1, y1) in zip(p, p[1:]): g = rng.uniform(0.78, 1.12); d.line([x0 * k, y0 * k, x1 * k, y1 * k], fill=tuple(int(min(255, v * 255 * g)) for v in c), width=max(1, int(w * k)))


def flower(d, x, y, r, n, c, c2, k, spin=0.0): # petals filled with rows of chain stitch
    for i in range(n):
        a = spin + i * TAU / n
        for j in np.linspace(-1, 1, 9): t = np.linspace(0.26, 1, 7) * (1 - 0.20 * j * j); b = a + j * (TAU / n) * 0.40 * np.sin(np.pi * np.linspace(0.25, 0.85, 7)); thread(d, list(zip(x + np.cos(b) * t * r, y + np.sin(b) * t * r)), c if abs(j) < 0.7 else c2, r * 0.095, k)
    for j in range(5): t = np.linspace(0, TAU, 10); thread(d, list(zip(x + np.cos(t) * r * 0.05 * j, y + np.sin(t) * r * 0.05 * j)), GOLD, r * 0.07, k)


def leafs(d, x, y, a, l, c, c2, k):
    for j in np.linspace(-1, 1, 7): t = np.linspace(0, 1, 8); u, v = t * l, j * 0.20 * l * np.sin(np.pi * t**0.8); thread(d, list(zip(x + np.cos(a) * u - np.sin(a) * v, y + np.sin(a) * u + np.cos(a) * v)), c if j < 0 else c2, l * 0.07, k)


def crewel(w, h, k, bg): im = Image.new("RGB", (int(w * k), int(h * k)), tuple(int(v * 255) for v in bg)); return im, ImageDraw.Draw(im)
def tex(im): return np.asarray(im.filter(ImageFilter.GaussianBlur(0.6)), F) / 255


TEAL, TEAL2, ROSE, PLUM = V(0.10, 0.36, 0.34), V(0.24, 0.50, 0.42), V(0.80, 0.24, 0.24), V(0.58, 0.07, 0.12)
st = M.Stage(100, 200, K * SS)
# valance: cream wool with crewel flowers, five scallops of 21 cqw
k = 14; im, d = crewel(106, 20, k, CREAM)
for i in range(6):
    x = i * 21 + 7.5; t = np.linspace(-1, 1, 40); thread(d, list(zip(x + t * 10.2, 8.2 + 1.9 * np.cos(t * 6.28) - 3.3 * (1 - t**2) + 3)), TEAL, 0.34, k); flower(d, x, 9.0, 3.3, 8, ROSE, PLUM, k, 0.2)
    for s in (-1, 1): leafs(d, x + s * 3.2, 9.6, np.pi / 2 - s * 1.25, 3.3, TEAL, TEAL2, k); leafs(d, x + s * 2.6, 6.6, -np.pi / 2 + s * 0.95, 2.9, TEAL2, TEAL, k); leafs(d, x + s * 1.3, 12.0, np.pi / 2 - s * 0.35, 2.6, TEAL, TEAL2, k); flower(d, x + s * 7.3, 7.3, 1.55, 6, V(0.90, 0.60, 0.24), V(0.78, 0.42, 0.16), k, 0.4)
T = tex(im); a, b = grid(150, 1500); x = b * 106 - 3; dep = 9.0 + 5.2 * np.abs(np.sin((x + 3) / 21 * np.pi)) ** 0.75; py = a * dep
C = T[np.minimum((py * k * 1.0).astype(int), T.shape[0] - 1), np.minimum((b * 106 * k).astype(int), T.shape[1] - 1)].copy(); C *= (1 + 0.05 * np.sin(x * 26) * np.sin(py * 26))[..., None]; ed = dep - py; C[ed < 1.5] = GOLD * 0.9; C[(ed < 1.5) & (np.abs(ed - 0.78) < 0.26) & ((x * 1.1) % 1 < 0.55)] = PLUM; C[py < 1.3] = GOLD * 0.85
st.surf(np.stack([x, 5.4 + py, 6.5 + 0.42 * np.sin(x * 0.62 + 0.6 * np.sin(x * 0.21)) * a + 0.16 * np.sin(x * 1.9) * a], -1), C, 1)
for i in range(6): # tassels where the scallops meet
    x = i * 21 - 3 + 0.0; y = 5.4 + 9.0; at = lambda P, x=x, y=y: P * V(1, -1, 1) + V(x, y, 7.4); lathe(st, [(0, 0.3), (0.55, 0), (0.75, -0.5), (0.45, -1.05), (0.7, -1.3)], at, GOLD, 3)
    a, b = grid(20, 90); r = 0.62 + 0.45 * a**0.7 + 0.10 * np.sin(b * 150) * a; st.surf(at(np.stack([r * np.cos(b * TAU), -1.25 - a * 4.3 - 0.25 * np.sin(b * 90) * a, r * np.sin(b * TAU)], -1)), PLUM * (1.05 + 0.3 * np.sin(b * 160))[..., None], 1)
# carved beam over it
a, b = grid(60, 500); st.surf(np.stack([b * 106 - 3, a * 6.2 - 0.3, 7.2 + 0.5 * np.sin(a * np.pi).clip(0) ** 0.4 + 0.22 * np.sin(a * 21) + 0.35 * (np.abs(a - 0.5) < 0.2) * np.abs(np.sin(b * 106 * 0.75 + np.where(a > 0.5, 1.57, 0)))], -1), WOOD * (1 + 0.12 * np.sin(a * 40 + 3 * np.sin(b * 30)))[..., None], 2)
# curtain: crimson wool-silk, gathered by a cord, with a woven border on its free edge
k = 16; im, d = crewel(34, 210, k, RED)
for r in range(38):
    for c in range(5): flower(d, c * 6.6 + (3.3 if r % 2 else 0), r * 5.7, 1.05, 6, GOLD * 0.95, GOLD * 0.72, k, 0.5); leafs(d, c * 6.6 + (3.3 if r % 2 else 0), r * 5.7 + 1.2, np.pi / 2, 1.5, GOLD * 0.8, GOLD * 0.62, k)
d.rectangle([27.2 * k, 0, 34 * k, 210 * k], fill=(18, 74, 70)); d.rectangle([27.2 * k, 0, 27.7 * k, 210 * k], fill=(226, 166, 74)); d.rectangle([33.0 * k, 0, 34 * k, 210 * k], fill=(226, 166, 74))
for r in range(44): flower(d, 30.4, r * 4.9, 1.7, 7, CREAM, GOLD, k, 0.3); leafs(d, 30.4, r * 4.9 + 1.7, np.pi / 2 - 0.5, 1.5, GOLD, GOLD * 0.8, k); leafs(d, 30.4, r * 4.9 + 1.7, np.pi / 2 + 0.5, 1.5, GOLD, GOLD * 0.8, k)
T = tex(im); TIE = 133.0; a, b = grid(900, 420); y = 9 + a * 193; inner = np.interp(y, *np.array([(9, 21.5), (35, 21), (70, 18.6), (100, 14.5), (120, 10.6), (TIE, 8.0), (145, 10.4), (165, 13.6), (202, 15.5)]).T); inner = M._box(inner.astype(F), 20, 0)
pin = np.exp(-(((y - TIE) / 9) ** 2)); ph = b * 34 + 0.9 * np.sin(b * 7 + 1) + 0.55 * np.sin(a * 6 + b * 9) + 0.25 * np.sin(a * 17 + b * 21); amp = (2.1 - 0.75 * pin) * (0.65 + 0.35 * np.sin(b * 5 + 2)) * (0.8 + 0.2 * sm(10, 60, y))
z = 1.5 + amp * (np.sin(ph) + 0.28 * np.sin(2 * ph + 0.8)) + 1.1 * np.sin(np.pi * b) * (1 - 0.4 * pin); x = -6 + b * (inner + 6) + 0.28 * np.cos(ph) * (1 - b) * b * 4
C = T[np.minimum((a * 193 * k * 1.05).astype(int), T.shape[0] - 1), np.minimum((b * 34 * k).astype(int), T.shape[1] - 1)]; st.surf(np.stack([x, y, z], -1), C * (1 + 0.035 * np.sin(b * 900))[..., None], 1)
t = np.linspace(-0.3, np.pi + 0.3, 24); rope = np.stack([2.2 + 7.0 * np.cos(t), TIE + 2.0 * np.sin(t) - 1.2 + 0.6 * np.cos(t), 2.6 + 2.4 * np.sin(t)], -1)
for s in (0, np.pi): st.tube(rope + 0.42 * np.stack([0 * t, np.cos(t * 17 + s), np.sin(t * 17 + s)], -1), [0.55], GOLD, 3, 9, 5)
for dx, dy in [(3.4, 9.5), (5.6, 7.2)]: # cord tassels
    st.tube([(dx - 1, TIE + 0.6, 4.8), (dx - 0.4, TIE + 3, 5.3), (dx, TIE + dy - 2, 5.0)], [0.26], GOLD, 3, 7, 6); at = lambda P, dx=dx, dy=dy: P * V(1, -1, 1) + V(dx, TIE + dy - 2, 5.0); lathe(st, [(0, 0.5), (0.9, 0.1), (1.15, -0.7), (0.7, -1.6), (1.0, -1.9)], at, GOLD, 3)
    a, b = grid(20, 120); r = 0.95 + 0.55 * a**0.7 + 0.13 * np.sin(b * 190) * a; st.surf(at(np.stack([r * np.cos(b * TAU), -1.8 - a * 6.3 - 0.3 * np.sin(b * 110) * a, r * np.sin(b * TAU)], -1)), GOLD * (0.80 + 0.28 * np.sin(b * 200))[..., None], 1)
# turned post on the right
prof = [(2.1, 0), (2.1, 9)] + [(1.5 + 0.5 * abs(np.sin(t * 3.1416 * 3)) ** 0.5 * (1 if j % 2 else 0.4), 9 + j * 30 + t * 6) for j in range(1, 6) for t in np.linspace(0, 1, 12)] + [(2.1, 190), (2.1, 205)]
lathe(st, prof, lambda P: P + V(98.2, 2, 0.6), WOOD * 1.25, 2, 40, 0.035)


# lantern of brass and glass, hung in the opening
def lantern(x, y, s, top):
    at = lambda P: np.asarray(P, F) * V(s, -s, s) + V(x, y, 5.5); st.tube([(x, top, 5.5), (x, (top + y) / 2, 5.5), (x, y - 3.5 * s, 5.5)], [0.16], GOLD * 0.8, 3, 7, 8); n = 6; R = lambda r, i: V(r * np.sin((i + 0.5) * TAU / n + 0.25), 0, r * np.cos((i + 0.5) * TAU / n + 0.25))
    for i in range(n): # panes: brightest round the flame
        a, b = grid(26, 20); p0, p1 = R(1.0, i), R(1.0, i + 1); yl = 1.35 - 2.7 * a; sc = (0.80 + 0.34 * np.sin(np.pi * np.clip(0.18 + a * 0.8, 0, 1)))[..., None]; P = (p0 + (p1 - p0) * b[..., None]) * sc; P[..., 1] = yl; f = np.exp(-((P[..., 0] / 0.62) ** 2 + ((yl + 0.15) / 0.85) ** 2)); st.surf(at(P), V(0.84, 0.38, 0.10) + f[..., None] * V(0.75, 0.75, 0.62), 5)
        for o in (0.0,): e = np.stack([at(R(1.0, i) * (0.80 + 0.34 * np.sin(np.pi * np.clip(0.18 + t * 0.8, 0, 1))) * 1.03 + V(0, 1.35 - 2.7 * t, 0)) for t in np.linspace(0, 1, 9)]); st.tube(e, [0.075 * s], GOLD, 3, 7, 4)
        for j, rr in ((0.0, 0.99), (0.5, 1.15), (1.0, 0.86)): st.tube([at(R(rr, i) + V(0, 1.35 - 2.7 * j, 0)), at((R(rr, i) + R(rr, i + 1)) / 2 + V(0, 1.35 - 2.7 * j, 0)), at(R(rr, i + 1) + V(0, 1.35 - 2.7 * j, 0))], [0.07 * s], GOLD, 3, 7, 4)
        c0 = at(R(1.0, i) * 0.99 + V(0, 0, 0)); m = (R(1.07, i) + R(1.07, i + 1)) / 2 # pierced rosette on each pane
        t = np.linspace(0, TAU, 25); ax = (R(1, i + 1) - R(1, i)); ax /= np.linalg.norm(ax); q = m * 1.09 + np.outer(np.cos(t) * 0.30, ax) + np.stack([0 * t, np.sin(t) * 0.30 + 0.02, 0 * t], -1); st.tube(at(q), [0.035 * s], GOLD, 3, 6, 2)
    lathe(st, [(1.16, 1.32), (1.20, 1.45), (0.98, 1.55), (0.98, 1.72), (0.80, 2.15), (0.46, 2.55), (0.20, 2.75), (0.30, 2.95), (0.12, 3.15), (0.12, 3.5)], at, GOLD, 3, 48, 0.02); lathe(st, [(1.0, -1.32), (1.03, -1.45), (0.66, -1.65), (0.42, -1.95), (0.18, -2.1), (0.27, -2.3), (0.0, -2.75)], at, GOLD, 3, 48, 0.02)
LAMP = (27.0, 84.0, 3.6); lantern(*LAMP, 8)
# carved walnut rail at the foot: chinar leaves on a running stem
RAIL = 190.5; a, b = grid(330, 2400); X, Y = b * 106 - 3, a * 12; z = 2.2 * np.sqrt(np.clip(1 - ((Y - 13) / 13.6) ** 2, 0, 1)) + 0.28 * np.exp(-(((Y - 1.9) / 0.35) ** 2)) + 0.2 * np.exp(-(((Y - 0.8) / 0.4) ** 2)); wave = 5.9 + 1.0 * np.sin(X / 12 * TAU); z += 0.42 * np.sqrt(np.clip(1 - ((Y - wave) / 0.33) ** 2, 0, 1))
for i in range(-1, 10):
    for s, ox in ((1, 3.0), (-1, 9.0)):
        cx, cy, an = i * 12 + ox, 5.9 + 0.5 * s, (0.5 if s > 0 else -0.5) * np.pi + 0.25 * s; u, v = (X - cx), (Y - cy); r = np.hypot(u, v) / 3.9; th = np.arctan2(v, u) - an; th = (th + np.pi) % TAU - np.pi
        lobes = [(0, 1.0), (0.92, 0.88), (-0.92, 0.88), (1.85, 0.62), (-1.85, 0.62)]; R_ = 0.34 + sum(l * np.clip(1 - np.abs(th - t) / 0.62, 0, 1) ** 0.9 * 0.68 for t, l in lobes) * (0.95 + 0.07 * np.abs(np.sin(th * 13))); ins = np.clip((R_ - r) * 3.2, 0, 1) ** 0.5; vein = sum(np.exp(-((np.sin(th - t) * r / 0.028) ** 2)) * (np.cos(th - t) > 0) * (r < l * 0.95) for t, l in lobes); z = z + 0.95 * ins * (1 - 0.35 * r) - 0.17 * np.clip(vein, 0, 1) * ins
gr = np.sin(Y * 5 + 2.2 * np.sin(X * 0.13) + 0.7 * np.sin(X * 0.41 + Y)); st.surf(np.stack([X, RAIL + Y, 4 + z], -1), WOOD * 1.7 * (1 + 0.10 * gr)[..., None], 2)

warm = (1.0, 0.66, 0.33); col, hit, sh, ao = shade(st, (0.62, -0.30, 0.66), (0.80, 0.74, 0.68), (0.25, 0.31, 0.34), [(LAMP[0], LAMP[1], 9.5, warm, 1.5, 19), (60, 30, 30, warm, 0.72, 36)], -3, 9)
lx, ly, ls = LAMP
for r, g in ((4.2, 0.34), (13, 0.13)): scene += V(1.0, 0.60, 0.27) * (glow(lx, ly, r) * g)[..., None]
al = small(hit[..., None].astype(F), W, H).clip(0, 1); scene = scene * (1 - al) + small(np.where(hit[..., None], col, 0), W, H).clip(0, None); scene += V(1.0, 0.60, 0.27) * (glow(lx, ly, 3.6) * 0.16)[..., None]
e = np.minimum(np.minimum(xx, 100 - xx), np.minimum(yy, 200 - yy)); scene *= (1 - 0.16 * np.exp(-e / 9))[..., None]; scene *= 1 + (M.blur(rng.standard_normal((H, W)).astype(F), 0.7 * W / 1080) * 0.030)[..., None]
scene = np.where(scene > 0.8, 0.8 + 0.2 * np.tanh((scene - 0.8) / 0.25), scene).clip(0, 1); os.makedirs(os.path.dirname(OUT), exist_ok=True)
Image.fromarray((scene * 255 + rng.random((H, W, 1)) * 0.9).clip(0, 255).astype(np.uint8)).save(OUT, **({"quality": 86, "method": 6} if OUT.endswith("webp") else {})); print(OUT, os.path.getsize(OUT) // 1024, "KB")
