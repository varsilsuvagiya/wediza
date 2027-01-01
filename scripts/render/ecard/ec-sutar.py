"""Art of the eCard "Sutar": an oval hoop wound with cotton thread on moss-green handloom, a cord stretched across it
with two gold rings tied in its knot, a cotton fringe and white roses.
  python scripts/render/ecard/ec-sutar.py [width=1080] [oversample=1.7] [out dir]"""
import importlib.util, sys, os
import numpy as np
from PIL import Image, ImageDraw
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("mesh", os.path.join(here, "ec-chameli.mesh.py")); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
F = np.float32
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1080
SS = float(sys.argv[2]) if len(sys.argv) > 2 else 1.7
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, "../../../public/templates/ecard/ec-sutar")
PX = W / 100 * SS; rng = np.random.default_rng(11); TAU = 6.28319
COTTON, WARM = np.array([0.985, 0.94, 0.85], F), np.array([0.80, 0.69, 0.53], F)
CX, CY, RX, RY, E = 50.0, 92.5, 44.8, 81.5, 2.5 # the hoop is a superellipse: fuller than an oval, so there is room for words
rim = lambda q: (1 - np.abs(q) ** E) ** (1 / E)
L = np.array([-0.50, -0.60, 0.78], F); L /= np.linalg.norm(L)
fuzz = []  # (path, radius): where loose fibres are drawn at the end


def twist(st, path, r, plies=3, pitch=2.2, col=COTTON, n=14, phase=0.0, mat=1):
    """Cotton cord: plies laid round each other, each ply itself spun."""
    p = M.spline(path, n); seg = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; m = max(8, int(seg[-1] * 7 / pitch * 2.2))
    s = np.linspace(0, seg[-1], m, dtype=F); p = np.stack([np.interp(s, seg, p[:, k]) for k in range(3)], -1).astype(F)
    d = np.gradient(p, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
    a = np.cross(d, [0.03, 0.02, 1]); a /= np.linalg.norm(a, axis=1, keepdims=True) + 1e-9; b = np.cross(d, a); t = np.linspace(0, TAU, 40, dtype=F)
    R = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, np.size(r)), np.ravel(r)).astype(F)[:, None]
    q = (plies * (t[None] - s[:, None] * TAU / (pitch * plies) * plies / plies) / 2 + phase); g = np.abs(np.cos(q)); spin = np.sin(s[:, None] * 17 + t[None] * 9)
    rr = R * (0.74 + 0.30 * g ** 0.8 + 0.018 * spin); c = WARM + (col - WARM) * np.clip(0.25 + 1.0 * g, 0, 1)[..., None]
    st.surf(p[:, None] + rr[..., None] * (np.cos(t)[None, :, None] * a[:, None] + np.sin(t)[None, :, None] * b[:, None]), c, mat); fuzz.append((p, float(np.mean(R)))); return p


def hoop(st):
    """The ring: about 330 turns of thread laid side by side, a few of them slipped over their neighbours."""
    n, a = 330, np.linspace(0, TAU, 330 * 9, dtype=F); u = a / TAU * n; k = np.floor(u).astype(int) % n; f = u % 1
    jit = rng.uniform(-1, 1, n).astype(F); thick = rng.uniform(0.9, 1.12, n).astype(F); tone = rng.uniform(0.93, 1.03, n).astype(F); t = np.linspace(0, TAU, 44, dtype=F)
    lay = np.sqrt(np.clip(1 - (2 * f - 1) ** 2, 0.02, 1)) * thick[k]
    ply = np.sin(t[None] * 26 + f[:, None] * 5.5 + jit[k][:, None] * 9) * lay[:, None]
    r = 1.72 + 0.26 * lay[:, None] + 0.028 * ply; A = a[:, None] + 0.006 * np.sin(t)[None] + 0.002 * jit[k][:, None] * np.cos(t)[None]
    q = np.linspace(0, TAU, 9000); c, s = np.cos(q), np.sin(q); X, Y = CX + RX * np.sign(c) * abs(c) ** (2 / E), CY + RY * np.sign(s) * abs(s) ** (2 / E)
    ln = np.r_[0, np.cumsum(np.hypot(np.diff(X), np.diff(Y)))] / 1; ln *= TAU / ln[-1]; dx, dy = np.gradient(X, ln), np.gradient(Y, ln); h = np.hypot(dx, dy); at = lambda f: np.interp(A % TAU, ln, f).astype(F)
    P = np.stack([at(X) + at(dy / h) * r * np.cos(t), at(Y) - at(dx / h) * r * np.cos(t), 2.6 + r * np.sin(t)], -1)
    c = (WARM * 0.9 + (COTTON - WARM * 0.9) * np.clip(lay * 1.15, 0, 1)[:, None]) * tone[k][:, None]
    st.surf(P, np.broadcast_to(c[:, None], P.shape), 1, 1.1)
    fuzz.append((np.stack([X, Y, X * 0 + 3], -1)[::3], 1.9))


def wrap(st, x, y, r, n, w, tilt=0.0, z=2.6, axis=0):
    """n turns of cord round something at (x, y); axis 0 = the wrapped thing runs sideways."""
    for i in range(n):
        o = (i - (n - 1) / 2) * w; t = np.linspace(0, TAU, 13); c, s = np.cos(t) * r, np.sin(t) * r; e = o + tilt * np.cos(t)
        twist(st, np.stack([x + e, y + c, z + s] if axis == 0 else [x + c, y + e, z + s], -1), w * 0.56, 3, 1.2, n=6, phase=i)


def ring(st, x, y, z, r, rx, ry, rz, w=0.13, mat=3):
    t, a = np.meshgrid(np.linspace(0, TAU, 150, dtype=F), np.linspace(0, TAU, 26, dtype=F), indexing="ij")
    c, s = np.cos(a), np.sin(a); ca, sa = np.sign(c) * abs(c) ** 0.8, np.sign(s) * abs(s) ** 0.8
    P = np.stack([np.cos(t) * (1 + w * 0.55 * ca), np.sin(t) * (1 + w * 0.55 * ca), w * 1.3 * sa], -1)
    st.surf((P * r) @ M.rot(rx, ry, rz).T + np.array([x, y, z], F), (1, 0.8, 0.45), mat)


def rose(st, x, y, z, size, tx=0.0, ty=0.0, n=30, open_=1.0, tint=(1, 1, 1)):
    """Garden rose: petals in the golden angle, upright and tight inside, laid back and rolled at the lip outside."""
    R = M.rot(tx, ty, rng.uniform(0, 6)); t, v = np.meshgrid(np.linspace(0, 1, 30, dtype=F), np.linspace(-1, 1, 31, dtype=F), indexing="ij")
    W0, IN = np.array([0.975, 0.962, 0.925], F) * np.array(tint, F), np.array([0.93, 0.85, 0.66], F)
    for i in range(n):
        k = ((i + 0.6) / n) ** 0.85; phi = i * 2.39996 + rng.uniform(-0.16, 0.16); th = (0.02 + 1.36 * k ** 1.15) * open_ + rng.uniform(-0.05, 0.05)
        ln = 0.40 + 0.42 * k + rng.uniform(-0.03, 0.03); al = (1.5 - 0.50 * k) * rng.uniform(0.92, 1.08); base = 0.05 + 0.12 * k
        lip = np.clip(t - 0.70, 0, 1) / 0.30; edge = 1 - 0.20 * np.abs(v) ** 2.4 + 0.012 * np.sin(v * 5 + i) * k
        curl = (0.20 + 1.25 * k ** 1.2) * lip ** 1.8 * (0.8 + 0.5 * np.sin(v * 2.2 + i) ** 2); ang = -0.35 * (1 - t) + th * (0.55 + 0.45 * t) + curl; ds = ln * edge / 29
        rho = base + np.cumsum(np.sin(ang) * ds, 0); h = np.cumsum(np.cos(ang) * ds, 0) - 0.26 * k + 0.03 * np.sin(v * 3.1 + i * 2) * t ** 2 * k
        spread = al * np.sin(np.pi * (0.16 + 0.46 * t)) * (1 - 0.18 * lip ** 2); az = phi + v * spread * np.clip(0.55 / (rho + 0.25), 0.5, 1.15)
        P = np.stack([rho * np.cos(az), rho * np.sin(az), h], -1)
        deep = (np.exp(-t / 0.33) * 0.75 + 0.24 * (1 - k))[..., None]; vein = 0.012 * np.sin(v * 46 + t * 3)[..., None] * t[..., None]
        st.surf((P * size) @ R.T + np.array([x, y, z], F), W0 * (1 - deep) + IN * deep + vein, 5, 1.5)


def leaf(st, x, y, z, ang, size, wide=0.30, roll=0.0, hue=0.0, pitch=0.0):
    t, v = np.meshgrid(np.linspace(0, 1, 36, dtype=F), np.linspace(-1, 1, 25, dtype=F), indexing="ij"); av = np.abs(v)
    w = wide * np.sin(np.pi * t ** 0.74).clip(0) ** 0.8 * (1 - 0.2 * t); vein = np.exp(-(v / 0.05) ** 2) + 0.5 * np.exp(-(((t * 8 - av * 1.5) % 1 - 0.5) / 0.1) ** 2) * (1 - av ** 3)
    saw = 1 + 0.035 * ((t * 17) % 1) * (av > 0.9)
    P = np.stack([t, v * w * saw, 0.16 * av * w / wide - 0.34 * t ** 2 + 0.2 * t + 0.02 * np.sin(t * 13 + v * 2) * av - 0.008 * vein], -1)
    A, B = np.array([0.20, 0.30, 0.17], F), np.array([0.43, 0.53, 0.33], F)
    c = A + (B - A) * np.clip(0.45 + 0.3 * v + 0.3 * t + hue, 0, 1)[..., None] + np.array([0.13, 0.13, 0.08], F) * vein[..., None]
    st.surf((P * size) @ (M.rot(0, 0, ang) @ M.rot(roll, pitch, 0)).T + np.array([x, y, z], F), c, 2)


def spray(st, pts, size, n, z=3.0):
    """Stem with rose leaves left and right."""
    p = st.tube([(a, b, z) for a, b in pts], [0.34, 0.16], (0.30, 0.36, 0.20), 2, 8)
    for i in range(n):
        q = (i + 1) / n; j = min(len(p) - 2, int(q * (len(p) - 1))); d = p[j + 1] - p[j]; a = np.arctan2(d[1], d[0]); s = 1 if i % 2 else -1
        leaf(st, *p[j][:2], z + 0.3 + rng.random() * 0.5, a + (s * rng.uniform(0.7, 1.05) if i < n - 1 else 0), size * (1.05 - 0.35 * q) * rng.uniform(0.9, 1.1), rng.uniform(0.27, 0.34), s * rng.uniform(0, 0.5), rng.uniform(-0.15, 0.15))


def bud(st, x, y, z, ang, size):
    """A half-open rose turned away, with two sepals."""
    for s in (-0.5, 0.45): leaf(st, x, y, z - 0.4, ang + s, size * 1.15, 0.26, s, 0.1)
    rose(st, x, y, z + 0.5, size * 1.15, -np.sin(ang) * 0.45, np.cos(ang) * 0.45, 17, 0.72)


def fringe(st):
    """Cotton cords looped over the lower rim, knotted once and hanging off the card."""
    xs = np.linspace(21, 79, 21)
    for i, x in enumerate(xs):
        y = CY + RY * rim((x - CX) / RX); wrap(st, x, y, 2.25, 2, 1.0)
        for s in (-1, 1):
            e = rng.uniform(-0.5, 0.5); yk = y + 7.5 + 1.2 * np.cos((x - 50) / 9)
            twist(st, [(x + s * 0.5, y + 1.6, 2.6), (x + s * 0.75, y + 5, 1.6), (x + s * 0.35, yk, 1.5), (x + s * 0.7 + e * 0.4, yk + 6, 1.0), (x + s * 0.85 + e, 206, 0.9)], 0.62, 3, 1.9, phase=i * 1.7 + s, n=10)
        wrap(st, x, yk, 1.15, 3, 0.95, 0.15, 1.5, 1)


def tie(st):
    """The cord across the hoop, its knot, the two rings in it and the two tails."""
    y = 71.0; xl, xr = CX - RX * rim((y - CY) / RY), CX + RX * rim((y - CY) / RY)
    for x in (xl, xr): wrap(st, x, y, 2.35, 4, 1.15, 0.0, 2.6, 1)
    twist(st, [(xl, y, 3.6), (30, y + 0.7, 2.8), (47, y + 1.4, 3.0)], 0.78, 3, 2.1); twist(st, [(53, y + 1.4, 3.0), (70, y + 0.7, 2.8), (xr, y, 3.6)], 0.78, 3, 2.1, phase=1)
    ring(st, 46.2, y + 8.2, 2.9, 5.5, 0.18, -0.42, 0.1); ring(st, 53.6, y + 8.7, 3.3, 5.0, -0.12, 0.50, -0.1, 0.12, 6)
    k = y + 1.5 # the knot: a loop over, a loop under, the rings sit in the lower loop
    twist(st, [(45.5, k - 0.2, 3.2), (48, k - 2.0, 4.6), (51.5, k - 1.4, 5.2), (53.0, k + 1.6, 4.9), (50.5, k + 3.6, 4.6), (47.6, k + 2.4, 4.6), (47.6, k - 0.2, 5.3), (50.4, k - 1.9, 5.9), (54.4, k - 0.4, 3.4)], 0.92, 3, 2.1)
    twist(st, [(48.3, k + 1.4, 5.0), (50.2, k - 0.2, 6.5), (52.4, k + 0.9, 5.6)], 0.95, 3, 2.1, phase=1)
    twist(st, [(48.6, k - 1.2, 4.0), (45.0, k - 4.8, 4.4), (40.2, k - 5.6, 3.6), (37.0, k - 3.4, 2.6)], 0.74, 3, 2.0); twist(st, [(51.6, k - 1.2, 4.0), (55.6, k - 4.4, 4.5), (60.4, k - 5.6, 3.6), (63.8, k - 4.0, 2.6)], 0.74, 3, 2.0, phase=2)
    for x0, s in ((37.0, -1), (63.8, 1)): # frayed ends
        y0 = k - 3.4 if s < 0 else k - 4.0
        for _ in range(16):
            a = rng.normal(0.75, 0.3); l = rng.uniform(1.6, 2.9); q = np.array([s * np.cos(a), np.sin(a)]); st.tube([(x0, y0, 2.6), (x0 + q[0] * l * 0.5, y0 + q[1] * l * 0.4, 2.5), (x0 + q[0] * l, y0 + q[1] * l, 1.6)], [0.16, 0.10, 0.05], COTTON, 1, 6, 5)


def hang(st):
    """Loop at the top: the hoop hangs from a cord that runs off the card."""
    wrap(st, 50, CY - RY, 2.4, 5, 1.15); twist(st, [(48.8, 11, 3.6), (48.6, 6, 2.6), (49.2, 1, 2.2), (49, -4, 2)], 0.74, 3, 2.1); twist(st, [(51.2, 11, 3.6), (51.4, 6, 2.6), (50.8, 1, 2.2), (51, -4, 2)], 0.74, 3, 2.1, phase=2); wrap(st, 50, 5.6, 1.7, 3, 1.2, 0.2, 2.6, 1)


def roses(st):
    # lower left, heavy; the rim runs through it
    spray(st, [(16, 158), (7, 148), (3.5, 137), (4.5, 126)], 9.5, 8); spray(st, [(34, 180), (46, 182), (57, 181), (66, 177)], 9.0, 8, 4.0); spray(st, [(12, 166), (3, 172), (-4, 180)], 11, 5); spray(st, [(20, 172), (22, 184), (18, 194)], 10.5, 6, 3.6); spray(st, [(33, 172), (40, 183), (47, 189)], 9, 5, 3.4)
    for a in [(10, 158, 2.6, 13), (35, 171, -0.5, 8), (4, 158, 3.6, 12), (30, 178, 1.0, 12), (10, 178, 2.2, 12)]: leaf(st, a[0], a[1], 3.6, a[2], a[3], 0.34)
    rose(st, 15.5, 171, 6.2, 17.5, -0.10, 0.10, 32); rose(st, 33, 181, 5.4, 13.0, 0.30, 0.30, 28); rose(st, 3.8, 155.5, 5.2, 12.0, -0.38, -0.25, 28, 0.94, (1, 0.985, 0.965)); rose(st, 5, 188, 5.0, 12.5, 0.42, -0.32, 28, 1.0, (1, 0.98, 0.95)); rose(st, 22.5, 193, 4.6, 9.5, 0.5, 0.05, 24, 0.9)
    bud(st, 47, 180, 5.2, 0.1, 5.4); bud(st, 4.0, 141, 4.6, -1.35, 5.2)
    # upper right, light
    spray(st, [(86, 36), (91, 46), (94, 57), (94.5, 66)], 8.5, 8); spray(st, [(86, 27), (79, 17), (70, 11.5)], 8.5, 7); spray(st, [(88, 30), (97, 25), (103, 18)], 10, 4)
    for a in [(88, 24, -1.2, 11), (92, 37, 0.2, 11), (83, 22, -1.6, 9)]: leaf(st, a[0], a[1], 3.6, a[2], a[3], 0.33)
    rose(st, 87.5, 33, 5.6, 14.0, -0.10, 0.18, 32); rose(st, 94.6, 48, 4.8, 9.6, 0.25, 0.4, 26, 0.95); bud(st, 79, 16, 4.6, -2.5, 4.8)


st = M.Stage(100, 200, PX); hoop(st); hang(st); fringe(st); tie(st); roses(st)
hit = st.z > -50; z = np.where(hit, st.z, 0).astype(F); st.z = None
sh = M.shadow(z, L, PX, 13, 34, 0.10); ao = M.occlusion(z, PX); del z
n, h = st.n, L + np.array([0, 0, 1], F); h /= np.linalg.norm(h); col = np.zeros_like(st.c); B = 256
for y in range(0, st.H, B): # lit in bands to keep memory low
    q = slice(y, y + B); N, C, m, S, A = n[q], st.c[q], st.m[q], sh[q], ao[q]; pet = m == 5; w0 = np.where(pet, 0.55, 0.32); wr = np.clip((N @ L + w0) / (1 + w0), 0, 1); sky = 0.5 - 0.5 * N[..., 1]; S = np.where(pet, 0.3 + 0.7 * S, S)
    warm, cool = np.array([1.0, 0.97, 0.90], F), np.array([0.80, 0.82, 0.76], F); A2 = A[..., None] ** np.where(pet, 0.8, 1.15)[..., None]
    c = C * (warm * (0.88 * wr * (0.16 + 0.84 * S))[..., None] + cool * (0.26 + 0.16 * sky + 0.20 * pet)[..., None] * A2)
    c += np.where(pet, 0.26, 0)[..., None] * (1 - A[..., None]) * np.array([0.9, 0.62, 0.34], F) # light inside the petals
    s = np.clip(N @ h, 0, 1); c += (np.where(m == 2, 0.20, np.where(pet, 0.03, 0.015)) * s ** 26 * S)[..., None]
    g = (m == 3) | (m == 6)
    if g.any():
        e = N[g]; rz = 2 * e[:, 2:] * e - np.array([0, 0, 1], F); u = -rz[:, 1] * 0.75 - rz[:, 0] * 0.5
        v = np.interp(u, [-1.2, -0.6, -0.25, 0.02, 0.28, 0.5, 0.78, 1.2], [0.34, 0.14, 0.40, 1.05, 0.36, 0.6, 1.3, 0.7]).astype(F)[:, None] * (0.6 + 0.4 * S[g][:, None]) * (0.55 + 0.45 * A[g][:, None])
        gold = np.where((m[g] == 3)[:, None], np.array([1.0, 0.76, 0.38], F), np.array([1.0, 0.80, 0.50], F)); c[g] = gold ** (1.8 - 0.9 * np.clip(v, 0, 1)) * v + np.clip(v - 0.9, 0, 1)
    col[q] = c
del st.n, st.c, n

H = W * 2
def down(a):
    a = a[..., None] if a.ndim == 2 else a; return np.stack([np.asarray(Image.fromarray(a[..., i].astype(F)).resize((W, H), Image.LANCZOS)) for i in range(a.shape[-1])], -1)
a = down(hit).clip(0, 1); c = down(np.where(hit[..., None], col, 0)).clip(0); sh, ao = down(np.where(hit, 1, sh)), down(np.where(hit, 1, ao)); del col, hit
# handloom: warp and weft of uneven yarn, quieter inside the hoop where the words are
yy, xx = np.meshgrid(np.linspace(0, 200, H, dtype=F), np.linspace(0, 100, W, dtype=F), indexing="ij"); N = 170
slub = lambda k: M.blur(rng.standard_normal((H, W)).astype(F), 1.0) if k else None
wob = M.noise((H, W), W * 0.2, rng, 2) * 0.05; u, v = xx * N / 100 + wob * 2, yy * N / 100 + wob * 2; iu, iv = np.floor(u).astype(int) % 400, np.floor(v).astype(int) % 400
tu, tv = rng.normal(0, 1, 400).astype(F), rng.normal(0, 1, 400).astype(F); over = (iu + iv) % 2; fu, fv = np.abs(u % 1 - 0.5) * 2, np.abs(v % 1 - 0.5) * 2
yarn = np.where(over == 1, 1 - 0.55 * fu ** 2 - 0.22 * fv ** 2, 1 - 0.55 * fv ** 2 - 0.22 * fu ** 2); tone = np.where(over == 1, tu[iu], tv[iv])
inn = np.clip(1.15 - np.hypot((xx - CX) / RX, (yy - CY) / RY), 0, 0.3) / 0.3; cloud = M.noise((H, W), W * 0.5, rng, 3)
MOSS = np.array([0.262, 0.302, 0.172], F); k = 1 - 0.55 * inn
sun = np.exp(-(((xx - 30) / 75) ** 2 + ((yy - 55) / 110) ** 2)); flat = MOSS * ((0.80 + 0.34 * sun + 0.02 * cloud) * (1 + k * (0.42 * (yarn - 0.72) + 0.045 * tone)))[..., None]
flat = flat * (1 + 0.05 * tone * k)[..., None] ** np.array([1.3, 1, 0.5], F); flat *= (0.36 + 0.64 * sh) * (0.45 + 0.55 * ao)
im = flat * (1 - a) + c
# loose cotton fibres along every cord
lay = Image.new("L", (W * 2, H * 2), 0); d = ImageDraw.Draw(lay); q = W * 2 / 100
for p, r in fuzz:
    ln = np.linalg.norm(np.diff(p[:, :2], axis=0), axis=1).sum()
    for _ in range(int(ln * (5.5 if r < 1.5 else 9))):
        j = rng.integers(len(p)); g = rng.uniform(0, TAU); o = p[j, :2] + np.array([np.cos(g), np.sin(g)]) * r * 0.85; b = g + rng.normal(0, 0.9); l = rng.uniform(0.3, 1.1); pts = []
        for s in range(6): pts.append(tuple(o * q)); o = o + np.array([np.cos(b), np.sin(b)]) * l / 5; b += rng.normal(0, 0.35)
        d.line(pts, fill=int(rng.uniform(40, 120)), width=1)
f = np.asarray(lay.resize((W, H), Image.LANCZOS)).astype(F)[..., None] / 255 * (0.3 + 0.7 * sh); f *= 1 - 0.85 * (a * (c[..., 1:2] < 0.45)); im = im * (1 - f) + COTTON * f
im = np.where(im > 0.84, 0.84 + 0.16 * np.tanh((im - 0.84) / 0.18), im); e = np.minimum(np.minimum(xx, 100 - xx), np.minimum(yy, 200 - yy)); im *= (1 - 0.22 * np.exp(-e / 9))[..., None]
os.makedirs(OUT, exist_ok=True); Image.fromarray((im * 255 + rng.random((H, W, 1)) * 1.5).clip(0, 255).astype(np.uint8)).save(OUT + "/card.webp", quality=80, method=6)
print(os.path.getsize(OUT + "/card.webp") // 1024, "KB")
