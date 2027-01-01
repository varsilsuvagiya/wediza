"""Art of the eCard "Chameli": biscuit-porcelain jasmine on a porcelain-blue plaque, a gold ring hung on one bud.
  python scripts/render/ecard/ec-chameli.py [width=1080] [oversample=2] [out dir]
Two pictures: ground.webp (plaque and the vine behind the big numeral), vine.webp (transparent: the vine in front)."""
import importlib.util, sys, os
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("mesh", os.path.join(here, "ec-chameli.mesh.py")); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
F = np.float32
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1080
SS = float(sys.argv[2]) if len(sys.argv) > 2 else 2
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, "../../../public/templates/ecard/ec-chameli")
PX = W / 100 * SS
rng = np.random.default_rng(5)
WHITE, IVORY, BUD = np.array([0.965, 0.962, 0.945], F), np.array([0.93, 0.90, 0.74], F), np.array([0.95, 0.90, 0.885], F)
LEAF, LEAF2, STEM = np.array([0.60, 0.725, 0.83], F), np.array([0.40, 0.56, 0.72], F), np.array([0.66, 0.765, 0.84], F)
BLUE = np.array([0.262, 0.418, 0.622], F)
L = np.array([-0.52, -0.62, 0.72], F); L /= np.linalg.norm(L)


def place(P, R, at, size):
    return (P * size) @ R.T + np.asarray(at, F)


def petal(wide, cup, curl, wob, twist, a=30, b=19):
    t, v = np.meshgrid(np.linspace(0, 1, a, dtype=F), np.linspace(-1, 1, b, dtype=F), indexing="ij")
    w = wide * np.sin(np.pi * np.clip(0.07 + 0.93 * t, 0, 1) ** 1.22).clip(0) ** 0.78 * (1 - 0.14 * t) + 0.03 * (1 - t)
    r = 0.07 + 0.93 * t
    z = 0.30 * np.sin(np.minimum(t * 1.7, 1.57)) - curl * t**2.4 + cup * v**2 * np.sin(np.pi * t**0.8) + wob * np.sin(t * 8 + v * 2.2) * abs(v) ** 1.5 * t
    z -= 0.035 * np.exp(-(v / 0.13) ** 2) * (1 - t) ** 0.5
    return np.stack([r, v * w + twist * t**2 * 0.25, z + twist * v * 0.22 * t], -1), t, v


def blossom(st, x, y, z, size, tx=0.0, ty=0.0, spin=None, open_=1.0):
    """Five-petalled jasmine. tx, ty: how far it turns away from the viewer."""
    spin = rng.uniform(0, 6.28) if spin is None else spin; R0 = M.rot(tx, ty, 0)
    for i in range(5):
        P, t, v = petal(rng.uniform(0.275, 0.33), rng.uniform(0.02, 0.12), rng.uniform(0.16, 0.42), rng.uniform(0.015, 0.045), rng.uniform(0.35, 0.6))
        P[..., 0] *= rng.uniform(0.93, 1.05)
        lift = M.rot(0, -(1 - open_) * 1.15 + rng.uniform(-0.08, 0.05), 0)
        P = P @ lift.T; R = R0 @ M.rot(0, 0, spin + i * 1.2566 + rng.uniform(-0.07, 0.07))
        k = np.exp(-t / 0.12)[..., None] * 0.7; vein = (0.03 * np.exp(-((v * 5) % 2 - 1) ** 2 * 9) * t * (1 - t))[..., None] * 2
        st.surf(place(P, R, (x, y, z + i * 0.012 * size), size), WHITE * (1 - k) + IVORY * k - vein, 1)
    a, r = np.meshgrid(np.linspace(0, 6.283, 20, dtype=F), np.linspace(0, 1, 7, dtype=F), indexing="ij") # throat and the two anthers
    st.surf(place(np.stack([np.cos(a) * r * 0.10, np.sin(a) * r * 0.10, 0.02 + 0.10 * r**2], -1), R0, (x, y, z), size), IVORY * np.array([0.98, 0.95, 0.70], F), 1)
    for s in (-1, 1):
        q = np.array([[s * 0.022, 0, 0.05], [s * 0.03, 0.01, 0.16], [s * 0.022, 0.0, 0.22]], F)
        st.tube(place(q, R0, (x, y, z), size), np.array([0.022, 0.034, 0.012]) * size, np.array([0.93, 0.83, 0.52], F), 1, 7, 5)


def bud(st, a, b, r, z, col=BUD):
    """Closed bud from calyx a to tip b: thin tube, then a twisted spindle."""
    a, b = np.array([*a, z], F), np.array([*b, z + 0.5], F); d = b - a; n = np.linalg.norm(d); d /= n
    u = np.cross(d, [0, 0, 1]); u /= np.linalg.norm(u); w = np.cross(d, u); t, th = np.meshgrid(np.linspace(0, 1, 46, dtype=F), np.linspace(0, 6.283, 36, dtype=F), indexing="ij")
    R = r * np.where(t < 0.42, 0.34 + 0.12 * t, 0.39 + 0.61 * np.sin(np.pi * np.clip((t - 0.42) / 0.58, 0, 1) ** 0.72).clip(0) ** 0.9) * np.clip((1 - t) * 9, 0.02, 1) ** 0.5
    tw = th + t * 2.6; R = R * (1 + 0.085 * np.abs(np.cos(tw * 1.5)) * (t > 0.42) - 0.04)
    bend = 0.05 * n * np.sin(np.pi * t)[..., None] * u
    P = a + d * (t * n)[..., None] + bend + R[..., None] * (np.cos(th)[..., None] * u + np.sin(th)[..., None] * w)
    k = np.clip(1 - np.abs(t - 0.5) * 2.4, 0, 1)[..., None] * 0.35; st.surf(P, col * (1 - k) + np.array([0.90, 0.80, 0.80], F) * k, 1)
    for s in np.linspace(0, 6.28, 5, endpoint=False): # calyx teeth
        e = np.cos(s) * u + np.sin(s) * w; st.tube([a - d * 0.1 * r, a + d * 0.5 * r + e * r * 0.42, a + d * 1.25 * r + e * r * 0.62], [0.16 * r, 0.14 * r, 0.03 * r], LEAF, 2, 6, 5)


def leaflet(st, x, y, z, ang, size, wide=0.25, tip=0.0, roll=0.0):
    t, v = np.meshgrid(np.linspace(0, 1, 34, dtype=F), np.linspace(-1, 1, 23, dtype=F), indexing="ij")
    w = wide * np.sin(np.pi * t**0.82).clip(0) ** 0.85 * (1 - 0.25 * t); av = np.abs(v)
    vein = np.exp(-(v / 0.055) ** 2) + 0.55 * np.exp(-(((t * 7.5 - av * 1.25) % 1 - 0.5) / 0.10) ** 2) * (1 - av**3)
    P = np.stack([t, v * w, 0.13 * av * w / wide - 0.30 * t**2 * (1 + tip) + 0.14 * t + 0.014 * np.sin(t * 15 + v * 2) * av + 0.006 * vein], -1)
    c = LEAF2 + (LEAF - LEAF2) * np.clip(0.50 + 0.25 * v + 0.35 * t, 0, 1)[..., None] + 0.11 * vein[..., None]
    st.surf(place(P, M.rot(0, 0, ang) @ M.rot(roll, 0, 0), (x, y, z), size), c, 2)


def leaf(st, x, y, ang, size, z=0.5, pairs=3, bend=0.3):
    """Pinnate leaf of chameli: pairs of leaflets and a longer one at the end."""
    n = pairs * 2 + 1; s = np.linspace(0, 1, 9); A = ang + bend * s; P = np.cumsum(np.stack([np.cos(A), np.sin(A), 0 * s], -1), 0) * size / 9; P = P - P[0] + [x, y, z + 0.3]
    st.tube(P, [0.20, 0.08], STEM, 2, 7, 5)
    for i in range(pairs):
        q = (i + 1) / (pairs + 0.55); j = q * 8; p = P[int(j)] + (P[min(8, int(j) + 1)] - P[int(j)]) * (j % 1); a = ang + bend * q
        for sd in (-1, 1): leaflet(st, p[0], p[1], z + 0.15 + 0.1 * rng.random(), a + sd * rng.uniform(0.82, 1.0) * (1 - 0.18 * q), size * (0.40 + 0.10 * np.sin(q * 2.6)) * rng.uniform(0.93, 1.06), 0.235, rng.uniform(-0.3, 0.5), sd * rng.uniform(0.0, 0.4))
    leaflet(st, *P[-1][:2], z + 0.3, ang + bend * 1.1, size * 0.60, 0.215, 0.2, rng.uniform(-0.25, 0.25))


def ring(st, x, y, z, r):
    t, a = np.meshgrid(np.linspace(0, 6.2832, 120, dtype=F), np.linspace(0, 6.2832, 22, dtype=F), indexing="ij"); w = 0.125
    P = np.stack([np.cos(t) * (1 + w * 0.62 * np.cos(a)), np.sin(t) * (1 + w * 0.62 * np.cos(a)), w * 1.25 * np.sin(a)], -1); R = M.rot(0.10, 0.52, 0.10)
    st.surf(place(P, R, (x, y, z), r), (1, 0.8, 0.45), 3)
    for i in range(4): # claws and the cut stone below
        b = i * 1.571 + 0.785; q = np.array([[0.10 * np.cos(b), 1.04, 0.10 * np.sin(b)], [0.22 * np.cos(b), 1.22, 0.22 * np.sin(b)], [0.25 * np.cos(b), 1.36, 0.25 * np.sin(b)]]); st.tube(place(q, R, (x, y, z), r), [0.05 * r, 0.04 * r, 0.05 * r], (1, 0.8, 0.45), 3, 7, 5)
    rows = [(0.0, 1.10), (0.27, 1.33), (0.25, 1.38), (0.14, 1.46), (0.0, 1.465)]; n = 8
    for k in range(4):
        for i in range(n):
            b0, b1 = (i + 0.5 * (k % 2)) * 6.2832 / n, (i + 1 + 0.5 * (k % 2)) * 6.2832 / n; pt = lambda rr, b: [rr[0] * np.cos(b), rr[1], rr[0] * np.sin(b)]
            G = np.array([[pt(rows[k], b0), pt(rows[k], b1)], [pt(rows[k + 1], b0), pt(rows[k + 1], b1)]], F); g = rng.choice([0.45, 0.68, 0.86, 1.0]); st.surf(place(G, R, (x, y, z), r), (0.90 * g, 0.96 * g, 1.0 * g), 4)


def stem(st, pts, r): return st.tube(pts, r, STEM, 2, 9)


# ---- composition: the vine climbs behind the numeral at the top and comes forward across its foot ------------------
def back(st):
    stem(st, [(103, 76, 1), (92, 66, 1.2), (88, 50, 1.4), (82, 36, 1.3), (68, 28, 1.2), (52, 28.5, 1), (40, 33, 0.9)], [0.75, 0.62, 0.5, 0.25])
    stem(st, [(62, 27.6, 1), (55, 26, 1), (47, 26.6, 1)], [0.25, 0.12])
    for a in [(90, 56, 0.35, 15), (88, 50, -2.75, 15), (84, 39, 0.1, 16), (83, 38, -0.75, 12), (72, 29.5, 1.9, 15), (57, 28, 2.1, 13), (41, 32.5, 2.6, 13), (93, 67, 2.7, 14)]: leaf(st, *a, 0.4)
    bud(st, (41, 32.6), (32.5, 35.5), 1.25, 1.4); bud(st, (47.5, 26.6), (39.5, 25.8), 1.05, 1.3); bud(st, (69, 28.3), (76.5, 24.6), 1.1, 1.3); bud(st, (56, 26), (48.5, 31), 0.95, 1.5); bud(st, (82, 35.5), (75.5, 42), 1.1, 1.8)
    for b in [(86, 41.5, 3.2, 8.4, 0.35, 0.25), (93.5, 53, 2.8, 7.2, -0.2, 0.55), (76, 31.5, 2.9, 7.0, 0.5, -0.2), (64.5, 28.5, 2.4, 5.6, 0.55, 0.3), (92.5, 38.5, 2.4, 6.2, 0.45, 0.5), (84, 50.5, 3.0, 5.4, -0.45, -0.3), (80.5, 38.5, 2.5, 5.2, -0.3, 0.3)]: blossom(st, *b)
    blossom(st, 52, 29.5, 2.2, 4.6, 0.75, -0.3, open_=0.62)


def front(st):
    stem(st, [(-3, 97, 1), (8, 89, 1.3), (22, 84.5, 1.6), (38, 85.5, 1.7), (54, 88, 1.5), (67, 86, 1.3), (78, 79, 1.1)], [0.85, 0.7, 0.5, 0.2])
    stem(st, [(10, 88, 1.2), (8, 76, 1.5), (12.5, 64, 1.5), (11, 55, 1.2)], [0.5, 0.35, 0.16]); stem(st, [(40, 85.6, 1.7), (45, 91.5, 2), (52.5, 94.6, 2.2)], [0.36, 0.24])
    stem(st, [(56, 88, 1.5), (64, 92.5, 1.5), (74, 93, 1.4)], [0.3, 0.14])
    for a in [(5, 91, -2.1, 14), (12, 87, 1.15, 15), (9, 77, -2.8, 13), (11.5, 66, -0.5, 13), (24, 84.5, 1.25, 15), (33, 85, -1.0, 13), (47, 86.5, -0.75, 13), (60, 87.5, -1.2, 11), (71, 83.5, 0.5, 13), (66, 92.7, 0.75, 12), (2, 95, 0.9, 13)]: leaf(st, *a, 0.5)
    bud(st, (11, 56), (14, 46.5), 1.2, 1.7); bud(st, (77.6, 79.4), (85.5, 74.5), 1.2, 1.6); bud(st, (73.5, 93), (81.5, 91), 1.1, 1.5); bud(st, (35, 85), (41.5, 77.5), 1.2, 2.2)
    bud(st, (52.3, 94.5), (62, 99.5 - 6.3), 1.55, 2.4); ring(st, 57.6, 99.5, 2.6, 4.5)
    for b in [(13.5, 84, 4.0, 10.2, 0.2, -0.22), (27.5, 87.5, 3.6, 8.2, -0.4, 0.15), (9.5, 70, 3.2, 7.2, 0.15, -0.5), (4, 95, 2.8, 6.8, -0.5, -0.4), (39.5, 85.5, 2.9, 6.2, 0.3, 0.45), (67, 85.5, 2.8, 6.0, 0.35, 0.35), (21, 75.5, 2.8, 6.4, 0.5, 0.1), (18.5, 95, 3.0, 6.6, -0.55, -0.1), (33.5, 93, 2.6, 5.2, -0.65, 0.3), (74.5, 81.5, 2.4, 5.0, 0.3, 0.55)]: blossom(st, *b)
    blossom(st, 13, 59.5, 2.5, 4.6, 0.7, 0.3, open_=0.6); blossom(st, 52.5, 86.5, 2.4, 4.4, 0.75, 0.2, open_=0.66)


def light(st, ground, glow):
    """Colour and shadow of the finished buffers. ground: height of the plaque under the shapes."""
    hit = st.z > -50; z = np.where(hit, st.z, ground); sh = M.shadow(z, L, PX, 12); ao = M.occlusion(z, PX)
    n = st.n; nl = (n @ L); wrap = np.clip((nl + 0.28) / 1.28, 0, 1); sky = 0.5 - 0.5 * n[..., 1]
    lit = (0.15 + 0.85 * sh)[..., None]; warm, cool = np.array([1.0, 0.975, 0.93], F), np.array([0.60, 0.74, 0.96], F)
    col = st.c * (warm * (0.86 * wrap)[..., None] * lit + cool * ((0.30 + 0.20 * sky + 0.20 * (st.m == 1)) * ao)[..., None] + np.array([0.20, 0.25, 0.34], F) * (1 - ao)[..., None] * 0.35)
    h = L + np.array([0, 0, 1], F); h /= np.linalg.norm(h); s = np.clip(n @ h, 0, 1); gloss = np.where(st.m == 2, 0.16, 0.10) * s**38 * sh; col += gloss[..., None]
    g = st.m == 3 # polished gold: bands of a studio mirrored in the metal
    if g.any():
        e = n[g]; rz = 2 * e[:, 2:] * e - np.array([0, 0, 1], F); u = -rz[:, 1] * 0.75 - rz[:, 0] * 0.5
        v = np.interp(u, [-1.2, -0.55, -0.2, 0.05, 0.3, 0.55, 0.8, 1.2], [0.30, 0.16, 0.42, 0.95, 0.40, 0.62, 1.25, 0.7]).astype(F)[:, None] * (0.62 + 0.38 * sh[g][:, None]); gold = np.array([1.0, 0.765, 0.40], F)
        col[g] = gold ** (1.7 - 0.9 * np.clip(v, 0, 1)) * v + np.clip(v - 0.9, 0, 1) * 0.9
    d = st.m == 4; col[d] = st.c[d] ** 1.5 + np.clip(s[d] ** 20, 0, 1)[:, None] * 0.4
    return col, hit, sh, ao


def down(a):
    im = [Image.fromarray(a[..., i].astype(F)) for i in range(a.shape[-1])]; return np.stack([np.asarray(i.resize((W, int(round(a.shape[0] / SS))), Image.LANCZOS)) for i in im], -1)


def tone(c): c = np.clip(c, 0, None); return np.clip(np.where(c > 0.86, 0.86 + 0.14 * np.tanh((c - 0.86) / 0.16), c), 0, 1)


TOP = 112 # the vines live in the upper part of the card
st = M.Stage(100, TOP, PX); back(st); col, hit, sh, ao = light(st, 0.0, 1)
# plaque: unglazed blue porcelain, uneven slip, fine speckle, a raised white line round the edge
H = W * 2; yy, xx = np.meshgrid(np.linspace(0, 200, H, dtype=F), np.linspace(0, 100, W, dtype=F), indexing="ij")
e = np.minimum(np.minimum(xx, 100 - xx), np.minimum(yy, 200 - yy)); cloud = M.noise((H, W), W * 0.45, rng, 3); tooth = M.blur(rng.standard_normal((H, W)).astype(F), W / 1080 * 0.9) * 1.6
rx, ry = np.clip(abs(xx - 50) - 39.8, 0, 9), np.clip(abs(yy - 100) - 89.8, 0, 9); q = np.hypot(rx, ry); dist = np.where((abs(xx - 50) > 39.8) & (abs(yy - 100) > 89.8), q, np.maximum(abs(xx - 50) - 39.8, abs(yy - 100) - 89.8)) - 6.6
bead = 0.34 * np.sqrt(np.clip(1 - (dist / 0.30) ** 2, 0, 1)) + 0.12 * np.sqrt(np.clip(1 - ((dist + 1.15) / 0.13) ** 2, 0, 1)); h = bead + tooth * 0.006 + cloud * 0.02
gy, gx = np.gradient(h, 100 / W); nz = 1 / np.sqrt(1 + gx**2 + gy**2); nl = (-gx * L[0] - gy * L[1] + L[2]) * nz / L[2]
sun = np.exp(-(((xx - 26) / 70) ** 2 + ((yy - 40) / 105) ** 2)); base = BLUE * (0.86 + 0.24 * sun + cloud * 0.022)[..., None] * (1 - 0.20 * np.exp(-e / 7))[..., None]
ink = np.clip(bead / 0.11, 0, 1)[..., None]; base = base * (1 - ink) + np.array([0.86, 0.90, 0.94], F) * ink; flat = base * (0.45 + 0.55 * np.clip(nl, 0, 1.7))[..., None]
flat *= 1 - 0.3 * np.clip(M.shift(M.blur(bead, W / 220), W / 200, W / 240) * 3 - ink[..., 0], 0, 1)[..., None]
def over(flat, col, hit, sh, ao):
    a = down(hit[..., None].astype(F))[..., 0:1].clip(0, 1); c = down(np.where(hit[..., None], col, 0)); s = down(np.stack([sh, ao], -1)); n = a.shape[0]
    k = (0.44 + 0.56 * s[..., :1]) * (0.35 + 0.65 * s[..., 1:]); tint = k ** np.array([1.15, 1.0, 0.82], F); return a, c, tint, n
a, c, tint, n = over(flat, col, hit, sh, ao); flat[:n] = flat[:n] * tint * (1 - a) + np.clip(c, 0, None)
os.makedirs(OUT, exist_ok=True); Image.fromarray((tone(flat) * 255 + rng.random((H, W, 1)) * 0.9).clip(0, 255).astype(np.uint8)).save(OUT + "/ground.webp", quality=86, method=6)
del st, col, hit, sh, ao
st = M.Stage(100, TOP, PX); front(st); col, hit, sh, ao = light(st, 0.0, 1); a, c, tint, n = over(flat, col, hit, sh, ao)
# transparent layer: shapes at full strength, their shadow as a dark blue veil
dark = (1 - tint[..., 1:2]).clip(0, 1); dark[dark < 0.015] = 0; A = a + dark * (1 - a); rgb = (np.clip(c, 0, None) + np.array([0.055, 0.10, 0.215], F) * dark * (1 - a)) / np.maximum(A, 1e-4)
Image.fromarray((np.concatenate([tone(rgb), A], -1) * 255 + 0.5).clip(0, 255).astype(np.uint8), "RGBA").save(OUT + "/vine.webp", quality=86, alpha_quality=88, method=6)
print({f: os.path.getsize(OUT + "/" + f) // 1024 for f in ("ground.webp", "vine.webp")}, "KB")
