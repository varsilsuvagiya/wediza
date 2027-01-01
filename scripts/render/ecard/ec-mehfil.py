"""Art of the eCard "Mehfil": a baithak before the music starts. Stage light falls on a teal wall, a sitar leans on a
velvet bolster, the tabla pair stands on its ring cushions, two shama lamps burn, all on a low lacquered stage.
  python scripts/render/ecard/ec-mehfil.py [width=1080] [oversample=1.4] [out file]
Surfaces are drawn with the small CPU renderer of "Chameli" (ec-chameli.mesh.py). Units: cqw (card 100 x 200), y down,
z to the viewer. The floor is seen from a little above: screen y = BACK + depth * sin(pitch)."""
import importlib.util, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("mesh", os.path.join(here, "ec-chameli.mesh.py")); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
F, TAU = np.float32, 2 * np.pi
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1080
SS = float(sys.argv[2]) if len(sys.argv) > 2 else 1.4
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, "../../../public/templates/ecard/ec-mehfil/card.webp")
rng = np.random.default_rng(7)
V = lambda *c: np.array(c, F)
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)).astype(F)
grid = lambda a, b: np.meshgrid(np.linspace(0, 1, a, dtype=F), np.linspace(0, 1, b, dtype=F), indexing="ij")
st = M.Stage(100, 200, W / 100 * SS); _surf = st.surf; st.surf = lambda P, c, m=1: _surf(P, c, m, 1.3); K, PW, PH = st.px, st.W, st.H
yy, xx = np.meshgrid((np.arange(PH, dtype=F) + 0.5) / K, (np.arange(PW, dtype=F) + 0.5) / K, indexing="ij")
BACK, EDGE, SLOPE = 129.0, 165.0, 2.3 # back of the floor, front edge of the stage, depth per screen unit
CLOTH, WOOD, METAL, BONE, SYAHI, VELVET, CHROME = 1, 2, 3, 4, 5, 6, 7
TEAL, MADDER, BRASS, TOON, DARK, IVORY = V(0.66, 0.735, 0.685), V(0.42, 0.030, 0.055), V(0.93, 0.66, 0.27), V(0.56, 0.235, 0.075), V(0.20, 0.072, 0.035), V(0.93, 0.87, 0.74)
floor = lambda y: (y - BACK) * SLOPE


# ---- room: wall, white sheet on the stage, lacquered stage front (one height field) ---------------------------------
def stencil():
    """Quiet painted wall: a small flowering sprig in half-drop repeat, as on a haveli wall."""
    k = 24; w, h = 12 * k, 15 * k; im = Image.new("L", (w * 3, h * 3)); d = ImageDraw.Draw(im)
    def sprig(x, y):
        p = [(x + 0.5 * np.sin(t * 2.6) * k, y + (3.4 - 6.4 * t) * k) for t in np.linspace(0, 1, 20)]; d.line(p, fill=200, width=int(0.16 * k))
        for t, s in [(0.18, 1), (0.34, -1), (0.52, 1), (0.66, -1)]:
            cx, cy = x + 0.5 * np.sin(t * 2.6) * k, y + (3.4 - 6.4 * t) * k; u = np.linspace(0, 1, 14); a = -0.75; l = (1.9 - t) * k
            e = [(cx + s * (np.cos(a) * l * q - np.sin(a) * l * 0.20 * b * np.sin(np.pi * q)), cy + np.sin(a) * l * q + np.cos(a) * l * 0.20 * b * np.sin(np.pi * q)) for b, qs in ((1, u), (-1, u[::-1])) for q in qs]; d.polygon(e, fill=230)
        for i in range(7):
            a = -np.pi / 2 + (i - 3) * 0.52; cx, cy = x + 0.25 * k + np.cos(a) * 0.95 * k, y - 3.3 * k + np.sin(a) * 0.95 * k; d.ellipse([cx - 0.42 * k, cy - 0.42 * k, cx + 0.42 * k, cy + 0.42 * k], fill=230)
        d.pieslice([x - 0.55 * k, y - 3.7 * k, x + 1.05 * k, y - 2.4 * k], 0, 180, fill=230)
    for i in range(-1, 4):
        for j in range(-1, 4): sprig(i * w + w / 2, j * h + h / 2); sprig(i * w, j * h)
    return np.asarray(im.crop((w, h, 2 * w, 2 * h)).filter(ImageFilter.GaussianBlur(1)), F) / 255, k


T, k = stencil(); pat = T[(yy * k).astype(int) % T.shape[0], (xx * k).astype(int) % T.shape[1]]
big, mid = M.noise((PH, PW), 26 * K, rng, 3), M.noise((PH, PW), 2.6 * K, rng, 4)
Z = np.full((PH, PW), -14, F) + 0.006 * mid + 0.02 * big; C = TEAL * (1 + 0.045 * big + 0.022 * mid)[..., None]
worn = np.clip(0.8 + 0.25 * mid + 0.2 * big, 0, 1); C = C * (1 - V(0.20, 0.10, 0.11) * (pat * worn)[..., None])
# skirting of the wall: a painted madder band between brass-coloured lines, mostly hidden by the bolster
band = (yy > 116) & (yy < BACK + 1); C[band] = (MADDER * 1.15 * (1 + 0.08 * mid)[..., None])[band]
for a, b in ((115.2, 115.7), (116.5, 116.9)): C[(yy > a) & (yy < b)] = BRASS * 0.75
t = ((xx + 2) % 5.2 - 2.6) / 2.6; C[(np.abs(t) + np.abs((yy - 119.3) / 1.7) < 0.55)] = BRASS * 0.75
# sheet: white cotton over a mattress, pulled into a few long folds
fl = (yy >= BACK) & (yy < EDGE + 2.4); fold = M.noise((PH // 2 + 1, PW // 9 + 1), 4.2 * K / 2, rng, 3); fold = np.asarray(Image.fromarray(fold).resize((PW, PH), Image.BICUBIC))
over = np.clip(yy - EDGE, 0, 9); Zf = floor(np.minimum(yy, EDGE)) + 0.85 * fold * sm(BACK, BACK + 6, yy) * (1 - sm(EDGE - 1, EDGE + 1, yy)) + 2.2 * np.sqrt(np.clip(1 - (1 - np.clip(over, 0, 2) / 2) ** 2, 0, 1))
Z = np.where(fl, Zf, Z); C[fl] = (V(0.90, 0.85, 0.76) * (1 + 0.018 * mid)[..., None])[fl]
hem = fl & (np.abs(yy - EDGE + 1.3) < 0.55); C[hem] = MADDER * 1.5; C[fl & (np.abs(np.abs(yy - EDGE + 1.3) - 0.8) < 0.14)] = BRASS * 0.9
# stage front: madder lacquer with an inlaid brass frame
FR = yy >= EDGE + 2.4; Y = yy - EDGE - 2.4; grain = np.asarray(Image.fromarray(M.noise((PH, PW // 14 + 1), 1.1 * K, rng, 3)).resize((PW, PH), Image.BICUBIC)); Zp = floor(EDGE) + 0.6 + 0.006 * grain
C[FR] = (MADDER * 0.80 * (1 + 0.10 * grain + 0.10 * big)[..., None])[FR]
dx, dy = np.minimum(xx, 100 - xx), np.minimum(yy - 170.4, 197.6 - yy); e = np.minimum(dx - 4.0, dy); cr = np.hypot(dx - 4.0, dy)
e = np.where(cr < 4.4, cr * 0 + 4.4 - 0 * cr, e) # scooped corners
arc = np.abs(np.hypot(dx - 4.0, dy) - 4.4); inside = (dx > 4.0) & (dy > 0); ln = np.where(inside & (np.hypot(dx - 4, dy) > 4.4), np.minimum(np.minimum(dx - 4.0, dy), arc), 9)
ln = np.where(inside & (cr <= 4.9), np.minimum(ln, arc), ln)
inlay = (ln < 0.26) | (np.abs(ln - 0.85) < 0.08) & inside & (cr > 4.9); ros = np.hypot(dx - 4.0, dy); an = np.arctan2(dy, dx - 4.0); inlay |= (ros < 2.5 * (0.62 + 0.38 * np.abs(np.cos(an * 4)))) & (ros > 0.55) & FR
inlay &= FR; C[inlay] = BRASS; Z = np.where(FR, Zp + 0.10 * inlay, Z)
Zs = M.blur(Z, 0.05 * K); gy, gx = np.gradient(Zs, 1 / K); join = (np.abs(yy - BACK) < 0.3) | (np.abs(yy - EDGE - 2.4) < 0.25); gx[join] = 0; gy[join] = 0
N = np.stack([-gx, -gy, np.ones_like(Z)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); st.z[:], st.n[:], st.c[:] = Z, N, C; st.m[:] = CLOTH; st.m[FR] = WOOD; st.m[inlay] = METAL
del T, pat, worn, Zf, Zp, fold, grain, Zs, gx, gy, N, C, over, band, ln, arc, e, cr, ros, an, Y, Z


# ---- helpers ------------------------------------------------------------------------------------------------------
def lathe(prof, place, col, mat, n=90, rows=6, fn=None):
    """prof: (radius, height) points, joined smoothly. fn(angle, height, radius) may return a changed colour."""
    p = M.spline(prof, rows); a, b = grid(len(p), n); r, h = np.maximum(p[:, :1], 0) * np.ones_like(a), p[:, 1:] * np.ones_like(a); t = b * TAU
    st.surf(place(np.stack([r * np.sin(t), h, r * np.cos(t)], -1)), col if fn is None else fn(t, h, r), mat); return p


def frame(x, y, z, tilt, lean=0.0, s=1.0):
    """Local: x right, y up along the axis, z to the viewer. The axis tips towards the viewer by tilt, sideways by lean."""
    c, sn, cl, sl = np.cos(tilt), np.sin(tilt), np.cos(lean), np.sin(lean); R = V(1, 0, 0), V(0, -c, sn), V(0, sn, c)
    def at(P):
        P = np.asarray(P, F) * s; X, Y_, Z_ = P[..., 0] * cl + P[..., 1] * sl, P[..., 1] * cl - P[..., 0] * sl, P[..., 2]
        return V(x, y, z) + X[..., None] * R[0] + Y_[..., None] * R[1] + Z_[..., None] * R[2]
    return at


# ---- bolster ------------------------------------------------------------------------------------------------------
def bolster(x0, x1, y, r):
    a, b = grid(260, 150); u = a * (x1 - x0); e = np.minimum(u, x1 - x0 - u); rr = r * (1 - 0.10 * (1 - sm(0, 9, e))) * np.sqrt(np.clip(1 - np.clip(1 - e / 2.6, 0, 1) ** 2.4, 0.0004, 1)); t = b * TAU
    puck = 0.10 * np.sin(t * 30) * np.exp(-e / 2.5) + 0.10 * np.sin(u * 0.7 + 2 * np.sin(t * 2)) + 0.05 * np.sin(u * 1.9 + t * 3); rr = np.maximum(rr + puck * (rr > 1), 0.02)
    z = floor(y) + r - 1; c = np.where(((np.abs(e - 5.4) < 0.5) | (np.abs(e - 9.0) < 0.5))[..., None], BRASS * 0.85, MADDER * 1.25)
    zig = (e > 5.9) & (e < 8.5) & (np.abs(((t * r / 2.6) % 1) - 0.5) * 2 * 1.3 > np.abs(e - 7.2)); c = np.where(zig[..., None], V(0.90, 0.62, 0.24), c)
    st.surf(np.stack([x0 + u, y - r + 1.2 - rr * np.cos(t) * 0.97, z + rr * np.sin(t)], -1), c, VELVET)
bolster(19, 93, 132.0, 7.4)


# ---- shama: brass stand, candle; the glass is laid over the picture at the end ----------------------------------------
LAMPS = [(8.6, 131.5, 1.0), (91.2, 134.2, 0.92)]
for x, y, s in LAMPS:
    at = frame(x, y, floor(y) + (0 if x < 50 else 26), 0.16, 0, s)
    lathe([(4.7, 0), (4.6, 0.5), (3.6, 1.0), (2.2, 1.5), (1.2, 2.3), (0.8, 3.3), (1.35, 4.2), (1.5, 4.8), (0.8, 5.6), (0.7, 6.8), (1.2, 7.6), (2.6, 8.2), (3.5, 8.7), (3.6, 9.3), (3.2, 9.35), (1.2, 9.2), (0, 9.2)], at, BRASS, METAL)
    lathe([(1.25, 9.0), (1.25, 13.3), (1.05, 13.8), (0.6, 13.65), (0, 13.6)], at, V(1.0, 0.86, 0.62), BONE, 40)
    st.tube(at(np.array([[0, 13.6, 0], [0.05, 14.2, 0], [0.12, 14.7, 0]], F)), [0.10 * s], V(0.05, 0.04, 0.03), SYAHI)


# ---- sitar --------------------------------------------------------------------------------------------------------
# Local: u along the neck from the tail (0) to the head (94), v across (+ is the peg side), w out of the soundboard.
def sitar(ox, oy, oz, angle, roll, back):
    ca, sa, cr_, sr_, cb, sb = np.cos(angle), np.sin(angle), np.cos(roll), np.sin(roll), np.cos(back), np.sin(back)
    def at(P):
        P = np.asarray(P, F); u, v, w = P[..., 0], P[..., 1], P[..., 2]; v, w = v * cr_ + w * sr_, w * cr_ - v * sr_ # roll: the board looks a little upwards
        u, w = u * cb + w * sb, w * cb - u * sb # the neck leans back to the bolster
        return np.stack([ox + ca * u - sa * v, oy - sa * u - ca * v, oz + w], -1)
    out = M.spline([(0, 0.05), (0.35, 3.0), (1.6, 6.4), (4.6, 10.0), (9.0, 12.3), (13.6, 12.9), (18.2, 11.7), (22.4, 9.0), (26.0, 6.3), (29.2, 4.5), (32.0, 3.75), (35.0, 3.55)], 16); uo, ho = out[:, 0], out[:, 1]
    # gourd: lacquered toon wood with carved ribs near the neck
    a, b = grid(len(out), 130); u, h, ph = uo[:, None] * np.ones_like(a), ho[:, None] * np.ones_like(a), (b - 0.5) * np.pi
    deep = np.interp(uo, [0, 2, 7, 14, 20, 26, 31, 35], [0.3, 6.0, 11.5, 13.0, 11.0, 7.0, 4.4, 3.6])[:, None]; carve = 0.28 * np.abs(np.sin(ph * 9)) * sm(17, 22, u) * (1 - sm(30, 33, u))
    g = np.sin(u * 1.1 + 2.4 * np.sin(ph * 2 + u * 0.1)); st.surf(at(np.stack([u, (h + 0.25) * np.sin(ph), -0.5 - (deep - carve) * np.cos(ph)], -1)), TOON * 0.80 * (1 + 0.10 * g - 1.2 * (0.28 - carve) * sm(17, 22, u) * (1 - sm(30, 33, u)) * 0.5)[..., None], WOOD)
    # soundboard with bone binding and two carved leaves
    a, b = grid(len(out), 200); u, h, q = uo[:, None] * np.ones_like(a), ho[:, None] * np.ones_like(a), b * 2 - 1; v = h * q; ed = h * (1 - np.abs(q)); w = 1.25 * (1 - (np.abs(q)) ** 2.2) * np.clip(h / 12, 0, 1)
    gr = np.sin(v * 7.5 + 0.8 * np.sin(u * 0.35)) * 0.5 + np.sin(v * 17 + np.sin(u * 0.2)) * 0.3; c = V(0.80, 0.43, 0.155) * (1 + 0.09 * gr)[..., None]
    c = np.where((ed < 1.55)[..., None], DARK, c); c = np.where(((ed < 1.35) & (ed > 0.5))[..., None], IVORY, c); dots = (ed < 1.35) & (ed > 0.5) & (np.abs(((u * 1.0 + np.abs(v) * 0.9) % 1.5) - 0.75) < 0.22); c = np.where(dots[..., None], V(0.33, 0.05, 0.05), c)
    for sd in (1, -1): # painted-and-carved vine on both shoulders of the board
        for j, uu in enumerate(np.linspace(5.5, 23.5, 8)):
            vv = sd * (np.interp(uu, uo, ho) - 3.1); ang = (0.25 if j % 2 else -0.45) * sd + sd * (0.9 - uu * 0.075); du, dv = u - uu, v - vv; l, m = du * np.cos(ang) + dv * np.sin(ang), -du * np.sin(ang) + dv * np.cos(ang); leaf = np.abs(m) < 0.42 * np.sqrt(np.clip(1 - (l / 1.35) ** 2, 0, 1)) * (1 - 0.3 * l); c = np.where(leaf[..., None], V(0.27, 0.085, 0.035), c)
    st.surf(at(np.stack([u, v, w], -1)), c, WOOD)
    # neck: hollow, rounded at the back, bone strip along both edges
    a, b = grid(60, 90); u, ph = 31 + a * 62.5, (b - 0.5) * np.pi; hw = 3.55 - 0.25 * a; st.surf(at(np.stack([u, hw * np.sin(ph), -0.1 - 3.5 * np.cos(ph)], -1)), TOON * 0.75 * (1 + 0.1 * np.sin(u * 0.5 + 9 * b))[..., None], WOOD)
    a, b = grid(260, 110); u, q = 29.5 + a * 64, b * 2 - 1; hw = 3.55 - 0.25 * a; v = hw * q; ed = hw * (1 - np.abs(q)); w = 0.55 * (1 - sm(0.45, 0.8, ed)) + 0.05
    c = V(0.46, 0.175, 0.065) * (1 + 0.10 * np.sin(v * 8 + 0.9 * np.sin(u * 0.22)))[..., None]; c = np.where(((ed < 0.62) & (ed > 0.2))[..., None], IVORY, c); st.surf(at(np.stack([u, v, w], -1)), c, WOOD)
    # leaf-shaped overlay where neck and body meet
    a, b = grid(90, 90); u = 24.0 + a * 9.5; q = b * 2 - 1; hw = 3.3 * np.sqrt(np.clip(np.sin(np.pi * (0.10 + 0.82 * a) ** 0.8), 0, 1)) * (0.93 + 0.07 * np.abs(np.sin(a * 16))); st.surf(at(np.stack([u, hw * q, 0.85 + 0.5 * (1 - q * q) - 0.16 * np.exp(-((q * hw / 0.18) ** 2)) - 0.12 * (np.abs(np.sin((a * 9 - np.abs(q)) * np.pi)) < 0.25)], -1)), DARK * 1.5, WOOD)
    # end of the head, with a bone cap
    a, b = grid(20, 90); t = b * TAU; st.surf(at(np.stack([93.3 + 1.5 * np.sin(a * np.pi / 2), 3.3 * np.cos(a * np.pi / 2) * np.cos(t), -1.5 + 2.2 * np.cos(a * np.pi / 2) * np.sin(t)], -1)), IVORY, BONE)
    # second gourd behind the upper neck
    a, b = grid(70, 120); th, t = a * np.pi, b * TAU; r = 6.3; st.surf(at(np.stack([76 + r * np.cos(th) * 0.96, r * np.sin(th) * np.cos(t), -8.6 + r * np.sin(th) * np.sin(t)], -1)), TOON * 0.72 * (1 - 0.55 * (np.abs(np.cos(th) * 6.3) < 0.28))[..., None] * (1 + 0.06 * np.sin(t * 12))[..., None], WOOD)
    # bridges: wide bone jawari under the main strings, a low one for the sympathetic strings
    def plate(u0, lu, lv, z0, z1, col):
        a, b = grid(40, 60); q, s = a * 2 - 1, b * 2 - 1; top = z1 - 0.30 * np.abs(q) ** 2; st.surf(at(np.stack([u0 + q * lu, s * lv, top], -1)), col, BONE)
        for sg in (-1, 1): a, b = grid(12, 60); s = b * 2 - 1; st.surf(at(np.stack([u0 + sg * lu + 0 * a, s * lv, z0 + a * (z1 - 0.3 - z0)], -1)), col * 0.9, BONE)
        for sg in (-1, 1): a, b = grid(12, 24); q = b * 2 - 1; st.surf(at(np.stack([u0 + q * lu, sg * lv + 0 * a, z0 + a * (z1 - 0.3 * q * q - z0)], -1)), col * 0.8, BONE)
    plate(12.2, 1.05, 3.5, 1.0, 3.3, IVORY); plate(17.2, 0.5, 2.6, 1.0, 2.05, IVORY * 0.9)
    plate(80.6, 0.22, 3.0, 0.0, 1.9, IVORY); plate(82.4, 0.22, 3.0, 0.0, 1.9, IVORY); plate(1.3, 0.7, 1.9, 0.2, 1.3, IVORY * 0.9)
    # twenty moveable frets: bowed brass rods at equal-tempered places, tied with thread below the edge
    S = 80.6 - 12.2
    for n in range(1, 21):
        uu = 12.2 + S * 2 ** (-n / 12); v = np.linspace(-3.75, 3.75, 9); st.tube(at(np.stack([0 * v + uu, v, 0.55 + 1.0 * (1 - (v / 3.75) ** 2)], -1)), [0.21], BRASS * 1.05, METAL, 8, 4)
        for sg in (-1, 1): st.tube(at(np.array([[uu, sg * 3.7, 0.6], [uu, sg * 3.85, -0.6], [uu, sg * 3.3, -2.0]], F)), [0.17], V(0.75, 0.62, 0.35), CLOTH, 6, 4)
    # strings: seven over the jawari (the two drone strings end at pegs on the neck), eleven thin ones below the frets
    for j in range(7):
        v0, v1, end = -2.9 + j * 0.96, -2.35 + j * 0.78, 80.6 if j < 5 else (64.5, 53.0)[j - 5]
        if j >= 5: v1 = 3.45
        st.tube(at(np.array([[1.3, (j - 3) * 0.5, 1.35], [12.2, v0, 3.42]], F)), [0.05], V(1.0, 0.90, 0.70), METAL, 5, 6); st.tube(at(np.array([[12.2, v0, 3.42], [end, v1, 2.05 if j < 5 else 1.2]], F)), [0.05], V(1.0, 0.90, 0.70), METAL, 5, 30)
    for j in range(5): st.tube(at(np.array([[80.6, -2.35 + j * 0.78, 2.0], [84.5 + j * 1.5, -1.6 + j * 0.8, 1.2]], F)), [0.06], V(1, 0.9, 0.7), METAL, 5, 6)
    pegs = np.linspace(38.5, 75.5, 11)
    for j in range(11): v0 = -2.2 + j * 0.44; st.tube(at(np.array([[4, v0 * 0.7, 1.0], [17.2, v0, 2.12], [pegs[j] - 1, v0, 0.55]], F)), [0.03], V(0.95, 0.82, 0.6), METAL, 5, 14)
    def peg(u0, v0, w0, dirn, s): # turned peg: shank, neck, fluted knob with a bone tip
        P = M.spline([(0.30, 0), (0.34, 1.0), (0.30, 1.6), (0.62, 1.9), (0.40, 2.3), (0.85, 3.0), (1.05, 3.9), (0.80, 4.7), (0.30, 5.05), (0, 5.1)], 5) * s; a, b = grid(len(P), 40); t = b * TAU; r = P[:, :1] * (1 + 0.10 * np.abs(np.sin(t * 4)) * (P[:, 1:] > 2.4 * s)); h = P[:, 1:] * np.ones_like(a)
        q = np.stack([u0 + r * np.cos(t), v0 + h, w0 + r * np.sin(t)], -1) if dirn == "v" else np.stack([u0 + r * np.cos(t), v0 + r * np.sin(t), w0 + h], -1); st.surf(at(q), np.where((h > 4.75 * s)[..., None], IVORY, DARK * 1.7), WOOD)
    for x in pegs: peg(x, 3.2, -1.3, "v", 0.5)
    for x in (53.0, 64.5): peg(x + 1.2, 3.2, -0.4, "v", 1.0)
    for x in (84.6, 87.8, 91.0): peg(x, 3.1, -1.4, "v", 1.12)
    for x, v in ((86.2, -0.9), (89.8, 0.5)): peg(x, v, 0.0, "w", 1.0)
sitar(5.0, 154.5, 86.0, np.radians(27.5), np.radians(24), np.radians(20))


# ---- tabla: dayan (wood) and bayan (metal), each on a cloth ring ------------------------------------------------------
def rope_ring(at, R, h, r, n, col, mat, strands=3, wr=0.55):
    for s in range(strands):
        t = np.linspace(0, TAU, 220); p = t * n + s * TAU / strands; st.tube(at(np.stack([(R + r * np.cos(p)) * np.sin(t), h + r * np.sin(p), (R + r * np.cos(p)) * np.cos(t)], -1)), [wr], col * (1.06 - 0.08 * s), mat, 8, 2)


def cushion(at, R, r, c1, c2):
    a, b = grid(300, 90); t, p = a * TAU, b * TAU; w = np.sin(t * 11 + p); rr = r * (1 + 0.05 * np.abs(np.sin(t * 11 + p)) ** 0.5); st.surf(at(np.stack([(R + rr * np.cos(p)) * np.sin(t), r * 0.82 + rr * 0.82 * np.sin(p), (R + rr * np.cos(p)) * np.cos(t)], -1)), np.where((np.abs(w) < 0.16)[..., None], BRASS * 0.9, np.where((w > 0)[..., None], c1, c2)), VELVET)


def head(at, R, h, off, rs, inner):
    """Goat skin: outer ring (chanti), open skin (maidan), and the black paste (syahi) built up in thin layers."""
    a, b = grid(150, 240); r, t = a * R, b * TAU; x, z = r * np.sin(t), r * np.cos(t); d = np.hypot(x - off[0], z - off[1]); c = V(0.94, 0.83, 0.63) * (1 + 0.03 * np.sin(x * 3 + z) + 0.02 * np.sin(z * 7))[..., None]; y = h + 0 * a
    ring = r > inner; c = np.where(ring[..., None], V(0.84, 0.66, 0.43), c); y = y + 0.14 * sm(inner - 0.05, inner + 0.15, r) - 0.9 * sm(R - 0.8, R, r) ** 2; c = c * (1 - 0.5 * np.exp(-(((r - inner) / 0.13) ** 2)))[..., None]
    pas = d < rs; c = np.where(pas[..., None], V(0.030, 0.028, 0.032) * (1 + 0.5 * (np.sin(d * 15) > 0.72))[..., None], c); y = y + 0.16 * sm(rs, rs - 0.5, d) + 0.12 * sm(rs * 0.6, rs * 0.55, d)
    c = np.where(((d >= rs) & (d < rs + 0.16))[..., None], V(0.45, 0.33, 0.22), c); st.surf(at(np.stack([x, y, z], -1)), c, BONE); m = pas[:-1:6, :-1:6]
    a, b = grid(60, 200); d, t = a * rs, b * TAU; st.surf(at(np.stack([off[0] + d * np.sin(t), h + 0.17 + 0.13 * sm(rs * 0.62, rs * 0.55, d) - 0.2 * sm(rs - 0.25, rs, d), off[1] + d * np.cos(t)], -1)), V(0.035, 0.032, 0.036) * (1 + 0.9 * (np.sin(d * 14) > 0.8))[..., None], SYAHI)


def straps(at, prof, h0, h1, n, bulge=None, w=0.30):
    """One long leather strap laced between the head ring and the base ring: a narrow zigzag all round."""
    hs = np.linspace(h1, h0, 11); order = np.argsort(prof[:, 1]); rad = lambda h: np.interp(h, prof[order, 1], prof[order, 0])
    for i in range(n * 2):
        a0 = i * TAU / (2 * n); a1 = a0 + (1 if i % 2 else -1) * TAU / (2 * n) * 0.55; q = (h1 - hs) / (h1 - h0); a = a0 + (a1 - a0) * q; r = rad(hs) + 0.16 + (bulge(hs) if bulge else 0)
        for s in (-1, 1): aa = a + s * w * 0.55 / r; st.tube(at(np.stack([r * np.sin(aa), hs, r * np.cos(aa)], -1)), [w * 0.62], V(0.90, 0.76, 0.53), BONE, 7, 3)


def dayan(x, y, s, tilt, lean):
    at = frame(x, y, floor(y) + 3, tilt, lean, s); cushion(at, 5.6, 2.3, V(0.05, 0.27, 0.27), V(0.78, 0.66, 0.44)); up = lambda P: at(np.asarray(P, F) + V(0, 2.0, 0))
    grain = lambda t, h, r: V(0.34, 0.125, 0.055) * (1 + 0.16 * np.sin(t * 9 + 1.6 * np.sin(h * 0.5)) + 0.08 * np.sin(t * 31))[..., None]
    p = lathe([(0, 0), (4.6, 0), (6.4, 0.7), (7.3, 3.0), (7.5, 6.0), (7.2, 10.0), (6.6, 14.5), (6.1, 18.6)], up, None, WOOD, 160, 8, grain); bl = lambda h: 1.9 * np.exp(-(((h - 7.6) / 1.9) ** 2))
    for i in range(8): # gatta: loose wooden blocks that tighten the straps
        a = (i + 0.35) * TAU / 8; R = 8.45; c, t = V(np.sin(a), 0, np.cos(a)), V(np.cos(a), 0, -np.sin(a)); u, b = grid(40, 40); q = u * 2 - 1; rr = 1.12 * np.sqrt(np.clip(1 - np.abs(q) ** 10, 0, 1)); st.surf(up(c * (R + rr * np.cos(b * TAU))[..., None] + t * (q * 1.9)[..., None] + V(0, 1, 0) * (7.6 + rr * np.sin(b * TAU))[..., None]), V(0.62, 0.33, 0.13) * (1 + 0.1 * np.sin(b * 40))[..., None], WOOD)
    straps(up, p, 1.0, 18.2, 16, bl, 0.36); rope_ring(up, 5.3, 0.9, 0.45, 20, V(0.80, 0.64, 0.42), BONE, 2, 0.45); rope_ring(up, 6.15, 18.3, 0.55, 22, V(0.90, 0.76, 0.54), BONE, 3, 0.52); head(up, 6.1, 19.35, (0, 0), 2.85, 4.75)


def bayan(x, y, s, tilt, lean):
    at = frame(x, y, floor(y) + 3, tilt, lean, s); cushion(at, 6.6, 2.5, V(0.50, 0.05, 0.08), V(0.80, 0.68, 0.46)); up = lambda P: at(np.asarray(P, F) + V(0, 2.2, 0))
    ham = lambda t, h, r: V(0.90, 0.87, 0.82) * (1 - 0.55 * (np.abs(h - 9.9) < 0.12) - 0.4 * (np.abs(h - 9.3) < 0.07))[..., None]
    p = lathe([(0, 0), (3.6, 0.1), (6.4, 1.6), (9.2, 5.0), (10.6, 9.0), (10.7, 12.6), (10.1, 15.6), (9.6, 17.2)], up, None, CHROME, 200, 8, ham); straps(up, p, 2.4, 16.9, 11, None, 0.34)
    rope_ring(up, 6.9, 2.1, 0.5, 24, V(0.80, 0.64, 0.42), BONE, 2, 0.45); rope_ring(up, 9.7, 16.9, 0.62, 32, V(0.90, 0.76, 0.54), BONE, 3, 0.56); head(up, 9.65, 18.1, (0.9, -2.2), 3.9, 8.05)
dayan(50.0, 161.2, 1.1, np.radians(38), np.radians(-5)); bayan(77.5, 161.4, 1.1, np.radians(42), np.radians(7))


# ---- light ---------------------------------------------------------------------------------------------------------
z, n, c, m = st.z, st.n, st.c, st.m; L = V(0.38, -0.46, 0.80); L /= np.linalg.norm(L)
sh = M.blur(M.shadow(z, L, K, 15, 48, 0.24), 0.22 * K); sh = np.where((yy >= BACK) & (m == CLOTH), 0.30 + 0.70 * sh, sh); ao = np.ones_like(z)
for r, g in ((0.5, 0.5), (1.4, 0.5), (3.6, 0.55)): d = M.blur(z, r * K) - z; ao *= 1 - np.tanh(np.clip(d, 0, None) / (r * 1.6)) * g
ell = np.sqrt(((xx - 50) / 61) ** 2 + ((yy - 53) / 63) ** 2); wall = (yy < BACK) & (z < -10)
pool = 1 - sm(0.84, 1.10, ell + 0.012 * big); stage_ = 0.98 * np.exp(-(((xx - 52) / 52) ** 4) - ((yy - 150) / 26) ** 4) + 0.10
spot = np.where(wall, -0.02 + 1.0 * pool, np.maximum(stage_, 0.0)); spot = np.where(FR, 0.55 * np.exp(-((xx - 50) / 46) ** 4) + 0.25, spot)
key = V(1.60, 1.42, 1.14); fill = V(0.235, 0.265, 0.27); nl = np.clip((n * L).sum(-1), 0, 1)
E_ = fill * (ao * (0.72 - 0.28 * n[..., 1]) * np.where(wall, 0.55 + 0.45 * pool, 1))[..., None] * np.where(wall[..., None], V(0.42, 1.02, 1.10) + V(0.58, -0.02, -0.10) * pool[..., None], 1) + key * (nl * sh * spot * (0.55 + 0.45 * ao))[..., None]
pts = [(x, y - 14.8 * s, floor(y) + (0 if x < 50 else 26) + 2.5, s) for x, y, s in LAMPS]
for x, y, zz, s in pts:
    dx, dy, dz = x - xx, y - yy, zz - z; d2 = dx * dx + dy * dy + dz * dz + 9; l = np.clip((n[..., 0] * dx + n[..., 1] * dy + n[..., 2] * dz) / np.sqrt(d2), 0, 1) * 0.8 + 0.2; E_ += V(1.0, 0.56, 0.22) * (l * 210 / d2 * (0.5 + 0.5 * ao))[..., None]
col = c * E_; velvet = m == VELVET; rim = (1 - np.clip(n[..., 2], 0, 1)) ** 2; col += np.where(velvet[..., None], c * (rim * 0.9 * (0.35 + 0.65 * sh * spot))[..., None] * V(1.3, 1.0, 0.9), 0)
H_ = L + V(0, 0, 1); H_ /= np.linalg.norm(H_); nh = np.clip((n * H_).sum(-1), 0, 1); vis = sh * np.minimum(spot, 1)
for k_, pw, g in ((WOOD, 46, 0.42), (WOOD, 9, 0.07), (BONE, 24, 0.16), (SYAHI, 16, 0.22)): col += key * np.where(m == k_, nh**pw * g * vis, 0)[..., None]
# metal: a simple room reflected (bright key from above right, warm stage below, dark teal between)
me = m == METAL; nn = n[me]; rx, ry, rz = 2 * nn[:, 2] * nn[:, 0], 2 * nn[:, 2] * nn[:, 1], 2 * nn[:, 2] ** 2 - 1
env = V(0.10, 0.15, 0.16) + V(1.25, 1.12, 0.92) * (sm(0.60, 0.95, rx * L[0] * 1.05 + ry * L[1] + rz * L[2]))[:, None] * 1.5 + V(0.62, 0.50, 0.36) * sm(0.05, 0.75, ry)[:, None] + V(0.55, 0.66, 0.58) * (sm(0.1, 0.6, -ry) * 0.55)[:, None]
env += V(1.0, 0.55, 0.22) * (np.exp(-((rx + 0.85) ** 2 + ry**2) * 9) + 0.6 * np.exp(-((rx - 0.9) ** 2 + ry**2) * 9))[:, None]; col[me] = c[me] * env * (0.35 + 0.65 * ao[me] * (0.45 + 0.55 * vis[me]))[:, None] + 0.25 * col[me]
# polished bowl of the bayan: white sheet below, dark line of the room at the horizon, lit wall above, one hard light
me = m == CHROME; nn = n[me]; rx, ry, rz = 2 * nn[:, 2] * nn[:, 0], 2 * nn[:, 2] * nn[:, 1], 2 * nn[:, 2] ** 2 - 1; w_ = 0.05 * np.sin(rx * 9)
env = V(0.74, 0.66, 0.53) * (sm(0.16, 0.46, ry + w_) * (1 - 0.55 * sm(0.5, 1.0, ry)))[:, None] + V(0.05, 0.055, 0.06) + V(0.36, 0.05, 0.05) * (np.exp(-(((ry + 0.02 + w_) / 0.07) ** 2)))[:, None] + V(0.40, 0.50, 0.44) * (sm(-0.16, -0.5, ry + w_))[:, None] + V(1.7, 1.5, 1.2) * sm(0.90, 0.97, rx * L[0] + ry * L[1] + rz * L[2])[:, None]
env *= (0.45 + 0.55 * sm(1.0, 0.55, np.abs(rx)))[:, None]; env += V(0.9, 0.5, 0.2) * (np.exp(-((rx - 0.88) ** 2 + (ry + 0.1) ** 2) * 22))[:, None]; col[me] = c[me] * env * (0.30 + 0.70 * ao[me])[:, None]
del E_, nl, nh, n, c, rim, d2, dx, dy, dz


# ---- down to card size, flames, glass, grain ------------------------------------------------------------------------
def small(A):
    ch = [np.asarray(Image.fromarray(A[..., i].astype(F)).resize((W, 2 * W), Image.BOX if abs(SS - 1) < 0.01 else Image.LANCZOS)) for i in range(A.shape[-1])]; return np.stack(ch, -1)
img = small(np.minimum(col, 1.6)).clip(0, None); del col; k = W / 100
Yc, Xc = np.meshgrid((np.arange(2 * W, dtype=F) + 0.5) / k, (np.arange(W, dtype=F) + 0.5) / k, indexing="ij")
zs = np.asarray(Image.fromarray(z).resize((W, 2 * W), Image.BILINEAR))
for x, y, zz, s in pts:
    X, Y = (Xc - x) / s, (y + 14.8 * s - Yc) / s - 0.0; front = (zs < zz + 6)
    t = np.clip((Y - 14.0) / 5.0, 0, 1); hw = 0.95 * np.sin(np.pi * np.clip(t, 0, 1) ** 0.62).clip(0) ** 0.9 * (1 - 0.25 * t); fx = X - 0.12 * np.sin(t * 2.6); body = sm(1.05, 0.55, np.abs(fx) / (hw + 1e-3)) * ((Y > 14.0) & (Y < 19.0))
    g = np.exp(-np.hypot(X, (Y - 16) / 1.25) / 2.4) * 0.60 + np.exp(-np.hypot(X, Y - 16) / 9) * 0.26; img += V(1.0, 0.55, 0.20) * g[..., None] * np.where(front, 1, 0.25)[..., None]
    fl_ = V(1.0, 0.60, 0.16) + (V(1.0, 0.95, 0.72) - V(1.0, 0.60, 0.16)) * sm(0.95, 0.15, np.abs(fx) / (hw + 1e-3) + 0.35 * np.abs(t - 0.38))[..., None]; fl_ = fl_ * (1 - 0.0 * t)[..., None]; img += (fl_ * 1.25 - img) * (body * front)[..., None]
    yp, rp = zip((9.0, 2.5), (10.0, 3.5), (12.5, 4.35), (15.0, 4.25), (18.0, 3.3), (21.0, 2.75), (23.0, 3.0), (24.3, 3.6)); R = np.interp(Y, yp, rp); R = M._box(R.astype(F), 0.6 * k, 0); q = X / R; inn = (np.abs(q) < 1) & (Y > 9.1) & (Y < 24.3) & front
    edge = np.clip(np.abs(q), 0, 1) ** 9; streak = np.exp(-(((q - 0.62) / 0.09) ** 2)) * sm(10, 12, Y) * (1 - sm(18, 23, Y)) + 0.5 * np.exp(-(((q + 0.72) / 0.06) ** 2)) * sm(11, 13, Y) * (1 - sm(15, 21, Y))
    img += (V(1.0, 0.86, 0.62) * (edge * 0.42 + streak * 0.55 + 0.035)[..., None] - img * (edge * 0.35)[..., None]) * inn[..., None]
    for yr, rr in ((24.3, 3.6),): d = np.abs(np.hypot(X / rr, (Y - yr) / (rr * 0.20)) - 1) * rr * 0.5; img += V(1.0, 0.88, 0.66) * (sm(0.32, 0.05, d) * 0.6 * front * (np.abs(X) < rr + 0.4))[..., None]
e = np.minimum(np.minimum(Xc, 100 - Xc), np.minimum(Yc, 200 - Yc)); img *= (1 - 0.22 * np.exp(-e / 7))[..., None]
img *= 1 + (M.blur(rng.standard_normal((2 * W, W)).astype(F), 0.6 * W / 1080) * 0.028)[..., None]
img = np.where(img > 0.78, 0.78 + 0.22 * np.tanh((img - 0.78) / 0.30), img).clip(0, 1) ** (1 / 1.12)
os.makedirs(os.path.dirname(OUT), exist_ok=True); Image.fromarray((img * 255 + rng.random((2 * W, W, 1)) * 0.9).clip(0, 255).astype(np.uint8)).save(OUT, **({"quality": 84, "method": 6} if OUT.endswith("webp") else {})); print(OUT, os.path.getsize(OUT) // 1024, "KB")
