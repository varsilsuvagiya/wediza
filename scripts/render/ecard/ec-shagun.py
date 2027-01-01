"""Art of the eCard "Shagun": a flat lay on marigold silk. An arch of gota-patti (folded metal ribbon) is stitched on
rani silk; on the cloth lie two shagun envelopes with a coin each (the names go on them) and a silver thali with a
coconut wound in red thread, betel leaves, laddoos, marigolds, kumkum and rice.
  python scripts/render/ecard/ec-shagun.py [width=1080] [oversample=1.4] [out file]
Surfaces are drawn with the small CPU renderer of "Chameli" (ec-chameli.mesh.py). Units: cqw (card 100 x 200), y down,
z to the viewer, seen from straight above. Light comes from the upper left."""
import importlib.util, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("mesh", os.path.join(here, "ec-chameli.mesh.py")); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
F, TAU = np.float32, 2 * np.pi
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1080
SS = float(sys.argv[2]) if len(sys.argv) > 2 else 1.4
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, "../../../public/templates/ecard/ec-shagun/card.webp")
rng = np.random.default_rng(21)
V = lambda *c: np.array(c, F)
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)).astype(F)
grid = lambda a, b: np.meshgrid(np.linspace(0, 1, a, dtype=F), np.linspace(0, 1, b, dtype=F), indexing="ij")
up = lambda A, h, w: np.asarray(Image.fromarray(A.astype(F)).resize((w, h), Image.BICUBIC))
st = M.Stage(100, 200, W / 100 * SS); _surf = st.surf; K, PW, PH = st.px, st.W, st.H
def surf(P, c, m=1, dense=1.3): _surf(P, c, m, dense)
st.surf = surf
yy, xx = np.meshgrid((np.arange(PH, dtype=F) + 0.5) / K, (np.arange(PW, dtype=F) + 0.5) / K, indexing="ij")
CLOTH, GOTA, SILVER, PAPER, LEAF, MATTE, SWEET = 1, 2, 3, 4, 5, 6, 7
MARI, RANI, GOLD, SILV, IVORY = V(0.97, 0.56, 0.045), V(0.66, 0.030, 0.20), V(1.0, 0.74, 0.30), V(0.95, 0.91, 0.84), V(0.96, 0.89, 0.74)


# ---- the arch: an ogee over two straight sides ------------------------------------------------------------------------
prof = M.spline([(8.0, 0.0), (10.2, 1.9), (12.8, 5.8), (15.8, 12.0), (19.4, 19.6), (24.5, 27.6), (31.5, 34.3), (40, 38.6), (50, 40.6), (60, 41.2), (75, 41.2), (140, 41.2), (206, 41.2)], 30)
side = np.concatenate([[[0.0, 8.0]], prof[1:, ::-1]]); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(side, axis=0).T))]
def along(s, off, sd):
    """Point at length s from the tip, moved off units outwards; sd = -1 left, 1 right. Also returns the direction outwards."""
    p = np.stack([np.interp(s, seg, side[:, 0]), np.interp(s, seg, side[:, 1])], -1); q = np.stack([np.interp(np.add(s, 0.8), seg, side[:, 0]), np.interp(np.add(s, 0.8), seg, side[:, 1])], -1); r = np.stack([np.interp(np.subtract(s, 0.8), seg, side[:, 0]), np.interp(np.subtract(s, 0.8), seg, side[:, 1])], -1)
    t = q - r; t /= np.linalg.norm(t, axis=-1, keepdims=True); n = np.stack([t[..., 1], -t[..., 0]], -1); o = p + n * np.asarray(off)[..., None]; return np.stack([50 + sd * np.maximum(o[..., 0], 0), o[..., 1]], -1), np.stack([sd * n[..., 0], n[..., 1]], -1)
inside = np.abs(xx - 50) < np.interp(yy, prof[:, 0], prof[:, 1], left=-1)


# ---- silks (one height field) ---------------------------------------------------------------------------------------
big = M.noise((PH, PW), 30 * K, rng, 3); slub = up(M.noise((PH, PW // 16 + 1), 0.5 * K, rng, 3), PH, PW); warp = up(M.noise((PH // 20 + 1, PW), 0.35 * K, rng, 2), PH, PW)
Z = 0.10 * up(M.noise((PH // 6, PW // 6), 5 * K, rng, 2), PH, PW) + 0.006 * slub
C = np.where(inside[..., None], MARI, RANI) * (1 + 0.030 * big + 0.020 * slub + 0.018 * warp)[..., None]
# woven zari sprigs: small four-petal flowers in half drop, paler on the yellow, gold on the rani
def sprig(px, py, r): a, d = np.arctan2(py, px), np.hypot(px, py) / r; return (d < 0.45 + 0.55 * np.abs(np.cos(2 * a)) ** 0.7) & (d > 0.16)
gx, gy = (xx - 50 + 500) / 10.0, yy / 10.0; row = np.floor(gy); px, py = ((gx + 0.5 * (row % 2)) % 1 - 0.5) * 10.0, (gy % 1 - 0.5) * 10.0; spr = sprig(px, py, 1.25) | ((np.hypot(px, py - 2.2) < 0.26) | (np.hypot(px, py + 2.2) < 0.26) | (np.hypot(px - 2.2, py) < 0.26) | (np.hypot(px + 2.2, py) < 0.26))
C = np.where((spr & inside)[..., None], C * 0.72 + V(1.0, 0.80, 0.34) * 0.28, C)
gx, gy = (xx - 50 + 500) / 5.2, yy / 5.2; row = np.floor(gy); px, py = ((gx + 0.5 * (row % 2)) % 1 - 0.5) * 5.2, (gy % 1 - 0.5) * 5.2; zari = sprig(px, py, 0.95) & ~inside; C[zari] = GOLD * 0.9
gy_, gx_ = np.gradient(M.blur(Z, 0.10 * K), 1 / K); N = np.stack([-gx_, -gy_, np.ones_like(Z)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); st.z[:], st.n[:], st.c[:], st.m[:] = Z, N, C, CLOTH; st.m[zari] = GOTA
del N, C, gx, gy, px, py, row, spr, zari, gx_, gy_, slub, warp


# ---- gota-patti -----------------------------------------------------------------------------------------------------
def petal(x, y, a, l, w, col, z0=0.5, high=0.55, fold=1):
    """One piece of ribbon folded to a leaf: two flat halves that meet in a ridge, with the weave running across."""
    s, b = grid(26, 20); q = b * 2 - 1; hw = w * np.sin(np.pi * np.clip(s, 0, 1) ** 0.78).clip(0) ** 0.85; u, v = s * l, q * hw; z = z0 + high * (1 - np.abs(q)) * np.sin(np.pi * s).clip(0) ** 0.5 + 0.10 * (q > 0) * fold
    c = col * (1 + 0.13 * np.sin((u + np.abs(v) * 1.2) * 17) - 0.28 * (np.abs(np.abs(q) - 0.90) < 0.05))[..., None]; surf(np.stack([x + np.cos(a) * u - np.sin(a) * v, y + np.sin(a) * u + np.cos(a) * v, z], -1), c, GOTA)


def dome(x, y, r, col, mat=GOTA, z0=0.5, h=0.8):
    a, b = grid(12, 24); t = b * TAU; surf(np.stack([x + r * np.sin(a * np.pi / 2) * np.cos(t), y + r * np.sin(a * np.pi / 2) * np.sin(t), z0 + r * h * np.cos(a * np.pi / 2)], -1), col, mat)


def gflower(x, y, r, n, c1, c2, spin=0.0):
    for i in range(n): petal(x, y, spin + (i + 0.5) * TAU / n, r * 0.98, r * 0.20, c2, 0.45, 0.4)
    for i in range(n): petal(x, y, spin + i * TAU / n, r * 0.84, r * 0.235, c1, 0.75, 0.6)
    for i in range(12): dome(x + np.cos(i * TAU / 12) * r * 0.27, y + np.sin(i * TAU / 12) * r * 0.27, r * 0.060, SILV, SILVER, 1.3)
    dome(x, y, r * 0.20, RANI * 1.3, MATTE, 1.25, 0.6)


L_ = seg[-1]
for sd in (-1, 1):
    # pleated ribbon that covers the seam of the two silks
    s, b = grid(1500, 16); s = s * L_; off = -0.5 + b * 3.0; p, _ = along(s, off, sd); pl = np.sin(s * 5.2); surf(np.concatenate([p, (0.55 + 0.16 * pl + 0.12 * np.sin(np.pi * b))[..., None]], -1), GOLD * (1 + 0.06 * np.sin(b * 60) - 0.35 * (np.abs(b - 0.5) > 0.44))[..., None], GOTA)
    # scalloped lace inside the arch
    for j in range(int(L_ / 2.3)):
        p, n = along(j * 2.3 + 1.1, -0.5, sd); a0 = np.arctan2(-n[1], -n[0]); t = np.linspace(-1.45, 1.45, 9); rr = 1.25
        st.tube(np.stack([p[0] + rr * np.cos(a0 + t) * 0.95, p[1] + rr * np.sin(a0 + t) * 0.95, 0.45 + 0 * t], -1), [0.17], SILV, GOTA, 7, 5)
        for t in (-0.75, 0, 0.75): dome(p[0] + np.cos(a0 + t) * 1.5, p[1] + np.sin(a0 + t) * 1.5, 0.21, SILV, SILVER, 0.4)
    # leaves of folded ribbon in pairs, like a climbing twig, with a sequin at each joint
    st.tube(np.array([[*along(s, 5.1, sd)[0], 0.5] for s in np.linspace(3.5, L_, 70)]), [0.16], GOLD, GOTA, 7, 6)
    for j in range(int((L_ - 5) / 4.1)):
        s0 = 5.2 + j * 4.1; p, n = along(s0, 5.1, sd); q, _ = along(s0 - 1, 5.1, sd); t = np.arctan2(q[1] - p[1], q[0] - p[0])
        for k_, c in ((1, GOLD), (-1, SILV)): petal(p[0], p[1], t + k_ * 0.80 * sd, 3.9, 0.92, c)
        dome(p[0], p[1], 0.42, RANI * 1.35 if j % 2 else V(0.10, 0.42, 0.20), MATTE, 1.0)
# spandrels: one large flower each, a twig of leaves running down and one running in
for sd in (-1, 1):
    X = lambda x: 50 + sd * x; an = lambda a: a if sd > 0 else np.pi - a
    for P in ([(40.5, 11.5), (43.5, 20), (45.6, 30), (46.2, 39)], [(38, 9.5), (29, 6.6), (20, 5.0), (12, 3.2)]):
        pts = M.spline([(X(x), y, 0.45) for x, y in P], 12); st.tube(pts[::6], [0.20], GOLD, GOTA, 7, 6)
        for i in range(9, len(pts) - 1, 4):
            d = pts[i] - pts[i - 1]; t = np.arctan2(d[1], d[0]); g = 1 - 0.35 * i / len(pts)
            for k_ in (1, -1): petal(pts[i][0], pts[i][1], t + k_ * 0.75, 3.7 * g, 0.85 * g, (V(0.16, 0.55, 0.27) if k_ > 0 else GOLD) * 1.0)
        petal(pts[-1][0], pts[-1][1], t, 3.0, 0.8, SILV)
    gflower(X(39.0), 10.2, 7.2, 8, GOLD, SILV, 0.2); gflower(X(20.5), 5.2, 2.9, 6, SILV, GOLD); gflower(X(46.0), 29.5, 2.7, 6, SILV, GOLD)
gflower(50, 4.0, 3.4, 8, GOLD, SILV, np.pi / 8)


# ---- shagun envelopes -------------------------------------------------------------------------------------------------
ENV = [(49.4, 72.6, -2.6, RANI * 0.9, -1), (50.6, 99.4, 2.0, V(0.045, 0.30, 0.17), 1)] # centre, turn in degrees, colour of the print, side of the flap
EW, EH = 79.0, 26.0
def envelope(x, y, deg, ink, sd, z0):
    k = 26; im = Image.new("RGB", (int(EW * k), int(EH * k)), tuple(int(v * 255) for v in IVORY)); d = ImageDraw.Draw(im); col = tuple(int(v * 255) for v in ink); au = (214, 150, 48)
    def rect(m, w, c): d.rectangle([m * k, m * k, (EW - m) * k, (EH - m) * k], outline=c, width=max(1, int(w * k)))
    d.rectangle([0, 0, EW * k, 1.5 * k], fill=col); d.rectangle([0, (EH - 1.5) * k, EW * k, EH * k], fill=col); d.rectangle([0, 0, 1.5 * k, EH * k], fill=col); d.rectangle([(EW - 1.5) * k, 0, EW * k, EH * k], fill=col); rect(1.5, 0.22, au); rect(2.25, 0.10, col)
    for u in np.arange(0.9, EW, 1.55): # row of small printed drops in the border
        for v in (0.75, EH - 0.75): d.ellipse([(u - 0.30) * k, (v - 0.30) * k, (u + 0.30) * k, (v + 0.30) * k], fill=au)
    for v in np.arange(2.3, EH - 1.5, 1.55):
        for u in (0.75, EW - 0.75): d.ellipse([(u - 0.30) * k, (v - 0.30) * k, (u + 0.30) * k, (v + 0.30) * k], fill=au)
    for cx, cy, a0 in ((2.3, 2.3, 0),) if sd > 0 else ((EW - 2.3, 2.3, 90),): # quarter flowers in the free corners
        for r, c in ((2.6, col), (1.95, au), (1.1, col)):
            for i in range(4): a = np.radians(a0 + 11 + i * 22.6); q = [(cx + np.cos(a + j) * r * f, cy + np.sin(a + j) * r * f) for j, f in ((-0.19, 0.55), (-0.13, 0.9), (0, 1.05), (0.13, 0.9), (0.19, 0.55), (0, 0.2))]; d.polygon([(p[0] * k, p[1] * k) for p in q], fill=c)
    T = np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)), F) / 255; fib = np.asarray(Image.fromarray(M.noise(T.shape[:2], 9, rng, 3))); T = T * (1 + 0.022 * fib)[..., None]; c_, s_ = np.cos(np.radians(deg)), np.sin(np.radians(deg))
    a, b = grid(T.shape[0] // 2, T.shape[1] // 2); T = T[::2, ::2][: a.shape[0], : a.shape[1]]; u, v = (b - 0.5) * EW, (a - 0.5) * EH; e = np.minimum(EW / 2 - np.abs(u), EH / 2 - np.abs(v)); z = z0 + 0.55 * sm(0, 1.1, e) + 0.35 * np.sin(np.pi * a) * np.sin(np.pi * b) + 0.006 * fib[::2, ::2][: a.shape[0], : a.shape[1]]
    surf(np.stack([x + c_ * u - s_ * v, y + s_ * u + c_ * v, z], -1), T, PAPER, 1.1)
    # flap folded over from the short side: printed paper with a gold edge
    a, b = grid(260, 260); v, edge = (a - 0.5) * (EH - 0.5), 1 - np.abs(a * 2 - 1); dep = 3.0 + 10.6 * (1 - (1 - edge) ** 1.5) ** 0.95; u = sd * (EW / 2 - 0.15 - b * dep); e = dep * (1 - b); q = np.abs(v)
    c = ink * (1 + 0.03 * np.sin(u * 14) * np.sin(v * 14))[..., None]; c = np.where(((e < 0.75) & (e > 0.35))[..., None], V(0.90, 0.62, 0.20), c); gx, gy = (np.abs(u) % 2.6) - 1.3, ((v + 1.3 * (np.floor(np.abs(u) / 2.6) % 2)) % 2.6) - 1.3; c = np.where((sprig(gx, gy, 0.62) & (e > 1.5))[..., None], V(0.90, 0.62, 0.20), c)
    surf(np.stack([x + c_ * u - s_ * v, y + s_ * u + c_ * v, z0 + 1.0 + 0.5 * sm(0, 0.8, b * dep) + 0.25 * b], -1), c, PAPER)
    # one rupee for luck, on a pinked disc of foil, seals it
    z0 = z0 + 0.9; cu, cv = sd * (EW / 2 - 12.4), 0.0; cx, cy = x + c_ * cu - s_ * cv, y + s_ * cu + c_ * cv; a, b = grid(20, 200); t = b * TAU; r = a * (5.1 + 0.35 * np.sign(np.sin(t * 22)) * a); surf(np.stack([cx + r * np.cos(t), cy + r * np.sin(t), z0 + 1.0 + 0.1 * np.cos(a * 9)], -1), V(0.93, 0.66, 0.24), PAPER)
    n = 220; g = (np.mgrid[0:n, 0:n].astype(F) + 0.5) / n * 2 - 1; rr = np.hypot(g[0], g[1]); im = Image.new("L", (n, n)); d = ImageDraw.Draw(im); ft = ImageFont.truetype("georgiab.ttf", 118); d.text((n / 2, n / 2 + 2), "1", 255, ft, anchor="mm")
    for sg in (-1, 1): # wheat ears on both sides
        for i in range(8): a = np.pi / 2 + sg * (0.45 + i * 0.27); px, py = n / 2 + np.cos(a) * 74, n / 2 + np.sin(a) * 74; h = a + sg * np.pi / 2 + sg * 0.5; d.line([px, py, px + np.cos(h) * 15, py + np.sin(h) * 15], fill=230, width=7)
    hm = np.asarray(im.filter(ImageFilter.GaussianBlur(1.8)), F) / 255 * 0.16 + 0.25 * sm(0.86, 0.90, rr) * (1 - sm(0.965, 1.0, rr)); a, b = grid(90, 260); t = b * TAU; qx, qy = a * np.cos(t), a * np.sin(t); hh = hm[np.clip(((qy + 1) / 2 * n).astype(int), 0, n - 1), np.clip(((qx + 1) / 2 * n).astype(int), 0, n - 1)]
    al = np.radians(deg + 8); surf(np.stack([cx + 4.3 * (qx * np.cos(al) - qy * np.sin(al)), cy + 4.3 * (qx * np.sin(al) + qy * np.cos(al)), z0 + 1.5 + hh - 0.5 * sm(0.97, 1.0, a)], -1), SILV * (1 - 2.6 * np.clip(hh, 0, 0.16) * (a < 0.84))[..., None], SILVER)
envelope(*ENV[0], 0.9); envelope(*ENV[1], 1.7)


# ---- thali and what lies on it ------------------------------------------------------------------------------------------
TX, TY, TR = 50.0, 187.0, 45.5
def lathe(x, y, prof_, col, mat, z0=0.0, n=200, rows=6, sx=1.0, sy=1.0):
    p = M.spline(prof_, rows); a, b = grid(len(p), n); r, h = np.maximum(p[:, :1], 0) * np.ones_like(a), p[:, 1:] * np.ones_like(a); t = b * TAU; surf(np.stack([x + sx * r * np.cos(t), y + sy * r * np.sin(t), z0 + h], -1), col, mat)


lathe(TX, TY, [(TR, 0.6), (TR, 3.4), (TR - 0.3, 4.0), (TR - 0.9, 4.1), (TR - 1.6, 3.7), (TR - 3.6, 3.6), (TR - 4.3, 3.4), (TR - 5.0, 2.2), (TR - 6.0, 1.3), (TR - 7.2, 1.1), (TR - 9.4, 1.1), (TR - 9.7, 1.35), (TR - 10.0, 1.1), (TR - 10.5, 1.35), (TR - 10.8, 1.1), (TR - 11.6, 1.1), (TR - 13, 1.1), (18, 1.1), (9, 1.1), (0, 1.1)], SILV, SILVER, 0, 420, 7)
a, b = grid(60, 400); surf(np.stack([TX + a * (TR - 10.9) * np.cos(b * TAU), TY + a * (TR - 10.9) * np.sin(b * TAU), 1.12 + 0 * a], -1), SILV, SILVER)
for i in range(118): a = i * TAU / 118; (TY + np.sin(a) * TR < 203) and dome(TX + np.cos(a) * (TR - 0.55), TY + np.sin(a) * (TR - 0.55), 0.80, SILV, SILVER, 3.7)
for i in range(46): # engraved leaves on the flat rim
    a = i * TAU / 46; r = TR - 2.75
    if TY + np.sin(a) * TR < 203: petal(TX + np.cos(a) * r - np.cos(a + 2.2) * 1.3, TY + np.sin(a) * r - np.sin(a + 2.2) * 1.3, a + 2.2, 2.6, 0.5, SILV * 0.82, 3.62, 0.22)


def paan(x, y, a, l, z0, g=1.0): # betel leaf: heart shape, pointed tip, curved veins
    s, b = grid(190, 130); q = b * 2 - 1; hw = l * 0.43 * np.sin(np.pi * np.clip(s, 0, 1) ** 0.62).clip(0) ** (0.62 + 0.75 * s**2) * (1 - 0.12 * s); u = s * l - 0.17 * l * np.abs(q) ** 1.6 * (1 - s) ** 2.2; v = q * hw; vein = np.exp(-((q * hw / 0.11) ** 2))
    for k_ in (0.10, 0.26, 0.44, 0.62): vein = vein + 0.7 * np.exp(-(((s - k_ - 0.30 * np.abs(q) ** 1.3 * (1 - k_)) * l / 0.10) ** 2)) * (np.abs(q) < 0.94)
    z = z0 + 0.9 * np.sin(np.pi * s) * (1 - 0.3 * q * q) + 0.5 * np.abs(q) ** 1.5 + 0.16 * np.sin(s * 15 + np.abs(q) * 4) * np.abs(q) - 0.12 * vein; c = V(0.085, 0.30, 0.060) * g * (1 + 0.18 * np.sin(s * 9 + q * 3) * 0.5)[..., None] + V(0.15, 0.20, 0.06) * np.clip(vein, 0, 1)[..., None]
    surf(np.stack([x + np.cos(a) * u - np.sin(a) * v, y + np.sin(a) * u + np.cos(a) * v, z], -1), c, LEAF); st.tube([(x, y, z0 + 0.3), (x - np.cos(a) * 1.5, y - np.sin(a) * 1.5, z0 + 0.5), (x - np.cos(a + 0.3) * 3.0, y - np.sin(a + 0.3) * 3.0, z0 + 0.4)], [0.22], V(0.25, 0.42, 0.12), LEAF, 7, 6)


CX, CY = 50.0, 180.0 # coconut
for a, l, g in ((-2.72, 29, 0.9), (-0.42, 29, 0.95), (-2.18, 28, 1.08), (-0.96, 28, 1.12)): paan(CX + np.cos(a) * 1, CY + np.sin(a) * 1, a, l, 1.3 if g < 1 else 2.8, g)


def coconut(x, y, a0, rl, rw, rz):
    """Dry coconut with its tuft: a shell of thousands of fibres, wound with red and yellow thread."""
    ca, sa = np.cos(a0), np.sin(a0); at = lambda u, v, z: np.stack([x + ca * u - sa * v, y + sa * u + ca * v, 1.6 + rz + z], -1)
    shape = lambda s: np.sin(np.pi * np.clip(s, 0.0, 1)).clip(0) ** 0.62 * (1 - 0.16 * s)
    a, b = grid(120, 160); th = (b - 0.5) * np.pi * 1.25; h = shape(a); surf(at((a - 0.5) * 2 * rl, rw * h * np.sin(th), rz * h * np.cos(th)), V(0.25, 0.125, 0.045) * (1 + 0.15 * np.sin(th * 40 + np.sin(a * 9) * 3))[..., None], MATTE)
    for i in range(900):
        s0 = rng.uniform(0.0, 0.85); s = np.linspace(s0, min(1, s0 + rng.uniform(0.15, 0.42)), 6); th = rng.uniform(-1.6, 1.6) + np.cumsum(rng.normal(0, 0.035, 6)); h = shape(s) * (1.005 + rng.uniform(0, 0.035)) + 0.01; g = rng.uniform(0.6, 1.5)
        st.tube(at((s - 0.5) * 2 * rl, rw * h * np.sin(th), rz * h * np.cos(th)), [rng.uniform(0.05, 0.13)], V(0.40, 0.215, 0.085) * g, MATTE, 5, 3)
    for i in range(700): # tuft
        v0, w0 = rng.normal(0, 1.5, 2); l = rng.uniform(5.5, 10.5); sp = rng.normal(0, 1.0); g = rng.uniform(0.6, 1.55)
        st.tube(at(np.array([rl * 0.86, rl + l * 0.35, rl + l * 0.75, rl + l]), np.array([v0 * 1.2, v0 * 1.0, v0 * 0.75 + sp * 0.8, v0 * 0.4 + sp * 1.5]), np.array([w0, w0 + 0.6, w0 * 0.6, w0 * 0.2 - 1.5])), [0.08, 0.075, 0.05, 0.02], V(0.50, 0.29, 0.12) * g, MATTE, 5, 4)
    for i in range(23): # mauli: red cotton thread with some yellow turns, a few crossing
        c = V(0.72, 0.030, 0.045) if i % 6 != 4 else V(0.98, 0.66, 0.08); s = 0.30 + (i % 20) * 0.0165 + (0.02 if i > 19 else 0); sl = (0.014 * np.sin(i * 2.3)) if i < 20 else (0.13, -0.15, 0.10)[i - 20]; th = np.linspace(-1.75, 1.75, 15); ss = s + sl * th / 1.75; h = shape(ss) * 1.045 + (0.02 if i > 19 else 0)
        for o in (0, np.pi): tw = np.sin(th * 26 + o) * 0.10; st.tube(at((ss - 0.5) * 2 * rl + tw, (rw * h + 0.15) * np.sin(th), (rz * h + 0.15 + tw) * np.cos(th)), [0.19], c, MATTE, 7, 5)
coconut(CX, CY, np.radians(-81), 12.2, 10.6, 9.0)


def marigold(x, y, r, z0, c1, c2): # pompon of frilled petals, layer on layer
    dome(x, y, r * 0.8, c1 * 0.6, MATTE, z0, 0.7)
    for k_, (n, rr, el, l) in enumerate(((17, 0.60, 0.15, 0.44), (16, 0.50, 0.38, 0.44), (14, 0.40, 0.62, 0.42), (11, 0.29, 0.86, 0.40), (8, 0.18, 1.08, 0.36), (5, 0.07, 1.3, 0.30))):
        for i in range(n):
            a = (i + 0.5 * (k_ % 2) + rng.uniform(-0.2, 0.2)) * TAU / n; e_ = el + rng.uniform(-0.1, 0.1); s, b = grid(12, 14); q = b * 2 - 1; L1 = l * r * rng.uniform(0.9, 1.1); w = L1 * 0.78 * (0.35 + 0.65 * s**0.6); d = s * L1 * np.cos(e_ * 0.9) * (1 - 0.34 * np.abs(q) ** 2.4 + 0.05 * np.cos(q * 9)); zz = z0 + r * (0.24 + 0.36 * np.sin(el * 1.2)) + s * L1 * np.sin(e_ * 0.9) - 0.35 * L1 * s**2.5 + 0.055 * r * np.sin(q * 6 + i) * s**2 - 0.10 * r * q * q * s
            R_ = rr * r + d; u, v = R_, q * w; c = c1 * (1 - s)[..., None] * 0.66 + (c1 * 0.8 + c2 * 0.3) * s[..., None] * rng.uniform(0.85, 1.12); surf(np.stack([x + np.cos(a) * u - np.sin(a) * v, y + np.sin(a) * u + np.cos(a) * v, zz], -1), c, MATTE)


OR, YE = V(1.0, 0.34, 0.015), V(1.0, 0.66, 0.035)
def laddoo(x, y, r, z0):
    a, b = grid(60, 120); th, t = a * np.pi / 2, b * TAU; c = V(0.95, 0.50, 0.06); surf(np.stack([x + r * np.sin(th) * np.cos(t), y + r * np.sin(th) * np.sin(t), z0 + r * 0.9 * np.cos(th)], -1), c * 0.62, SWEET)
    n = 330; i = np.arange(n); ph = np.arccos(1 - (i + 0.5) / n * 1.02); g = i * 2.399963
    for j in range(n): rr = r * rng.uniform(0.94, 1.0); q = r * rng.uniform(0.055, 0.085); dome(x + rr * np.sin(ph[j]) * np.cos(g[j]), y + rr * np.sin(ph[j]) * np.sin(g[j]), q, c * rng.uniform(0.82, 1.22) * V(1, rng.uniform(0.9, 1.1), 1), SWEET, z0 + rr * 0.9 * np.cos(ph[j]) - q * 0.3, 1.0)
    for j in range(3): a = rng.uniform(0, TAU); petal(x + rng.uniform(-1, 1), y + rng.uniform(-1, 1), a, 1.6, 0.30, V(0.50, 0.62, 0.22), z0 + r * 0.92, 0.1)


def katori(x, y, r, fill):
    lathe(x, y, [(r * 0.94, 0), (r, 1.5), (r, 3.0), (r - 0.25, 3.35), (r - 0.55, 3.2), (r - 0.75, 2.2), (r * 0.70, 1.2), (0, 1.1)], SILV, SILVER, 1.1, 140)
    if fill == "kumkum":
        a, b = grid(70, 150); t = b * TAU; rr = a * (r - 0.6); h = 3.0 + 1.5 * (1 - a) ** 1.2 + 0.10 * np.sin(rr * np.cos(t) * 1.3 + 1) * np.sin(rr * np.sin(t) * 1.7); surf(np.stack([x + rr * np.cos(t), y + rr * np.sin(t), h], -1), V(0.74, 0.020, 0.030) * rng.uniform(0.80, 1.15, a.shape).astype(F)[..., None], MATTE)
    else:
        lathe(x, y, [(r - 0.6, 2.9), (r * 0.5, 3.8), (0, 4.1)], V(0.80, 0.74, 0.60), MATTE, 0.2, 60)
        for i in range(380): rr = (r - 1.0) * np.sqrt(rng.random()); a, t = rng.uniform(0, TAU, 2); l = 0.55; px, py, pz = x + rr * np.cos(a), y + rr * np.sin(a), 4.15 - rr / r * 0.8 + rng.uniform(0, 0.45); st.tube([(px - np.cos(t) * l, py - np.sin(t) * l, pz), (px, py, pz + 0.12), (px + np.cos(t) * l, py + np.sin(t) * l, pz + rng.uniform(-0.2, 0.2))], [0.06, 0.19, 0.06], V(0.98, 0.93, 0.80) * rng.uniform(0.92, 1.05), SWEET, 7, 4)
katori(22.0, 174.0, 6.6, "kumkum"); katori(78.0, 174.0, 6.6, "rice")
for x, y, r in ((75.5, 190.0, 4.9), (84.3, 187.0, 4.6), (81.5, 196.0, 5.0), (70.0, 198.0, 4.8)): laddoo(x, y, r, 1.2)
for x, y, r, c, d in ((16.5, 187.0, 5.2, OR, YE), (26.4, 189.5, 5.6, YE, OR), (19.5, 198.0, 5.6, OR, OR), (31.5, 199.0, 5.0, YE, YE), (25.6, 160.8, 4.7, OR, YE), (74.4, 160.8, 4.7, YE, OR)): marigold(x, y, r, 1.1, c, d)


# ---- light ---------------------------------------------------------------------------------------------------------
z, n, c, m = st.z, st.n, st.c, st.m; L = V(-0.44, -0.52, 0.74); L /= np.linalg.norm(L)
# fine weave of the ribbon, only where there is ribbon
g = m == GOTA; w_ = 0.10 * np.sin((xx + yy) * 24)[g]; n[g] += np.stack([w_, -w_, 0 * w_], -1); n[g] /= np.linalg.norm(n[g], axis=-1, keepdims=True)
sh = M.blur(M.shadow(z, L, K, 11, 44, 0.12), 0.07 * K); ao = np.ones_like(z)
for r, k_ in ((0.35, 0.55), (1.0, 0.5), (3.0, 0.45)): d = M.blur(z, r * K) - z; ao *= 1 - np.tanh(np.clip(d, 0, None) / (r * 1.5)) * k_
ao[m == GOTA] = 0.4 + 0.6 * ao[m == GOTA]
fall = (1.06 - 0.20 * np.hypot((xx - 42) / 90, (yy - 75) / 150) ** 2)[..., None]; key, fill = V(1.16, 1.09, 0.97), V(0.34, 0.335, 0.35); nl = np.clip((n * L).sum(-1), 0, 1); H_ = L + V(0, 0, 1); H_ /= np.linalg.norm(H_); nh = np.clip((n * H_).sum(-1), 0, 1)
col = c * (fill * ao[..., None] * V(1.0, 0.95, 0.90) + key * (nl * sh * (0.5 + 0.5 * ao))[..., None])
col += np.where(m == CLOTH, 1, 0)[..., None] * c * (0.16 * (1 - n[..., 2]) * 14 * sh * nl)[..., None] # sheen of the silk on its folds
for k_, pw, a in ((LEAF, 28, 0.30), (SWEET, 30, 0.14), (PAPER, 12, 0.02), (MATTE, 10, 0.02)): col += key * np.where(m == k_, nh**pw * a * sh, 0)[..., None]
# ribbon and silver mirror a bright window on the upper left, a warm room and the yellow silk around them
for k_ in (GOTA, SILVER):
    me = m == k_; nn = n[me]; rx, ry, rz = 2 * nn[:, 2] * nn[:, 0], 2 * nn[:, 2] * nn[:, 1], 2 * nn[:, 2] ** 2 - 1; lit = -(rx * 0.62 + ry * 0.78)
    if k_ == GOTA: env = V(0.50, 0.44, 0.37) + V(0.80, 0.90, 0.80) * sm(-0.25, 0.75, lit)[:, None] + V(0.9, 0.85, 0.75) * sm(0.55, 0.85, lit)[:, None] * 0.6
    else:
        env = V(0.72, 0.71, 0.71) + V(0.45, 0.43, 0.40) * sm(0.05, 0.45, lit)[:, None] + V(0.7, 0.68, 0.62) * sm(0.55, 0.75, lit)[:, None] - V(0.30, 0.34, 0.38) * sm(0.05, 0.5, -lit)[:, None] + V(0.45, 0.25, 0.03) * (sm(0.45, 0.95, np.hypot(rx, ry)) * (lit < 0.1))[:, None]
        X, Y = xx[me] - TX, yy[me] - TY; R_ = np.hypot(X, Y); th = np.arctan2(Y, X); spun = (R_ < TR - 7) & (nn[:, 2] > 0.97) # turned metal: fans of light and fine rings
        fan = 0.13 + 0.24 * np.cos(2 * (th + 2.2)) + 0.12 * np.cos(4 * (th + 2.3)) + 0.025 * np.sin(R_ * 15); env += np.where(spun, fan, 0)[:, None] * V(1.0, 0.97, 0.90)
    col[me] = c[me] * env * ((0.34 + 0.66 * ao[me]) * (0.48 + 0.52 * sh[me]))[:, None]
col *= fall; del nl, nh, n, c, ao, sh


# ---- card size, grain -----------------------------------------------------------------------------------------------
col = np.minimum(col, 1.5); img = np.stack([np.asarray(Image.fromarray(col[..., i].astype(F)).resize((W, 2 * W), Image.BOX if abs(SS - 1) < 0.01 else Image.LANCZOS)) for i in range(3)], -1).clip(0, None); del col
img *= 1 + (M.blur(rng.standard_normal((2 * W, W)).astype(F), 0.6 * W / 1080) * 0.022)[..., None]
img = np.where(img > 0.80, 0.80 + 0.20 * np.tanh((img - 0.80) / 0.30), img).clip(0, 1) ** (1 / 1.18)
os.makedirs(os.path.dirname(OUT), exist_ok=True); Image.fromarray((img * 255 + rng.random((2 * W, W, 1)) * 0.9).clip(0, 255).astype(np.uint8)).save(OUT, **({"quality": 78, "method": 6} if OUT.endswith("webp") else {})); print(OUT, os.path.getsize(OUT) // 1024, "KB")
