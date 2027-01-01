"""Art of the "Ginti" eCard: a gold date ring with 31 stone seats and a solitaire, on engine-turned olive enamel.
Everything is a height field lit from the upper left (numpy + PIL, no GPU). Units: cqw (1% of the card width).
  python scripts/render/ecard/ec-ginti.py [pixels per cqw while drawing, default 20]
Writes public/templates/ecard/ec-ginti/{top,base,burst,gem,ruby}.webp"""
import sys, importlib.util, pathlib
import numpy as np
from PIL import Image, ImageDraw

HERE = pathlib.Path(__file__).resolve().parent
sp = importlib.util.spec_from_file_location("mesh", HERE / "ec-chameli.mesh.py"); mesh = importlib.util.module_from_spec(sp); sp.loader.exec_module(mesh)
blur, noise, shift, spline = mesh.blur, mesh.noise, mesh.shift, mesh.spline
OUT = HERE.parents[2] / "public/templates/ecard/ec-ginti"; OUT.mkdir(parents=True, exist_ok=True)
S = float(sys.argv[1]) if len(sys.argv) > 1 else 20.0
F = np.float32; OW = 1080
rng = np.random.default_rng(31)
CX, CY, R0, R1 = 50.0, 39.0, 20.6, 27.4   # ring centre, inner and outer radius
SEAT, GAP, N = 24.0, 22.0, 31              # radius of the seats, opening at the top (degrees), days
LIGHT = np.array([-0.50, -0.62, 0.60]); LIGHT /= np.linalg.norm(LIGHT)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
lin = lambda h: (np.array([int(h[i : i + 2], 16) for i in (1, 3, 5)], F) / 255) ** 2.2


def normals(h):
    gy, gx = np.gradient(h); gx *= S; gy *= S; k = 1 / np.sqrt(gx * gx + gy * gy + 1)
    return -gx * k, -gy * k, k


def gold(nx, ny, nz):
    """Polished gold: a small painted studio (dark floor, big soft window upper left, thin strip right) seen in the normal."""
    rx, ry, rz = 2 * nz * nx, 2 * nz * ny, 2 * nz * nz - 1
    v = 0.30 + 0.34 * ss(-0.7, 0.95, -ry * 0.75 - rx * 0.45) - 0.24 * ss(0.25, 0.75, ry * 0.8 + rx * 0.35)
    v += 0.62 * np.exp(-(((rx + 0.52) / 0.30) ** 2 + ((ry + 0.60) / 0.24) ** 2)) + 0.30 * np.exp(-(((rx - 0.72) / 0.12) ** 2 + ((ry - 0.35) / 0.5) ** 2))
    v -= 0.16 * np.exp(-(((ry + 0.12) / 0.10) ** 2)); v += 0.10 * rz
    v = np.clip(v, 0, 1.15)
    stops = [0, 0.16, 0.38, 0.62, 0.85, 1.15]; cols = [lin(c) for c in ("#1f1206", "#5d3a10", "#a87a2c", "#dcb25a", "#f8e3a6", "#fffbe8")]
    return np.stack([np.interp(v, stops, [c[i] for c in cols]).astype(F) for i in range(3)], -1)


def grid(w, h, y0=0.0):
    W, H = int(round(w * S)), int(round(h * S))
    return np.meshgrid((np.arange(W, dtype=F) + 0.5) / S, (np.arange(H, dtype=F) + 0.5) / S + y0)


def enamel(X, Y, deep=0.040):
    """Translucent olive enamel over an engine-turned plate whose waves run round the ring centre."""
    d = np.hypot(X - CX, Y - CY); a = np.arctan2(X - CX, CY - Y)
    h = deep * np.cos(2 * np.pi * (d / 1.35 + 0.27 * np.sin(a * 48)))
    nx, ny, nz = normals(h); dif = np.clip(nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2], 0, 1)
    sheen = 0.62 + 0.38 * np.cos(a * 2 + 1.5) ; t = np.clip(0.27 + (dif - LIGHT[2]) * (1.1 + 0.9 * sheen) + 0.10 * sheen, 0, 1)
    t += noise(X.shape, 9 * S, rng, 2) * 0.022
    lo, mi, hi = lin("#25250d"), lin("#45431a"), lin("#8b8440")
    t = np.clip(t, 0, 1)[..., None]
    return np.where(t < 0.4, lo + (mi - lo) * (t / 0.4), mi + (hi - mi) * ((t - 0.4) / 0.6)).astype(F)


bead = lambda s, w: np.sqrt(np.clip(w * w - s * s, 0, None))          # half-round wire along s = 0
over = lambda bg, fg, a: bg + (fg - bg) * a[..., None]


def facets(tilt):
    """Polygons of a round brilliant (x, y, z up) seen with the table turned by tilt from facing us: list of (front, poly, normal)."""
    g = [(np.cos(t), np.sin(t)) for t in np.arange(16) * np.pi / 8]; P = []
    pt = lambda r, k, z: np.array([r * np.cos(k * np.pi / 8), r * np.sin(k * np.pi / 8), z])
    P.append([pt(0.57, 2 * i + 1, 0.34) for i in range(8)])
    for i in range(8):
        k = 2 * i; A, B = pt(0.57, k - 1, 0.34), pt(0.57, k + 1, 0.34); M = pt(0.79, k, 0.20); M2 = pt(0.79, k + 2, 0.20)
        P += [[A, B, M], [B, M, pt(1, k + 1, 0.03), M2], [M, pt(1, k, 0.03), pt(1, k + 1, 0.03)], [M2, pt(1, k + 1, 0.03), pt(1, k + 2, 0.03)]]
        L = pt(0.34, k + 1, -0.56); C = np.array([0, 0, -0.86])
        P += [[pt(1, k, -0.02), L, pt(1, k + 1, -0.02)], [pt(1, k + 2, -0.02), L, pt(1, k + 1, -0.02)], [pt(1, k, -0.02), L, C, pt(0.34, k - 1, -0.56)]]
        P += [[pt(1, k + j, 0.03), pt(1, k + j + 1, 0.03), pt(1, k + j + 1, -0.02), pt(1, k + j, -0.02)] for j in (0, 1)]
    c, s = np.cos(tilt), np.sin(tilt); Rm = np.array([[1, 0, 0], [0, c, s], [0, -s, c]]); out = []
    for p in P:
        q = np.array(p); n = np.cross(q[1] - q[0], q[2] - q[0]); n /= np.linalg.norm(n) + 1e-9
        if n @ q.mean(0) < 0: n = -n
        q, n = q @ Rm.T, Rm @ n; out.append((n[2] > 0, q, n))
    return out


def stone(size, tilt, cols, seed, turn=0.0):
    """Brilliant drawn facet by facet; seen-through back facets first. cols: dark, mid, light, fire tints."""
    k = 4; r = np.random.default_rng(seed); im = Image.new("RGBA", (size * k, size * k)); m = size * k / 2; sc = m * 0.96; T = [np.array(Image.new("RGB", (1, 1), c).getpixel((0, 0)), F) for c in cols]
    layers = sorted(facets(tilt), key=lambda f: f[1][:, 2].mean())
    for pas, al in ((False, 255), (True, 150)):
        lay = Image.new("RGBA", im.size); d = ImageDraw.Draw(lay)
        for front, q, n in layers:
            if front != pas: continue
            v = (0.5 + 0.5 * np.sin(9.0 * n[0] + 6.3 * n[1] + 3.1 * n[2] + seed) * 0.9 + r.normal(0, 0.16)) * 0.75 + 0.25 * (0.5 - 0.5 * (n[0] * 0.6 - n[1] * -0.7))
            v = np.clip(v, 0, 1); c = T[0] + (T[1] - T[0]) * min(1, v * 2) if v < 0.5 else T[1] + (T[2] - T[1]) * (v * 2 - 1)
            if r.random() < 0.16: c = c * 0.62 + T[3 + int(r.integers(len(T) - 3))] * 0.38
            a = al if pas is False else int(al * (0.55 if len(q) == 8 else 0.95))
            xy = [(m + p[0] * sc, m - p[1] * sc) for p in q]; d.polygon(xy, fill=(*[int(x) for x in np.clip(c, 0, 255)], a))
            d.line(xy + xy[:1], fill=(255, 255, 255, 60 if pas else 26), width=max(1, size // 90))
        im = Image.alpha_composite(im, lay)
    return im.resize((size, size), Image.LANCZOS)


ICE = ["#26323d", "#b3c3cf", "#ffffff", "#9fd0ee", "#f4d9a0", "#d9c8ee"]
RUBY = ["#3a0206", "#b30d22", "#ff8b80", "#ff4b4b", "#ffd0b8", "#8a0a2a"]


def save(rgb, a, name, w, q):
    A = np.ones(rgb.shape[:2], F) if a is None else np.clip(a, 0, 1)
    arr = np.concatenate([np.clip(rgb, 0, 1) ** (1 / 2.2), A[..., None]], -1); h = int(round(w * rgb.shape[0] / rgb.shape[1]))
    arr = (arr * 255 + rng.random(arr.shape[:2])[..., None] * 0.9).clip(0, 255).astype(np.uint8)
    im = Image.fromarray(arr, "RGBA").resize((w, h), Image.LANCZOS); (im if a is not None else im.convert("RGB")).save(OUT / name, quality=q, method=6, alpha_quality=90)
    print(name, (w, h), (OUT / name).stat().st_size // 1024, "KB")


def drop(a, dx, dy, s, k):
    return k * blur(shift(a, dy * S, dx * S), s * S)


def top():
    X, Y = grid(100, 74); d = np.hypot(X - CX, Y - CY)
    # enamel plate: a straight edge that swells round the ring
    e1, e2 = Y - 40.0, d - 31.4; k = 5.0; t = np.clip(0.5 + 0.5 * (e2 - e1) / k, 0, 1); sd = e2 + (e1 - e2) * t - k * t * (1 - t)
    plate = np.clip(0.5 - (sd - 0.45) * S, 0, 1)
    rgb = enamel(X, Y); rgb *= (1 - 0.35 * ss(-7, 0, sd) * 0.6)[..., None]
    rgb *= (1 - 0.30 * ss(38, 60, np.hypot(X - 50, (Y - 34) * 1.1)))[..., None]
    wire = np.maximum(bead(sd, 0.45), bead(sd + 1.5, 0.15) * 0.9); wm = np.clip(np.maximum(0.45 - np.abs(sd), 0.15 - np.abs(sd + 1.5)) * S + 0.5, 0, 1)
    rgb *= (1 - drop(wm, 0.15, 0.2, 0.2, 0.6))[..., None]
    rgb = over(rgb, gold(*normals(wire)), wm)
    # ring, its claws and the cast shadow
    ring = np.clip((np.minimum(d - R0, R1 - d)) * S + 0.5, 0, 1)
    gx, gy, gr = CX, CY - R1 - 4.1, 7.6   # stone: centre of the girdle, half width
    claw = np.zeros_like(X)
    def tube(path, r0, r1):
        p = spline(np.array(path, F), 26); rr = np.linspace(r0, r1, len(p))
        for (px, py), r in zip(p, rr):
            x0, x1, y0, y1 = [int(v * S) for v in (px - r - .2, px + r + .2, py - r - .2, py + r + .2)]; y0 = max(y0, 0)
            if y1 <= y0: continue
            sl = np.s_[y0:y1, x0:x1]; claw[sl] = np.maximum(claw[sl], np.sqrt(np.clip(r * r - (X[sl] - px) ** 2 - (Y[sl] - py) ** 2, 0, None)))
    by = CY - R1 + 0.7
    tube([(gx - 4.6, gy + 3.6), (gx, gy + 4.35), (gx + 4.6, gy + 3.6)], 0.32, 0.32)
    for s in (-1, 1):
        tube([(gx + s * 1.3, by), (gx + s * 3.9, gy + 4.3), (gx + s * 6.6, gy + 1.2), (gx + s * 7.5, gy - 0.7)], 0.85, 0.50)
        tube([(gx + s * 0.6, by), (gx + s * 1.3, gy + 4.4), (gx + s * 2.55, gy + 1.6), (gx + s * 2.95, gy - 0.1)], 0.7, 0.46)
        tube([(gx + s * 7.5, gy - 0.7), (gx + s * 7.2, gy - 1.25)], 0.52, 0.48)
    cm = np.clip(claw * S * 0.7, 0, 1)
    solid = np.maximum(ring, cm); st = stone(int(2 * gr * S), 1.24, ICE, 7); A = np.asarray(st, F) / 255; n = A.shape[0]
    x0, y0 = int((gx - gr) * S), int((gy - gr) * S); cut = max(0, -y0); box = np.s_[y0 + cut : y0 + n, x0 : x0 + n]; A = A[cut:]
    sa = np.zeros_like(X); sa[box] = A[..., 3]; cast = np.maximum(solid, sa)
    sh = np.clip(drop(cast, 1.3, 1.9, 1.5, 0.62) + drop(cast, 0.35, 0.5, 0.35, 0.42), 0, 0.85)
    alpha = np.maximum(plate, sh * 0 ); spill = (1 - plate) * np.clip(drop(np.maximum(plate, solid), 0.5, 1.3, 1.1, 0.62), 0, 0.7)
    rgb *= (1 - sh)[..., None]
    # profile: outer and inner half-round rims, a channel between them with a cup for every day
    h = np.maximum(bead(d - (R1 - 0.85), 0.85), bead(d - (R0 + 0.85), 0.85)); th = np.degrees(np.abs(np.arctan2(X - CX, CY - Y))); chan = (d > R0 + 1.5) & (d < R1 - 1.5) & (th > 6.5); h = np.where(chan, np.maximum(h, 0.25), h); h = np.maximum(h, 0.55 * bead(d - SEAT, 3.4) * (1 - ss(5.5, 7.5, th)))
    occ = np.ones_like(h); ang = np.radians(GAP / 2 + np.arange(N) * (360 - GAP) / (N - 1))
    for i, a in enumerate(ang):
        px, py = CX + SEAT * np.sin(a), CY - SEAT * np.cos(a); q = np.s_[int((py - 3) * S) : int((py + 3) * S), int((px - 3) * S) : int((px + 3) * S)]
        r = np.hypot(X[q] - px, Y[q] - py); h[q] = np.where(r < 1.95, 0.42 * (r / 1.7) ** 2 + 0.05, h[q]); h[q] = np.maximum(h[q], 0.45 + 0.7 * bead(r - 1.84, 0.22) * (r > 1.5)) if True else h[q]
        occ[q] *= 1 - 0.86 * (1 - ss(0.9, 1.8, r))
        if i < N - 1:
            m = (a + ang[i + 1]) / 2
            for rad in (SEAT - 1.55, SEAT + 1.55):
                bx, by2 = CX + rad * np.sin(m), CY - rad * np.cos(m); r = np.hypot(X[q] - bx, Y[q] - by2); h[q] = np.maximum(h[q], np.where(r < 0.5, 0.45 + np.sqrt(np.clip(0.25 - r * r, 0, None)), 0))
    occ *= np.where(chan, 0.72, 1)
    g = gold(*normals(blur(h, 0.05 * S))) * occ[..., None]
    rgb = over(rgb, g, ring)
    # porcelain dial, sunk inside the ring
    dm = np.clip((R0 - d) * S + 0.5, 0, 1); a = np.arctan2(X - CX, CY - Y)
    hz = 0.012 * np.cos(a * 90) * ss(15.4, 16.2, d) * (1 - ss(19.3, 19.8, d)); nx, ny, nz = normals(hz)
    lit = 1 + (nx * LIGHT[0] + ny * LIGHT[1]) * 2.2
    dial = lin("#f7f0df") * np.clip(0.97 - 0.05 * (X - CX + Y - CY) / 20, 0, 1.05)[..., None] * lit[..., None]
    line = np.maximum(np.clip((0.09 - np.abs(d - 15.2)) * S + .5, 0, 1), np.clip((0.06 - np.abs(d - 19.9)) * S + .5, 0, 1)); dial = over(dial, lin("#9a7026"), line * 0.85)
    inner = drop(1 - dm, 0.8, 1.1, 0.8, 0.75); dial *= (1 - np.clip(inner, 0, 0.8))[..., None] * np.array([1, .985, .95], F) ** (inner[..., None] * 3)
    rgb = over(rgb, dial, dm)
    # solitaire and claws
    f = rgb[box]; rgb[box] = f + (A[..., :3] ** 2.2 - f) * A[..., 3:]
    rgb *= (1 - 0.55 * drop(cm, 0.25, 0.3, 0.2, 1) * sa)[..., None]
    rgb = over(rgb, gold(*normals(blur(claw, 0.04 * S))), cm)
    al = np.maximum(np.maximum(plate, np.maximum(ring, dm)), spill); un = np.maximum(plate, np.maximum(ring, dm)); rgb *= np.where(al > 0, un / np.maximum(al, 1e-4), 1)[..., None]
    save(rgb, al, "top.webp", OW, 84)


def base():
    """Lower enamel plate; its first 2 cqw hold the shadow it throws up onto the photo."""
    X, Y = grid(100, 104, 118.0); sd = 120.5 - Y; plate = np.clip(0.5 - (sd - 0.45) * S, 0, 1)
    rgb = enamel(X, Y, 0.017); rgb *= (0.80 - 0.10 * ss(20, 70, np.hypot(X - 50, Y - 160)))[..., None]
    wire = np.maximum(bead(sd, 0.45), bead(sd + 1.5, 0.15) * 0.9); wm = np.clip(np.maximum(0.45 - np.abs(sd), 0.15 - np.abs(sd + 1.5)) * S + 0.5, 0, 1)
    rgb *= (1 - drop(wm, 0.15, 0.2, 0.2, 0.6))[..., None]; rgb = over(rgb, gold(*normals(wire)), wm)
    sp_ = (1 - plate) * np.clip(drop(plate, 0, -0.3, 0.9, 0.7), 0, 0.6); al = np.maximum(plate, sp_); rgb *= (plate / np.maximum(al, 1e-4))[..., None]
    save(rgb, al, "base.webp", OW, 72)


def burst():
    """No photo: a brushed brass plate, engine-turned in rays from the ring centre."""
    X, Y = grid(100, 90, 36.0); d = np.hypot(X - CX, Y - CY); a = np.arctan2(X - CX, CY - Y)
    n, ring = 96, 3.1; row = np.floor(d / ring); u = a * n / (2 * np.pi) + 0.5 * (row % 2); u = np.abs(u - np.round(u)) * 2; v = np.abs(d / ring - row - 0.5) * 2
    h = 0.55 * (1 - ss(0, 1, np.hypot(u, v * 0.9))); nx, ny, nz = normals(h)   # barleycorn: staggered grains in rings
    t = 0.47 + (nx * LIGHT[0] + ny * LIGHT[1]) * 0.42 + 0.15 * np.cos(a * 2 - 2.5) + 0.05 * np.cos(a * 5 + 1) + noise(X.shape, 14 * S, rng, 2) * 0.03 - 0.16 * ss(45, 100, d + np.abs(X - 50) * .5)
    st = [0, 0.3, 0.55, 0.8, 1]; c = [lin(x) for x in ("#3b2609", "#86602a", "#bd9449", "#e3c684", "#fbf0cf")]; t = np.clip(t, 0, 1)
    save(np.stack([np.interp(t, st, [q[i] for q in c]) for i in range(3)], -1).astype(F), None, "burst.webp", 900, 62)


top(); base(); burst()
for name, c, sd_ in (("gem.webp", ICE, 3), ("ruby.webp", RUBY, 5)):
    stone(96, 0.06, c, sd_).save(OUT / name, quality=90, method=6); print(name, (OUT / name).stat().st_size // 1024, "KB")
