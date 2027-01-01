"""Art of the eCard "Padma": a lotus folded from dyed silk paper, every fold edged with gold wire, on celadon paper.
  python scripts/render/ecard/ec-padma.py [width=1080] [oversample=2] [out dir]
The flower is real flat facets in space (units: cqw, z towards the viewer); light and shadow come from the shared CPU renderer."""
import importlib.util, sys, os
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("mesh", os.path.join(here, "ec-chameli.mesh.py")); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
F = np.float32
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1080
SS = float(sys.argv[2]) if len(sys.argv) > 2 else 2
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, "../../../public/templates/ecard/ec-padma")
PX = W / 100 * SS; rng = np.random.default_rng(11); C3 = lambda *c: np.array(c, F)
ROSE, PINK, BLUSH, CREAM, GREEN = C3(.74, .10, .30), C3(.93, .40, .53), C3(.99, .79, .80), C3(1, .955, .90), C3(.72, .80, .56)
CELADON, GOLD = C3(.735, .835, .785), C3(1, .745, .36)
L = C3(-.50, -.60, .72); L /= np.linalg.norm(L)
st = M.Stage(100, 200, PX)
grain = M.noise((st.H, st.W), 16 * SS * W / 1080, rng, 2) * .10 + M.noise((st.H, st.W), 90 * SS * W / 1080, rng, 1) * .5


def facet(tri, uv, paint):
    """One flat triangle: depth, one normal, colour from paint(t along the petal, v across it)."""
    p = np.asarray(tri, F); a, b, c = p[:, :2] * PX; area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if abs(area) < 1: return
    x0, y0 = np.maximum(np.floor(p[:, :2].min(0) * PX).astype(int), 0); x1, y1 = np.ceil(p[:, :2].max(0) * PX).astype(int) + 1; x1, y1 = min(x1, st.W), min(y1, st.H)
    if x1 <= x0 or y1 <= y0: return
    X, Y = np.meshgrid(np.arange(x0, x1, dtype=F) + .5, np.arange(y0, y1, dtype=F) + .5)
    k1 = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / area; k2 = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / area; k0 = 1 - k1 - k2
    z = k0 * p[0, 2] + k1 * p[1, 2] + k2 * p[2, 2]; box = (slice(y0, y1), slice(x0, x1)); ok = (k0 >= -1e-4) & (k1 >= -1e-4) & (k2 >= -1e-4) & (z > st.z[box])
    n = np.cross(p[1] - p[0], p[2] - p[0]); n = n / np.linalg.norm(n); n = n * np.sign(n[2])
    uv = np.asarray(uv, F); t, v = [(k0 * uv[0, i] + k1 * uv[1, i] + k2 * uv[2, i])[ok] for i in (0, 1)]
    st.z[box][ok] = z[ok]; st.n[box][ok] = n; st.c[box][ok] = paint(t, v); st.m[box][ok] = 1


def wire(a, b, r): st.tube([a, (np.asarray(a) + b) / 2, b], [r], (1, .8, .45), 3, 9, 6)


def knot(p, r):
    t, a = np.meshgrid(np.linspace(0, 3.1416, 9), np.linspace(0, 6.2832, 16), indexing="ij"); st.surf(np.stack([np.sin(t) * np.cos(a), np.sin(t) * np.sin(a), np.cos(t)], -1) * r + p, (1, .8, .45), 3)


def dye(deep, pale=CREAM, tip=1.0):
    """Colour brushed from the tip down, darker in the veins that run from base to tip."""
    def paint(t, v):
        k = np.clip((t - .18) / .82, 0, 1) ** 1.25 * tip; vein = np.exp(-((((v * 6.5) % 1) - .5) / .085) ** 2) * (.35 + .65 * np.clip(abs(v) * 1.5, 0, 1)) * np.clip(t * 4, 0, 1)
        k = np.clip(k + vein * .13 * np.sin(np.clip(t, 0, 1) * 3.14), 0, 1)[:, None]; c = np.where(k < .5, pale + (BLUSH - pale) * k * 2, BLUSH + (deep - BLUSH) * (k * 2 - 1))
        g = np.clip(1 - t / .2, 0, 1)[:, None] * .55; return c * (1 - g) + GREEN * g
    return paint


PROFILE = [(0, .16), (.20, .62), (.47, 1), (.75, .80), (1, 0)] # half outline of a petal: along, across


def petal(base, ang, size, wide, z, rise=0., keel=.16, deep=ROSE, edge=.34, lean=0., tip=1.):
    """Folded petal: a raised keel, two inner planes, a hem of facets folded back. ang 0 = up. rise: height gained towards the tip."""
    ang = np.radians(ang); d, s = np.array([np.sin(ang), -np.cos(ang)]), np.array([np.cos(ang), np.sin(ang)])
    def at(t, v, h): q = np.asarray(base) + d * t * size + s * v * wide; return np.array([*q, z + rise * np.sin(t * 1.9) + h * wide + lean * v * wide], F)
    paint = dye(deep, tip=tip); K = [(t, 0) for t in (0, .24, .50, .80, 1)]
    for sd in (-1, 1):
        o = [(t, w * sd) for t, w in PROFILE]; i = [(.06 + t * .86, w * .60 * sd) for t, w in PROFILE]; i[-1] = (.90, 0); i[0] = (.03, .03 * sd)
        O = [at(*q, .0) for q in o]; I = [at(*q, keel * .62) for q in i]; C = [at(t, 0, keel * h) for (t, _), h in zip(K, (.55, 1.25, 1.5, 1.05, 0))]; I[-1] = at(.90, 0, keel * .62)
        for k in range(4):
            facet((O[k], O[k + 1], I[k]), (o[k], o[k + 1], i[k]), paint); facet((I[k], O[k + 1], I[k + 1]), (i[k], o[k + 1], i[k + 1]), paint)
            facet((C[k], I[k], I[k + 1]), (K[k], i[k], i[k + 1]), paint); facet((C[k], I[k + 1], C[k + 1]), (K[k], i[k + 1], K[k + 1]), paint)
            wire(O[k], O[k + 1], edge); wire(I[k], I[k + 1], edge * .36)
        for q in O[1:]: knot(q, edge * 1.12)
        for k in range(1, 4): wire(I[k], O[k], edge * .36)


# ---- the flower, back to front -------------------------------------------------------------------------------------
B = (50, 136)
for s in (-1, 1): petal(B, 14.5 * s, 133, 17.5, .8, 1.2, deep=ROSE * .90, lean=-.06 * s)
for s in (-1, 1): petal(B, 27.5 * s, 103, 16.5, 3.0, 2, deep=ROSE, lean=-.08 * s)
for s in (-1, 1): petal(B, 43 * s, 76, 15, 5.2, 3, deep=C3(.80, .14, .34), lean=-.10 * s)
for s in (-1, 1): petal(B, 63 * s, 61, 14, 3.6, 2.2, deep=C3(.84, .17, .37), lean=-.12 * s)

# centre petal: a flat table for the words, a crown of facets round it
half = [(0, 10), (15.5, 27), (31, 50), (38.5, 80), (34.5, 110), (20, 132), (0, 143)]; inn = [(0, 21.5), (11.5, 34), (25, 54), (31.8, 81), (28.5, 107), (16, 124.5), (0, 132.5)]
mid = [(a[0] * .52 + b[0] * .48, a[1] * .52 + b[1] * .48) for a, b in zip(half, inn)]
def crown(t, v):
    k = np.clip(t, 0, 1)[:, None] ** 1.15; vein = (np.exp(-((((v * 26) % 1) - .5) / .09) ** 2) * .10)[:, None]; return BLUSH + (C3(.86, .22, .41) - BLUSH) * np.clip(k * .96 + vein, 0, 1)
def table(t, v):
    vein = np.exp(-((((v * 9) % 1) - .5) / .045) ** 2)[:, None] * .018; return CREAM + (BLUSH - CREAM) * np.clip(.10 + .34 * np.clip(t - .55, 0, 1)[:, None] * 2, 0, 1) - vein * C3(.3, 1, .7)
up = lambda y: 1 - (y - 10) / 133
for s in (-1, 1):
    O = [C3(50 + s * x, y, 9) for x, y in half]; G = [C3(50 + s * x, y, 12.6) for x, y in mid]; I = [C3(50 + s * x, y, 11.3) for x, y in inn]; n = len(O) - 1
    for A, D, dark in ((O, G, 1), (G, I, .72)):
        for k in range(n):
            m = (D[k] + D[k + 1]) / 2; f = lambda y, e: (up(y) * dark + .06, e / 6)
            facet((A[k], A[k + 1], D[k]), (f(A[k][1], k), f(A[k + 1][1], k + 1), f(D[k][1], k)), crown); facet((D[k], A[k + 1], D[k + 1]), (f(D[k][1], k), f(A[k + 1][1], k + 1), f(D[k + 1][1], k + 1)), crown)
    T = C3(50, 78, 11.3)
    for k in range(n):
        facet((T, I[k], I[k + 1]), ((up(78), 0), (up(I[k][1]), (I[k][0] - 50) / 32), (up(I[k + 1][1]), (I[k + 1][0] - 50) / 32)), table)
        wire(O[k], O[k + 1], .46); wire(G[k], G[k + 1], .15); wire(I[k], I[k + 1], .30)
    for k in range(n + 1): wire(O[k], G[k], .15); wire(G[k], I[k], .15); knot(O[k], .56); knot(I[k], .36)

# the front petals that have already opened, and the stalk
for s in (-1, 1): petal((50 + 2 * s, 134), 86 * s, 50, 12, 13, 5, deep=C3(.88, .22, .40), lean=.10 * s)
for s in (-1, 1): petal((50 + 1 * s, 131), 115 * s, 40, 11, 19.5, 4, deep=C3(.90, .26, .43), lean=.05 * s)
petal((50, 127), 180, 28, 11, 24, 3, deep=C3(.90, .26, .43), keel=.2)
st.tube([(50, 150, 7), (50.3, 162, 6), (49.8, 178, 5), (50, 206, 5)], [.62, .50, .46, .5], (1, .8, .45), 3, 12)

# ---- light -----------------------------------------------------------------------------------------------------------
hit = st.z > -50; z = np.where(hit, st.z, 4).astype(F); sh = M.shadow(z, L, PX, 13, 34, .22); soft = M.blur(sh, 1.1 * PX); sh = np.where(hit, sh, soft); ao = M.occlusion(z, PX, (.5, 1.5, 4), (.42, .36, .26)); gy, gx = np.gradient(grain)
n = st.n; silk = st.m == 1; n[..., 0] -= gx * 1.5 * silk * W / 540; n[..., 1] -= gy * 1.5 * silk * W / 540; n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-6
nl = n @ L; lit = (.10 + .90 * sh)[..., None]; diff = np.clip((nl + .12) / 1.12, 0, 1)[..., None]
warm, cool = C3(1, .965, .91), C3(.80, .84, .98)
col = st.c * (warm * .95 * diff * lit + cool * (.34 * ao)[..., None]); through = st.c ** 2.2 * C3(1, .62, .62) * .16 # light that comes through the silk
col += through * (.4 + .6 * ao)[..., None] * (st.m == 1)[..., None]
h = L + C3(0, 0, 1); h /= np.linalg.norm(h); s = np.clip(n @ h, 0, 1); col += ((st.m == 1) * .10 * s ** 22 * sh)[..., None]
g = st.m == 3; e = n[g]; rz = 2 * e[:, 2:] * e - C3(0, 0, 1); u = -rz[:, 1] * .75 - rz[:, 0] * .5
v = np.interp(u, [-1.2, -.55, -.2, .05, .3, .55, .8, 1.2], [.34, .20, .45, .92, .46, .66, 1.28, .75]).astype(F)[:, None] * (.60 + .40 * sh[g][:, None]); col[g] = GOLD ** (1.75 - .9 * np.clip(v, 0, 1)) * v + np.clip(v - .9, 0, 1) * .9


def down(a): return np.stack([np.asarray(Image.fromarray(a[..., i].astype(F)).resize((W, W * 2), Image.LANCZOS)) for i in range(a.shape[-1])], -1)
lift = lambda A: np.concatenate([A[int(3.5 * PX):], np.repeat(A[-1:], int(3.5 * PX), 0)]) # the whole flower sits 3.5 higher on the card
hit, col, sh, ao = map(lift, (hit, col, sh, ao)); a = down(hit[..., None].astype(F)).clip(0, 1); c = down(np.where(hit[..., None], col, 0)).clip(0, None); q = down(np.stack([sh, ao], -1)); del col, n, st, sh, ao

# celadon paper: soft clouds, fibres, and rings of still water pressed into it round the stalk
H = W * 2; yy, xx = np.meshgrid(np.linspace(0, 200, H, dtype=F), np.linspace(0, 100, W, dtype=F), indexing="ij")
cloud = M.noise((H, W), W * .4, rng, 3); tooth = M.blur(rng.standard_normal((H, W)).astype(F), W / 1080 * .8) * 1.5 + M.noise((H, W), W / 90, rng, 2) * .5
rr = np.hypot(xx - 50, (yy - 178) * 2.6) + cloud * .8; fade = np.exp(-((rr / 62) ** 2)) * np.clip((rr - 2) / 6, 0, 1); hh = tooth * .022 + np.sin(rr * 2 * np.pi / (7 + rr * .03)) * fade * .09
gy, gx = np.gradient(hh, 100 / W); k = 1 + (-gx * L[0] - gy * L[1]) * 1.1
sun = np.exp(-(((xx - 25) / 80) ** 2 + ((yy - 30) / 130) ** 2)); edge = np.exp(-np.minimum(np.minimum(xx, 100 - xx), np.minimum(yy, 200 - yy)) / 9)
flat = CELADON * ((.90 + .17 * sun + cloud * .014) * k.clip(.6, 1.4) * (1 - .10 * edge))[..., None]
dark = ((.60 + .40 * q[..., :1]) * (.45 + .55 * q[..., 1:])).clip(0, 1); flat = flat * dark ** C3(1.25, .95, 1.0) * (1 - a) + c
flat = np.where(flat > .86, .86 + .14 * np.tanh((flat - .86) / .16), flat).clip(0, 1)
os.makedirs(OUT, exist_ok=True); Image.fromarray((flat * 255 + rng.random((H, W, 1))).clip(0, 255).astype(np.uint8)).save(OUT + "/card.webp", quality=84, method=6); print(os.path.getsize(OUT + "/card.webp") // 1024, "KB")
