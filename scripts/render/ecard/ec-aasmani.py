"""Art of the eCard "Aasmani": a brass hoop leaning on a sky-blue limewashed wall, hydrangea heads gathered on its lower left.
  python scripts/render/ecard/ec-aasmani.py [width=1080] [oversample=2] [out dir]
Every floret is four real curved sepals (units: cqw, z towards the viewer), lit by the shared CPU renderer."""
import importlib.util, sys, os
import numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("mesh", os.path.join(here, "ec-chameli.mesh.py")); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
F = np.float32
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1080
SS = float(sys.argv[2]) if len(sys.argv) > 2 else 2
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, "../../../public/templates/ecard/ec-aasmani")
PX = W / 100 * SS; rng = np.random.default_rng(8); C3 = lambda *c: np.array(c, F); Y0 = 98.0 # the picture's flowers start here
L = C3(-.55, -.60, .68); L /= np.linalg.norm(L); WALL, GOLD = C3(.845, .905, .940), C3(1, .765, .40)
# dusty blues, one faded to lilac, one still green-white
DYES = [C3(.37, .47, .62), C3(.46, .565, .70), C3(.55, .65, .755), C3(.32, .41, .55), C3(.56, .56, .70), C3(.70, .77, .81)]; PALE = C3(.86, .90, .84)
st = M.Stage(100, 200 - Y0, PX, Y0)


def basis(n, spin):
    """Rotation that turns +z to n, after a spin about it."""
    n = np.asarray(n, F) / np.linalg.norm(n); x = np.cross([0, 1, .001], n); x /= np.linalg.norm(x); y = np.cross(n, x); c, s = np.cos(spin), np.sin(spin)
    return np.stack([x * c + y * s, -x * s + y * c, n], 1).astype(F)


T, V = np.meshgrid(np.linspace(0, 1, 17, dtype=F), np.linspace(-1, 1, 15, dtype=F), indexing="ij")
def floret(at, n, size, dye, green=0.):
    R = basis(n, rng.uniform(0, 6.3)); at = np.asarray(at, F)
    for i in range(4):
        w = rng.uniform(.50, .60) * np.sin(np.pi * np.clip(.05 + .95 * T, 0, 1) ** 1.35).clip(0) ** .62 * (1 - .05 * T) + .03 * (1 - T); cup, curl, wob = rng.uniform(.05, .20), rng.uniform(-.02, .22), rng.uniform(.02, .06)
        av = abs(V); x = .05 + .95 * T * (1 - .07 * V ** 2 * (T > .5)) - .035 * np.exp(-(V / .2) ** 2) * T ** 8
        veins = np.exp(-(V / .07) ** 2) + .6 * np.exp(-((((T * 5 - av * 1.9) % 1) - .5) / .13) ** 2) * (1 - av ** 4) * np.clip(T * 3, 0, 1)
        z = .10 * np.sin(np.minimum(T * 2, 1.57)) + cup * V ** 2 * T - curl * T ** 2.2 + wob * np.sin(T * 6 + V * 3 + i) * av - .012 * veins + .035 * (i % 2)
        P = np.stack([x, V * w, z], -1) @ M.rot(0, 0, i * 1.5708 + rng.uniform(-.10, .10)).T
        k = np.clip(np.exp(-T / .22) * .75 + green * (1 - T * .5), 0, 1)[..., None]; c = dye * (1 + .16 * (T - .5) + .05 * V * rng.choice([-1, 1]))[..., None]; c = c * (1 - k) + PALE * k - (veins * .035)[..., None] * C3(1, .9, .6)
        st.surf((P * size) @ R.T + at, c, 1)
    a, b = np.meshgrid(np.linspace(0, 1.7, 7), np.linspace(0, 6.2832, 12), indexing="ij"); st.surf((np.stack([np.sin(a) * np.cos(b), np.sin(a) * np.sin(b), np.cos(a)], -1) * .105 + [0, 0, .11]) * size @ R.T + at, C3(.90, .90, .74), 1)


def head(x, y, z, r, size=3.5, dyes=(0, 1, 2), green=0., squash=.8):
    """Mophead: florets over a flattened dome, each facing outwards; the lowest ones are smaller and deeper in colour."""
    N = int(8.2 * (r / size) ** 2); k = np.arange(N) + .5; ph = np.arccos(1 - k / N * 1.12); th = k * 2.39996 + rng.uniform(0, 6); mix = rng.uniform(-.5, .5, 3); lump = rng.normal(0, 1, (4, 3)); lump = lump / np.linalg.norm(lump, axis=1, keepdims=True)
    a, b = np.meshgrid(np.linspace(0, 1.57, 20), np.linspace(0, 6.2832, 40), indexing="ij"); st.surf(np.stack([x + np.sin(a) * np.cos(b) * r * .80, y + np.sin(a) * np.sin(b) * r * .80, z + np.cos(a) * r * .55], -1), C3(.20, .28, .36), 2)
    for p, t in zip(ph[::-1], th[::-1]):
        p += rng.uniform(-.06, .06); t += rng.uniform(-.1, .1); n = C3(np.sin(p) * np.cos(t), np.sin(p) * np.sin(t), np.cos(p) + .18); rr = r * (rng.uniform(.90, 1.04) + .13 * np.exp(-((1 - lump @ n) / .22) ** 2).sum() - .05 - .05 * np.sin(5 * t + mix[0] * 9) * (p > .8))
        g = (n * mix).sum(); d = DYES[dyes[int(np.clip(rng.normal(.9 + g, .75), 0, len(dyes) - .01))]] * rng.uniform(.93, 1.07)
        floret((x + n[0] * rr, y + n[1] * rr, z + n[2] * rr * squash), n + rng.normal(0, .24, 3), size * rng.uniform(.80, 1.16) * (1 - .16 * (p > 1.25)), d, green)


def leaf(x, y, z, ang, size, wide=.31, roll=0., pitch=0., tone=0.):
    t, v = np.meshgrid(np.linspace(0, 1, 90, dtype=F), np.linspace(-1, 1, 41, dtype=F), indexing="ij"); av = abs(v); saw = (t * 26) % 1
    w = wide * np.sin(np.pi * t ** .80).clip(0) ** .80 * (1 - .22 * t) * (1 + .055 * saw * (av > .9)) + .006; q = (t * 7.5 - av ** 1.15 * 1.7 * (1 - .35 * t)) % 1 - .5
    vein = np.exp(-(v / .035) ** 2) * 1.2 + np.exp(-(q / .055) ** 2) * (1 - av ** 5) * .8; fine = np.exp(-((((v * 16 + t * 3) % 1) - .5) / .2) ** 2) * .22
    P = np.stack([t, v * w, .10 * np.cos(q * 6.28) * av * (1 - av) * .55 + .20 * av * w - .24 * t ** 2 + .16 * t - .008 * vein + .012 * np.sin(t * 9 + v * 3) * av], -1)
    c = C3(.33, .415, .385) * (1 + tone) + C3(.13, .13, .10) * np.clip(.4 + .5 * v * np.sign(roll + .01) + .3 * t, 0, 1)[..., None] + (vein * .11 + fine * .03)[..., None] * C3(1, 1.05, .85)
    st.surf((P * size) @ (M.rot(0, 0, ang) @ M.rot(roll, pitch, 0)).T + C3(x, y, z), c, 2)


def sprig(pts, r=.28): return st.tube(pts, [r, r * .5], C3(.42, .50, .40), 2, 8)
def buds(x, y, z, ang, size, n=9): # unopened buds on a branching stalk
    for i in range(n):
        a = ang + (i - (n - 1) / 2) * .17 + rng.uniform(-.08, .08); l = size * rng.uniform(.7, 1.05); e = C3(x + np.cos(a) * l, y + np.sin(a) * l, z + rng.uniform(0, 1.2)); m = C3(x + np.cos(ang) * l * .45, y + np.sin(ang) * l * .45, z + .3)
        st.tube([C3(x, y, z), m, e], [.16, .09], C3(.48, .55, .44), 2, 6, 6); u, b = np.meshgrid(np.linspace(0, 3.1416, 9), np.linspace(0, 6.2832, 14), indexing="ij"); s = rng.uniform(.42, .72)
        st.surf(np.stack([np.sin(u) * np.cos(b), np.sin(u) * np.sin(b), np.cos(u)], -1) * s * (1 + .10 * np.cos(b * 4)[..., None]) + e, (PALE * .9 + DYES[2] * .1) * rng.uniform(.88, 1.02), 1)


# ---- hoop: two brass wires that cross twice, then leaves, then flowers ------------------------------------------------
CX, CY, R = 51, 144, 37.5; th = np.linspace(0, 2 * np.pi, 97)
for dx, dy, rr, ph in ((0, 0, R, 0), (.9, -.7, R - .9, 1.9)):
    st.tube(np.stack([CX + dx + rr * np.cos(th), CY + dy + rr * np.sin(th), 3.2 + .9 * np.sin(th + ph)], -1), [.50], (1, .8, .45), 3, 12, 6)
D = np.radians
for x, y, z, a, s, ro, to in [(20, 168, 3, -62, 27, .3, .05), (10, 158, 3, -108, 24, -.3, -.05), (33, 176, 3.5, -38, 24, .35, .1), (55, 186, 3.5, -40, 21, .3, 0), (6, 145, 3, -75, 21, .3, .08), (72, 188, 3, -52, 20, -.3, .1), (84, 180, 3, -70, 17, .3, -.05), (12, 130, 3, -58, 15, .3, .1),
                              (88, 190, 3, -20, 18, .2, 0), (4, 176, 4, -160, 16, .2, 0), (78, 116, 3, 62, 17, -.3, .05), (72, 112, 3, 170, 17, .35, .1), (80, 114, 3.4, -35, 16, .3, 0), (76, 113, 3.2, 110, 12, .2, -.08)]:
    leaf(x, y, z, D(a), s, rng.uniform(.27, .33), ro, rng.uniform(-.1, .15), to)
buds(13, 128, 4, D(-80), 11); buds(66, 181, 5, D(-62), 11, 8); buds(40, 170, 6, D(-50), 11, 8); buds(86, 120, 4, D(50), 9, 7); buds(68, 112, 4, D(-165), 8, 6)
head(11, 139, 4, 6.6, 3.0, (2, 5, 1), .10); head(91, 189, 3, 9.0, 3.2, (1, 2, 4)); head(75, 190, 4.5, 9.2, 3.3, (5, 2, 1), .12)
head(6, 158, 4.5, 9.5, 3.4, (0, 3, 4)); head(54, 191, 6, 12, 3.6, (1, 0, 4)); head(8, 187, 5, 14, 3.7, (4, 1, 2)); head(43, 199, 4, 10, 3.5, (3, 0, 1)); head(27, 176, 7.5, 14.2, 3.9, (2, 1, 0))
head(78.5, 113, 4.5, 6.4, 3.0, (1, 2, 0)); head(86, 121.5, 4, 4.3, 2.7, (5, 2, 4), .15)

# ---- light -----------------------------------------------------------------------------------------------------------
hit = st.z > -50; z = np.where(hit, st.z, 0).astype(F); sh = M.shadow(z, L, PX, 12, 32, .2); soft = M.blur(sh, .8 * PX); sh = np.where(hit, sh, soft); ao = M.occlusion(z, PX, (.5, 1.4, 3.6), (.5, .42, .30))
n = st.n; nl = n @ L; wrap = np.clip((nl + .25) / 1.25, 0, 1); petal = (st.m == 1)[..., None]
col = st.c * (C3(1.04, 1.0, .94) * (1.0 * wrap * (.16 + .84 * sh))[..., None] + C3(.74, .84, 1.0) * ((.40 - .12 * n[..., 1]) * ao)[..., None]) + petal * st.c * C3(.9, 1, 1.15) * (.09 * ao)[..., None]
h = L + C3(0, 0, 1); h /= np.linalg.norm(h); s = np.clip(n @ h, 0, 1); col += (np.where(st.m == 2, .13 * s ** 20, .05 * s ** 12) * sh)[..., None]
g = st.m == 3; e = n[g]; rz = 2 * e[:, 2:] * e - C3(0, 0, 1); u = -rz[:, 1] * .75 - rz[:, 0] * .5
v = np.interp(u, [-1.2, -.55, -.2, .05, .3, .55, .8, 1.2], [.36, .22, .48, .95, .5, .7, 1.28, .78]).astype(F)[:, None] * (.58 + .42 * sh[g][:, None]); col[g] = GOLD ** (1.7 - .9 * np.clip(v, 0, 1)) * v + np.clip(v - .9, 0, 1) * .9
hh = int(round((200 - Y0) * W / 100))
def down(a): return np.stack([np.asarray(Image.fromarray(a[..., i].astype(F)).resize((W, hh), Image.LANCZOS)) for i in range(a.shape[-1])], -1)
a = down(hit[..., None].astype(F)).clip(0, 1); c = down(np.where(hit[..., None], col, 0)).clip(0, None); q = down(np.stack([sh, ao], -1)); del col, n, st, sh, ao

# limewashed wall: broad crossing brush marks, fine grit, and light from a window falling across it
H = W * 2; yy, xx = np.meshgrid(np.linspace(0, 200, H, dtype=F), np.linspace(0, 100, W, dtype=F), indexing="ij")
def brush(deg, lx, ly): # stretched noise, turned
    b = rng.standard_normal((90, 90)).astype(F); S = int(W * 2.6); im = Image.fromarray(b).resize((int(S * lx), int(S * ly)), Image.BICUBIC).rotate(deg, Image.BICUBIC); w0, h0 = im.size; return np.asarray(im.crop(((w0 - W) // 2, (h0 - H) // 2, (w0 + W) // 2 + (w0 - W) % 2 * 0, (h0 - H) // 2 + H)).resize((W, H)))
wash = brush(38, 2.4, 1.1) + brush(-34, 2.2, 1.1) * .8; cloud = M.noise((H, W), W * .5, rng, 3); grit = M.blur(rng.standard_normal((H, W)).astype(F), W / 1080 * .8) * 1.4
lx = (xx * .80 + yy * .52); S = lambda a, w: 1 / (1 + np.exp(-a / w)); pane = S(lx - 26, 1.6) * S(66 - lx, 2.2) * .9 + S(lx - 71, 2.4) * S(112 - lx, 3.2) * .8; pane *= S((yy * .9 - xx * .28) - 2, 3) * np.clip(1.25 - yy / 190, 0, 1)
val = .985 + .007 * wash + .006 * cloud + .013 * grit - .0004 * yy + .075 * pane
flat = WALL * val[..., None] * (1 - .02 * pane[..., None] * C3(-1.6, 0, 1.8))
k = np.ones((H, W, 2), F); off = int(W * .04); k[H - hh + off:] = q[:-off]; A = np.zeros((H, W, 1), F); A[H - hh + off:] = a[:-off]; C = np.zeros((H, W, 3), F); C[H - hh + off:] = c[:-off] # the whole scene sits 4 lower than drawn
dark = ((.58 + .42 * k[..., :1]) * (.62 + .38 * k[..., 1:])).clip(0, 1); flat = flat * dark ** C3(1.10, .95, .80) * (1 - A) + C
flat = np.where(flat > .88, .88 + .12 * np.tanh((flat - .88) / .14), flat).clip(0, 1)
os.makedirs(OUT, exist_ok=True); Image.fromarray((flat * 255 + rng.random((H, W, 1))).clip(0, 255).astype(np.uint8)).save(OUT + "/card.webp", quality=82, method=6); print(os.path.getsize(OUT + "/card.webp") // 1024, "KB")
