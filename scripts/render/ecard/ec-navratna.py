# Second half of ec-navratna.mjs: gold relief, black enamel and engraved ivory ground around the traced stones.
# Units: 1 = 1% of the card width (cqw); the card is 100 x 200.
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

D = Path(sys.argv[1]); M = json.load(open(D / "meta.json")); K = M["K"]; EXT = M["EXT"]
OUT = Path(__file__).resolve().parents[3] / "public/templates/ecard/ec-navratna"; OUT.mkdir(parents=True, exist_ok=True)
W, H = round(100 * K), round(200 * K); rng = np.random.default_rng(9)
Y, X = (np.mgrid[0:H, 0:W].astype("f4") + .5) / K
CX, CY = 50., 97.                                     # the ruby
S = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
aa = lambda d, e=.5 / 1: np.clip(.5 - d * K * e * 2 / 1, 0, 1)   # coverage of an sdf
def blur(a, r):                                       # three box passes, radius in px
    n = max(1, int(round(r * 1.0)))
    for _ in range(3):
        for ax in (0, 1):
            p = np.pad(a, [(n + 1, n) if x == ax else (0, 0) for x in (0, 1)], "edge").astype("f8").cumsum(ax)
            a = ((p[2 * n + 1:] - p[:-2 * n - 1]) if ax == 0 else (p[:, 2 * n + 1:] - p[:, :-2 * n - 1])).astype("f4") / (2 * n + 1)
    return a
def noise(c):
    g = rng.random((int(200 / c) + 3, int(100 / c) + 3)).astype("f4"); return np.asarray(Image.fromarray(g).resize((W, H), Image.BICUBIC))
def octa(cx, cy, a, b, c):                            # octagon sdf (bound), corner cut c
    x, y = np.abs(X - cx), np.abs(Y - cy); return np.maximum(np.maximum(x - a, y - b), (x + y - (a + b - c)) * .7071)
def rect(x0, y0, x1, y1): return np.maximum(np.abs(X - (x0 + x1) / 2) - (x1 - x0) / 2, np.abs(Y - (y0 + y1) / 2) - (y1 - y0) / 2)
def oval(cx, cy, a, b): q = np.hypot((X - cx) / a, (Y - cy) / b); return (q - 1) * q / np.maximum(np.hypot((X - cx) / a**2, (Y - cy) / b**2), 1e-4)

gold = np.zeros((H, W), "f4"); cov = gold.copy()      # height (cqw) and coverage of the metal
black = gold.copy(); stone_h = gold.copy()
def put(d, w, h, base=0., kind="round"):              # a raised strip where |d|<w: rounded, bevelled or flat
    global gold, cov
    t = np.clip(1 - np.abs(d) / w, 0, 1); p = {"round": np.sqrt(1 - (1 - t) ** 2), "bevel": np.clip(t * 2.2, 0, 1), "roof": t}[kind]
    m = t > 0; gold = np.where(m, np.maximum(gold, base + p * h), gold); cov = np.maximum(cov, aa(np.abs(d) - w))
def fill(d, h, bev=.25):                              # a raised plate with a bevelled edge
    global gold, cov
    p = np.clip(-d / bev, 0, 1); gold = np.where(d < 0, np.maximum(gold, p * h), gold); cov = np.maximum(cov, aa(d))
def cut(d):                                           # remove metal (openings, enamel cells)
    global gold, cov
    k = 1 - aa(d); gold = gold * k; cov = cov * k

# --- frame: black enamel border, gold rails, speed lines towards the stones
IN = 11.6
field = np.minimum(rect(IN, IN, 100 - IN, 200 - IN), 9e9)
step = np.minimum(rect(IN + 4.6, IN, 95.4 - IN, 200 - IN), rect(IN, IN + 4.6, 100 - IN, 195.4 - IN)); step = np.minimum(step, rect(IN + 2.3, IN + 2.3, 97.7 - IN, 197.7 - IN))
black = aa(-step)
put(step, .42, .42); put(step - 1.25, .16, .2)
put(rect(2.6, 2.6, 97.4, 197.4), .34, .38); put(rect(1.5, 1.5, 98.5, 198.5), .12, .16)
ends = {(50, 9.2): 1, (50, 190.8): 1}
for (px, py) in ends:                                 # horizontal speed lines, stepping shorter outwards
    for i, L in enumerate((25, 21, 17, 13)):
        y = 9.2 + (i - 1.5) * 1.35; y = y if py < 100 else 200 - y
        put(np.maximum(np.abs(Y - y) - 0, np.abs(X - 50) - L), .27, .3, kind="roof")
for px in (9.2, 90.8):
    for i, L in enumerate((27, 22, 17, 12)):
        x = 9.2 + (i - 1.5) * 1.35; x = x if px < 50 else 100 - x
        put(np.maximum(np.abs(X - x), np.abs(Y - CY) - L), .27, .3, kind="roof")

# --- settings
place = dict(catseye=(11.4, 12.2), yellow=(50, 9.6), emerald=(88.6, 12.2), sapphire=(8.4, CY), diamond=(91.6, CY), hessonite=(11.4, 187.8), coral=(50, 190.4), pearl=(88.6, 187.8), ruby=(CX, CY))
for n, (x, y) in place.items():
    a, b = M["stones"][n]["w"], M["stones"][n]["h"]
    if n == "ruby": continue
    corner = n in ("catseye", "emerald", "hessonite", "pearl")
    pl = octa(x, y, 8.6, 8.9, 4.6) if corner else octa(x, y, a + 2.3, b + 2.3, 5.2 if n in ("yellow", "coral") else 4.6)
    cut(pl - .2); black = np.maximum(black, aa(pl)); put(pl, .4, .5); put(pl + 1.0, .13, .2)
    o = octa(x, y, a, b, a * .5 if n == "emerald" else 0) if n == "emerald" else oval(x, y, a, b)
    put(o - .42, .55, .85); put(o - 1.2, .17, .28)
    # claws
    for s in range(4):
        t = np.radians(45 + 90 * s); k = .80 if n == "emerald" else 1.0
        cx, cy = x + a * np.cos(t) * k * 1.03, y + b * np.sin(t) * k * 1.03; cl = np.hypot(X - cx, Y - cy) - .72
        m = cl < 0; gold = np.where(m, np.maximum(gold, .9 + np.sqrt(np.clip(.72**2 - (cl + .72) ** 2, 0, None))), gold); cov = np.maximum(cov, aa(cl))
a, b, c = 31.4, 41, 13.19
R = octa(CX, CY, a, b, c)
black = np.maximum(black, aa(np.abs(R - 2.35) - .95)); cut(np.abs(R - 2.35) - .95)
put(R - .55, .8, 1.15); put(R - 3.5, .32, .5)
# milgrain: a row of beads along the enamel
def beads(off, rad, gap):
    global gold, cov
    A, B, C = a + off, b + off, c + off * .5858; pts = [(A, -(B - C)), (A, B - C), (A - C, B), (-(A - C), B), (-A, B - C), (-A, -(B - C)), (-(A - C), -B), (A - C, -B)]
    for i in range(8):
        p, q = np.array(pts[i]), np.array(pts[(i + 1) % 8]); L = np.hypot(*(q - p)); n = max(1, round(L / gap))
        for j in range(n):
            x, y = CX + (p + (q - p) * j / n)[0], CY + (p + (q - p) * j / n)[1]; x0, x1, y0, y1 = [int(v * K) for v in (x - rad - .1, x + rad + .2, y - rad - .1, y + rad + .2)]
            sl = np.s_[max(y0, 0):y1, max(x0, 0):x1]; d = np.hypot(X[sl] - x, Y[sl] - y); gold[sl] = np.maximum(gold[sl], np.sqrt(np.clip(rad**2 - d * d, 0, None)) * 1.3); cov[sl] = np.maximum(cov[sl], aa(d - rad))
beads(2.35, .36, 1.18)
# eight deco claws on the ruby: stepped bars across the setting
for sx in (-1, 1):
    for sy in (-1, 1):
        ux, uy = sx * .7071, sy * .7071; px, py = CX + sx * (a - c / 2), CY + sy * (b - c / 2)
        al, ac = (X - px) * ux + (Y - py) * uy, np.abs(-(X - px) * uy + (Y - py) * ux)
        for wd, l0, l1, h in ((2.3, .2, 4.4, 1.25), (1.45, -.6, 5.3, 1.6), (.62, -1.5, 6.3, 2.0)):
            d = np.maximum(ac - wd, np.abs(al - (l0 + l1) / 2) - (l1 - l0) / 2); fill(d, h, .3)
# axis below the ruby, between date and place
for w, l0, l1 in ((.17, 143, 180.4),): put(np.maximum(np.abs(X - 50), np.abs(Y - (l0 + l1) / 2) - (l1 - l0) / 2), w, .24)
for y, r in ((143.6, .8), (179.4, .8)): fill(np.abs(X - 50) + np.abs(Y - y) - r * 1.3, .55, .7)

# --- shade the metal
g = blur(gold, max(1, K * .05)); gy, gx = np.gradient(g, 1 / K); gx, gy = gx * .95, gy * .95
nz = 1 / np.sqrt(1 + gx * gx + gy * gy); nx, ny = -gx * nz, -gy * nz
nx += (noise(1.4) - .5) * .05; ny += (noise(1.9) - .5) * .05
rx, ry, rz = 2 * nx * nz, 2 * ny * nz, 2 * nz * nz - 1
t = -.55 * rx - .72 * ry + .30 * rz                   # towards the window, up left
lum = .10 + .55 * S(-.5, .6, t) + 1.5 * S(.62, .88, t) + .55 * S(.55, .8, .8 * rx + .25 * ry + .2 * rz) - .22 * S(.72, 1., rz) * 0
lum *= .82 + .36 * noise(9)
lum += (rng.random((H, W)).astype("f4") - .5) * .05
gcol = np.array([1.0, .64, .22], "f4"); metal = lum[..., None] * gcol * .80
metal += np.clip(lum - 1.1, 0, None)[..., None] * np.array([.25, .40, .42], "f4")
del gx, gy, nx, ny, rx, ry, rz, nz

# --- ground: ivory enamel over an engraved sunburst that radiates from the ruby
th = np.arctan2(Y - CY, X - CX); r = np.hypot(X - CX, Y - CY)
u = th * 96 / (2 * np.pi); wave = np.abs((u + .5) % 1 - .5) * 2; sgn = np.sign((u + .5) % 1 - .5)
ring = np.sin(r * 2 * np.pi / 2.1 + np.pi * (np.floor(u + .5) % 2))
ray = (.030 * sgn * np.cos(th - 2.3 + 1.57) * (wave > .04) * S(40, 75, r) + .010 * ring * (1 - wave * .6) )
iv = np.array([.865, .795, .655], "f4") * (1.02 + ray - .10 * S(30, 105, np.hypot(X - 42, (Y - 85) * .9)))[..., None]
iv *= (1 + (noise(2.2) - .5) * .018 + (noise(20) - .5) * .05 + (rng.random((H, W)).astype("f4") - .5) * .022)[..., None]
# --- black enamel with a soft window reflection
q = (X * .8 + Y * .55); gl = np.exp(-((q - 38) / 9) ** 2) * .030 + np.exp(-((q - 128) / 14) ** 2) * .018 + np.exp(-((q - 56) / 3) ** 2) * .012
bk = np.array([.0095, .0085, .0090], "f4") + gl[..., None] * np.array([1, .96, .9], "f4")
img = iv * (1 - black[..., None]) + bk * black[..., None]
# thickness of the enamel field: shade falls from the metal on the ground
sh = np.zeros_like(cov); hgt = np.clip(gold, 0, 2.2)
solid = np.maximum(cov, aa(R))                        # the ruby casts one too
for off, wgt in ((.45, .42), (1.3, .34), (2.8, .22)):
    o = round(off * K); m = np.zeros_like(solid); m[o:, int(o * .7):] = (solid * np.clip(hgt / 1.1 + (R < 0), 0, 1))[:H - o, :W - int(o * .7)]
    sh = 1 - (1 - sh) * (1 - wgt * blur(m, off * K * .45))
img *= (1 - sh * .9)[..., None] ** np.array([.92, 1., 1.08], "f4")
glow = blur(aa(R - 2), 5 * K) * (1 - aa(R))           # a breath of red light round the stone
img *= 1 - glow[..., None] * np.array([.0, .10, .09], "f4")
img = img * (1 - cov[..., None]) + metal * cov[..., None]

# --- set the stones (under claws and bezel)
srgb2lin = lambda v: (v / 255.) ** 2.2
for n, (x, y) in place.items():
    m = M["stones"][n]; px = np.frombuffer((D / f"{n}.bin").read_bytes(), "u1").reshape(m["H"], m["W"], 4)[::-1].astype("f4")
    x0, y0 = round(x * K - m["W"] / 2), round(y * K - m["H"] / 2); sl = np.s_[max(y0, 0):y0 + m["H"], max(x0, 0):x0 + m["W"]]
    px = px[max(-y0, 0):max(-y0, 0) + img[sl].shape[0], max(-x0, 0):max(-x0, 0) + img[sl].shape[1]]; C = srgb2lin(px[..., :3]); A = px[..., 3:] / 255 * (1 - cov[sl][..., None])
    if n == "ruby":                                   # keep the table calm enough to read on
        tb = S(.5, -5, octa(CX, CY, a - 7.6, b - 7.6, c - 4.5)[sl])[..., None]; L = C.max(-1, keepdims=True); C = C * (1 - tb * (1 - .30 / np.maximum(L, .30)) ) ; C = C * (1 - .25 * tb)
    # shade under the bezel, light from up left
    k = blur(aa(R)[sl] if n == "ruby" else (px[..., 3] / 255), K * .5)[..., None]; C = C * (.35 + .65 * S(.45, .98, k))
    img[sl] = img[sl] * (1 - A) + C * A

vig = 1 - .16 * S(60, 118, np.hypot((X - 46) * 1.15, Y - 92)); img *= vig[..., None]
o = np.where(img <= .0031308, img * 12.92, 1.055 * np.clip(img, 1e-9, None) ** (1 / 2.4) - .055)
o = (np.clip(o, 0, 1) * 255 + rng.random((H, W, 1)) - .5).round().clip(0, 255).astype("u1")
im = Image.fromarray(o); im.save(D / "scene.png")
im.save(OUT / "scene.webp", quality=90, method=6); print("scene.webp", im.size, (OUT / "scene.webp").stat().st_size // 1024, "KB")
