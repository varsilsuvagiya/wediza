"""Art of the eCard "Kesudo": a sheet of handmade paper folded to a letter, a flowering palash twig tucked into its pocket.
  python scripts/render/ecard/ec-kesudo.py [width=1080] [oversample=2] [out file]
Palash (Butea monosperma) flowers on bare, leafless wood. One flower: a dark velvet calyx; a broad standard bent back; two
short wings; a long keel curved up to a point like a parrot's beak. Each petal is a small surface drawn with the numpy
renderer of Chameli (ec-chameli.mesh.py). Units: cqw, x right, y down, z to the viewer."""
import importlib.util, os, sys
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("mesh", os.path.join(here, "ec-chameli.mesh.py")); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
F = np.float32
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1080
SS = float(sys.argv[2]) if len(sys.argv) > 2 else 2
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, "../../../public/templates/ecard/ec-kesudo/scene.webp")
PX, H = W / 100 * SS, W * 2
rng = np.random.default_rng(8)
C = lambda h: (np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], F) / 255) ** 2.2 # work in linear light
L = np.array([-0.50, -0.62, 0.66], F); L /= np.linalg.norm(L)
DEEP, MAIN, WARM, PALE = C("#c22c0c"), C("#ea5a1c"), C("#f58a35"), C("#f7a862")
VELVET, VELVET2, WOOD, WOOD2 = C("#4a2617"), C("#8c5734"), C("#7a5b46"), C("#b3977c")
mix = lambda a, b, t: a + (b - a) * np.clip(t, 0, 1)[..., None]


def put(st, P, R, at, s, col, mat=1): st.surf((np.asarray(P, F) * s) @ R.T + np.asarray(at, F), col, mat)


def curve(pts, t):
    """Smooth centre line through the points, its tangent, sampled at t (0..1)."""
    S = M.spline(pts, 40); k = np.linspace(0, 1, len(S)); c = np.stack([np.interp(t, k, S[:, i]) for i in range(S.shape[1])], -1)
    d = np.gradient(S, axis=0); e = np.stack([np.interp(t, k, d[:, i]) for i in range(S.shape[1])], -1); return c, e / (np.linalg.norm(e, axis=-1, keepdims=True) + 1e-9)


def grid(a, b, v0=-1.0, v1=1.0): return np.meshgrid(np.linspace(0, 1, a, dtype=F), np.linspace(v0, v1, b, dtype=F), indexing="ij")


def veins(v, n, w=0.16): return np.exp(-((((v * n) % 1) - 0.5) / w) ** 2)


def keel(st, R, at, s, line, high, flat=0.55, tone=0.0):
    """The beak: a closed boat, deep in the middle, ending in a point."""
    t, a = grid(44, 30, 0, 2 * np.pi); c, d = curve(line, t[:, 0]); n = np.stack([-d[:, 1], d[:, 0]], -1)
    h = high * np.sin(np.pi * np.clip(0.10 + 0.90 * t, 0, 1) ** 0.72).clip(0) ** 0.80 * (1 - 0.25 * t) + 0.004
    e = np.cos(a); e = np.sign(e) * np.abs(e) ** 0.9; y = h * e; z = h * flat * np.sin(a) * (1 - 0.35 * np.clip(-e, 0, 1))
    P = np.stack([c[:, None, 0] + n[:, None, 0] * y, c[:, None, 1] + n[:, None, 1] * y, z], -1)
    col = mix(mix(PALE, MAIN, t * 2.6 + 0.1), DEEP, np.clip(t - 0.45, 0, 1) * 0.95 + tone + 0.25 * np.clip(e, 0, 1)) * (1 - 0.13 * veins(a / 6.283, 15))[..., None]; put(st, P, R, at, s, col)


def wing(st, R, at, s, side, rng_):
    t, v = grid(34, 17); c, d = curve([(0.08, 0.02), (0.30, 0.055), (0.50, 0.04), (0.64, -0.05), (0.70, -0.15)], t[:, 0]); n = np.stack([-d[:, 1], d[:, 0]], -1)
    w = 0.10 * np.sin(np.pi * np.clip(0.08 + 0.92 * t, 0, 1) ** 0.9).clip(0) ** 0.7 + 0.004; spread = 0.055 + 0.13 * np.sin(np.pi * t * 0.62) + rng_ * t**2
    P = np.stack([c[:, None, 0] + n[:, None, 0] * v * w, c[:, None, 1] + n[:, None, 1] * v * w, side * (spread + 0.03 * (1 - v**2)) + 0.008 * np.sin(t * 17 + v * 3)], -1)
    put(st, P, R, at, s, mix(mix(PALE, WARM, t * 2.2 + 0.2), MAIN, t * 0.9) * (1 - 0.14 * veins(v, 4.0))[..., None])


def standard(st, R, at, s, back, wide, wob):
    """The big petal: stands up from the calyx and bends back, folded a little along its midrib, ends in a short tip."""
    t, v = grid(52, 41); c, d = curve([(0.07, -0.05), (0.24, -0.20), (0.36, -0.42), (0.36 - back * 0.3, -0.68), (0.22 - back, -0.90), (0.04 - back * 1.5, -1.02)], t[:, 0]); n = np.stack([-d[:, 1], d[:, 0]], -1)
    w = wide * np.sin(np.pi * np.clip(0.06 + 0.94 * t, 0, 1) ** 0.86).clip(0) ** 0.66 * (1 - 0.22 * t) * np.clip((1.0 - t) * 6, 0.02, 1) ** 0.35
    lift = 0.16 * np.abs(v) ** 1.5 * np.sin(np.pi * np.clip(t * 1.05, 0, 1)) - 0.055 * np.exp(-(v / 0.16) ** 2) * (1 - 0.6 * t) + wob * np.sin(t * 9 + v * 2.6) * np.abs(v) ** 2
    P = np.stack([c[:, None, 0] + n[:, None, 0] * lift, c[:, None, 1] + n[:, None, 1] * lift, v * w * (1 - 0.10 * v**2)], -1)
    fan = veins(v * (1.05 - 0.15 * t) + 0.5, 11, 0.13) * np.clip(1.25 - t, 0, 1); base = np.exp(-(t / 0.20) ** 2 - (v / 0.55) ** 2)
    col = mix(mix(MAIN, DEEP, 0.15 + 0.55 * (1 - np.abs(v)) * (1 - t)), WARM, 0.45 * np.abs(v) ** 1.5 + 0.35 * t); col = mix(col, PALE, base * 0.9) * (1 - 0.17 * fan)[..., None]; put(st, P, R, at, s, col)


def calyx(st, R, at, s, fat=1.0):
    t, a = grid(20, 26, 0, 2 * np.pi); x = -0.05 + 0.25 * t + 0.022 * np.cos(a * 5) * np.clip(t - 0.75, 0, 1) * 4; r = fat * (0.03 + 0.108 * np.sin(np.clip(t * 1.35, 0, 1.35)) ** 0.8)
    put(st, np.stack([x, r * np.cos(a), r * np.sin(a)], -1), R, at, s, mix(VELVET, VELVET2, t * 0.5 + 0.25 * np.cos(a * 5) * t), 2)


def stalk(st, a, b, r=0.34, sag=0.6):
    a, b = np.asarray(a, F), np.asarray(b, F); m = (a + b) / 2 + np.array([0, sag, 0.3], F); st.tube([a, m, b], [r * 1.25, r, r * 1.2], VELVET2 * 0.85, 2, 9, 8)


def flower(st, root, x, y, z, ang, size, roll=0.5, yaw=0.0, back=0.10, wide=0.40):
    """(x, y): where the calyx sits. ang: where the beak points. roll: turns the open face to the viewer."""
    R = M.rot(roll, yaw, np.radians(ang)); at = (x, y, z); q = R @ np.array([-0.05, 0, 0], F) * size + at; stalk(st, (*root, z - 0.6), q)
    standard(st, R, at, size, back + rng.uniform(-0.03, 0.03), wide * rng.uniform(0.95, 1.05), rng.uniform(0.012, 0.025))
    for sd in (-1, 1): wing(st, R, at, size, sd, rng.uniform(0.0, 0.05))
    keel(st, R, at, size, [(0.06, 0.01), (0.34, 0.105), (0.64, 0.10), (0.88, -0.06), (0.965, -0.34)], 0.165); calyx(st, R, at, size)


def bud(st, root, x, y, z, ang, size, roll=0.2, opened=1.0):
    """A closed flower: the beak still wrapped, or (opened = 0) only dark velvet."""
    R = M.rot(roll, 0.15, np.radians(ang)); at = (x, y, z); stalk(st, (*root, z - 0.4), R @ np.array([-0.05, 0, 0], F) * size + at, 0.26, 0.3)
    if opened: keel(st, R, at, size, [(0.06, 0), (0.28, 0.03), (0.50, -0.02), (0.68, -0.16)], 0.115, 0.8, 0.1); calyx(st, R, at, size, 1.08)
    else: t, a = grid(22, 20, 0, 2 * np.pi); r = 0.15 * np.sin(np.pi * np.clip(0.06 + 0.94 * t, 0, 1) ** 0.85).clip(0) ** 0.8 + 0.003; put(st, np.stack([0.46 * t - 0.04, r * np.cos(a) - 0.10 * t**2, r * np.sin(a)], -1), R, at, size, mix(VELVET, VELVET2, t * 0.7), 2)


def wood(st, pts, r):
    p = M.spline(np.asarray(pts, F), 26); n = len(p); d = np.gradient(p, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True); rr = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(r)), r)
    a = np.cross(d, [0, 0, 1]); a /= np.linalg.norm(a, axis=1, keepdims=True); b = np.cross(d, a); t, th = np.meshgrid(np.arange(n), np.linspace(0, 2 * np.pi, 40), indexing="ij")
    g = M.noise((n, 40), 9, rng, 3); g2 = M.noise((n, 40), 3.5, rng, 2); knots = sum(np.exp(-((t - k) / 3.2) ** 2) for k in range(9, n, 21)) * 0.22
    R = rr[:, None] * (1 + 0.09 * g + 0.05 * g2 + knots * (1 + 0.4 * np.cos(th - 2))); P = p[:, None] + R[..., None] * (np.cos(th)[..., None] * a[:, None] + np.sin(th)[..., None] * b[:, None])
    st.surf(P, mix(WOOD, WOOD2, 0.42 + 0.35 * g + 0.25 * g2) * (1 - 0.35 * np.clip(knots * 4, 0, 1))[..., None], 3)


# ---- paper: one sheet; the inside is burnt peach, the outside pale ---------------------------------------------------
yy, xx = np.meshgrid(np.linspace(0, 200, H, dtype=F), np.linspace(0, 100, W, dtype=F), indexing="ij")
k = W / 100
wave, deck, fine = M.noise((H, W), 9 * k, rng, 3), M.noise((H, W), 1.5 * k, rng, 3), M.blur(rng.standard_normal((H, W)).astype(F), W / 1080 * 0.8)
tip = 97.5 - np.abs(xx - 50) * 0.44 + 1.6 * np.exp(-((xx - 50) / 2.2) ** 2) * -1 # lower edge of the flap: a wide V, slightly blunt
dF = (tip - yy) * 0.915 + 0.16 * wave + 0.22 * deck; dP = (yy - (126.5 - 0.05 * (xx - 50) + 0.00035 * (xx - 50) ** 2)) + 0.18 * wave + 0.24 * deck # > 0 inside
aF, aP = np.clip(dF * k * 0.8 + 0.5, 0, 1), np.clip(dP * k * 0.8 + 0.5, 0, 1)


def sheet(seed, tone):
    """Pulp: clouds, tooth, long fibres, flecks of petal and bark. Returns colour and height."""
    r = np.random.default_rng(seed); n1, n2 = M.noise((H, W), 26 * k, r, 4), M.noise((H, W), 2.2 * k, r, 3); im = np.zeros((H, W), F); fl = np.zeros((H, W), F); dk = np.zeros((H, W), F)
    from PIL import ImageDraw
    a, b, c = (Image.new("L", (W * 2, H * 2)) for _ in range(3)); da, db, dc = map(ImageDraw.Draw, (a, b, c)); u = 2 * k
    for i in range(950):
        x, y, q, l = r.uniform(-3, 103), r.uniform(-3, 203), r.uniform(0, 6.28), r.uniform(1.5, 8); cv = r.normal(0, 0.5); pts = [((x + np.cos(q + cv * s) * l * s) * u, (y + np.sin(q + cv * s) * l * s) * u) for s in np.linspace(0, 1, 9)]; (da if i % 7 else dc).line(pts, fill=int(r.uniform(50, 190)), width=max(1, round(0.07 * u)))
    for _ in range(95):
        x, y, q, l, w = r.uniform(0, 100), r.uniform(0, 200), r.uniform(0, 6.28), r.uniform(0.3, 1.3), r.uniform(0.12, 0.4); e, g = np.array([np.cos(q), np.sin(q)]), np.array([-np.sin(q), np.cos(q)])
        db.polygon([tuple((np.array([x, y]) + e * l * s + g * w * t) * u) for s, t in ((-1, 0), (-0.3, 0.9), (0.5, 0.7), (1, 0), (0.2, -0.9), (-0.6, -0.6))], fill=int(r.uniform(60, 200)))
    im, fl, dk = (np.asarray(v.resize((W, H), Image.LANCZOS), F) / 255 for v in (a, b, c)); h = 0.05 * n2 + 0.045 * fine + 0.10 * im + 0.05 * fl
    col = np.broadcast_to(tone, (H, W, 3)) * (1 + 0.022 * n1 + 0.022 * n2)[..., None]; col = mix(col, tone * np.array([1.05, 1.06, 1.1], F), im * 0.5); col = mix(col, C("#cf6a3a"), fl * 0.42); return mix(col, C("#8a5a40"), dk * 0.30), h


def relief(h, s):
    gy, gx = np.gradient(h * k); return np.clip(1 + s * (-gx * L[0] - gy * L[1]), 0.5, 1.5)


PAPER, INNER = C("#ffe2c6"), C("#f0a473")
cF, hF = sheet(1, PAPER); cP, hP = sheet(2, PAPER * np.array([0.985, 0.955, 0.93], F)); cI, hI = sheet(3, INNER)
# each face of the folded sheet turns a little differently to the light; soft swelling along the folds
fF = (0.99 + 0.045 * np.exp(-yy / 5) - 0.05 * np.clip((xx - 50) / 50, -1, 1) - 0.06 * np.exp(-((xx - 50) / 1.0) ** 2) * 0 + 0.03 * np.sin(yy * 0.05)) * relief(hF, 0.55); fP = (1.0 - 0.06 * np.clip((yy - 128) / 72, 0, 1) - 0.055 * np.clip((xx - 50) / 50, -1, 1)) * relief(hP, 0.55)
for c, s in ((163.0, 1),): q = yy - c - 0.35 * wave; fP *= 1 + 0.05 * np.exp(-((q + 0.35) / 0.4) ** 2) - 0.085 * np.exp(-((q - 0.3) / 0.45) ** 2) - 0.022 * np.clip(q / 6, 0, 1) # an old crease
q = yy - 33.0 - 0.35 * wave; fF *= 1 + 0.045 * np.exp(-((q + 0.35) / 0.4) ** 2) - 0.08 * np.exp(-((q - 0.3) / 0.45) ** 2) - 0.02 * np.clip(q / 6, 0, 1) * np.clip(1 - (q - 6) / 30, 0, 1)
off = lambda a, d, sg: M.blur(M.shift(a, d * 0.78 * k, d * 0.55 * k), sg * k)
shI = (1 - 0.62 * off(aF, 1.5, 1.3)) * (1 - 0.35 * off(aF, 5, 4.5)) * (1 - 0.30 * off(aP, -1.0, 2.0)); shP = (1 - 0.45 * off(aF, 1.2, 1.0))
lipF, lipP = np.exp(-np.clip(dF, 0, 9) / 0.28), np.exp(-np.clip(dP, 0, 9) / 0.28) # torn edge: thinner, paler, catches light
img = cI * (relief(hI, 0.5) * shI * (0.95 - 0.08 * (xx - 50) / 50))[..., None]
img = img * (1 - aP[..., None]) + (cP * (fP * shP)[..., None] * (1 + 0.10 * lipP[..., None])) * aP[..., None]; img = img * (1 - aF[..., None]) + (cF * fF[..., None] * (1 - 0.06 * lipF[..., None])) * aF[..., None]
ground = np.maximum(0.9 * aF, 0.7 * aP)
del cF, cP, cI, hF, hP, hI, fF, fP, shI, shP, yy, wave, deck

# ---- the twig -------------------------------------------------------------------------------------------------------
def twig(st, inside):
    wood(st, [(76, 135, 1.2), (72, 126, 1.6), (64, 118.5, 2.0), (53, 114.5, 2.2), (41, 112.5, 2.2), (30, 108, 2.1), (21, 106.5, 2.0), (13, 102.5, 1.8)], [1.9, 1.6, 1.35, 1.1, 0.85, 0.5])
    wood(st, [(69, 122.5, 1.8), (75, 115, 2.0), (83, 110.5, 2.0), (90, 103.5, 1.9), (94, 97, 1.7)], [1.2, 0.95, 0.7, 0.42])
    b = lambda *a, **q: bud(st, *a, **q)
    for a in [((13, 102.5), 9.5, 99.2, 2.2, 205, 5.4), ((15, 103.5), 13.5, 97.6, 2.5, 262, 5.0), ((17, 104.5), 11.6, 107.6, 2.4, 150, 6.0), ((94, 97), 96.3, 92.4, 2.0, 290, 5.2), ((93, 98.6), 90.0, 94.6, 2.3, 245, 5.4)]: b(*a, opened=0)
    for a in [((20, 106.3), 18.6, 99.6, 3.0, 250, 10.5), ((22, 106.6), 17.5, 112.0, 2.9, 160, 11.0), ((92, 100.5), 95.6, 102.0, 2.8, 20, 10.5), ((88, 106), 88.5, 99.2, 2.9, 268, 11.0), ((30, 108), 27.0, 115.4, 3.0, 128, 11.5)]: b(*a)
    st.z[(st.m == 3) & inside] = -99; st.m[st.z < -50] = 0 # the cut end is inside the pocket; flowers may hang over its edge
    f = lambda *a, **q: flower(st, *a, **q)
    for a in [ # back to front: root on the twig, place, depth, beak direction, size, roll, yaw, bend of the standard
        ((88, 106), 90.5, 110.5, 2.6, 62, 16.5, 1.2, 0.3, 0.05), ((23, 106.6), 20.5, 110.8, 2.6, 190, 16.5, 2.5, -0.2, 0.05), ((57, 115.5), 56.0, 106.5, 2.8, 276, 19, 2.4, 0.3, 0.05), ((68, 121), 74.5, 124.5, 2.8, 12, 17.5, 0.7, -0.3, 0.05),
        ((36, 111), 37.0, 103.0, 3.0, 284, 18, 0.9, 0.2, 0.06), ((47, 113.4), 46.5, 119.5, 3.1, 96, 18.5, 1.1, 0.3, 0.08),
        ((85, 109), 88.5, 106.5, 3.6, -14, 18.5, 1.15, -0.25, 0.06), ((25, 107.3), 23.5, 103.8, 3.6, 205, 18.5, 2.15, 0.1, 0.10),
        ((31, 108), 28.5, 114.5, 4.0, 148, 19.5, 1.85, 0.15, 0.06), ((80, 111.5), 81.0, 104.5, 4.1, -78, 19, 1.2, 0.25, 0.10),
        ((74, 116), 80.0, 117.0, 4.6, 24, 20.5, 1.0, 0.1, 0.12), ((34, 110), 32.0, 104.6, 4.6, 252, 20, 2.2, 0.3, 0.06),
        ((72, 118), 72.0, 108.5, 5.1, -48, 21, 1.15, -0.15, 0.10), ((40, 112), 38.0, 117.0, 5.1, 168, 21, 2.0, -0.2, 0.10),
        ((66, 119), 69.0, 122.5, 5.6, 48, 20.5, 0.95, 0.25, 0.08), ((46, 113.3), 44.0, 107.5, 5.7, 218, 22, 2.05, 0.1, 0.12),
        ((62, 117.5), 62.5, 111.5, 6.3, -74, 23, 1.2, 0.1, 0.12), ((54, 114.5), 53.0, 118.5, 6.7, 128, 23, 1.95, 0.1, 0.10)]: flower(st, *a)


def fallen(st, inside):
    """Dropped on the pocket, as under every palash in spring."""
    flower(st, (104, 190), 101.5, 193.5, 2.6, 196, 17, 2.1, 0.1, 0.06)


def down(a, h): return np.stack([np.asarray(Image.fromarray(a[..., i].astype(F)).resize((W, h), Image.LANCZOS)) for i in range(a.shape[-1])], -1)


def paint(build, Y0, Y1):
    """Light the shapes of one band of the card and lay them, with their shadow, on the paper."""
    st = M.Stage(100, Y1 - Y0, PX, Y0); g0, g1 = int(Y0 * k), int(round(Y1 * k)); inside = np.asarray(Image.fromarray(aP[g0:g1]).resize((st.W, st.H), Image.BILINEAR)) > 0.5; build(st, inside)
    hit = st.z > -50; gr = np.asarray(Image.fromarray(ground[g0:g1]).resize((st.W, st.H), Image.BILINEAR)); z = np.where(hit, st.z, gr)
    sh = M.shadow(z, L, PX, 13, 40, 0.10); ao = M.occlusion(z, PX); n = st.n; nl = n @ L
    petal = (st.m == 1)[..., None]; wrap = np.clip((nl + 0.35) / 1.35, 0, 1); rim = (1 - np.clip(n[..., 2], 0, 1)) ** 2.2
    soft = np.where(st.m == 1, 0.50 + 0.50 * sh, 0.25 + 0.75 * sh); lit = soft[..., None]; sun, sky, glow = np.array([1.06, 1.0, 0.90], F), np.array([0.80, 0.84, 1.0], F), np.array([1.0, 0.52, 0.26], F)
    col = st.c * (sun * (1.02 * wrap)[..., None] * lit + sky * ((0.20 + 0.14 * (0.5 - 0.5 * n[..., 1])) * ao)[..., None]) + petal * st.c * glow * (0.50 * (0.45 + 0.55 * ao))[..., None] # light passing through thin petals
    h = L + np.array([0, 0, 1], F); h /= np.linalg.norm(h); spec_ = np.clip(n @ h, 0, 1)
    grain = M.blur(rng.standard_normal(z.shape).astype(F), 0.7 * SS) * SS # silk of short hairs: a pale sheen where the petal turns away
    col += petal * (np.array([1.0, 0.74, 0.56], F) * (rim * (0.16 + 0.10 * grain) * (0.35 + 0.65 * sh) + 0.07 * spec_**9 * sh)[..., None]); velvet = (st.m == 2)[..., None]; col += velvet * np.array([0.52, 0.33, 0.21], F) * ((rim * 0.20 + 0.05 * spec_**4) * (0.5 + 0.5 * sh) * (1 + 0.5 * grain))[..., None]
    col *= (1 + 0.035 * grain)[..., None]
    a = down(hit[..., None].astype(F), g1 - g0).clip(0, 1); c = down(np.where(hit[..., None], col, 0), g1 - g0).clip(0); s = down(np.stack([np.where(hit, 1, sh), np.where(hit, 1, ao)], -1), g1 - g0).clip(0, 1)
    fade = np.clip(np.minimum(np.arange(g1 - g0), np.arange(g1 - g0)[::-1]) / (2 * k) + (Y1 == 200) * (np.arange(g1 - g0) > 9 * k), 0, 1)[:, None, None].astype(F); tint = ((0.40 + 0.60 * s[..., :1]) * (0.45 + 0.55 * s[..., 1:])) ** np.array([0.85, 1.05, 1.15], F); tint = 1 - (1 - tint) * fade
    img[g0:g1] = img[g0:g1] * tint * (1 - a) + c


paint(twig, 78.0, 142.0); paint(fallen, 160.0, 200.0)
v = 1 - 0.10 * np.clip(np.hypot((xx - 46) / 62, (np.linspace(0, 200, H, dtype=F)[:, None] - 92) / 125) - 0.62, 0, 1)
out = np.clip(img * v[..., None], 0, None); out = np.where(out > 0.8, 0.8 + 0.2 * np.tanh((out - 0.8) / 0.2), out) ** (1 / 2.2)
os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True); pic = Image.fromarray((out * 255 + rng.random((H, W, 1)) * 2 - 0.5).clip(0, 255).astype(np.uint8))
pic.save(OUT, **({"quality": 89, "method": 6} if OUT.endswith("webp") else {})); print(os.path.getsize(OUT) // 1024, "KB")
