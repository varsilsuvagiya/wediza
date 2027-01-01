# Second half of ec-neelam-ring.mjs: grades the traced ring and draws everything around it.
# Units: 1 = 1% of the card width (cqw); the card is 100 x 200.
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

raw = sys.argv[1]; m = json.load(open(raw + ".json")); W, H = m["W"], m["H"]
OUT = Path(__file__).resolve().parents[3] / "public/templates/ecard/ec-neelam-ring"
RING_W, RING_X, RING_Y = 70.0, 14.8, 2.6             # where card.css places the ring image
rng = np.random.default_rng(7)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
srgb = lambda c: np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 1e-9, None) ** (1 / 2.4) - .055)
film = lambda x: np.clip(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0, 1)
def blur(a, r):                                       # gaussian blur of a float image, sigma r
    n = max(1, int(3 * r + .5)); g = np.exp(-.5 * (np.arange(-n, n + 1) / r) ** 2); g = (g / g.sum()).astype("f4")
    for ax in (0, 1):
        p = np.pad(a.astype("f4"), [(n, n) if x == ax else (0, 0) for x in (0, 1)], "edge"); q = np.zeros_like(a, "f4")
        for i, c in enumerate(g): q += c * (p[i:i + a.shape[0]] if ax == 0 else p[:, i:i + a.shape[1]])
        a = q
    return a
def noise(h, w, cell):                                # smooth value noise
    g = rng.random((int(h / cell) + 3, int(w / cell) + 3)).astype("f4")
    return np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC))
def save(rgb, name, q, a=None):
    x = (np.clip(rgb, 0, 1) * 255 + rng.random(rgb.shape[:2])[..., None] - .5).round().clip(0, 255).astype("u1")
    if a is not None: x = np.dstack([x, (np.clip(a, 0, 1) * 255).round().astype("u1")])
    Image.fromarray(x).save(OUT / name, quality=q, method=6, alpha_quality=88); print(name, x.shape, round((OUT / name).stat().st_size / 1024), "KB")

# 1. Ring: exposure, film curve, a little bloom kept inside the metal.
px = np.fromfile(raw, np.float32).reshape(H, W, 4)[::-1]
A = np.clip(px[..., 3], 0, 1); C = px[..., :3] / np.maximum(A, 1e-3)[..., None]
C = np.minimum(C, 9)
ring = srgb(film(C * .92))
save(ring, "ring.webp", 90, A)

# 2. Background: plum night wall, dark lacquer floor with the ring's reflection and the light from the stone.
w, h = 1080, 2160; k = w / 100
Y, X = np.mgrid[0:h, 0:w].astype("f4") / k
foot = RING_Y + m["foot"][1] * RING_W; cx = RING_X + m["foot"][0] * RING_W; stone = (RING_X + m["stone"][0] * RING_W, RING_Y + m["stone"][1] * RING_W)
wall = np.exp(-(((X - 40) / 46) ** 2 + ((Y - 44) / 46) ** 2))
floor = smooth(foot - 16, foot + 10, Y)
base = np.array([.0105, .0048, .0240]) + wall[..., None] * np.array([.046, .0170, .078]) * (1 - .55 * floor)[..., None]
base += (floor * np.exp(-((X - 50) / 52) ** 2) * np.exp(-np.clip(Y - foot, 0, None) / 70))[..., None] * np.array([.014, .0058, .028])
# slow smoke so the dark is not a flat gradient
smoke = .5 * noise(h, w, 420) + .32 * noise(h, w, 190) + .18 * noise(h, w, 80)
base *= (.72 + .56 * smoke)[..., None]
# contact shadow and mirror image on the lacquer
sh = np.exp(-(((X - cx) / 17) ** 2 + ((Y - foot - .2) / 1.5) ** 2)); base *= (1 - .75 * sh)[..., None]
rw = round(RING_W * k); rh = round(rw * H / W)
lin = np.dstack([C * A[..., None], A]); mir = np.dstack([np.asarray(Image.fromarray(lin[..., i]).resize((rw, rh), Image.LANCZOS)) for i in range(4)])[::-1]
y0 = round((2 * foot - RING_Y) * k) - rh; x0 = round(RING_X * k); layer = np.zeros((h, w, 4), "f4")
n = min(h - y0, rh); layer[y0:y0 + n, x0:x0 + rw] = mir[:n]
soft = np.dstack([blur(layer[..., i], 5) for i in range(4)]); wide = np.dstack([blur(layer[..., i], 14) for i in range(4)])
d = np.clip(Y - foot, 0, None); t = smooth(1, 12, d)[..., None]; mirror = soft * (1 - t) + wide * t
fade = (.30 * np.exp(-d / 6.5) * (Y > foot - .6))[..., None]
base = base * (1 - mirror[..., 3:] * fade * .8) + np.minimum(mirror[..., :3], 3) * fade * np.array([.62, .52, .86])
# beam: narrow at the stone, soft streaks from its facets, fades out behind the names
ang = (X - stone[0]) / np.maximum(Y - stone[1] + 9, 1)
fac = .5 + .5 * sum(c * smooth(-.028, .028, ang - a) * (1 - smooth(-.028, .028, ang - b)) for a, b, c in ((-.30, -.17, .35), (-.17, -.10, .8), (-.10, .03, .5), (.03, .12, 1), (.12, .21, .55), (.21, .30, .8)))
shaft = (1 - smooth(.15, .39, np.abs(ang))) * (.35 + .75 * fac)
L = shaft * smooth(stone[1] - 2, stone[1] + 14, Y) * (1 - smooth(74, 142, Y))
out = base + (L * smooth(foot - 4, foot + 3, Y))[..., None] * np.array([.036, .037, .125])
out *= (1 - .45 * (np.abs(X - 50) / 50) ** 3)[..., None]
grain = rng.normal(0, 1, (h, w)).astype("f4"); grain = blur(grain, .6)
bg = srgb(out); bg += (grain * .016)[..., None]
save(bg, "night.webp", 91)

# 3. The same beam as a veil in front of the opening (and of a photo), before it reaches the floor.
v = (L * (1 - smooth(foot - 4, foot + 3, Y)))[:round((foot + 4) * k)]
im = np.dstack([np.broadcast_to(np.array([.74, .80, 1.], "f4"), v.shape + (3,)), v * .25])
Image.fromarray((im * 255).clip(0, 255).astype("u1")).resize((540, v.shape[0] // 2), Image.LANCZOS).save(OUT / "beam.webp", quality=60, method=6, alpha_quality=80)
print("beam", v.shape, (OUT / "beam.webp").stat().st_size // 1024, "KB")

# 4. Engraved plate for the opening when there is no photo: engine turning under plum enamel.
N = 760; S = 2; n = N * S
yy, xx = (np.mgrid[0:n, 0:n].astype("f4") + .5) / n * 2 - 1
r = np.hypot(xx, yy); th = np.arctan2(yy, xx)
rows = 34; u = r * rows + .34 * np.cos(36 * th) * np.sin(np.pi * r * rows / 2) * smooth(.5, .62, r)
barley = np.abs(np.sin(np.pi * u)) ** .7
rays = np.abs(np.sin(90 * th)) ** .8
mid = smooth(.60, .63, r); rim = smooth(.935, .945, r)
hgt = (barley * mid * (1 - rim) * 1.0 + .20 * rays * (1 - smooth(.56, .585, r)) * smooth(.05, .3, r)) * 4.5
for a, b in ((.592, .010), (.615, .006), (.938, .008), (.962, .008)): hgt -= 5 * np.exp(-((r - a) / b) ** 2)
hgt = blur(hgt, .8); gy, gx = np.gradient(hgt); nz = 1 / np.sqrt(1 + gx * gx + gy * gy); nx, ny = -gx * nz, -gy * nz
def lobe(l, p): l = np.array(l) / np.linalg.norm(l); hv = l + np.array([0, 0, 1]); hv /= np.linalg.norm(hv); return np.clip(nx * hv[0] + ny * hv[1] + nz * hv[2], 0, 1) ** p
lit = .95 * lobe((-.55, -.65, .6), 34) + .22 * lobe((.7, .1, .5), 30) + .12 * nz
lit *= .35 + .9 * np.exp(-(((xx + .35) / .8) ** 2 + ((yy + .45) / .8) ** 2))
enamel = np.array([.020, .0075, .046]) + lit[..., None] * np.array([.20, .105, .40])
enamel *= (1 - .62 * smooth(.72, 1.0, r))[..., None]
pl = np.dstack([np.asarray(Image.fromarray(enamel[..., i]).resize((N, N), Image.LANCZOS)) for i in range(3)])
save(srgb(pl), "plate.webp", 88)

# Numbers for card.css
mid_c = (np.array(m["front"]) + np.array(m["rear"])) / 2
lo, hi = mid_c.min(0), mid_c.max(0); c0 = (lo + hi) / 2; s = (hi - lo) * 1.05
print("window cqw: left %.2f top %.2f w %.2f h %.2f" % (RING_X + (c0[0] - s[0] / 2) * RING_W, RING_Y + (c0[1] - s[1] / 2) * RING_W, s[0] * RING_W, s[1] * RING_W), "foot %.2f" % foot, "stone %.2f %.2f" % stone, "ring h %.2f" % (RING_W * H / W))
