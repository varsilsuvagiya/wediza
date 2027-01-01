"""Art of the eCard "Teen Pal": three cut strips of 35 mm slide film on a cream contact sheet, marked in red wax pencil.
Run: python scripts/render/ecard/ec-teen-pal.py [px per card unit, default 10.8]     (numpy + Pillow)
Writes public/templates/ecard/ec-teen-pal/scene.webp (paper and film) and marks.webp (pencil, lies over the photos).
Units: card = 100 x 200. ROWS and the frame sizes are repeated in card.css.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "public/templates/ecard/ec-teen-pal"
PX = float(sys.argv[1]) if len(sys.argv) > 1 else 10.8
SS = 2
S = PX * SS
W, H = int(round(100 * S)), int(round(200 * S))
F = np.float32
K = 1.06                                    # one film millimetre in card units
SH, FW, FH, PITCH, PERF = 35 * K, 36 * K, 24 * K, 38 * K, 4.75 * K
# centre y, angle in degrees, left edge of the first whole frame, which whole frame holds the photo
ROWS = [(73.0, -0.9, 7.5, 0), (111.2, 0.7, 5.5, 1), (149.4, -0.5, 11.0, 0)]
rng = np.random.default_rng(20)


def noise(h, w, cell, seed):
    """Smooth value noise; cell = size of one grain in pixels (number or (y, x))."""
    cy, cx = cell if isinstance(cell, tuple) else (cell, cell)
    g = np.random.default_rng(seed).random((int(h / cy) + 3, int(w / cx) + 3), dtype=F)
    return np.asarray(Image.fromarray(g).resize((int(g.shape[1] * cx), int(g.shape[0] * cy)), Image.BICUBIC), F)[:h, :w]


def st(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def box(x, y, hw, hh, r):
    qx, qy = np.abs(x) - hw + r, np.abs(y) - hh + r
    return np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r


def mix(a, b, t):
    return a + (b - a) * (t[..., None] if isinstance(t, np.ndarray) else t)


C = lambda h: (np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], F) / 255) ** 2.2

# ---------- paper: matt cream sheet, light from the upper left
n = noise(H, W, 2.2 * SS, 1) * .5 + noise(H, W, 5 * SS, 2) * .3 + noise(H, W, (3 * SS, 16 * SS), 3) * .35
lit = (n - np.roll(n, (1, 1), (0, 1))) * .55
yy, xx = np.mgrid[0:H, 0:W].astype(F)
xx = (xx + .5) / S; yy = (yy + .5) / S
img = np.empty((H, W, 3), F)
img[:] = C("#efe5d1")
img *= (1 + lit + .035 * (noise(H, W, 190 * SS / 2, 4) - .5) + .05 - .11 * st(0, 1, (xx / 100 * .5 + yy / 200 * .5)))[..., None]
del n, lit


def exposure(x, y, seed, dark):
    """What the film saw: evening light out of focus. x, y from -1 to 1."""
    r = np.random.default_rng(seed)
    top, low, sun = [(C("#3a2030"), C("#a5401c"), C("#ffb24e")), (C("#10282c"), C("#7c3a1c"), C("#ffa14a")), (C("#2a1426"), C("#8f2a1d"), C("#ff9c55"))][seed % 3]
    c = mix(np.broadcast_to(top, x.shape + (3,)), low, st(-1.1, 1.15, y + .25 * np.sin(x * 2 + seed)))
    sx, sy = [(.62, -.1), (-.55, .2), (.5, .35)][seed % 3]
    d = np.hypot((x - sx) * 1.5, y - sy)
    c = c + sun * (np.exp(-d * d * 3.2) * .50)[..., None]
    for _ in range(26):                     # discs of blurred lamps: brighter rim, cut by the lens at the sides
        bx, by, br = r.uniform(-1.05, 1.05), r.normal(.25, .42), r.uniform(.07, .17)
        dd = np.hypot((x - bx) * 1.5, y - by) / br
        disc = (1 - st(.90, 1.02, dd)) * (.55 + .45 * st(.45, .95, dd))
        c = c + mix(sun, C("#ffe2b0"), float(r.random()) * .6) * (disc * r.uniform(.04, .22))[..., None]
    return c * dark


font = ImageFont.load_default(int(1.75 * S))


def strip(row, idx):
    cy, deg, x0, photo = row
    a = np.deg2rad(deg); pad = 3.2
    t, b = int((cy - SH / 2 - pad) * S), int((cy + SH / 2 + pad) * S)
    X, Y = xx[t:b], yy[t:b]
    u = (X - 50) * np.cos(a) + (Y - cy) * np.sin(a); v = -(X - 50) * np.sin(a) + (Y - cy) * np.cos(a)
    uu = u + 50                             # along the film, card units
    edge = np.abs(v) - SH / 2
    hole_u = (uu - x0 + PERF * .5) % PERF - PERF / 2
    holes = np.minimum(box(hole_u, v - (SH / 2 - 3.35 * K), .99 * K, 1.4 * K, .5), box(hole_u, v + (SH / 2 - 3.35 * K), .99 * K, 1.4 * K, .5))
    film = np.maximum(edge, -holes)         # < 0 where there is film
    aa = .6 / S
    # shadow on the paper, also seen through the holes: the film floats a little
    base = img[t:b]
    def sdf(du, dv):
        hu = (uu - du - x0 + PERF * .5) % PERF - PERF / 2; vv = v - dv
        h2 = np.minimum(box(hu, vv - (SH / 2 - 3.35 * K), .99 * K, 1.4 * K, .5), box(hu, vv + (SH / 2 - 3.35 * K), .99 * K, 1.4 * K, .5))
        return np.maximum(np.abs(vv) - SH / 2, -h2)
    lift = .55 + .35 * np.sin(uu * .045 + idx * 2)
    sh = .50 * (1 - st(-.35, .55, sdf(.38, .5))) + .30 * (1 - st(-1.4, 2.0, np.abs(v - 1.1 * lift) - SH / 2))
    base *= (1 - np.clip(sh, 0, .8))[..., None] * (1 - sh[..., None] * np.array([0, .05, .12], F))
    # film base: nearly black, warm where light comes through
    c = np.empty(u.shape + (3,), F); c[:] = C("#1a1210")
    c *= (1 + .25 * (noise(*u.shape, 1.6 * SS, 30 + idx) - .5))[..., None]
    # frames
    for k in range(-1, 3):
        fx = x0 + k * PITCH + FW / 2
        d = box(uu - fx, v, FW / 2, FH / 2, .45); inside = 1 - st(-aa, aa, d)
        if not inside.any(): continue
        whole = k in (0, 1)
        if whole and k != photo:            # a frame for words: dark, a little light leak at one side
            e = exposure((uu - fx) / (FW / 2), v / (FH / 2), idx + 7, .10) * .8 + C("#160d0c")
            side = st(.2, 1.15, np.abs((uu - fx) / (FW / 2)) * (1 if (uu[0, 0] - fx) < 0 else 1))
            e += C("#d2491c") * (side * .10 * (noise(*u.shape, 70 * SS, 60 + idx)))[..., None]
        else:
            e = exposure((uu - fx) / (FW / 2), v / (FH / 2), idx + (0 if whole else 3 + k), .74 if whole else .5)
        e *= (1 + .16 * (noise(*u.shape, 1.5 * SS, 40 + idx * 5 + k) - .5) - .25 * st(.6, 1.5, np.hypot((uu - fx) / (FW / 2), v / (FH / 2))))[..., None]
        c = mix(c, e, inside)
        c += C("#ff9a52") * (np.exp(-(d / .16) ** 2) * .07)[..., None]
    # edge print: frame numbers, arrows, exposure bars (light burnt into the film)
    im = Image.new("L", (int(130 * S), int(SH * S)), 0); dr = ImageDraw.Draw(im)
    for k in range(-1, 3):
        num = idx * 2 + k + 1; px = (x0 + k * PITCH + 15) * S; yb = (SH - 1.72 * K) * S; yt = .02 * K * S
        if num < 0: continue
        dr.text((px + 1.4 * S, yb), f"{num}", fill=255, font=font); dr.text((px + 20 * S, yb), f"{num}A", fill=255, font=font)
        dr.polygon([(px - .4 * S, yb + .55 * S), (px - .4 * S, yb + 1.65 * S), (px + .7 * S, yb + 1.1 * S)], fill=255)
        bits = np.random.default_rng(num + 90).integers(0, 2, 17)
        for j, bit in enumerate(bits):
            if bit: dr.rectangle([px + (j * .5) * S, yt + .5 * S, px + (j * .5 + .42) * S, yt + 1.25 * S], fill=235)
    lab = np.asarray(im, F) / 255
    iy = np.clip(((v + SH / 2) * S).astype(int), 0, lab.shape[0] - 1); ix = np.clip((uu * S).astype(int), 0, lab.shape[1] - 1)
    c = mix(c, C("#e8a044"), lab[iy, ix] * .78)
    # gloss: the strip is slightly curved across, a window lies along it; scratches and dust
    vn = v / (SH / 2); bend = vn + .10 * np.sin(uu * .05 + idx * 1.7)
    sheen = .085 * np.exp(-((bend + .80) / .16) ** 2) + .018 * (1 - st(-.9, .6, bend))
    win = st(18, 24, (uu + v * .9 + idx * 23) % 74) * (1 - st(33, 47, (uu + v * .9 + idx * 23) % 74))
    sheen = sheen * (.45 + .9 * win) + .010 * win
    c += np.array([.95, .97, 1.0], F) * sheen[..., None]
    scr = (noise(*u.shape, (1.1 * SS, 240 * SS), 80 + idx) > .965) * noise(*u.shape, 60 * SS, 81 + idx)
    c += (.05 * scr)[..., None]
    # cut edge catches light on the upper side of the film, and on the lower side of each hole
    rim = np.exp(-((film + .10) / .075) ** 2); gy = np.where(np.abs(v) > SH / 2 - .5, -np.sign(v), np.sign((np.abs(v) - (SH / 2 - 3.35 * K)) * np.sign(v)))
    c += np.array([1, .93, .84], F) * (rim * (.05 + .16 * (gy > 0)))[..., None]
    img[t:b] = mix(base, c, 1 - st(-aa, aa, film))


for i, row in enumerate(ROWS):
    strip(row, i)

img = np.clip(img, 0, 1) ** (1 / 2.2)
img += (rng.random((H, W, 1), dtype=F) - .5) * .022
im = Image.fromarray((np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)).resize((round(100 * PX), round(200 * PX)), Image.LANCZOS)
im.save(OUT / "scene.webp", quality=84, method=6)
del img

# ---------- wax pencil: pressure changes the width, paper grain breaks the line
cov = np.zeros((H, W), F)


def stroke(pts, width, seed):
    """Catmull-Rom through pts (card units), drawn as soft discs, several passes a little apart."""
    global cov
    p = np.array([pts[0], *pts, pts[-1]], float); out = []
    for i in range(1, len(p) - 2):
        t = np.linspace(0, 1, 70, endpoint=False)[:, None]
        a, b, c, d = p[i - 1:i + 3]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    q = np.concatenate(out); r = np.random.default_rng(seed); m = len(q)
    wob = np.interp(np.arange(m), np.linspace(0, m, 14), r.normal(0, .10, 14)); q[:, 1] += wob; q[:, 0] += np.roll(wob, 40)
    pr = np.interp(np.arange(m), np.linspace(0, m, 9), r.uniform(.72, 1.15, 9)) * np.minimum(1, np.minimum(np.arange(m) + 8, (m - np.arange(m)) * .6 + 6) / 40)
    layer = Image.new("L", (W, H), 0); d = ImageDraw.Draw(layer)
    for j in range(m - 1):
        w = width * pr[j] * S
        d.line([tuple(q[j] * S), tuple(q[j + 1] * S)], fill=int(255 * min(1, .72 + .28 * pr[j])), width=max(1, int(w)))
        x, y = q[j] * S; d.ellipse([x - w / 2, y - w / 2, x + w / 2, y + w / 2], fill=int(255 * min(1, .72 + .28 * pr[j])))
    cov = np.maximum(cov, np.asarray(layer, F) / 255)


def ring(cx, cy, rx, ry, start, turns, seed, width):
    r = np.random.default_rng(seed); k = int(15 * turns); th = start + np.linspace(0, turns * 2 * np.pi, k)
    g = 1 + np.linspace(-.035, .05, k) + r.normal(0, .010, k)
    stroke([(cx + rx * g[i] * np.cos(th[i]), cy + ry * g[i] * np.sin(th[i])) for i in range(k)], width, seed)


def at(row, x, y):
    """A point on a strip: x along the card, y from the strip's middle."""
    cy, deg, *_ = ROWS[row]; a = np.deg2rad(deg)
    return 50 + (x - 50) * np.cos(a) - y * np.sin(a), cy + (x - 50) * np.sin(a) + y * np.cos(a)


c0 = at(0, 7.5 + PITCH + 10.3, 0)
ring(*c0, 8.6, 8.9, -2.3, 1.22, 5, .62)                                 # the day, circled
px = ROWS[1][2] + PITCH                                                 # second moment: crop corners
for sx, sy in ((0, 0), (1, 1)):
    X, Y = (px + 1.6, -FH / 2 + 1.5) if not sx else (px + FW - 1.6, FH / 2 - 1.5); g = 1 if not sx else -1
    stroke([at(1, X + g * 7.2, Y + g * .1), at(1, X + g * 3.2, Y - g * .15), at(1, X + g * .1, Y)], .6, 11 + sx)
    stroke([at(1, X, Y - g * .5), at(1, X - g * .1, Y + g * 3), at(1, X + g * .15, Y + g * 6.4)], .6, 21 + sx)
px = ROWS[2][2]                                                         # third moment: the chosen one
stroke([at(2, px + FW - 7.6, 6.6), at(2, px + FW - 6.0, 8.9), at(2, px + FW - 5.2, 9.9), at(2, px + FW - 3.4, 5.4), at(2, px + FW - .6, 1.0)], .72, 31)
ring(*at(0, 7.5 + FW / 2, .2), FW / 2 + .9, FH / 2 + 1.5, -2.75, 1.13, 41, .62)   # first moment, circled whole
grain = noise(H, W, 1.7 * SS, 51) * .6 + noise(H, W, (4 * SS, 3 * SS), 52) * .5
a = np.clip(cov * 1.5 - .25, 0, 1) * st(.20, .42, grain + cov * .16)
shade = .88 + .24 * noise(H, W, 5 * SS, 53)
rgb = np.clip(np.stack([np.full_like(a, 222) * shade, 62 * shade, 38 * shade], -1), 0, 255)
mk = Image.fromarray(np.dstack([rgb, a * 255]).astype(np.uint8), "RGBA").resize((round(100 * PX), round(200 * PX)), Image.LANCZOS)
mk.save(OUT / "marks.webp", quality=70, alpha_quality=80, method=6)
for f in ("scene", "marks"):
    print(f, (OUT / f"{f}.webp").stat().st_size // 1024, "KB")
