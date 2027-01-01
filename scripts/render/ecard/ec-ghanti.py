"""Draws the eCard "Ghanti": five brass bells hung from a teak beam in front of blush plaster, window light from the upper left.
  python scripts/render/ecard/ec-ghanti.py [outdir] [width = 1080] [oversampling = 1.5]
A bell is a lathe-turned profile: every pixel gets its real normal, chased ornament bends that normal, and a small painted
studio (soft window, dark room, pink wall) is reflected in it. Units: 1 = 1% of the card width; the card is 100 x 200.
Places the card relies on are the numbers in BELLS and the beam, y 11.5-20."""
import sys
import numpy as np
from PIL import Image, ImageDraw

OUT = sys.argv[1] if len(sys.argv) > 1 else "public/templates/ecard/ec-ghanti"
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1080
S = W / 100 * (float(sys.argv[3]) if len(sys.argv) > 3 else 1.5)
F = np.float32
NX, NY = round(100 * S), round(200 * S)
RNG = np.random.default_rng(11)
# x, top, width of the lip, height; back to front
BELLS = [(15, 113, 29, 24, 0), (84, 119, 29, 24, 0), (48, 120.5, 37, 31, 0), (58, 69, 69, 45, 1), (42, 24, 69, 45, 1)]


def col(h): return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], F) / 255
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def blur(a, units, units_y=None):
    """Gaussian blur in card units, at a reduced size when it is wide."""
    h, w = a.shape; q = [max(units * S, .3), max((units_y or units) * S, .3)]; k = max(1, int(min(q) // 3))
    b = np.asarray(Image.fromarray(a.astype(F)).resize((max(w // k, 1), max(h // k, 1)), Image.BOX), F) if k > 1 else a.astype(F)
    for ax, px in ((1, q[0]), (0, q[1])):
        r = px / k; n = int(2.6 * r) + 1; g = np.exp(-np.arange(-n, n + 1) ** 2 / (2 * r * r)); g = (g / g.sum()).astype(F)
        p = np.pad(b, [(n, n) if i == ax else (0, 0) for i in (0, 1)], mode="edge"); o = np.zeros_like(b)
        for i, v in enumerate(g): o += v * (p[i:i + b.shape[0]] if ax == 0 else p[:, i:i + b.shape[1]])
        b = o
    return np.asarray(Image.fromarray(b).resize((w, h), Image.BICUBIC), F) if k > 1 else b


def noise(cx, cy, w=None, h=None):
    """Smooth noise with cells of cx by cy units."""
    w, h = w or NX, h or NY
    g = RNG.standard_normal((int(h / S / cy) + 3, int(w / S / cx) + 3)).astype(F)
    return np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC), F)


# --- metal ------------------------------------------------------------------------------------------------------------
RAMP_L = [0, .12, .3, .5, .7, .86, 1]
RAMP = np.array([col(c) for c in ("200e06", "482812", "855626", "bb8a48", "dcb472", "f2dcaa", "fffaea")])


def brass(nx, ny, nz, shade=1.):
    """Colour of satin brass with this normal: reflected studio plus a soft diffuse part."""
    n = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6; nx, ny, nz = nx / n, ny / n, nz / n
    rx, ry, rz = 2 * nz * nx, 2 * nz * ny, 2 * nz * nz - 1
    lum = .44 + .05 * step(-.5, .8, rz)
    lum += .42 * step(-1.02, -.62, rx) * step(.80, -.1, rx) * step(.75, -.55, ry) * step(-.45, .2, rz)     # the window
    lum += .22 * step(.66, .76, rx) * step(.93, .84, rx) * step(.6, -.2, ry)                                  # a slim reflector, right
    lum += .13 * step(.1, .9, ry)                                                                             # light from the floor
    lum -= .34 * step(-.25, -.95, rz)                                                                         # the dark room at the edges
    dif = np.clip(-.50 * nx - .42 * ny + .76 * nz, 0, 1)
    lum = np.clip((.62 * lum + .42 * dif ** 1.3) * shade, 0, 1)
    c = np.stack([np.interp(lum, RAMP_L, RAMP[:, i]) for i in range(3)], -1).astype(F)
    return c + (step(.78, 1, np.abs(rx)) * .07)[..., None] * col("ff9a80")                                    # pink wall at the rim


def petal(d, cx, y0, y1, w, k, v):
    """Pointed petal on the unrolled bell, k = pixels per unit."""
    t = np.linspace(0, 1, 24); b = w * np.sin(np.pi * t ** .8) ** .75
    p = [(cx + i, y1 + (y0 - y1) * j) for i, j in zip(b, t)] + [(cx - i, y1 + (y0 - y1) * j) for i, j in zip(b[::-1], t[::-1])]
    d.polygon([(x * k[0], y * k[1]) for x, y in p], fill=v)


def chasing(H, big, px):
    """Height of the ornament on half the bell, unrolled: angle 0-180 across, height down."""
    w, h = px * 3, int(H * S * 1.5); im = Image.new("F", (w, h), 0); d = ImageDraw.Draw(im); k = (w / 180, h / H)
    dot = lambda x, y, r, v: d.ellipse([(x - r * 180 / (np.pi * H * .58)) * k[0], (y - r) * k[1], (x + r * 180 / (np.pi * H * .58)) * k[0], (y + r) * k[1]], fill=v)
    ring = lambda y, t, v: d.rectangle([0, (y - t / 2) * k[1], w, (y + t / 2) * k[1]], fill=v)
    u = H / 45
    n = 13 if big else 11; a = 180 / n
    for i in range(n + 1): petal(d, a * i, 6 * u, 13.2 * u, a * .60, k, .55)
    for i in range(n): x = a * (i + .5); petal(d, x, 4.6 * u, 13.2 * u, a * .56, k, .2); petal(d, x, 5.4 * u, 12.9 * u, a * .47, k, 1.); petal(d, x, 7.4 * u, 12.4 * u, a * .24, k, .35); petal(d, x, 8.6 * u, 12.2 * u, a * .12, k, .95)
    ring(13.7 * u, .55 * u, .9); ring(15.5 * u, .4 * u, .7)
    m = 46 if big else 30
    for i in range(m + 1): dot(180 / m * i, 14.6 * u, .5 * u, 1.)
    if big:
        ring(37.5, .35, .8); ring(42.5, .4, .9)
        m = 15; a = 180 / m
        for i in range(m + 1):                                     # a running leaf: stem wave, leaf and bud in every turn
            x = a * i; s = 1 if i % 2 else -1
            xs = np.linspace(x - a / 2, x + a / 2, 30); ys = 40 + s * .95 * np.cos(np.pi * (xs - x) / a)
            d.line([(p * k[0], q * k[1]) for p, q in zip(xs, ys)], fill=.9, width=max(1, int(.34 * k[1])))
            for g, L, q in ((-.55, 1.8, .9), (.0, 2.3, 1.), (.55, 1.8, .9)):
                t = np.linspace(0, 1, 16); b = .62 * np.sin(np.pi * t ** .8); f = 180 / (np.pi * 30)
                c, e = np.cos(g), np.sin(g); y0 = 40 + s * .75
                P = [(L * j, i2) for i2, j in zip(b, t)] + [(L * j, -i2) for i2, j in zip(b[::-1], t[::-1])]
                d.polygon([((x + (m1 * e + m2 * c) * f) * k[0], (y0 - s * (m1 * c - m2 * e)) * k[1]) for m1, m2 in P], fill=q)
            dot(x, 40 + s * 1.6, .33, .8)
    else:
        ring(36.5 * u, .5 * u, .8); ring(40.9 * u, .6 * u, .9)
        m = 22
        for i in range(m + 1): petal(d, 180 / m * i, 37.1 * u, 40.4 * u, 180 / m * .42, k, .9)
    return np.asarray(im, F)


def turned(R, H, prof, orn=None, e=.055, hollow=False):
    """A turned piece seen from a little below. Returns colour, alpha and the offset of its left top corner from the axis top."""
    m = 2; x0, w, h = -R - m, int((2 * R + 2 * m) * S), int((H + m + 4) * S)
    X, Y = np.meshgrid((np.arange(w) + .5) / S + x0, (np.arange(h) + .5) / S - m); X, Y = X.astype(F), Y.astype(F)
    vv = np.linspace(0, H, 900); pr = np.interp(vv, [p[0] for p in prof], [p[1] for p in prof])
    g = np.exp(-np.linspace(-2.5, 2.5, 25) ** 2 / 2); pr = np.convolve(np.pad(pr, 12, mode="edge"), g / g.sum(), "valid")
    sl = np.gradient(pr, vv)
    v = Y.copy()
    for _ in range(5): r = np.interp(v, vv, pr); v = Y + e * r * np.sqrt(np.clip(1 - (X / np.maximum(r, .01)) ** 2, 0, 1))
    r = np.interp(v, vv, pr); q = np.clip(X / np.maximum(r, .01), -1, 1); z = np.sqrt(1 - q * q)
    a = np.clip((r - np.abs(X)) * S + .5, 0, 1) * np.clip((v) * S + .5, 0, 1) * np.clip((H - v) * S + .5, 0, 1)
    s = np.interp(v, vv, sl).astype(F)
    nx, ny, nz = q.copy(), -s * .9, z.copy(); ao = 1.
    ny = ny + (noise(40, .16, w, h) * .020 + noise(25, .5, w, h) * .022)                  # fine lines from the lathe
    ny = ny + noise(7, 6, w, h) * .022; nx = nx + noise(6, 7, w, h) * .018                 # hand-beaten, never quite even
    if orn is not None:
        H0 = orn; gy, gx = np.gradient(blurpx(H0, 1.2 * S / 10.8)); hh, ww = H0.shape
        iu = np.clip((np.arcsin(q) / np.pi + .5) * (ww - 1), 0, ww - 1).astype(int); iv = np.clip(v / H * (hh - 1), 0, hh - 1).astype(int)
        f = S * .075
        nx = nx - gx[iv, iu] * z * f * 2.2; ny = ny - gy[iv, iu] * f * 2.2
        low = blurpx(H0, 7 * S / 10.8) - H0
        ao = 1 - .95 * np.clip(low[iv, iu] * 1.5, 0, .72)                                         # old polish left dark in the hollows
    c = brass(nx, ny, nz, ao)
    st = np.clip(noise(3, 2.2, w, h) * .5 + noise(.7, .5, w, h) * .35 - .55, 0, 1); c *= (1 - .10 * st)[..., None]
    if hollow:                                                                            # the mouth: dark inside, a lit far edge
        R1 = pr[-1]; zz = np.sqrt(np.clip(1 - (X / R1) ** 2, 0, 1)); near, far = H - e * R1 * zz, H + e * R1 * zz
        ins = np.clip((Y - near) * S + .5, 0, 1) * np.clip((far - Y) * S + .5, 0, 1) * np.clip((R1 - np.abs(X)) * S, 0, 1)
        t = np.clip((Y - near) / np.maximum(far - near, .05), 0, 1)
        ic = col("2a1306") * (1 - t[..., None]) + col("7a4718") * t[..., None] * (1 + .5 * (X / R1))[..., None]
        ic = ic + (step(.80, .9, t) * .28)[..., None] * col("ffd48a")
        b = ins * (1 - a); a2 = a + b; c = (c * a[..., None] + ic * b[..., None]) / np.maximum(a2, 1e-4)[..., None]; a = a2
    return c, a.astype(F), x0, -m


def blurpx(a, px):
    return blur(a, px / S)


def torus(R, t):
    """A ring that faces us."""
    n = int((R + t + .6) * 2 * S); g = ((np.arange(n) + .5) / n - .5) * 2 * (R + t + .6); X, Y = np.meshgrid(g, g); d = np.hypot(X, Y)
    q = np.clip((d - R) / t, -1, 1); z = np.sqrt(1 - q * q)
    return brass(q * X / (d + 1e-5), q * Y / (d + 1e-5), z + .05), np.clip((t - np.abs(d - R)) * S + .5, 0, 1).astype(F), -(R + t + .6), -(R + t + .6)


def cord(L, w=.62):
    """Twisted cotton cord, madder red."""
    n, h = int((w * 2 + .8) * S), int(L * S); X, Y = np.meshgrid(((np.arange(n) + .5) / n - .5) * (w * 2 + .8), (np.arange(h) + .5) / S)
    ph = (Y * 1.25 + X * .85 + .1 * np.sin(Y * .7)) % 1; b = np.sin(np.pi * ph) ** .6
    q = np.clip(X / w, -1, 1); edge = w * (.86 + .14 * b)
    l = np.clip(.30 + .55 * b * (1 - .55 * (q + .35) ** 2), 0, 1) * (1 + .12 * np.sin((Y * 1.25 + X * 7) * 9))
    c = col("3c0a0c") * (1 - l[..., None]) + col("d2493c") * l[..., None]
    return c.astype(F), np.clip((edge - np.abs(X)) * S + .5, 0, 1).astype(F), -(w + .4), 0


# --- the picture ------------------------------------------------------------------------------------------------------
yy, xx = ((np.arange(NY, dtype=F) + .5) / S)[:, None], ((np.arange(NX, dtype=F) + .5) / S)[None]
h = noise(26, 30) * .5 + noise(11, 5) * .13 + noise(3.4, 1.3) * .030 + noise(.9, .6) * .016 + noise(.25, .25) * .010      # trowelled lime plaster
tr = np.abs(noise(16, 7)); h += .05 * np.exp(-(tr / .035) ** 2) * step(.3, 1.2, noise(12, 12))                           # edges the trowel left
gy, gx = np.gradient(h); lit = np.clip((gx + gy) * S * .36, -.3, .3)
tone = .58 + .09 * noise(30, 34) + .05 * noise(8, 9) - .0012 * (yy - 60) + .10 * step(90, 0, np.hypot(xx - 8, (yy - 40) * .6))
img = col("e0a794") * (1 - tone[..., None]) + col("f9ddd0") * tone[..., None]
img = img * (1 + .55 * lit)[..., None]
del h, tr, gx, gy, lit, tone
# window light with the shadow of a branch outside
im = Image.new("L", (NX // 2, NY // 2)); d = ImageDraw.Draw(im); q = S / 2
sh = lambda p, v: d.polygon([(a * q, b * q) for a, b in p], fill=v)
for a, b in ((-30, 2), (4, 36), (38, 70)): sh([(a + 30, 22), (b + 30, 22), (b + 75, 96), (a + 75, 96)], 255); sh([(a + 78, 101), (b + 78, 101), (b + 123, 175), (a + 123, 175)], 255); sh([(a - 12, 101 + 8), (b - 12, 109), (b + 33, 190), (a + 33, 190)], 255)
def leaf(x, y, a, L):
    t = np.linspace(0, 1, 18); b = L * .2 * np.sin(np.pi * t ** .8); c, s = np.cos(a), np.sin(a)
    sh([(x + L * i * c - j * s, y + L * i * s + j * c) for i, j in zip(t, b)] + [(x + L * i * c + j * s, y + L * i * s - j * c) for i, j in zip(t[::-1], b[::-1])], 0)
for x, y, a, n in ((104, 30, 2.5, 11), (100, 62, 2.9, 9), (-4, 186, -.5, 10), (104, 172, 3.5, 8)):
    for i in range(n):
        x += np.cos(a) * 3.6; y += np.sin(a) * 3.6; a += RNG.uniform(-.12, .16); leaf(x, y, a + (.9 if i % 2 else -.9) + RNG.uniform(-.25, .25), RNG.uniform(7, 11))
g = blur(np.asarray(im.resize((NX, NY), Image.BILINEAR), F) / 255, .8)
img *= 1.045 - (1 - g)[..., None] * np.array([.125, .165, .155], F)
del g, im


def put(piece, x, y, alpha=1.):
    c, a, ox, oy = piece; i, j = round((x + ox) * S), round((y + oy) * S); h, w = a.shape
    i0, j0, i1, j1 = max(i, 0), max(j, 0), min(i + w, NX), min(j + h, NY)
    s = np.s_[j0 - j:j1 - j, i0 - i:i1 - i]; t = np.s_[j0:j1, i0:i1]; al = (a[s] * alpha)[..., None]
    img[t] = img[t] * (1 - al) + c[s] * al


def shade(items, dx, dy, b, k):
    """Shadow of the pieces on whatever is there already."""
    m = np.zeros((NY // 2, NX // 2), F)
    for (c, a, ox, oy), x, y in items:
        a = a[::2, ::2]; i, j = round((x + ox + dx) * S / 2), round((y + oy + dy) * S / 2); h, w = a.shape
        i0, j0, i1, j1 = max(i, 0), max(j, 0), min(i + w, NX // 2), min(j + h, NY // 2)
        if i1 > i0 and j1 > j0: t = np.s_[j0:j1, i0:i1]; m[t] = np.maximum(m[t], a[j0 - j:j1 - j, i0 - i:i1 - i])
    m = blur(m, b / 2); m = np.asarray(Image.fromarray(m).resize((NX, NY), Image.BILINEAR), F)
    img[:] = img * (1 - (k * m)[..., None] * (1 - col("7a3526") * .75))


# the bells
def bell(w, H, big):
    R, u = w / 2, H / 45
    pts = [(0, .10), (1.2, .13), (1.9, .12), (2.6, .19), (3.6, .20), (4.3, .22), (5.2, .36), (7, .52), (9.5, .635), (13, .715), (18, .755), (25, .785), (31, .825), (36, .885), (40, .95), (42.2, .985), (43.2, 1.), (44.6, .995), (45, .975)]
    return turned(R, H, [(a * u, b * R) for a, b in pts], chasing(H, big, int(w * S)), hollow=True)
def clap(u):
    return turned(3.3 * u, 9 * u, [(0, .5 * u), (4 * u, .5 * u), (4.4 * u, 1.1 * u), (5.2 * u, 2.5 * u), (6.3 * u, 3.1 * u), (7.4 * u, 2.6 * u), (8.3 * u, 1.2 * u), (9 * u, .5 * u)])
parts = []
for x, top, w, H, big in BELLS:
    u = H / 45 if big else H / 45 * 1.25
    rg = torus(2.1 * u + .3, .48 * u + .12); ry = top - 1.5 * u
    L = ry - 2 * u - 19
    parts.append(([(cord(L), x, 19.6), (rg, x, ry)], [(clap(u), x, top + H - 5.4 * u)], [(bell(w, H, big), x, top)]))
for back, cl, b in parts:
    al = back + cl + b
    shade(al, 5.5, 7.5, 3.2, .42); shade(al, 2, 2.8, 1.0, .30)
    for p in back: put(*p)
    for p in cl + b: put(*p)
del parts

# the beam: old teak with a chamfer, and the hooks the cords hang from
y0, y1 = 11.5, 20
bm = np.s_[round(y0 * S):round(y1 * S), :]; hh = bm[0].stop - bm[0].start
yb = np.linspace(0, 1, hh, dtype=F)[:, None]
warp = noise(50, 4, NX, hh) * .5; ring = np.sin((yb * 9 + warp * 1.5 + .002 * (xx - 40) ** 2 * .5) * 5.2)
fib = noise(9, .07, NX, hh) * .5 + noise(3, .16, NX, hh) * .5
l = .40 + .07 * ring + .05 * fib + .12 * step(60, 0, xx) - .05 * yb - .28 * np.clip(-.9 - noise(5, .1, NX, hh) * .8, 0, 1)
l += .30 * step(.10, .03, yb) - .20 * step(.90, .97, yb) + .10 * step(.14, .12, yb) * step(.08, .11, yb)
wood = np.stack([np.interp(l, [0, .3, .5, .75, 1], [col(c)[i] for c in ("1d0c06", "43200f", "6a3719", "a8683a", "e0b080")]) for i in range(3)], -1).astype(F)
beam = (wood, np.ones((hh, NX), F), 0, 0)
shade([(beam, 0, y0)], 3, 5, 2.6, .5); shade([(beam, 0, y0)], 1, 1.6, .7, .4)
put(beam, 0, y0)
img = np.clip(img + (noise(.1, .1) * .010)[..., None], 0, 1)
img *= (1 - .10 * step(.55, 1.15, np.hypot((xx - 50) / 62, (yy - 96) / 118)))[..., None]
im = Image.fromarray((np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)).resize((W, 2 * W), Image.LANCZOS)
im.save(f"{OUT}/card.webp", quality=84, method=6)
