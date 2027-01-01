"""Draws the eCard "Gulab Gold": white marble above, rose marble below, a braided rose-gold band over the seam.
  python scripts/render/ecard/ec-gulab-gold.py [outdir] [width = 1080] [oversampling = 2]
card.webp is the whole picture, foil.webp the foil that fills the lettering (background-clip in card.css).
The band is a real height map: three strands (polished, twisted wires, set with stones) that cross over and under;
normals come from the height, the metal reflects a small studio (soft box upper left, strip light lower right).
Units: 1 = 1% of the card width; the card is 100 x 200. The band runs through (50, MID) at ANGLE, as the names do."""
import sys
import numpy as np
from PIL import Image, ImageFilter

OUT = sys.argv[1] if len(sys.argv) > 1 else "public/templates/ecard/ec-gulab-gold"
W = int(sys.argv[2]) if len(sys.argv) > 2 else 1080
SS = float(sys.argv[3]) if len(sys.argv) > 3 else 2
F = np.float32
MID, ANGLE = 86.0, np.radians(-9)
RNG = np.random.default_rng(39)


def col(h): return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], F) / 255
def mix(a, b, t): return a + (b - a) * (t[..., None] if isinstance(t, np.ndarray) else t)
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def blur(a, px):
    """Gaussian blur of a float map, wide ones on a smaller copy."""
    k = max(1, int(px // 4)); h, w = a.shape
    im = Image.fromarray(a.astype(F))
    if k > 1: im = im.resize((w // k, h // k), Image.BOX)
    b = np.asarray(im, F); r = px / k
    n = int(3 * r) + 1; g = np.exp(-np.arange(-n, n + 1) ** 2 / (2 * r * r)); g = (g / g.sum()).astype(F)
    for ax in (0, 1):
        p = np.pad(b, [(n, n) if i == ax else (0, 0) for i in (0, 1)], mode="edge"); o = np.zeros_like(b)
        for i, q in enumerate(g): o += q * (p[i:i + b.shape[0]] if ax == 0 else p[:, i:i + b.shape[1]])
        b = o
    return np.asarray(Image.fromarray(b).resize((w, h), Image.BICUBIC), F) if k > 1 else b


# --- marble -----------------------------------------------------------------------------------------------------------
def noise(nx, ny, cell, seed):
    r = np.random.default_rng(seed)
    g = r.standard_normal((int(200 / cell) + 4, int(100 / cell) + 4)).astype(F)
    im = Image.fromarray(g); s = nx / 100
    o = np.asarray(im.resize((int(g.shape[1] * cell * s), int(g.shape[0] * cell * s)), Image.BICUBIC), F)
    return o[int(s * cell):int(s * cell) + ny, int(s * cell):int(s * cell) + nx]


def fbm(nx, ny, cell, seed, n=5, gain=.52):
    return sum(noise(nx, ny, cell / 2 ** i, seed + i) * gain ** i for i in range(n))


def marble(nx, ny, x, y, seed, lean):
    """Returns cloud (-1..1), soft veins, fine veins and the vein field of the few that carry foil."""
    wx, wy = fbm(nx, ny, 52, seed, 5, .38) * 10, fbm(nx, ny, 44, seed + 20, 5, .38) * 10
    a = (x + wx) * np.cos(lean) + (y + wy) * np.sin(lean)
    thick = np.clip(.5 + .55 * fbm(nx, ny, 26, seed + 40, 3), 0, 1.6)
    field = a / 27 + .13 * fbm(nx, ny, 34, seed + 50, 5, .42)
    d = np.abs((field + .5) % 1 - .5) * 27                       # distance to the main veins
    soft = np.exp(-d / (1.1 + 4.5 * thick)) * (.25 + .75 * thick)
    b = (x + wx * 1.5) * np.cos(lean - 1.15) + (y + wy * 1.4) * np.sin(lean - 1.15)
    f2 = b / 15 + .17 * fbm(nx, ny, 26, seed + 60, 5, .42)
    d2 = np.abs((f2 + .5) % 1 - .5) * 15
    gate = np.clip(fbm(nx, ny, 30, seed + 70, 2), 0, 1)
    fine = np.exp(-d2 / .32) * gate + np.exp(-d / .22) * .55 * np.clip(thick, 0, 1)
    gold = np.exp(-(d / (.10 + .20 * np.clip(thick - .35, 0, 1))) ** 2) * step(.45, .8, thick)
    return fbm(nx, ny, 34, seed + 80, 5), soft, fine, gold


# --- metal ------------------------------------------------------------------------------------------------------------
DARK, LOW, GOLD, PALE, HOT = [col(h) for h in ("5c2a26", "a9685c", "dea393", "f8d7ca", "fffaf6")]


def metal(nx, ny, nz):
    """Rose gold under the studio: what the mirrored view direction meets."""
    rx, ry, rz = 2 * nz * nx, 2 * nz * ny, 2 * nz * nz - 1
    v = .44 + .24 * np.clip(-ry, -1, 1) - .08 * rx
    v += .62 * np.exp(-(((rx + .42) / .34) ** 2 + ((ry + .58) / .26) ** 2) ** 1.6)   # soft box
    v += .30 * np.exp(-((ry - .62 - .25 * rx) / .10) ** 2) * step(-.5, .4, rx + .4)  # strip light
    v -= .30 * np.exp(-((ry + .12 - .3 * rx) / .16) ** 2)                            # dark room between them
    v -= .25 * step(.0, -.7, rz)
    v = np.clip(v, 0, 1.1)
    c = mix(DARK, LOW, step(0, .22, v)); c = mix(c, GOLD, step(.18, .48, v)); c = mix(c, PALE, step(.46, .76, v))
    return mix(c, HOT, step(.78, 1.05, v))


def band(px):
    """The braid over a strip of the card: rgb, alpha, height; px = pixels per unit."""
    y0, y1 = MID - 20, MID + 20
    gy, gx = np.mgrid[0:round((y1 - y0) * px), 0:round(100 * px)].astype(F)
    X, Y = (gx + .5) / px - 50, (gy + .5) / px + y0 - MID
    del gx, gy
    ca, sa = np.cos(ANGLE), np.sin(ANGLE)
    u, v = X * ca + Y * sa, -X * sa + Y * ca
    A, w0, T, B = 5.7, 3.3, 39.6, 1.8
    k = 2 * np.pi / T
    best = np.full(u.shape, -9, F); rgb = np.zeros(u.shape + (3,), F)
    for i in range(3):
        ph = i * 2 * np.pi / 3 + .6
        q = u.copy()                                            # nearest point of the strand's middle line
        for _ in range(5):
            s, c = np.sin(k * q + ph), np.cos(k * q + ph)
            g = (q - u) + (A * s - v) * A * k * c
            q -= g / (1 + (A * k * c) ** 2 * .9 + .35)
        s, c = np.sin(k * q + ph), np.cos(k * q + ph)
        sl = A * k * c
        d = ((v - A * s) - (u - q) * sl) / np.sqrt(1 + sl * sl)
        arc = q * 1.21 + A * .10 * np.sin(2 * (k * q + ph)) / 1   # close to the length along the strand
        z = B * np.sin(2 * (k * q + ph))
        e = d / w0
        on = np.abs(e) < 1
        dome = np.sqrt(np.clip(1 - np.abs(e) ** 2.4, 0, 1))
        h = z + dome * 1.5
        stones = None
        if i == 0:                                              # twisted wires: four cords side by side, each twisted
            t = (e * 2 + 2) % 1 - .5
            h = z + dome * 1.1 + .40 * np.sqrt(np.clip(1 - (2 * t) ** 2, 0, 1))
            row = np.floor(e * 2 + 2)
            h += .10 * np.abs(np.sin(np.pi * (arc / .62 + t * 1.1 * np.where(row % 2 == 0, 1, -1))))
        elif i == 1:                                            # polished, with a beaded edge
            edge = np.abs(np.abs(e) - .86)
            h = z + 1.35 * np.sqrt(np.clip(1 - np.abs(e / 1.02) ** 2.2, 0, 1)) - .30 * np.exp(-((np.abs(e) - .70) / .05) ** 2)
            bead = ((arc / .58) % 1 - .5) * .58
            h = np.where(edge < .14, np.maximum(h, z + .62 + np.sqrt(np.clip(.27 ** 2 - bead ** 2 - (edge * w0 * .8) ** 2, 0, 1)) * 1.5), h)
        else:                                                   # stones in three staggered rows
            p = 1.78
            rowf = d / 1.70; row = np.clip(np.round(rowf), -1, 1)
            a = arc / p + .5 * (row % 2)
            n = np.round(a)
            dx, dy = (a - n) * p, d - row * 1.70
            r = np.hypot(dx, dy); R = .80
            th = np.arctan2(dy, dx)
            rnd = np.random.default_rng(5).random((4096,)).astype(F)
            idn = (n.astype(int) * 7 + row.astype(int) * 131 + 1024)
            sec = np.floor((th / (2 * np.pi) + .5) * 8 + rnd[idn % 4096]).astype(int)
            ring = np.where(r < R * .48, 0, np.where(r < R * .78, 1, 2))
            f = rnd[(idn * 13 + sec * 17 + ring * 311) % 4096]
            lit = .5 + .5 * np.cos(sec * np.pi / 4 - .6)          # facets facing the soft box are brighter
            b = np.where(ring == 0, .80 + .16 * f, np.where(f > .74, 1.15, .40 + .42 * f + .28 * lit))
            b *= 1 - .45 * step(R * .88, R, r)
            fire = np.stack([b * (1 + .05 * (f - .5)), b * (.965 + .02 * f), b * (.955 + .09 * (1 - f))], -1)
            stones = (1 - step(R - .05, R + .03, r), fire)
            h = z + dome * 1.0 + .22 * np.exp(-((r - R) / .10) ** 2)
            bx, by = (a - np.floor(a) - .5) * p, d - row * 1.70   # small grains that hold the stones
            h += .30 * np.sqrt(np.clip(1 - (np.hypot(bx, np.abs(np.abs(by) - .55)) / .27) ** 2, 0, 1))
        hh = np.where(on, h, z - .2)
        ny, nx = np.gradient(hh * px * .92)
        nz = 1 / np.sqrt(1 + nx * nx + ny * ny); nx, ny = -nx * nz, -ny * nz
        c3 = metal(nx, ny, nz)
        if stones: c3 = mix(c3, stones[1], stones[0])
        c3 = c3 * (1 - .55 * step(.72, 1.0, np.abs(e)))[..., None]   # the sides turn away from us
        c3 = c3 * (.80 + .20 * np.clip(z / B * .5 + .5, 0, 1))[..., None]
        top = on & (h > best)
        best = np.where(top, h, best); rgb[top] = c3[top]
    a = (best > -8).astype(F)
    base = np.where(a > 0, best, 0)
    occ = np.clip(blur(base, .9 * px) - base, 0, 2)            # darker where a strand dives under another
    rgb *= np.exp(-.62 * occ)[..., None]
    return rgb, a, base, y0


def down(a, size): return np.stack([np.asarray(Image.fromarray(a[..., i]).resize(size, Image.LANCZOS), F) for i in range(a.shape[2])], -1)


def main():
    nx, ny = W, 2 * W
    s = W / 100
    Y, X = np.mgrid[0:ny, 0:nx].astype(F); X = (X + .5) / s; Y = (Y + .5) / s
    side = (Y - MID) - np.tan(ANGLE) * (X - 50)                # < 0 above the seam
    calm = .22 + .78 * step(33, 47, np.abs(X - 50))            # veins stay faint where the text is
    # white marble with warm grey veins
    c1, so, fi, go = marble(nx, ny, X, Y, 11, .62)
    up = mix(col("fbf7f4"), col("ece4e0"), np.clip(.35 + .34 * c1, 0, 1))
    up = mix(up, col("b9aaa8"), np.clip(so * .62 * (.4 + .6 * calm), 0, .8)); up = mix(up, col("8c7877"), np.clip(fi * .42 * calm, 0, .6))
    # rose marble with milky veins
    c2, s2, f2, g2 = marble(nx, ny, X, Y, 407, -.55)
    lo = mix(col("f3ddd6"), col("e3b9ae"), np.clip(.42 + .36 * c2, 0, 1))
    lo = mix(lo, col("fcf1ed"), np.clip(s2 * .70, 0, .85)); lo = mix(lo, col("b77468"), np.clip(f2 * .34 * calm, 0, .5))
    below = step(-.05, .05, side)
    img = mix(up, lo, below); gold = (go * (1 - below) + g2 * below * .9) * calm
    del up, lo, c1, c2, so, s2, fi, f2
    # foil laid into some veins: slightly raised, catching light on one side
    gy, gx = np.gradient(blur(gold, .8))
    leaf = np.clip(.52 - (gx + gy) * 1.5 + .22 * noise(nx, ny, 1.3, 5) + .18 * noise(nx, ny, 5, 6), 0, 1)
    img = mix(img, mix(col("a8604c"), col("f6cdb9"), leaf), np.clip(gold * 1.15, 0, 1))
    # polish: a broad window reflection, and the room darkening to the lower right
    img *= (1.02 - .07 * step(40, 230, X * .55 + Y))[..., None]
    img += (.030 * np.exp(-((X * .9 + Y * .42 - 48) / 15) ** 2))[..., None]
    # band
    px = s * SS
    rgb, a, h, y0 = band(px)
    H = round(40 * s)
    rgb = down(rgb * a[..., None], (nx, H)); al = np.clip(np.asarray(Image.fromarray(a).resize((nx, H), Image.LANCZOS), F), 0, 1)
    full = np.zeros((ny, nx), F); t = round(y0 * s); full[t:t + H] = al
    def sh(dx, dy, r):
        i, j = round(dy * s), round(dx * s)
        return np.pad(blur(full, r * s), ((i, 0), (j, 0)), mode="edge")[:ny, :nx]
    shade = 1 - (1 - .42 * sh(.5, .9, .45)) * (1 - .34 * sh(1.3, 2.8, 1.9))
    img *= 1 - shade[..., None] * (1 - np.array([.42, .22, .20], F))
    part = img[t:t + H]; part[:] = part * (1 - al[..., None]) + rgb
    img += (RNG.standard_normal((ny, nx)) * .0055).astype(F)[..., None]
    Image.fromarray((np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)).save(f"{OUT}/card.webp", quality=84, method=6)

    # lettering foil: creased sheet, never lighter than the letters need on marble
    n = 480
    f = lambda c, sd: np.asarray(Image.fromarray(np.random.default_rng(sd).standard_normal((int(n / c) + 3,) * 2).astype(F)).resize((n, n), Image.BICUBIC), F)
    g = np.abs(f(150, 1)) * .8 + np.abs(f(80, 2)) * .35 + f(40, 3) * .05 + f(3, 4) * .035
    y, x = np.mgrid[0:n, 0:n] / n
    g = .30 + .36 * np.sin(6.3 * (x * .8 + y * 1.5 + .10 * f(160, 7))) * .5 + .32 * (g - .7)
    g = np.clip(g, 0, 1).astype(F)
    c = mix(col("7a3527"), col("a9573f"), step(.0, .42, g)); c = mix(c, col("bd7259"), step(.42, .95, g))
    Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).save(f"{OUT}/foil.webp", quality=80, method=6)


main()
