"""Lal Ishq: crimson velvet, a wide blush satin ribbon, one red rose tucked under it and a blank wax seal (the card
sets the initials). numpy + PIL on the CPU, no GPU. python scripts/render/ecard/ec-lal-ishq.py [width=1080] [out]
The cloth, ribbon and seal are height fields, the rose is a parametric surface; all share one depth picture, so
light, cast shadow and occlusion come from the same place (upper left). Units: cqw, z towards the viewer."""
import importlib.util, os, sys
import numpy as np
from PIL import Image

spec = importlib.util.spec_from_file_location("mesh", os.path.join(os.path.dirname(os.path.abspath(__file__)), "ec-chameli.mesh.py"))
M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M); F = np.float32
W0 = int(sys.argv[1]) if len(sys.argv) > 1 else 1080; W = W0 * 3 // 2             # drawn at 1.5x
OUT = sys.argv[2] if len(sys.argv) > 2 else "public/templates/ecard/ec-lal-ishq/scene.webp"
K = W / 100; S = M.Stage(100, 200, K); H = S.H; rng = np.random.default_rng(2152)
Y, X = np.mgrid[0:H, 0:W].astype(F) / K
L = np.array([-0.52, -0.6, 0.61], F); L /= np.linalg.norm(L)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
nz = lambda size, seed, o=3: M.noise((H, W), size * K, np.random.default_rng(seed), o)
VELVET, SATIN, WAX, ROSE, GREEN = 0, 1, 2, 3, 4
T0, T1 = 79.0, 124.0                                            # ribbon edges


def normals(z):
    gy, gx = np.gradient(z * K); n = np.stack([-gx, -gy, np.ones_like(z)], -1); return n / np.linalg.norm(n, axis=-1, keepdims=True)


# ---- cloth: folds gather at the ribbon and loosen away from it
w1, w2 = nz(40, 1, 2), nz(16, 2, 2)
d = np.where(Y < (T0 + T1) / 2, T0 - Y, Y - T1); far = ss(-4, 46, d)
pinch = np.exp(-np.clip(d, 0, 99) / 15)
u = X + (X - 20) * 0.35 * far * np.where(Y < 100, 1, 0.6) + 9 * w1 * far + np.where(Y < 100, 0.16, -0.12) * d
ridge = lambda t: (1 - np.abs(np.sin(np.pi * t))) ** 1.6
zv = 2.6 * ridge(u / 31 + 0.1) * (0.35 + 0.65 * pinch) + 1.3 * ridge(u / 9.5 + 0.4 + 0.2 * w1) * pinch + 1.0 * w1 + 0.5 * w2
zv = M.blur(zv, 0.65 * K) - 3.2 * np.exp(-np.clip(d, 0, 99) / 2.2)
S.z[:] = zv; S.n[:] = normals(zv); S.m[:] = VELVET

# ---- stem, leaves, rose
AX = (29.0, 50.0)
R = M.rot(0.62, 0.0, 0.0) @ M.rot(0, -0.2, 0)                     # the bloom looks up and a little left
top = np.array([AX[0], AX[1], 7.0], F)


def rose(C, k, turns=11.5):
    """Nylander's rose surface, one sheet wound round the axis; petals get their own size, ruffle and curl."""
    per = 2 * np.pi / 3.6; n = int((turns + 1) * 2 * np.pi / per); r = np.random.default_rng(5)
    for q in range(-3, n - 3):
        for half in range(2):
            th = np.linspace((q + half * 0.5) * per, (q + half * 0.5 + 0.5) * per, 46, dtype=F)[:, None]; x = 1 - (1 - np.linspace(0, 1, 60, dtype=F)[None, :]) ** 1.7
            f = np.clip(1 - (th + 2 * np.pi) / (12 * np.pi), 0, 1)              # 0 heart, 1 outermost
            phi = np.pi / 2 * np.exp(-np.maximum(th, -2 * np.pi) / (8.2 * np.pi))
            e = np.mod(3.6 * th, 2 * np.pi) / np.pi; e = np.where((half == 1) & (e < 0.5), 2.0, e)
            Xe = 1 - 0.5 * (1.25 * (1 - e) ** 2 - 0.25) ** 2
            p = r.uniform(-1, 1, 4) if half == 0 else p
            ruff = 1 + 0.07 * f * np.exp(-((e - 1) / 0.2) ** 2) * x**4 + 0.05 * p[0] * f + 0.03 * f * np.sin(e * np.pi * (3 + p[1]) + 4 * p[2]) * x**3
            y = 1.95653 * x**2 * (1.27689 * x - 1) ** 2 * np.sin(phi) * (1 + 0.55 * f)
            rad = Xe * ruff * (x * np.sin(phi) + y * np.cos(phi)); zz = Xe * (x * np.cos(phi) - y * np.sin(phi))
            zz = zz - 0.16 * f * f * np.clip(x - 0.78, 0, 1) ** 1.4 * 6 * (1 + 0.5 * p[3]) + 0.018 * f * np.sin(e * np.pi * 4 + p[1] * 5) * x**2
            P = np.stack([rad * np.sin(th), rad * np.cos(th), zz + 0 * th], -1) * k @ R.T + C
            lip = np.exp(-((1 - x) / 0.028)) * 0.6 + 0.3 * ss(0.84, 1, x)
            a = np.array([0.155, 0.001, 0.010], F); b = np.array([0.50, 0.005, 0.017], F); c = np.array([0.84, 0.035, 0.05], F)
            t = (ss(0.66, 1.03, x) * (0.72 + 0.28 * np.sin(e * np.pi / 2)))[..., None] * np.ones((46, 1, 1), F); g = (lip * np.ones((46, 1), F))[..., None]
            vein = 1 + 0.045 * np.sin(e * 70 + 5 * x + 2 * np.sin(e * 9))[..., None] + 0.05 * np.sin(e * 11 + p[2] * 9)[..., None]
            S.surf(P, ((a * (1 - t) + b * t) * (1 - g) + c * g) * vein, ROSE, 2.0)


def leaf(base, yaw, pitch, roll, Ln, B, seed):
    """Rose leaflet: serrated, folded along the midrib, arched."""
    v = np.linspace(0, 1, 90, dtype=F)[:, None]; q = np.linspace(-1, 1, 41, dtype=F)[None, :]
    saw = (v * 15) % 1; w = B * np.clip(np.sin(np.pi * v**0.8), 0, 1) ** 0.85 * (1 - 0.25 * v) * (1 - 0.1 * saw * (np.abs(q) > 0.0)) + 0.02
    side = np.abs(q); bump = 0.10 * np.cos((v * 8 - side * 1.7) * 2 * np.pi) * side * (1 - side * 0.5) * (B / 5)
    P = np.stack([q * w, -v * Ln + 0.07 * Ln * side**2, 0.28 * w * side**1.5 - 0.22 * Ln * v**2 + bump + 0.25 * np.sin(v * 5 + seed) * q], -1)
    P = P @ M.rot(pitch, roll, yaw).T + np.asarray(base, F)
    vein = np.maximum(np.exp(-(q / 0.045) ** 2) * np.ones_like(v), 0.6 * np.exp(-((((v * 8 - side * 1.7) % 1) - 0.5) / 0.1) ** 2) * (side > 0.04))[..., None]
    c0 = np.array([0.032, 0.09, 0.034], F) * (1 + 0.35 * np.sin(v * 3 + q + seed))[..., None]; edge = ss(0.86, 1, side)[..., None] * np.ones((90, 1, 1), F)
    S.surf(P, c0 * (1 - 0.45 * vein) + vein * np.array([0.09, 0.15, 0.06], F) * 0.9 + edge * np.array([0.10, 0.0, 0.01], F), GREEN, 1.2)


stem = S.tube([(26, 55, 2), (24.5, 68, 2.6), (22, 84, 1.6), (19, 104, 1.6), (17, 122, 1.6), (15.5, 142, 2.4), (12.5, 163, 2.6), (7, 181, 2.2), (-2, 204, 2)], (1.1, 0.95, 1.0, 1.2), (0.04, 0.085, 0.03), GREEN, 24)
for i, sd in ((56, 1), (67, -1)):                              # thorns
    b = stem[i]; t = np.linspace(0, 1, 12, dtype=F); S.tube([b, b + [sd * 1.5, -0.3, 0.4], b + [sd * 2.9, -1.3, 0.2]], (0.75, 0.36, 0.05), (0.3, 0.09, 0.05), GREEN)


def compound(at, yaw, n, size, seed):
    """A rose leaf: three to five leaflets on one stalk."""
    d2 = np.array([np.sin(yaw), -np.cos(yaw), 0.12]); at = np.asarray(at, float); p = [at + d2 * size * k for k in (0, 0.75, 1.45)]
    S.tube([p[0] - d2 * 0.5, p[1] + [0, 0, 0.5], p[2]], (0.5, 0.36), (0.09, 0.13, 0.05), GREEN)
    for k in range(1, n):
        for sd in (-1, 1): leaf(p[k] - d2 * 0.6 * size * (k == 2), yaw + sd * 1.15, 0.15 * sd, 0.25 * sd, size * 1.05, size * 0.33, seed + k * 3 + sd)
    leaf(p[2], yaw, 0.1, 0.1, size * 1.3, size * 0.42, seed)


compound(stem[74], 1.9, 2, 10.5, 1); compound(stem[60], -2.3, 2, 10, 4)
compound((33, 64, 2.5), 2.15, 2, 12.0, 7); compound((24, 64, 2.5), -2.25, 2, 10.0, 8)
for k in range(5):                                            # sepals
    leaf(top + [0, 7, -4], 2.1 + k * 0.5, 0.2, 0, 13, 1.7, k)
rose(top, 27.0)

# ---- ribbon: pulled tight across everything but the bloom
e0, e1 = T0 + 0.5 * np.sin(X * 0.09 + 1) + 0.25 * np.sin(X * 0.31), T1 + 0.5 * np.sin(X * 0.08 + 2.4) + 0.2 * np.sin(X * 0.27)
v = (Y - e0) / (e1 - e0); tight = np.exp(-((X - 19.5 + (Y - 100) * 0.13) / 5) ** 2)
fold = 0.9 * np.exp(-((v - 0.1 - 0.02 * np.sin(X * 0.06)) / 0.045) ** 2) + 0.7 * np.exp(-((v - 0.915 + 0.03 * np.sin(X * 0.05 + 1)) / 0.05) ** 2)
long = M.noise((H, max(8, W // 14)), 2.0 * K, np.random.default_rng(9), 2); long = np.asarray(Image.fromarray(long).resize((W, H), Image.BICUBIC), F)
sx, sy = X - 18, Y - 122; sr = np.hypot(sx, sy); sa = np.arctan2(sy, sx)                 # the seal pins it: creases run out from there
crease = 0.75 * np.sin(sa * 15 + 0.9 * np.sin(sa * 4)) * np.exp(-((sr - 14) / 15) ** 2) * ss(5, 12, sr)
zs = 3.6 + 1.7 * tight + 0.8 * fold + crease + 0.03 * long + 1.5 * np.sin(X * 0.062 + 2.2 * v + 0.4) * (0.4 + 0.6 * v) + 0.45 * np.sin(X * 0.17 - 3.4 * v)
zs = M.blur(zs, 0.35 * K); zs -= 1.1 * (np.exp(-np.clip(Y - e0, 0, 99) / 0.35) + np.exp(-np.clip(e1 - Y, 0, 99) / 0.35))
m = (v > 0) & (v < 1) & (zs > S.z - 6 * ((S.m == GREEN))); m &= ~((S.m == ROSE) & (S.z > zs))
S.n[m] = normals(zs)[m]; S.z[m] = zs[m]; S.m[m] = SATIN

# ---- wax seal
cx, cy, r0 = 18.0, 122.0, 11.2
th = np.arctan2(Y - cy, X - cx); q = np.hypot(X - cx, Y - cy); rr = r0 * (1 + 0.035 * np.sin(3 * th + 1) + 0.028 * np.sin(5 * th + 2) + 0.02 * np.sin(8 * th))
t = q / rr; ri = 0.735 * r0
zw = 2.1 * np.sqrt(np.clip(1 - np.clip((t - 0.86) / 0.14, 0, 1) ** 2, 0, 1)) + 0.5 * np.exp(-((t - 0.86) / 0.07) ** 2) - 1.15 * (1 - ss(ri - 0.35, ri + 0.35, q)) + 0.12 * nz(3, 12, 2) * ss(ri, ri + 1, q)
zw += 0.3 * np.exp(-((q - ri + 1.15) / 0.16) ** 2) + 0.16 * np.clip(np.cos(th * 46), 0, 1) * np.exp(-((q - ri + 0.45) / 0.3) ** 2) + 0.05 * nz(1.2, 13, 2)
zw = M.blur(zw, 0.13 * K); m = t < 1
base = 5.6; S.z[m] = base + zw[m]; S.n[m] = normals(zw)[m]; S.m[m] = WAX

# ---- light
z = S.z; zb = M.blur(z, 0.06 * K)
sh = M.shadow(zb, L, K); sh = M.blur(sh, 0.28 * K); occ = M.occlusion(z, K)
N = S.n; nl = np.clip(N @ L, 0, 1); V = np.array([0, 0, 1], F); Hv = L + V; Hv /= np.linalg.norm(Hv); nh = np.clip(N @ Hv, 0, 1)
pool = 1.12 - 0.5 * ss(0.25, 1.15, np.hypot((X - 38) / 92, (Y - 66) / 150))             # one soft lamp, upper left
pile = 1 + 0.10 * nz(0.3, 20, 2) + 0.06 * nz(3, 21, 2)
im = np.zeros((H, W, 3), F); lin = lambda r, g, b: np.array([r, g, b], F)
m = S.m == VELVET; side = np.clip(N[..., 0] * L[0] + N[..., 1] * L[1], -1, 1)
g = 0.28 + 0.5 * nl * nl + 1.6 * np.clip(side, 0, 1) ** 1.1 + 0.25 * np.clip(-side, 0, 1) ** 2
tone = (g * (0.35 + 0.65 * sh) * occ * pile)[..., None]; im += m[..., None] * (lin(0.19, 0.003, 0.014) * tone + lin(0.16, 0.008, 0.02) * tone**2 * 0.45)
m = S.m == SATIN; weft = (1 + 0.016 * np.sin(Y * K * 2.1) + 0.008 * long) * (1 - 0.16 * np.exp(-((np.minimum(Y - e0, e1 - Y) - 1.5) / 0.14) ** 2))
an = np.exp(-((N[..., 1] + 0.27) / 0.16) ** 2); g = (0.34 + 0.62 * nl) * (0.5 + 0.5 * sh) * occ * weft
im += m[..., None] * (lin(1.0, 0.64, 0.58) * g[..., None] + lin(1, 0.88, 0.84) * (an * 0.22 * sh)[..., None])
m = S.m == ROSE; wrap = np.clip((N @ L + 0.12) / 1.12, 0, 1) ** 1.25; rim = (1 - N[..., 2]) ** 2
g = 0.085 + (0.13 + 1.0 * wrap * (0.3 + 0.7 * sh)) * occ**1.55; im += m[..., None] * (S.c * 0.98 * g[..., None] + lin(0.5, 0.05, 0.07) * (rim * 0.16 * occ + 0.2 * nh**10 * sh * occ)[..., None])
m = S.m == GREEN; g = (0.22 + 1.1 * nl * (0.3 + 0.7 * sh)) * occ; im += m[..., None] * (S.c * 1.5 * g[..., None] + lin(0.6, 0.66, 0.6) * (0.16 * nh**16 * sh)[..., None])
m = S.m == WAX; g = (0.2 + 0.95 * nl * (0.35 + 0.65 * sh)) * (0.4 + 0.6 * occ); im += m[..., None] * (lin(0.30, 0.008, 0.024) * g[..., None] + lin(1, 0.72, 0.7) * (0.45 * nh**42 * sh + 0.07 * nh**8)[..., None])
im *= pool[..., None]; im = np.clip(im, 0, 4); im = im * (1 + im / 6) / (1 + im * 0.22)
o = np.where(im < 0.0031308, im * 12.92, 1.055 * np.maximum(im, 1e-6) ** (1 / 2.4) - 0.055) + 0.008 * 1.5 * rng.standard_normal((H, W, 1)).astype(F)
os.makedirs(os.path.dirname(OUT) or ".", exist_ok=True)
Image.fromarray((np.clip(o, 0, 1) * 255 + 0.5).astype(np.uint8)).resize((W0, W0 * 2), Image.LANCZOS).save(OUT, quality=82, method=6); print(OUT, W0, os.path.getsize(OUT) // 1024, "KB")
