"""Draws the art of the Album card: linen weave tile, mounted print, pressed cosmos, cyanotype, binding cord.
Usage: python scripts/render/ecard/ec-album.py [name ...] [--preview dir]
The petal, stem and canvas helpers are also used by ec-gulmohar.py."""
import sys, math
from pathlib import Path
import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parents[3] / "public/templates/ecard/ec-album"
LIGHT = np.array([-.52, -.62, .59], np.float32)
LIGHT /= np.linalg.norm(LIGHT)
F = np.float32

def hexc(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], F)
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t[..., None]

def noise(h, w, cy, cx, seed, wrap=False):
    """Smooth noise around 0 (-1..1) with about cy by cx cells; can tile."""
    r = np.random.default_rng(seed)
    cy, cx = max(2, int(round(cy))), max(2, int(round(cx)))
    g = r.uniform(-1, 1, (cy, cx)).astype(F)
    if wrap:
        g = np.pad(g, 3, mode="wrap")
        im = Image.fromarray(g).resize((w, h), Image.BICUBIC, box=(3, 3, cx + 3, cy + 3))
    else:
        im = Image.fromarray(g).resize((w, h), Image.BICUBIC)
    return np.asarray(im, F)

def fbm(h, w, c, seed, octaves=4, wrap=False, asp=1.0):
    out, amp = np.zeros((h, w), F), 1.0
    for i in range(octaves):
        out += amp * noise(h, w, c * 2 ** i * asp * h / w, c * 2 ** i, seed + i, wrap)
        amp *= .5
    return out

def blur(a, s):
    """Gaussian-like blur: three box passes."""
    r = max(1, int(round(s)))
    for _ in range(3):
        for ax in (0, 1):
            p = np.pad(a, [(r + 1, r) if i == ax else (0, 0) for i in range(a.ndim)], mode="edge")
            c = np.cumsum(p, ax, dtype=np.float64)
            n = a.shape[ax]
            a = ((np.take(c, range(2 * r + 1, 2 * r + 1 + n), ax) - np.take(c, range(n), ax)) / (2 * r + 1)).astype(F)
    return a

def lit(h, k=1.0):
    """Lambert light (about 1 on flat ground) of a height map in pixels."""
    gy, gx = np.gradient(h * k)
    n = np.sqrt(gx * gx + gy * gy + 1)
    return (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) / n / LIGHT[2]

class Art:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.rgb = np.zeros((h, w, 3), F)      # premultiplied
        s.a = np.zeros((h, w), F)
        s.gnd = np.zeros((h, w), F)         # shadow on the ground
    def box(s, x0, y0, x1, y1):
        x0, y0, x1, y1 = max(0, int(x0)), max(0, int(y0)), min(s.w, int(x1) + 1), min(s.h, int(y1) + 1)
        if x1 - x0 < 2 or y1 - y0 < 2: return None
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(F)
        return x0, y0, x1, y1, xx, yy
    def put(s, b, col, a, sh=(3, 4, 4, .35)):
        """Lay a shape on top; sh = shadow dx, dy, blur, strength (falls on what is below and on the ground)."""
        x0, y0, x1, y1 = b[:4]
        if sh:
            dx, dy, r, k = sh
            m = int(r * 3 + max(abs(dx), abs(dy)) + 2)
            p = np.pad(a, m)
            p = blur(np.roll(p, (int(dy), int(dx)), (0, 1)), r) * k
            X0, Y0, X1, Y1 = max(0, x0 - m), max(0, y0 - m), min(s.w, x1 + m), min(s.h, y1 + m)
            p = p[Y0 - y0 + m:Y1 - y0 + m, X0 - x0 + m:X1 - x0 + m]
            sl = np.s_[Y0:Y1, X0:X1]
            s.rgb[sl] *= (1 - p * .8)[..., None]
            s.gnd[sl] = np.maximum(s.gnd[sl], p) * .75 + s.gnd[sl] * .25
        sl = np.s_[y0:y1, x0:x1]
        s.rgb[sl] = np.clip(col, 0, 1) * a[..., None] + s.rgb[sl] * (1 - a)[..., None]
        s.a[sl] = a + s.a[sl] * (1 - a)
    def image(s, shadow=(.16, .11, .07), ground=True):
        g = s.gnd * (1 - s.a) if ground else 0
        a = s.a + g
        rgb = s.rgb + np.array(shadow, F) * (g[..., None] if ground else 0)
        rgb = rgb / np.maximum(a, 1e-4)[..., None]
        return Image.fromarray((np.clip(np.dstack([rgb, a]), 0, 1) * 255 + .5).astype(np.uint8), "RGBA")

def curve(x, pts):
    """Smooth curve through (x, y) pairs."""
    xs, ys = zip(*pts)
    fine = np.linspace(0, 1, 200)
    v = np.interp(fine, xs, ys)
    k = np.hanning(25); k /= k.sum()
    v = np.convolve(np.pad(v, 12, mode="edge"), k, "valid")
    return np.interp(x, fine, v).astype(F)

def petal(art, cx, cy, ang, L, prof, shade, seed=0, bend=0., squash=1., sq_ang=0., pleat=.0, ruffle=.0, teeth=(0, 0), cup=.0, grain=.0035, relief=1., alpha=1., tone=0., edge=1.3, sh=(3, 4, 4, .35)):
    """One petal from (cx, cy). prof: half width (share of L) along it. shade(u, v, streaks, rnd) -> colour.
    squash and sq_ang tilt the whole flower away from the viewer."""
    R = L * 1.25
    b = art.box(cx - R, cy - R, cx + R, cy + R)
    if not b: return
    X, Y = (b[4] - cx) / L, (b[5] - cy) / L
    if squash != 1:
        c, s = math.cos(sq_ang), math.sin(sq_ang)
        p, q = X * c + Y * s, (-X * s + Y * c) / squash
        X, Y = p * c - q * s, p * s + q * c
    c, s = math.cos(ang), math.sin(ang)
    u, t = X * c + Y * s, -X * s + Y * c
    t = t - bend * u * u
    rng = np.random.default_rng(seed)
    wmax = max(p[1] for p in prof)
    vt = np.clip(t / wmax, -1.2, 1.2)
    tip = np.interp(vt, np.linspace(-1.2, 1.2, 40), np.convolve(rng.uniform(-1, 1, 44), np.ones(5) / 5, "valid")) * .05
    if teeth[0]: tip = tip + teeth[1] * np.abs(np.cos(vt * math.pi * teeth[0] / 2)) - teeth[1] * .5
    uu = u / (1 + tip)
    w = curve(np.clip(uu, 0, 1), prof)
    side = np.where(t > 0, 1, 0)
    grid = np.linspace(0, 1, 60)
    wob = [np.interp(np.clip(uu, 0, 1), grid, np.convolve(rng.uniform(-1, 1, 62), [.25, .5, .25], "valid")) for _ in (0, 1)]
    w = w * (1 + ruffle * np.where(side, wob[0], wob[1]) * smooth(.3, .8, uu))
    d = np.minimum(np.minimum(w - np.abs(t), (1 - uu) * .8), uu * 3) * L
    m = smooth(-edge * .5, edge * .5, d)
    if m.max() <= 0: return
    v = np.clip(t / np.maximum(w, 1e-3), -1, 1)
    # streaks run along the petal and fan out with it
    nx, ny = 400, 96
    st = (noise(ny, nx, 46, 5, seed + 1) * .6 + noise(ny, nx, 22, 3, seed + 2) * .7).ravel()
    ix = (np.clip(uu, 0, 1) * (nx - 1)).astype(int); iy = ((v * .5 + .5) * (ny - 1))
    i0 = np.clip(iy.astype(int), 0, ny - 2); fr = iy - i0
    S = (st[i0 * nx + ix] * (1 - fr) + st[(i0 + 1) * nx + ix] * fr).astype(F)
    wave = noise(64, 64, 5, 6, seed + 3)
    W = wave[np.clip(((v * .5 + .5) * 63).astype(int), 0, 63), np.clip((uu * 63).astype(int), 0, 63)]
    W = blur(W, max(1, L / 60))
    h = L * (pleat * np.cos(v * math.pi * 3.5) * smooth(0, .35, uu) + cup * v * v + cup * .6 * uu * uu + ruffle * .35 * W * smooth(.3, 1, uu) * (.3 + np.abs(v))) + S * L * grain
    h = np.where(m > 0, h, 0)
    l = np.clip(lit(h, relief), .45, 1.5)
    col = shade(np.clip(uu, 0, 1), v, S, rng)
    col = col * (1 + (l - 1) * .85)[..., None] * (1 + tone)
    inner = smooth(0, 3.5, d)
    col = col * (.86 + .14 * inner)[..., None]
    hi = np.clip(l - 1.12, 0, 1)[..., None]
    col = col + hi * .35 * (1 - col)
    art.put(b, col, m * alpha, sh)

def spline(pts, n=60):
    """Catmull-Rom through points -> dense polyline."""
    p = np.array(pts, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(p) - 2):
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        a, b, c, d = p[i - 1:i + 3]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(out + [p[-2:-1]])

def tube(art, pts, r0, r1, col, col2=None, flat=.5, twist=0, alpha=1., seed=0, sh=(2, 3, 3, .3)):
    """Stem, twig or cord along a polyline; col2 is the shaded side. twist > 0 draws a laid cord."""
    pts = np.asarray(pts, float); R = max(r0, r1) + 2
    b = art.box(pts[:, 0].min() - R, pts[:, 1].min() - R, pts[:, 0].max() + R, pts[:, 1].max() + R)
    if not b: return
    x0, y0, x1, y1, X, Y = b
    best = np.full(X.shape, 9., F); off = np.zeros(X.shape, F); along = np.zeros(X.shape, F)
    nx = np.zeros(X.shape, F); ny = np.zeros(X.shape, F)
    acc = 0.; n = len(pts) - 1
    for i in range(n):
        ax, ay = pts[i]; bx, by = pts[i + 1]; r = r0 + (r1 - r0) * i / n
        xa, xb = int(max(min(ax, bx) - r - 2 - x0, 0)), int(max(ax, bx) + r + 3 - x0)
        ya, yb = int(max(min(ay, by) - r - 2 - y0, 0)), int(max(ay, by) + r + 3 - y0)
        sl = np.s_[ya:yb, xa:xb]; XX, YY = X[sl], Y[sl]
        if XX.size == 0: continue
        dx, dy = bx - ax, by - ay; q = math.hypot(dx, dy) or 1e-6
        t = np.clip(((XX - ax) * dx + (YY - ay) * dy) / q / q, 0, 1)
        ex, ey = XX - ax - t * dx, YY - ay - t * dy
        d = np.hypot(ex, ey) - r
        k = d < best[sl]
        best[sl] = np.where(k, d, best[sl])
        nx[sl] = np.where(k, ex / r, nx[sl]); ny[sl] = np.where(k, ey / r, ny[sl])
        off[sl] = np.where(k, (-ex * dy + ey * dx) / q / r, off[sl]); along[sl] = np.where(k, acc + t * q, along[sl])
        acc += q
    m = smooth(.6, -.6, best)
    z = np.sqrt(np.clip(1 - nx * nx - ny * ny, 0, 1))
    l = np.clip(nx * LIGHT[0] + ny * LIGHT[1] + z * LIGHT[2], 0, 1)
    c0 = hexc(col); c1 = hexc(col2) if col2 else c0 * .45
    if twist:
        ph = along / twist + off * .9
        g = np.abs(((ph % 1) - .5) * 2)
        l = l * (.55 + .5 * np.sqrt(np.clip(1 - g ** 2, 0, 1)))
    else:
        l = l * (1 + .18 * np.sin(along * .11 + seed) * np.sin(off * 5 + along * .03))
    C = mix(c1, c0, np.clip(l * (1 + flat), 0, 1)) + (np.clip(l - .86, 0, 1) * .5)[..., None]
    art.put(b, C, m * alpha, sh)

# ---------------------------------------------------------------- linen
def linen():
    n, per = 640, 5.0; SS = 2; N = n * SS
    yy, xx = np.mgrid[0:N, 0:N].astype(F) / SS
    def threads(a, b, s):
        """a across the thread, b along it."""
        a = a + noise(N, N, 9, 9, s, True) * .8 + (noise(N, N, 4, 160, s + 9, True) if s % 2 else noise(N, N, 160, 4, s + 9, True)) * .5
        i = np.floor(a / per); d = (a / per - i) * 2 - 1
        r = np.random.default_rng(s + 1); k = int(n / per)
        ii = i.astype(int) % k
        fat = r.normal(.94, .08, k).astype(F)[ii]; tone = r.normal(0, 1, k).astype(F)[ii]
        L = np.empty((k, N), F)
        for j in range(k): L[j] = noise(2, N, 2, 26, s * 77 + j, True)[0]
        lng = L[ii, (b * SS).astype(int) % N]                # slow thick and thin along each yarn
        fat = fat + .15 * lng + .5 * np.clip(lng - .8, 0, 1)
        return ii, d / np.clip(fat, .6, 1.3), tone + lng
    i, d, ta = threads(xx, yy, 1); j, e, tb = threads(yy, xx, 2)
    over = np.cos(math.pi * yy / per) * np.where(i % 2, 1, -1)
    hw = np.sqrt(np.clip(1 - d * d, 0, 1)) * (.62 + .38 * over); hf = np.sqrt(np.clip(1 - e * e, 0, 1)) * (.62 - .38 * np.cos(math.pi * xx / per) * np.where(j % 2, 1, -1))
    top = hw > hf; h = np.maximum(hw, hf)
    l = lit(h, 1.5)
    t = np.where(top, ta, tb) * .028 + fbm(N, N, 3, 40, 3, True) * .012
    v = (.74 + .17 * h) * (.66 + .34 * l) * (1 + t)
    v = v / v.mean() * .88
    c = np.array([1.0, .985, .955], F) * v[..., None] * (1 + np.where(top, .012, -.012)[..., None] * np.array([1, 0, -1], F))
    im = Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).resize((n, n), Image.LANCZOS)
    return im, 50

# ---------------------------------------------------------------- the mounted print (window left open)
PW, PH, WX, WY, WW, WH = 1000, 1180, 84, 84, 832, 985   # picture, window
def mount():
    a = Art(PW, PH); m = 46; x0, y0, x1, y1 = m, m, PW - m, PH - m - 4
    yy, xx = np.mgrid[0:PH, 0:PW].astype(F)
    edge = fbm(PH, PW, 26, 5, 4) * 2.3
    d = np.minimum(np.minimum(xx - x0, x1 - xx), np.minimum(yy - y0, y1 - yy)) + edge
    paper = smooth(0, 1.6, d)
    h = -3.0 * np.exp(-np.clip(d, 0, 99) / 3) + fbm(PH, PW, 120, 15, 3) * .11
    w = np.minimum(np.minimum(xx - WX, WX + WW - xx), np.minimum(yy - WY, WY + WH - yy))
    col = hexc("#f6f0e3") * (np.clip(lit(h), .7, 1.15) * (1 + fbm(PH, PW, 5, 25, 3) * .012))[..., None]
    col *= (1 - .22 * np.exp(-np.clip(-w, 0, 99) / 1.6))[..., None]     # the picture's plate edge
    hole = smooth(-.8, .8, w)
    bx = (0, 0, PW, PH)
    sh = blur(np.roll(paper, (9, 7), (0, 1)), 9) * .42
    a.gnd = np.maximum(sh, blur(np.roll(paper, (3, 2), (0, 1)), 2.5) * .4)
    a.put(bx, col, paper, None)
    a.rgb *= (1 - hole)[..., None]; a.a *= 1 - hole; a.gnd *= 1 - hole
    # paper corners: a folded triangle pocket, one inside fold line, cut nap at the edge
    S = 148; o = 9
    for sx, sy in ((0, 0), (1, 0), (0, 1), (1, 1)):
        cx, cy = (x1 + o if sx else x0 - o), (y1 + o if sy else y0 - o)
        b = a.box(cx - S - 12, cy - S - 12, cx + S + 12, cy + S + 12)
        X, Y = (cx - b[4] if sx else b[4] - cx), (cy - b[5] if sy else b[5] - cy)
        g = np.random.default_rng(3 + sx + 2 * sy)
        q = (S - X - Y * (1 + .02 * g.uniform(-1, 1))) / 1.414 + noise(*X.shape, 40, 40, 60 + sx + sy) * .35
        D = np.minimum(np.minimum(X, Y) + noise(*X.shape, 30, 30, 70 + sx) * .3, q)
        k = smooth(-.7, .7, D)
        rim = smooth(13, 11, q) * smooth(0, 1, q)
        hh = 3.2 * (1 - np.exp(-np.clip(D, 0, 99) / 2.6)) - 1.3 * np.exp(-((q - 13) / 1.3) ** 2) + noise(*X.shape, 130, 130, 80 + sx) * .28 + 2.4 * np.exp(-((X - o) / 3.) ** 2) + 2.4 * np.exp(-((Y - o) / 3.) ** 2)
        c = hexc("#33485c") * (np.clip(lit(hh, .8), .5, 1.6) * (1 + noise(*X.shape, 5, 5, 90) * .05) + rim * .06)[..., None]
        line = np.exp(-((q - 20) / 1.1) ** 2)
        c = mix(c, hexc("#d9bd86"), line * .8)
        a.put(b, c, k, (3, 4, 4, .45))
    return a.image((.10, .07, .05)), 74

# ---------------------------------------------------------------- pressed cosmos
ROSE = [hexc("#7d2c4c"), hexc("#b9587c"), hexc("#dc9bb0")]
PROF = [(0, .03), (.12, .07), (.45, .25), (.75, .335), (.9, .30), (1, .2)]
def rose_shade(base, warm=0.):
    def f(u, v, S, r):
        c = mix(np.broadcast_to(ROSE[0], u.shape + (3,)), ROSE[1], smooth(0, .34, u + S * .06))
        c = mix(c, ROSE[2], smooth(.3, .95, u + S * .13) * .85)
        c = c * (1 - .13 * smooth(.1, .75, S))[..., None]
        c = mix(c, hexc("#a9795f"), (smooth(.78, 1.05, np.maximum(np.abs(v), u) + S * .1) * (.34 + warm)))
        return c * base
    return f
def cosmos(a, x, y, L, rot, seed, squash=1., sq=0., n=8, span=math.tau, warm=0.):
    r = np.random.default_rng(seed)
    for i in np.argsort([(k * 3) % n for k in range(n)]):
        t = rot + span * (i + .5) / n + r.normal(0, .06)
        petal(a, x, y, t, L * r.uniform(.93, 1.05), [(p, q * r.uniform(.92, 1.06)) for p, q in PROF], rose_shade(r.uniform(.92, 1.05), warm), seed * 50 + int(i), r.normal(0, .07), squash, sq,
              pleat=.007, ruffle=.05, teeth=(3, .07), cup=.02, grain=.002, relief=.85, alpha=.96, sh=(2, 3, 3, .34))
def disc(a, x, y, R, seed):
    r = np.random.default_rng(seed)
    for k in range(150):
        q = math.sqrt((k + .5) / 150); t = k * 2.39996
        px, py = x + math.cos(t) * q * R, y + math.sin(t) * q * R
        s = R * (.105 if q < .6 else .135) * r.uniform(.8, 1.2)
        b = a.box(px - s - 2, py - s - 2, px + s + 2, py + s + 2); d = np.hypot(b[4] - px, b[5] - py)
        l = np.clip(1 - ((b[4] - px) * .5 + (b[5] - py) * .6) / s * .5 - .25 * (d / s) ** 2, .35, 1.3)
        c = (hexc("#8a5a1c") if q < .45 else hexc("#c9922f") if r.random() < .75 else hexc("#5f3516")) * r.uniform(.85, 1.15)
        a.put(b, c * l[..., None], smooth(s + .6, s - .6, d), (1, 1, 1, .4))
GREEN = ("#8d9468", "#474d2c")
def frond(a, x, y, ang, L, seed, depth=0, r0=2.1):
    """Cosmos leaf: thread-thin, twice divided."""
    r = np.random.default_rng(seed); n = 6 if depth == 0 else 3
    bend = r.normal(0, .25)
    P = [(x + math.cos(ang + bend * t) * L * t, y + math.sin(ang + bend * t) * L * t) for t in np.linspace(0, 1, 9)]
    tube(a, P, r0, r0 * .45, *GREEN, flat=.6, seed=seed, sh=(1, 2, 2, .25))
    if depth < 2:
        for i in range(n):
            t = .22 + .68 * i / n + r.normal(0, .02); q = ang + bend * t
            px, py = x + math.cos(q) * L * t, y + math.sin(q) * L * t
            for s in (-1, 1):
                frond(a, px, py, q + s * r.uniform(.5, .8), L * (.5 - .3 * i / n) * r.uniform(.85, 1.15), seed * 7 + i * 2 + s, depth + 1, r0 * .78)
def plant(a, k, big=True):
    """The pressed spray. k = pixels per unit (unit: 1/100 of the art's width)."""
    P = lambda *q: spline([(x * k, y * k) for x, y in q])
    main = P((66, 168), (70, 140), (67, 112), (55, 84), (44, 46)); side = P((70, 134), (80, 112), (83, 92), (76, 72)); bud = P((68, 118), (52, 110), (40, 104), (29, 108))
    frond(a, 71 * k, 141 * k, -.55 + .1, 26 * k, 4); frond(a, 69 * k, 124 * k, math.pi + .1, 40 * k, 5); frond(a, 61 * k, 96 * k, math.pi - .25, 40 * k, 11)
    frond(a, 69 * k, 150 * k, math.pi - .5, 36 * k, 21)
    tube(a, side, .62 * k, .45 * k, "#9aa070", "#4c5230", seed=2); tube(a, bud, .5 * k, .4 * k, "#9aa070", "#4c5230", seed=3)
    tube(a, main, .95 * k, .6 * k, "#9aa070", "#4c5230", seed=1)
    # bud
    for i, t in enumerate((-.5, .5, 0)): petal(a, 31 * k, 107.6 * k, math.pi - .25 + t * .8, 12 * k, [(0, .12), (.4, .27), (.8, .16), (1, .05)], rose_shade(.86), 400 + i, pleat=.02, cup=.05)
    for i, t in enumerate((-.9, .9, -.35, .35)): petal(a, 32 * k, 107.6 * k, math.pi - .25 + t, 6.5 * k, [(0, .2), (.4, .2), (1, .04)], lambda u, v, S, r: mix(np.broadcast_to(hexc("#7d8452"), u.shape + (3,)), hexc("#a98b5d"), u) * (1 + .1 * S)[..., None], 420 + i, cup=.05)
    cosmos(a, 76 * k, 70 * k, 20 * k, .2, 9, .74, .5, warm=.08); disc(a, 76 * k, 70 * k, 3.7 * k, 2)
    cosmos(a, 43 * k, 41 * k, 33 * k, .35, 3, .94, -.4); disc(a, 43 * k, 41 * k, 5.6 * k, 1)
def flower():
    k = 7.2; a = Art(720, 1230); plant(a, k)
    # a strip of glassine tape holds the stem
    c, s = math.cos(-.16), math.sin(-.16); cx, cy = 67.5 * k, 154 * k; b = a.box(cx - 130, cy - 70, cx + 130, cy + 70)
    X, Y = (b[4] - cx) * c + (b[5] - cy) * s, -(b[4] - cx) * s + (b[5] - cy) * c
    zig = np.abs(((Y / 5) % 1) - .5) * 5
    m = smooth(-.8, .8, np.minimum(92 - np.abs(X) - zig, 25 - np.abs(Y)))
    l = lit(-1.5 * np.exp(-(X / 7) ** 2) * 2 + noise(*X.shape, 6, 30, 5) * .9)
    col = hexc("#f3e9d2") * (l * (1 + noise(*X.shape, 3, 8, 6) * .03))[..., None]
    a.put(b, col, m * .8, (2, 3, 3, .3))
    return a.image(), 62

# ---------------------------------------------------------------- cyanotype for a card without a photo
def cyano():
    w, h = 620, 734; a = Art(w, h)
    def light(x, y, L, rot, seed, sq=.95): cosmos(a, x, y, L, rot, seed, sq, .6)
    for args in ((0, 250, .9, 300, 31), (40, 470, -.2, 250, 32), (560, 200, 2.2, 260, 33), (600, 420, 2.7, 230, 34), (330, 740, -2.1, 250, 35), (120, 80, .5, 210, 36)): frond(a, *args[:2], args[2], args[3], args[4], r0=3)
    for q in (((70, 760), (60, 640), (95, 560)), ((560, 760), (575, 640), (520, 575)), ((520, -20), (500, 50), (470, 92)), ((300, 770), (300, 700), (318, 668))): tube(a, spline(q), 5, 3.5, "#ffffff", "#aaaaaa")
    light(98, 560, 150, .2, 41); light(518, 590, 128, .5, 42, .8); light(465, 88, 116, 0, 43, .86); light(318, 690, 74, .4, 44, .7)
    lum = a.rgb @ np.array([.4, .35, .25], F); dens = a.a * (.42 + .62 * lum)
    dens = blur(dens, 1) * .75 + blur(dens, 4) * .25                 # contact print: slightly soft
    for x, y, r in ((98, 560, 26), (518, 590, 21), (465, 88, 20), (318, 690, 12)):
        yy, xx = np.mgrid[0:h, 0:w]; dens = np.maximum(dens, smooth(r, r * .55, np.hypot(xx - x, yy - y)) * .96)
    brush = noise(h, w, 70, 4, 50) * .5 + noise(h, w, 24, 3, 51) * .6 + fbm(h, w, 5, 52) * .5
    blue = mix(np.broadcast_to(hexc("#123a63"), (h, w, 3)), hexc("#1f5585"), smooth(-1, 1.1, brush))
    c = mix(blue, hexc("#e6eef0"), np.clip(dens, 0, 1) * .92)
    yy, xx = np.mgrid[0:h, 0:w]; r = np.hypot((xx - w / 2) / w, (yy - h / 2) / h); c *= (1.04 - .42 * r ** 2)[..., None]
    c *= (1 + (np.random.default_rng(1).normal(0, 1, (h, w)) * .012 + fbm(h, w, 90, 60, 2) * .012))[..., None]
    return Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)), 70

# ---------------------------------------------------------------- binding cord through two brass eyelets
def cord():
    w, h = 200, 900; a = Art(w, h); cx = 92
    for y in (150, 750):
        b = a.box(cx - 40, y - 40, cx + 40, y + 40); d = np.hypot(b[4] - cx, b[5] - y)
        hh = 7 * np.sqrt(np.clip(1 - ((d - 19) / 9) ** 2, 0, 1)); l = lit(hh)
        refl = np.clip(.35 + .62 * l + .25 * np.sin(l * 7), 0, 1.7)
        col = np.where((d < 11)[..., None], hexc("#15110c"), hexc("#b08a4a") * refl[..., None])
        a.put(b, col, smooth(28.6, 27.4, d), (3, 4, 4, .5))
    C = ("#efe3cb", "#75644a")
    t = lambda pts, r=6.2: tube(a, spline(pts), r, r, *C, flat=.35, twist=11, sh=(4, 5, 4, .5))
    t([(cx, 153), (cx + 3, 260), (cx - 2, 370), (cx, 452)]); t([(cx, 747), (cx - 3, 640), (cx + 2, 530), (cx, 452)])
    t([(cx, 455), (60, 520), (46, 590), (58, 650)], 5.6); t([(cx, 455), (128, 530), (150, 600), (136, 684)], 5.6)
    t([(cx, 452), (48, 400), (22, 430), (40, 478), (cx, 456)], 5.6); t([(cx, 452), (140, 392), (174, 418), (150, 474), (cx, 456)], 5.6)
    t([(cx - 12, 440), (cx + 2, 447), (cx + 10, 466)], 8)
    for x, y, q in ((58, 650, 1.5), (136, 684, 1.7)):                # frayed ends
        for i in range(9): tube(a, [(x, y), (x + math.cos(q + (i - 4) * .11) * 20, y + math.sin(q + (i - 4) * .11) * 22)], 1.6, .8, *C, sh=(1, 2, 2, .3))
    return a.image((.05, .05, .05)), 76

def main(jobs, out):
    args = sys.argv[1:]; prev = None
    if "--preview" in args: i = args.index("--preview"); prev = Path(args[i + 1]); del args[i:i + 2]
    out.mkdir(parents=True, exist_ok=True)
    for name, fn in jobs.items():
        if args and name not in args: continue
        im, q = fn(); p = out / f"{name}.webp"
        im.save(p, "WEBP", quality=q, method=6, alpha_quality=80)
        print(p.name, im.size, round(p.stat().st_size / 1024), "KB")
        if prev: prev.mkdir(parents=True, exist_ok=True); im.save(prev / f"{name}.png")

if __name__ == "__main__":
    main({"linen": linen, "mount": mount, "flower": flower, "cyano": cyano, "cord": cord}, OUT)
