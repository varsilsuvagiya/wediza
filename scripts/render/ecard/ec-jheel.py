"""Art of the eCard "Jheel": a marble palace window with stone inlay at blue hour; on the lake two swans have swum
apart and back together, and their wake has drawn a heart.
  python scripts/render/ecard/ec-jheel.py [width=1080] [oversample=1.5] [out dir]"""
import importlib.util, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("mesh", os.path.join(here, "ec-chameli.mesh.py")); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
F = np.float32; A3 = lambda *c: np.array(c, F)
W = int(sys.argv[1]) if len(sys.argv) > 1 else 1080
SS = float(sys.argv[2]) if len(sys.argv) > 2 else 1.5
OUT = sys.argv[3] if len(sys.argv) > 3 else os.path.join(here, "../../../public/templates/ecard/ec-jheel")
H, U, rng, TAU = W * 2, W / 100, np.random.default_rng(23), 6.28319
yy, xx = np.meshgrid(np.linspace(0, 200, H, dtype=F), np.linspace(0, 100, W, dtype=F), indexing="ij")
HZ = 93.0 # water line of the far shore
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mix = lambda a, b, k: a + (b - a) * (k[..., None] if np.ndim(k) else k)
hexc = lambda h: A3(*[int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
def rs(a, w, h): return np.stack([np.asarray(Image.fromarray(a[..., i].astype(F)).resize((w, h), Image.LANCZOS)) for i in range(a.shape[-1])], -1)


# ---- the view: sky, hills, the palace on the far shore -------------------------------------------------------------
def view():
    stops = [(0, "18305f"), (30, "1f4079"), (55, "2b5590"), (74, "3c679b"), (82, "4a73a3"), (87, "94a5ba"), (91, "e6b795"), (94, "f0a877")]
    im = np.stack([np.interp(yy, [s[0] for s in stops], [hexc(s[1])[i] for s in stops]).astype(F) for i in range(3)], -1)
    big = sum(M.blur(rng.standard_normal((250, 64)).astype(F), 9 / 2 ** i) * 9 / 2 ** i * 3.3 * 0.62 ** i for i in range(4)); big = big[20:220, 20:44]; big = np.asarray(Image.fromarray(big.astype(F)).resize((W, H), Image.BICUBIC)); fine = M.noise((H // 5, W), W * 0.12, rng, 5); big = big + 0.28 * np.asarray(Image.fromarray(fine).resize((W, H), Image.BICUBIC)); band = ss(78, 88, yy)
    c = ss(0.25, 1.5, big) * (0.16 + 0.6 * band); im = mix(im, mix(hexc("7f9cc4"), hexc("f3b48f"), ss(68, 92, yy)), c * 0.75)
    c = ss(0.3, 1.6, -big) * (0.20 + 0.4 * band); im = mix(im, mix(hexc("16294f"), hexc("51709c"), ss(50, 90, yy)), c * 0.55)
    for _ in range(70): # first stars
        x, y = rng.integers(0, W), int(rng.uniform(12, 62) * U); im[y, x] += rng.uniform(0.1, 0.5) * (1 - y / U / 75)
    for base, amp, col, f in ((84.5, 4.2, "7f93b4", 0.6), (88.2, 3.0, "53709c", 1.1), (90.8, 1.5, "35527f", 2.0)):
        line = base - amp * (0.5 * np.sin(xx[0] / 15 * f + base) + 0.35 * np.sin(xx[0] / 6.1 * f + base * 2) + 0.15 * np.sin(xx[0] / 2.3 * f)) + np.interp(xx[0], np.linspace(0, 100, 201), M.blur(rng.standard_normal((3, 201)).astype(F), 1)[1]) * 0.35
        k = np.clip((yy - line[None]) * U * 0.7 + 0.5, 0, 1); im = mix(im, mix(hexc(col), hexc("c9a79b"), ss(line.min(), 94, yy) * 0.30), k)
    q = 4; S = Image.new("RGBA", (W * q // 2, int(16 * U * q / 2))); d = ImageDraw.Draw(S); g = lambda x, y: (x * U * q / 2, (y - 80) * U * q / 2)
    wall, dark, lit = (126, 130, 156, 255), (74, 86, 122, 255), (255, 206, 130, 255)
    def box(x0, y0, x1, y1, c=wall): d.rectangle([*g(x0, y0), *g(x1, y1)], fill=c)
    def dome(x, y, r): # bulbous dome on a ring, with a finial
        t = np.linspace(0, np.pi, 30); d.polygon([g(x + r * np.cos(a) * (1 + 0.12 * np.sin(2 * abs(np.pi / 2 - a))), y - r * 1.15 * np.sin(a) ** 0.85 - 0.35 * r * max(0, np.sin(a)) ** 14) for a in t], fill=wall); d.polygon([g(x + 0.1 * r, y), g(x + r, y), g(x + 0.7 * r, y - 0.75 * r)], fill=dark); d.line([g(x, y - r), g(x, y - 2.1 * r)], fill=wall, width=max(1, int(0.12 * U * q / 2)))
    def pavilion(x, y, w, h): # chhatri
        box(x - w / 2, y - h * 0.18, x + w / 2, y); box(x - w * 0.62, y - h, x + w * 0.62, y - h * 0.84)
        for s in np.linspace(-0.45, 0.45, 4): box(x + s * w - 0.07, y - h, x + s * w + 0.07, y)
        dome(x, y - h, w * 0.46)
    box(55, 90.3, 91, HZ + 0.1); box(61, 88.6, 84, 90.5); box(67, 87.0, 77, 88.8)
    for x, y, w, h in ((56.6, 90.3, 2.2, 1.9), (62.6, 88.6, 2.2, 1.8), (82.4, 88.6, 2.2, 1.8), (68, 87.0, 1.7, 1.5), (76, 87.0, 1.7, 1.5), (89.2, 90.3, 2.2, 1.9)): pavilion(x, y, w, h)
    box(70, 86.2, 74, 87.1); dome(72, 86.2, 1.75)
    for y, x0, x1, n in ((91.4, 56.4, 90, 27), (89.35, 62.4, 83, 17), (87.7, 68.2, 76, 7)):
        for x in np.linspace(x0, x1, n):
            on = rng.random() < 0.72; d.pieslice([*g(x - 0.26, y - 0.3), *g(x + 0.26, y + 0.3)], 180, 360, fill=lit if on else dark); box(x - 0.26, y, x + 0.26, y + 0.62, lit if on else dark)
    for y, x0, x1 in ((90.3, 55, 91), (88.6, 61, 84), (87.0, 67, 77)): box(x0 - 0.3, y - 0.14, x1 + 0.3, y + 0.08, (168, 160, 172, 255))
    for _ in range(46): # trees of the island
        x = rng.choice([rng.uniform(51, 57), rng.uniform(89, 95)]); r = rng.uniform(0.5, 1.15); y = HZ - rng.uniform(0.2, 1.3); d.ellipse([*g(x - r, y - r * 0.8), *g(x + r, y + r)], fill=(40 + rng.integers(12), 62 + rng.integers(14), 96, 255))
    S = np.asarray(S.resize((W, int(16 * U)), Image.LANCZOS)).astype(F) / 255; y0 = int(80 * U); n = S.shape[0]; im[y0:y0 + n] = im[y0:y0 + n] * (1 - S[..., 3:]) + S[..., :3] * S[..., 3:] * A3(0.92, 0.94, 1)
    glow = np.exp(-(((xx - 72) / 20) ** 2 + ((yy - 90.5) / 3.6) ** 2))[..., None] * A3(0.20, 0.115, 0.04); return im + glow


heart_t = np.linspace(0, TAU, 900, dtype=F); hx = 50 + 2.10 * 16 * np.sin(heart_t) ** 3; hy = 107 + (12 - (13 * np.cos(heart_t) - 5 * np.cos(2 * heart_t) - 2 * np.cos(3 * heart_t) - np.cos(4 * heart_t))) * 1.62
def lake(sky):
    """Water mirrors the view; its slope comes from small waves (flatter and finer far away) and from the wake."""
    y0 = int(HZ * U); Y, X = yy[y0:], xx[y0:]; n = Y.shape[0]; dep = np.clip(Y - HZ, 0.02, None); far = np.clip(dep / 60, 0.03, 1.2)
    q = 4; gy, gx = np.meshgrid(np.linspace(HZ, 200, n // q), np.linspace(0, 100, W // q), indexing="ij"); D = np.full(gy.shape, 1e9, F); I = np.zeros(gy.shape, int) # distance to the heart
    for k in range(0, 896, 5):
        ax, ay, bx, by = hx[k], hy[k], hx[(k + 5) % 900], hy[(k + 5) % 900]; l = (bx - ax) ** 2 + (by - ay) ** 2 + 1e-9; f = np.clip(((gx - ax) * (bx - ax) + (gy - ay) * (by - ay)) / l, 0, 1)
        e = (gx - ax - f * (bx - ax)) ** 2 + ((gy - ay - f * (by - ay)) * 1.2) ** 2; m = e < D; D[m] = e[m]; I[m] = k
    D = np.asarray(Image.fromarray(np.sqrt(D)).resize((W, n), Image.BICUBIC)); T = np.abs(heart_t[I] - np.pi) / np.pi; T = np.asarray(Image.fromarray(T.astype(F)).resize((W, n), Image.BILINEAR)) # T: 1 at the swans, 0 at the far end of the wake
    ins = Image.new("L", (W, n)); ImageDraw.Draw(ins).polygon([((a) * U, (b - HZ) * U) for a, b in zip(hx, hy)], fill=255); ins = np.asarray(ins.filter(ImageFilter.GaussianBlur(U * 0.8))).astype(F) / 255
    uneven = M.noise((n, W), W * 0.16, rng, 3); w = (0.75 + 1.3 * (1 - T)) * (1 + 0.12 * uneven); amp = (0.72 + 0.28 * T) * np.clip(1 + 0.30 * uneven, 0.45, 1.5) * ss(0, 4, Y - HZ - 4); sd = np.where(ins > 0.5, -D, D)
    wake = amp * (np.exp(-(D / (0.55 * w + 0.35)) ** 2) * 1.25 + 0.55 * np.exp(-(D / (2.3 * w)) ** 2) * np.cos(sd * TAU / (1.0 + 0.5 * (1 - T))) + 0.20 * np.exp(-(D / (5.0 * w)) ** 2) * np.cos(sd * TAU / 1.9 + 1))
    waves = np.zeros_like(Y); py = np.log(dep + 1.5) * 15; px = (X - 50) / (0.35 + far)
    for _ in range(26):
        f = rng.uniform(0.35, 2.4); a = rng.normal(0, 0.30); ph = rng.uniform(0, TAU); waves += np.sin(f * 2.4 * (py * np.cos(a) + px * 0.16 * np.sin(a)) + ph + 0.8 * np.sin(px * 0.07 * f + ph)) / (1 + f) * 0.35
    gn = M.noise((n, W), W * 0.10, rng, 3); waves *= np.clip(0.55 + 0.45 * gn, 0.1, 1.5) * (1 - 0.72 * ins)
    hgt = waves * 0.40 * far ** 0.5 + wake * 0.60; sy, sx = np.gradient(hgt, 1 / U)
    ry = HZ - dep * 0.98 - np.clip(sy, -3, 3) * 5.0 * far ** 0.5 - 0.35 * far; rx = X + np.clip(sx, -3, 3) * 2.2 * far ** 0.5
    ix, iy = np.clip((rx * U).astype(int), 0, W - 1), np.clip((ry * U).astype(int), 0, y0 - 1); im = sky[iy, ix]; a = sky[np.clip(iy - int(0.5 * U), 0, y0 - 1), ix]; im = (im + a) / 2
    fres = np.clip(0.98 - 0.42 * np.clip(dep / 62, 0, 1) - 0.10 * np.clip(-sy, 0, 2), 0.3, 1)[..., None]; im = im * fres * A3(0.86, 0.93, 1.0) + hexc("0e2a52") * (1 - fres)
    crest = np.clip(-sy * 0.55 - 0.05, 0, 1) * np.clip(wake * 1.2 + 0.1, 0, 1); back = np.clip(sy * 0.5, 0, 1) * np.exp(-(D / (2.2 * w)) ** 2) * amp
    crest = M.blur(crest, 0.10 * U); im = mix(im, mix(hexc("f8d2b4"), hexc("e9f0fb"), ss(100, 130, Y)), np.clip(crest * 1.15, 0, 0.92)); im *= (1 - 0.42 * np.clip(back, 0, 1))[..., None]
    im *= (1 - 0.20 * ins * ss(116, 122, Y))[..., None]; fog = np.exp(-dep / 1.1)[..., None] * 0.45; im = im * (1 - fog) + hexc("d5ab9a") * fog
    out = sky.copy(); out[y0:] = im; return out, sy


# ---- swans -----------------------------------------------------------------------------------------------------------
WL = 114.5
def swan(st, x0, s, size=1.0):
    """Mute swan with lifted wings, side view, swimming towards s. Numbers are body units (y up from the water)."""
    at = lambda P: np.stack([x0 + s * P[..., 0] * size, WL - P[..., 1] * size, P[..., 2] * size], -1); w1 = A3(0.97, 0.965, 0.95)
    u, a = np.meshgrid(np.linspace(0, 1, 60, dtype=F), np.linspace(0, TAU, 50, dtype=F), indexing="ij"); X = -8.6 + 13.6 * u
    top = np.interp(u, [0, .08, .22, .45, .7, .88, .96, 1], [2.9, 2.9, 3.2, 3.9, 4.0, 3.2, 2.2, 1.0]); bot = np.interp(u, [0, .08, .22, .5, .8, .95, 1], [2.5, 1.6, 0.2, -1.2, -1.2, -0.4, 0.8]); wid = np.interp(u, [0, .1, .3, .55, .8, .95, 1], [0.2, 0.9, 2.2, 2.9, 2.5, 1.3, 0.1])
    for q in (top, bot, wid): q[:] = M.blur(q.astype(F), 1.5)
    st.surf(at(np.stack([X, (top + bot) / 2 + (top - bot) / 2 * np.sin(a), wid * np.cos(a)], -1)), w1, 1)
    st.tube(at(np.array([[2.9, 1.6, .5], [4.5, 3.4, .4], [4.6, 5.8, .3], [3.3, 8.2, .2], [3.0, 10.6, .2], [4.2, 12.5, .2], [5.9, 12.9, .2], [7.0, 12.2, .2]], F)), np.array([2.15, 1.75, 1.25, .98, .84, .80, .86, .80]) * size, w1, 1, 16, 14)
    st.tube(at(np.array([[5.3, 12.7, .2], [6.4, 12.75, .2], [7.4, 12.1, .2], [7.9, 11.7, .2]], F)), np.array([.72, .98, .78, .5]) * size, w1, 1, 14, 10)
    st.tube(at(np.array([[7.3, 12.15, .25], [8.5, 11.35, .25], [9.7, 10.55, .25], [10.1, 10.2, .25]], F)), np.array([.56, .46, .36, .14]) * size, A3(0.93, 0.46, 0.16), 2, 12, 10)
    st.tube(at(np.array([[7.15, 12.2, .7], [7.7, 12.15, .72], [8.15, 12.0, .55]], F)), np.array([.18, .34, .12]) * size, A3(0.07, 0.07, 0.10), 2, 8, 6); st.tube(at(np.array([[6.55, 12.3, 1.0], [7.3, 11.95, .82]], F)), np.array([.15, .14]) * size, A3(0.07, 0.07, 0.10), 2, 8, 4)
    st.tube(at(np.array([[6.38, 12.72, 1.05], [6.52, 12.74, 1.07]], F)), np.array([.15, .15]) * size, A3(0.05, 0.04, 0.05), 2, 8, 4)
    def feather(x, y, z, ang, l, w, dark=0.0):
        t, v = np.meshgrid(np.linspace(0, 1, 26, dtype=F), np.linspace(-1, 1, 13, dtype=F), indexing="ij"); ww = w * np.clip(np.sin(np.pi * np.clip(t * 0.93 + 0.07, 0, 1) ** 0.62), 0, 1) ** 0.55
        px, py = t * l, v * ww + 0.10 * l * t ** 2; barb = 0.03 * np.sin((t * l * 5 + np.abs(v) * 2.0) * 4); c, n = np.cos(ang), np.sin(ang)
        P = np.stack([x + px * c - py * n, y + px * n + py * c, z + 0.16 * (1 - v ** 2) - 0.25 * t ** 2 + 0.05 * np.exp(-(v / .12) ** 2)], -1); st.surf(at(P), np.broadcast_to((w1 - dark)[None, None] - (0.05 * (1 - t) + barb)[..., None], P.shape), 1)
    for i in range(7): feather(-5.6 - 0.1 * i, 2.5 + 0.17 * i, 0.5 + 0.1 * i, 3.10 - 0.05 * i, 4.6 - 0.35 * i, 0.5) # tail
    for i in range(9): k = i / 8; feather(-0.6 - 2.1 * k, 2.1 + 2.9 * k, 2.0 + 0.10 * i, 3.00 - 0.34 * k, 7.2 - 2.9 * k + rng.uniform(-.2, .2), 0.60, 0.02) # primaries
    for i in range(9): k = i / 8; feather(0.6 - 0.9 * k, 2.2 + 3.1 * k, 2.9 + 0.07 * i, 2.95 - 0.42 * k, 5.2 - 1.5 * k + rng.uniform(-.2, .2), 0.64) # secondaries, lifted
    for r in range(4):
        for i in range(8): k = i / 7; feather(2.9 - 0.75 * r - 0.6 * k + rng.uniform(-.1, .1), 1.7 + 3.2 * k - 0.1 * r, 4.3 - 0.33 * r + 0.03 * i - 0.9 * (k - 0.4) ** 2 * 2, 3.0 - 0.45 * k + rng.uniform(-.06, .06), 2.0 + 0.45 * r, 0.56, rng.uniform(0, 0.02)) # coverts
    

def swans(im, sy):
    px = U * SS * 1.3; st = M.Stage(100, 20, px, WL - 18); swan(st, 39.2, 1, 1.02); swan(st, 60.8, -1, 1.02); hit = st.z > -50; z = np.where(hit, st.z, -3).astype(F)
    L = A3(-0.35, -0.72, 0.60); L /= np.linalg.norm(L); sh = M.shadow(z, L, px, 8, 24, 0.12); ao = M.occlusion(z, px, (0.35, 0.9, 2.4), (0.5, 0.4, 0.28)); n = st.n; d = np.clip((n @ L + 0.45) / 1.45, 0, 1); rim = np.clip(1 - n[..., 2], 0, 1) ** 2
    c = st.c * (A3(1.0, 0.975, 0.95) * (0.84 * d * (0.35 + 0.65 * sh))[..., None] + A3(0.50, 0.62, 0.88) * (0.40 * ao + 0.05)[..., None] + A3(1.0, 0.70, 0.46) * (0.26 * rim * ao)[..., None])
    Yw = np.linspace(WL - 18, WL + 2, st.H)[:, None]; c *= (1 - 0.30 * ss(WL - 2.2, WL, Yw))[..., None]; h = (hit & (Yw < WL + 0.15 * np.sin(np.linspace(0, 100, st.W) * 3)[None])).astype(F)[..., None]
    y0 = int(round((WL - 18) * U)); nh = int(round(20 * U)); a = rs(h, W, nh).clip(0, 1); col = rs(c * h, W, nh).clip(0)
    wl = int(round(WL * U)); m = int(15 * U); yr = np.arange(m)[:, None]; xr = np.arange(W)[None] # mirrored, broken by the waves
    j = sy[wl - int(HZ * U):][:m]; r = np.clip(wl - y0 - 2 - (yr * 1.05 + np.clip(j, -2, 2) * U * 0.55).astype(int), 0, nh - 1); k = np.clip(xr + (np.clip(j, -2, 2) * U * 0.35 + np.sin(yr / U * 5) * U * 0.10 * yr / m).astype(int), 0, W - 1)
    f = (0.62 * (1 - yr / m) ** 1.9)[..., None]; im[wl:wl + m] = im[wl:wl + m] * (1 - a[r, k] * f) + col[r, k] * f * A3(0.66, 0.78, 0.95)
    im[y0:y0 + nh] = im[y0:y0 + nh] * (1 - a) + col
    for s, x in ((1, 39.2), (-1, 60.8)): # bright water where the breast parts it
        b = np.exp(-(((yy - WL - 0.25) / 0.28) ** 2)) * ss(0, 1.5, 6.5 - np.abs(xx - x + s * 1.2)) * 0.55; im[:] = mix(im, hexc("eef3fb"), b * 0.7)
    return im


# ---- marble window -----------------------------------------------------------------------------------------------------
def arch():
    """Outline of the opening: cusps laid along a pointed arch, straight jambs, down to the sill."""
    t = np.linspace(0, 1, 400); P0, P1, P2, P3 = np.array([[12.6, 50.5], [10.0, 29], [33, 23], [50, 9.5]]); B = ((1 - t) ** 3)[:, None] * P0 + (3 * (1 - t) ** 2 * t)[:, None] * P1 + (3 * (1 - t) * t ** 2)[:, None] * P2 + (t ** 3)[:, None] * P3
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(B, axis=0).T))]; s /= s[-1]; cut = np.array([0, .17, .34, .51, .68, .84, 1.0]); K = np.stack([np.interp(cut, s, B[:, i]) for i in (0, 1)], -1); o = []
    for i, (a, b) in enumerate(zip(K, K[1:])):
        d = b - a; l = np.hypot(*d); n = np.array([d[1], -d[0]]) / l; q = np.linspace(0, 1, 40); last = i == len(K) - 2
        bulge = 0.30 * l * np.sin(np.pi * q) ** 0.75 if not last else 0.20 * l * np.sin(np.pi * q ** 0.8) * (1 - q ** 3); o.append(a + d * q[:, None] + n * bulge[:, None])
    left = np.vstack(o); right = left[::-1] * [-1, 1] + [100, 0]; return np.vstack([[[9.5, 158], [9.5, 54.5], [10.2, 52.2]], left, right, [[89.8, 52.2], [90.5, 54.5], [90.5, 158]]])


def signed(poly, w=360):
    """Distance from the outline in cqw, positive in the stone."""
    h = w * 2; gy, gx = np.meshgrid(np.linspace(0, 200, h, dtype=F), np.linspace(0, 100, w, dtype=F), indexing="ij"); D = np.full((h, w), 1e9, F); inside = np.zeros((h, w), bool); seg = np.vstack([poly, poly[:1]])
    for a, b in zip(seg, seg[1:]):
        d = b - a; l = d @ d
        if l < 1e-9: continue
        if d[1] != 0: inside ^= ((a[1] > gy) != (b[1] > gy)) & (gx < (gy - a[1]) * d[0] / d[1] + a[0])
        k = np.clip(((gx - a[0]) * d[0] + (gy - a[1]) * d[1]) / l, 0, 1); D = np.minimum(D, (gx - a[0] - k * d[0]) ** 2 + (gy - a[1] - k * d[1]) ** 2)
    return np.where(inside, -1, 1) * np.sqrt(D)


LAPIS, LAPIS2, CORAL, CORAL2, JADE, JADE2, AMBER = (26, 52, 120), (84, 124, 196), (186, 70, 44), (238, 150, 104), (40, 92, 84), (118, 160, 138), (176, 122, 52)
def inlay(w):
    """Pietra dura: coloured stones let into the marble. Returns colour, cover and the fine joint round each stone."""
    k = w / 100; col = Image.new("RGB", (w, w * 2)); cov = Image.new("L", (w, w * 2)); dc, dm = ImageDraw.Draw(col), ImageDraw.Draw(cov)
    def shape(P, a, b, axis=None): # a stone, shaded by thin slices from a to b
        P = np.asarray(P); dm.polygon([tuple(p * k) for p in P], fill=255); c = P.mean(0)
        for i, q in enumerate(np.linspace(1, 0.08, 9)): f = (i / 8) ** 1.2; o = (axis if axis is not None else c); dc.polygon([tuple((o + (p - o) * q) * k) for p in P], fill=tuple(int(u + (v - u) * f) for u, v in zip(a, b)))
    def petal(x, y, ang, l, w_, a, b, tip=1.0, rev=False):
        t = np.linspace(0, 1, 18); r = w_ * np.sin(np.pi * t ** (0.9 * tip)) ** 0.8; c, s = np.cos(ang), np.sin(ang); up = np.stack([x + t * l * c - r * s, y + t * l * s + r * c], -1); dn = np.stack([x + t * l * c + r * s, y + t * l * s - r * c], -1)
        shape(np.vstack([up, dn[::-1]]), a, b, np.array([x + c * l * (0.9 if rev else 0.15), y + s * l * (0.9 if rev else 0.15)]))
    def stem(P, r=0.22, c=JADE):
        p = M.spline(P, 30)
        for i, q in enumerate(p): e = r * (1 - 0.45 * i / len(p)); dc.ellipse([*((q - e) * k), *((q + e) * k)], fill=c); dm.ellipse([*((q - e) * k), *((q + e) * k)], fill=255)
        return p
    def leafy(x, y, ang, l): petal(x, y, ang, l, l * 0.20, JADE, JADE2, 0.85)
    def bloom(x, y, r, n=6, a=CORAL, b=CORAL2, ph=0.0):
        for i in range(n): petal(x + np.cos(ph + i * TAU / n) * r * 0.20, y + np.sin(ph + i * TAU / n) * r * 0.20, ph + i * TAU / n, r * 0.84, r * 0.31, a, b, 1.15, True)
        shape([(x + r * 0.17 * np.cos(q), y + r * 0.17 * np.sin(q)) for q in np.linspace(0, TAU, 14)], AMBER, (240, 205, 130))
    def iris(x, y, ang, r): # flower seen from the side
        for o, l, w_ in ((-1.05, 0.9, 0.24), (1.05, 0.9, 0.24), (-0.52, 1.05, 0.24), (0.52, 1.05, 0.24), (0, 1.15, 0.26)): petal(x, y, ang + o, r * l, r * w_, LAPIS, LAPIS2, 1.05, True)
        petal(x - np.cos(ang) * r * 0.22, y - np.sin(ang) * r * 0.22, ang, r * 0.5, r * 0.13, JADE, JADE2)
    def half():
        # spandrel: one plant that rises from the jamb and turns into two scrolls
        p = stem([(4.7, 50), (5.6, 44), (7.9, 36), (9.2, 28.5), (13.5, 21.5), (20.5, 18.5), (25.8, 14.6), (24.8, 10.4), (20.6, 10.6), (20.4, 13.4)], 0.30)
        stem([(9.4, 27.5), (7.2, 22), (9.0, 15.8), (13.2, 13.4), (15.4, 16.0)], 0.24); stem([(23.4, 17.2), (29.5, 15.8), (35.5, 12.2), (40.5, 8.8)], 0.22)
        for i, a, l in ((0.10, 2.6, 3.4), (0.25, 2.9, 3.6), (0.34, -0.1, 3.0), (0.42, 2.2, 3.2), (0.50, 1.1, 2.8), (0.56, -1.9, 3.4), (0.63, 0.9, 2.6), (0.70, -1.2, 2.8)): q = p[int(i * (len(p) - 1))]; leafy(*q, -np.pi / 2 + (a - 1.1) * 0.75, l)
        for x, y, a, l in ((7.3, 21, 3.6, 2.6), (8.6, 16.2, 3.7, 2.7), (11.2, 14.1, -1.9, 2.8), (29, 16, 1.0, 2.2), (31, 15.1, -2.0, 2.8), (35.2, 12.4, 0.5, 2.3), (36, 11.9, -2.3, 2.6), (39, 9.8, 0.3, 2.2)): leafy(x, y, a, l)
        bloom(20.8, 13.2, 3.5, 7, ph=0.2); bloom(15.0, 16.4, 2.5, 6, LAPIS, LAPIS2); iris(9.6, 29.2, -2.5, 3.2); iris(40.8, 8.6, -0.45, 2.7); iris(7.6, 21.6, -2.4, 2.4); bloom(29.8, 11.6, 1.5, 5, CORAL, CORAL2, 0.5)
        # jamb: a plain climbing vine
        ys = np.linspace(152, 50, 18); xs = 4.7 + 0.95 * np.sin(np.arange(18) * np.pi / 2 * 1.0); stem(np.stack([xs, ys], -1), 0.18)
        for i in range(17):
            y = 149 - i * 6; s = 1 if i % 2 else -1; leafy(4.7 - s * 0.8, y, -np.pi / 2 + s * 0.95, 2.3); leafy(4.7 - s * 0.4, y + 2.0, -np.pi / 2 - s * 0.9, 1.7)
            if i % 2 == 0: (bloom(4.7 + 0.75 * (1 if i % 4 else -1), y - 2.2, 1.35, 5, *((CORAL, CORAL2) if i % 4 else (LAPIS, LAPIS2)), ph=-np.pi / 2))
    half(); a, m = np.asarray(col).copy(), np.asarray(cov).copy(); w2 = w // 2; a[:, w - w2:] = a[:, :w2][:, ::-1]; m[:, w - w2:] = m[:, :w2][:, ::-1]; return a.astype(F) / 255, m.astype(F) / 255


def diya(st, x, y, r):
    """Small brass lamp turned on a lathe, standing on the sill."""
    u = [(0.85, 0), (0.9, .12), (0.45, .24), (0.30, .42), (0.42, .56), (0.95, .78), (1.22, 1.05), (1.26, 1.16), (1.16, 1.16), (0.9, 0.98), (0.0, 0.9)]; p = M.spline(u, 8); a = np.linspace(0, TAU, 60, dtype=F)[None]; tilt = 0.30
    R, Y = p[:, :1] * r, p[:, 1:] * r; X, Z = R * np.cos(a), R * np.sin(a); st.surf(np.stack([x + X, y - Y * np.cos(tilt) + Z * np.sin(tilt), 9 + Z * np.cos(tilt) + Y * np.sin(tilt)], -1), (1, 0.78, 0.42), 3)


def marble(im):
    st = M.Stage(100, 200, U * SS); px = U * SS; h, w = st.H, st.W; d = np.asarray(Image.fromarray(signed(arch()).astype(F)).resize((w, h), Image.BICUBIC)); Y, X = np.meshgrid(np.linspace(0, 200, h, dtype=F), np.linspace(0, 100, w, dtype=F), indexing="ij")
    rnd = lambda q, c, r: np.sqrt(np.clip(1 - ((q - c) / r) ** 2, 0, 1)) # a rounded moulding
    z = np.interp(d, [0, .35, .5, 2.0, 2.2, 2.4, 30], [0.0, 1.1, 1.25, 2.3, 2.3, 1.75, 1.75]).astype(F) + 0.55 * rnd(d, 1.25, 0.72) + 0.0
    e = np.minimum(np.minimum(X, 100 - X), Y); out = (Y < 157) & (d > 2.3); z += np.where(out, 0.75 * rnd(e, 1.0, 0.85) - 0.35 * rnd(e, 2.05, 0.16), 0)
    sill = Y >= 156.6; f = np.minimum(np.minimum(X - 4.5, 95.5 - X), np.minimum(Y - 163.6, 197 - Y)); cr = np.hypot(np.clip(4 - f, 0, 9), 0) * 0 # sill: a lip, then a sunk panel for the words
    cx, cy = np.clip(np.abs(X - 50) - 41.5, 0, 9), np.clip(np.abs(Y - 180.3) - 12.7, 0, 9); f = np.where((cx > 0) & (cy > 0), 4 - np.hypot(cx, cy), f)
    lip = 4.6 + 1.3 * rnd(Y, 158.6, 2.1) * (Y < 160.7) + 0.55 * rnd(Y, 161.55, 0.62); slab = np.where(Y < 162.2, lip, 3.6 + 0.5 * rnd(f, 0.0, 0.6) - 0.55 * ss(0.3, 1.1, f)); z = np.where(sill, slab, z)
    solid = np.clip(np.maximum(d, (Y - 156.6) * 1.0) * px + 0.5, 0, 1); Cc, Cm = inlay(w); joint = np.clip(M.blur(Cm, 0.09 * px) * 1.6, 0, 1); rngk = M.noise((h, w), w * 0.3, rng, 5); v1 = np.abs(M.noise((h, w), w * 0.42, rng, 5) + 0.35 * np.sin(X * 0.09 + Y * 0.05))
    vein = np.exp(-(v1 / 0.045) ** 2) * ss(-0.6, 1.4, rngk) * 0.45 + np.exp(-(v1 / 0.20) ** 2) * 0.12; C = A3(0.975, 0.95, 0.925)[None, None] * (1 + 0.022 * rngk[..., None]); C = mix(C, A3(0.56, 0.60, 0.70), vein * np.where(Y > 163, 0.35, 0.8))
    Cc = Cc * (1 + 0.10 * M.noise((h, w), w * 0.02, rng, 2))[..., None]; C = mix(C * (1 - 0.5 * np.clip(joint - Cm, 0, 1))[..., None], Cc, Cm); z -= 0.03 * joint; del joint, v1, rngk
    for s in (13.5, 86.5): diya(st, s, 158.2, 3.0)
    dm = st.z > -50; zz = np.where(dm, st.z, z).astype(F); L = A3(-0.46, -0.66, 0.72); L /= np.linalg.norm(L); sh = M.shadow(zz, L, px, 9, 26, 0.10); ao = M.occlusion(zz, px, (0.35, 1.1, 3.2), (0.5, 0.4, 0.25))
    gy, gx = np.gradient(z, 1 / px); nz = 1 / np.sqrt(1 + gx ** 2 + gy ** 2); nl = np.clip((-gx * L[0] - gy * L[1] + L[2]) * nz, 0, 1); ny = -gy * nz
    wash = 0.84 + 0.20 * np.exp(-(((X - 15) / 60) ** 2 + ((Y - 40) / 80) ** 2)) + 0.10 * ss(150, 175, Y); c = C * (A3(0.97, 0.96, 1.0) * (wash * nl * (0.30 + 0.70 * sh))[..., None] + A3(0.60, 0.66, 0.86) * (0.34 * ao * (1 + 0.4 * ny))[..., None])
    for s in (13.5, 86.5): # lamplight on the stone round each lamp
        r2 = ((X - s) ** 2 + ((Y - 150.5) * 0.9) ** 2); g = 1 / (1 + r2 / 55) * np.exp(-r2 / 1400); dx, dy = (s - X), (150.5 - Y); q = np.clip((-gx * dx - gy * dy + 5) / np.sqrt(r2 + 25), 0.05, 1.3); c += C * A3(1.0, 0.56, 0.22) * (g * q * 0.95 * (0.4 + 0.6 * ao))[..., None]
    n = st.n[dm]; rz = 2 * n[:, 2:] * n - A3(0, 0, 1); u = -rz[:, 1] * 0.8 - rz[:, 0] * 0.4; v = np.interp(u, [-1.2, -.6, -.2, .05, .3, .55, .8, 1.2], [.55, .2, .34, .85, .32, .5, 1.1, .6]).astype(F)[:, None] * (0.5 + 0.5 * ao[dm][:, None]); gold = A3(0.98, 0.68, 0.34); c[dm] = gold ** (1.7 - 0.8 * np.clip(v, 0, 1)) * v + np.clip(v - 0.85, 0, 1) * 0.7
    al = np.maximum(solid, dm).astype(F)[..., None]; c = rs(c * al, W, H).clip(0); al = rs(al, W, H).clip(0, 1); edge = np.asarray(Image.fromarray(M.shift(M.blur(solid, 1.3 * px), 0.5 * px, 0.9 * px)).resize((W, H), Image.BILINEAR)); im *= (1 - 0.35 * np.clip(edge, 0, 1) ** 1.5)[..., None]
    return im * (1 - al) + c


def flames(im):
    for s in (13.5, 86.5):
        x, y = xx - s - 0.25 * np.sin((yy - 150) * 0.5), yy; t = np.clip((154.9 - y) / 6.2, 0, 1); w = 0.98 * np.sin(np.pi * np.clip(t, 0, 1) ** 0.55).clip(0) ** 0.9 * (1 - 0.45 * t) + 1e-3; k = np.clip((1 - np.abs(x) / w) * 2.2, 0, 1) * ((t > 0) & (t < 1))
        im += (np.exp(-np.hypot(x, (y - 151.8) * 0.8) / 3.4) * 0.30 + np.exp(-np.hypot(x, y - 151.8) / 10) * 0.10)[..., None] * A3(1, 0.55, 0.2); hot = np.clip(1 - np.hypot(x / 0.55, (y - 153.0) / 1.9), 0, 1); im[:] = mix(im, mix(A3(1.0, 0.66, 0.20), A3(1.0, 0.95, 0.76), np.clip(hot * 1.8, 0, 1)), k)
    return im


sky = view(); im, slope = lake(sky); im = swans(im, slope); im = marble(im); im = flames(im)
im = np.where(im > 0.86, 0.86 + 0.14 * np.tanh((im - 0.86) / 0.16), im); e = np.minimum(np.minimum(xx, 100 - xx), np.minimum(yy, 200 - yy)); im *= (1 - 0.14 * np.exp(-e / 8))[..., None]
os.makedirs(OUT, exist_ok=True); Image.fromarray((im * 255 + rng.normal(0, 1.1, (H, W, 1))).clip(0, 255).astype(np.uint8)).save(OUT + "/card.webp", quality=90, method=6)
print(os.path.getsize(OUT + "/card.webp") // 1024, "KB")
