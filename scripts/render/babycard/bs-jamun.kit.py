"""Shared brush for the botanical baby shower cards (jamun, gulkand, sevanti, basant, surajmukhi).
Petals, leaves, tubes and beads are drawn one by one: each has its own normals, light, veins and cast shadow.
Units are card pixels (1080 x 2160); the canvas is drawn at `s` times that and reduced on save."""
import math
import numpy as np
from PIL import Image, ImageFilter

LIGHT = np.array([-.5, -.62, .6], np.float32); LIGHT /= np.linalg.norm(LIGHT)
HALF = LIGHT + np.array([0, 0, 1], np.float32); HALF /= np.linalg.norm(HALF)


def rgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255


def col(c):
    return rgb(c) if isinstance(c, str) else np.asarray(c, np.float32)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(h, w, cell, seed, oct=4):
    """Smooth noise in 0..1; `cell` is the size of the largest bump in pixels."""
    r = np.random.default_rng(seed)
    out, amp, tot = np.zeros((h, w), np.float32), 1., 0.
    for _ in range(oct):
        n = r.random((max(2, int(h / cell) + 3), max(2, int(w / cell) + 3)), np.float32)
        im = Image.fromarray(n).resize((int(n.shape[1] * cell) + 1, int(n.shape[0] * cell) + 1), Image.BICUBIC)
        out += np.asarray(im)[:h, :w] * amp if min(im.size[1] - h, im.size[0] - w) >= 0 else 0
        tot += amp; amp *= .5; cell = max(2, cell / 2)
    return out / tot


def blur(a, r):
    """Blur of a float field (any range) through Pillow's box filter, three passes."""
    if a.ndim == 3:
        return np.stack([blur(a[..., i], r) for i in range(a.shape[2])], -1)
    im = Image.fromarray(a.astype(np.float32))
    # Pillow cannot blur mode F, so use summed boxes.
    x = np.asarray(im)
    k = max(1, int(r))
    for _ in range(3):
        for ax in (0, 1):
            p = [(0, 0), (0, 0)]; p[ax] = (k + 1, k)
            c = np.cumsum(np.pad(x, p, "edge"), axis=ax, dtype=np.float64)
            n = x.shape[ax]
            x = ((np.take(c, range(2 * k + 1, 2 * k + 1 + n), ax) - np.take(c, range(0, n), ax)) / (2 * k + 1)).astype(np.float32)
    return x


def gold(nx, ny, nz, rough):
    """Burnished gold seen by its normal: dark horizon, warm body, pale glints."""
    u = np.clip(.5 - .5 * (nx * .55 + ny * .85) + rough, 0, 1)
    stops = np.array([0, .22, .42, .6, .78, .92, 1.])
    cs = np.array([rgb(c) for c in ("#4a2a10", "#8a5a22", "#c08a3c", "#dcae60", "#f3d591", "#fff3cf", "#fffbe9")])
    return np.stack([np.interp(u, stops, cs[:, i]) for i in range(3)], -1).astype(np.float32)


class Canvas:
    def __init__(self, w=1080, h=2160, s=1.5, bg=None):
        self.s, self.w, self.h = s, int(w * s), int(h * s)
        self.c = np.zeros((self.h, self.w, 3), np.float32)
        self.a = np.zeros((self.h, self.w), np.float32)
        if bg is not None:
            self.c[:] = col(bg); self.a[:] = 1
        g = noise(512, 512, 60, 5, 5)  # mirrored, so the tile has no seam
        g = np.concatenate([g, g[:, ::-1]], 1)
        self.grain = np.concatenate([g, g[::-1]], 0)

    def grid(self):
        y, x = np.mgrid[0:self.h, 0:self.w].astype(np.float32)
        return x / self.s, y / self.s

    def win(self, x0, y0, x1, y1):
        s = self.s
        a, b = max(0, int(x0 * s)), max(0, int(y0 * s))
        c, d = min(self.w, int(x1 * s) + 2), min(self.h, int(y1 * s) + 2)
        if a >= c or b >= d:
            return None
        y, x = np.mgrid[b:d, a:c].astype(np.float32)
        return (slice(b, d), slice(a, c)), (x + .5) / s, (y + .5) / s

    def over(self, sl, c, al):
        """Premultiplied 'over', so a transparent canvas saves cleanly."""
        k = al[..., None]
        self.c[sl] = self.c[sl] * (1 - k) + c * k
        self.a[sl] = self.a[sl] * (1 - al) + al

    def petal(self, x, y, L, W, ang, base, tip, *, edge=None, p=.6, q=.6, bend=0., cup=.7, curl=.4, rib=0., veins=0, vein=.12,
              ao=.45, gloss=0., pw=30, shadow=(6, 9, 10, .35), metal=False, notch=0., lip=0., alpha=1., lit=1., seed=0, trans=.15):
        """One petal or leaf from (x, y) along `ang` (degrees). p, q: how blunt the base and the tip are (small = blunt)."""
        ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        m = W * .6 + abs(bend) * L + sum(shadow[:3]) * 1.3
        ex, ey = x + ca * L, y + sa * L
        g = self.win(min(x, ex) - m, min(y, ey) - m, max(x, ex) + m, max(y, ey) + m)
        if g is None:
            return
        sl, X, Y = g
        top = (p / (p + q)) ** p * (q / (p + q)) ** q

        def field(X, Y):
            u = (X - x) * ca + (Y - y) * sa
            v = -(X - x) * sa + (Y - y) * ca
            Lv = L * (1 - notch * np.exp(-(v / (W * .17)) ** 2) - notch * .22 * (1 + np.sin(v / W * 17 + seed))) if notch else L
            t = u / Lv
            tc = np.clip(t, 1e-4, 1 - 1e-4)
            v = v - bend * L * tc * tc
            hw = W / 2 * tc ** p * (1 - tc) ** q / top
            slope = hw * (p / tc - q / (1 - tc)) / L
            d = hw - np.abs(v)
            d = d / np.sqrt(1 + np.minimum(slope * slope, np.where(d > 0, 60, 4)))
            d = np.where((t < 0) | (t > 1), -np.hypot(np.where(t < 0, u, u - Lv), np.maximum(0, np.abs(v) - W * .12 * (notch > 0))), d)
            return tc, v / np.maximum(hw, .6), d
        if shadow[3]:
            dx, dy, bl, st = shadow
            _, _, d = field(X - dx, Y - dy)
            k = ss(-bl, bl, d) * st * alpha
            self.c[sl] *= (1 - k * np.minimum(self.a[sl], 1))[..., None]
            if not self.opaque:
                self.a[sl] = self.a[sl] + (1 - self.a[sl]) * k * .6
        t, sv, d = field(X, Y)
        al = np.clip(d * self.s + .5, 0, 1) * alpha
        sv = np.clip(sv, -1, 1)
        nv = cup * sv
        if rib:
            nv = nv + rib * np.sign(sv) * np.exp(-np.abs(sv) * 9)
        if veins:
            ph = (t * veins - np.abs(sv) * veins * .16) * 2 * math.pi
            nv = nv + vein * np.cos(ph) * .6 * np.sign(sv)
            nu = vein * np.cos(ph)
        else:
            nu = vein * 1.2 * np.cos(sv * 9 + seed) * 0
            nv = nv + vein * np.cos(sv * 15 + seed)
        nu = nu + curl * (t - .45) * 2
        nx, ny = nu * ca - nv * sa, nu * sa + nv * ca
        nz = 1 / np.sqrt(1 + nx * nx + ny * ny)
        nx, ny = nx * nz, ny * nz
        gi = self.grain[(np.mgrid[sl][0] + seed * 37) % 1024, (np.mgrid[sl][1] + seed * 91) % 1024]
        if metal:
            c = gold(nx, ny, nz, (gi - .5) * 1.1)
            c = c * (1 - ao * (1 - ss(0, .5, t)))[..., None]
            c = c * (.72 + .28 * ss(0, 3, d))[..., None] + .25 * (ss(3.2, 1.2, d) * ss(.1, -.6, ny + nx * .5))[..., None]
        else:
            k = ss(0, 1, t)[..., None]
            c = col(base) * (1 - k) + col(tip) * k
            if edge is not None:
                e = (ss(.55, 1, np.abs(sv)) * .8 + ss(.8, 1, t) * .5)[..., None].clip(0, 1)
                c = c * (1 - e) + col(edge) * e
            df = np.clip(nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2], 0, 1)
            c = c * (1 + (gi - .5) * .28)[..., None]
            c = np.clip(c, .01, 1)
            # Thin petals glow: shadows turn richer, not grey.
            c = c * ((.52 + .7 * df) * lit)[..., None] ** (.55 + 1.25 * (1 - c / c.max(-1, keepdims=True)))
            c = c * (1 - ao * (1 - ss(0, .55, t)))[..., None]
            if trans:
                c = c + col(tip) * (trans * ss(.3, 1, t) * (1 - df))[..., None]
            if lip:
                e = W * .045
                c = c * (1 - lip * .45 * np.exp(-((d - e * 1.9) / e) ** 2) * ss(.35, .8, t))[..., None]
                c = c + (1 - c) * (lip * ss(e * 1.3, e * .4, d) * ss(.3, .8, t))[..., None] * .8
            if gloss:
                h = np.clip(nx * HALF[0] + ny * HALF[1] + nz * HALF[2], 0, 1) ** pw
                c = c + gloss * h[..., None]
        self.over(sl, np.clip(c, 0, 1), al)

    opaque = True

    def tube(self, pts, r, c, *, metal=False, shadow=(5, 8, 9, .35), gloss=.25, wrap=0, seed=0, pw=24, lit=1.):
        """A round stem, cane or cord along points. r: one radius or one per point. wrap: pitch of a cane binding."""
        pts = np.asarray(pts, np.float32); n = len(pts)
        rr = np.broadcast_to(np.asarray(r, np.float32), (n,))
        m = rr.max() + sum(shadow[:3]) * 1.2 + 2
        g = self.win(pts[:, 0].min() - m, pts[:, 1].min() - m, pts[:, 0].max() + m, pts[:, 1].max() + m)
        if g is None:
            return
        sl, X, Y = g
        oy, ox = sl[0].start, sl[1].start
        D = np.full(X.shape, 1e3, np.float32); V = np.zeros_like(D); NX = np.zeros_like(D); NY = np.zeros_like(D); R = np.ones_like(D); U = np.zeros_like(D)
        run = 0.
        for i in range(n - 1):
            a, b = pts[i], pts[i + 1]
            l = float(np.hypot(*(b - a))) or 1e-3
            q = self.win(min(a[0], b[0]) - m, min(a[1], b[1]) - m, max(a[0], b[0]) + m, max(a[1], b[1]) + m)
            if q is not None:
                w = (slice(q[0][0].start - oy, q[0][0].stop - oy), slice(q[0][1].start - ox, q[0][1].stop - ox))
                x, y = q[1], q[2]
                t = np.clip(((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / l / l, 0, 1)
                dx, dy = x - a[0] - t * (b[0] - a[0]), y - a[1] - t * (b[1] - a[1])
                rad = rr[i] + (rr[i + 1] - rr[i]) * t
                d = np.hypot(dx, dy) - rad
                k = d < D[w]
                for A, v in ((D, d), (NX, dx / rad), (NY, dy / rad), (R, rad), (U, run + t * l), (V, -dx * (b[1] - a[1]) / l / rad + dy * (b[0] - a[0]) / l / rad)):
                    A[w] = np.where(k, v, A[w])
            run += l
        if shadow[3]:
            sx, sy = int(shadow[0] * self.s), int(shadow[1] * self.s)
            k = ss(shadow[2], -shadow[2] * .5, D) * shadow[3]
            k = np.pad(k, ((sy, 0), (sx, 0)))[:D.shape[0], :D.shape[1]]
            self.c[sl] *= (1 - k * self.a[sl])[..., None]
            if not self.opaque:
                self.a[sl] += (1 - self.a[sl]) * k * .6
        nx, ny = np.clip(NX, -1, 1), np.clip(NY, -1, 1)
        nz = np.sqrt(np.clip(1 - nx * nx - ny * ny, .02, 1))
        gi = self.grain[(np.mgrid[sl][0] + seed * 37) % 1024, (np.mgrid[sl][1] + seed * 91) % 1024]
        if metal:
            o = gold(nx, ny, nz, (gi - .5) * .8)
        else:
            df = np.clip(nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2], 0, 1)
            o = col(c) * ((.38 + .8 * df) * (1 + (gi - .5) * .4) * lit)[..., None]
            o = o + gloss * (np.clip(nx * HALF[0] + ny * HALF[1] + nz * HALF[2], 0, 1) ** pw)[..., None]
        if wrap:
            o = o * (.62 + .38 * np.abs(np.sin((U + V * R * .7) / wrap * math.pi)) ** .5)[..., None]
        self.over(sl, np.clip(o, 0, 1), np.clip(.5 - D * self.s, 0, 1))

    def ball(self, x, y, rx, ry, ang, c, *, gloss=.8, pw=40, shadow=(7, 11, 12, .45), rim=None, metal=False, seed=0, bloom=0., lit=1.):
        ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        m = max(rx, ry) + sum(shadow[:3]) * 1.2 + 2
        g = self.win(x - m, y - m, x + m, y + m)
        if g is None:
            return
        sl, X, Y = g

        def f(X, Y):
            u, v = ((X - x) * ca + (Y - y) * sa) / rx, (-(X - x) * sa + (Y - y) * ca) / ry
            return u, v, np.sqrt(u * u + v * v)
        k = 1 - ss(1 - shadow[2] / rx, 1 + shadow[2] / rx, f(X - shadow[0], Y - shadow[1])[2])
        self.c[sl] *= (1 - k * shadow[3] * self.a[sl])[..., None]
        if not self.opaque:
            self.a[sl] += (1 - self.a[sl]) * k * shadow[3] * .6
        u, v, r = f(X, Y)
        nz = np.sqrt(np.clip(1 - r * r, .01, 1))
        nx, ny = u * ca - v * sa, u * sa + v * ca
        gi = self.grain[(np.mgrid[sl][0] + seed * 37) % 1024, (np.mgrid[sl][1] + seed * 91) % 1024]
        if metal:
            o = gold(nx, ny, nz, (gi - .5) * .9)
        else:
            df = np.clip(nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2], 0, 1)
            o = col(c) * ((.3 + .95 * df) * lit * (1 + (gi - .5) * .35))[..., None]
            if bloom:
                o = o + bloom * (df * gi)[..., None] * np.array([.75, .7, 1.], np.float32)
            if rim is not None:
                o = o + col(rim) * ((1 - nz) ** 2.2 * ss(-.2, .9, nx * .6 + ny * .8))[..., None]
            o = o + gloss * (np.clip(nx * HALF[0] + ny * HALF[1] + nz * HALF[2], 0, 1) ** pw)[..., None]
        self.over(sl, np.clip(o, 0, 1), np.clip((1 - r) * min(rx, ry) * self.s + .5, 0, 1))

    def image(self, size=None):
        a = np.clip(self.a, 1e-4, 1)[..., None]
        c = self.c if self.opaque else self.c / a
        arr = np.concatenate([np.clip(c, 0, 1), np.clip(self.a, 0, 1)[..., None]], -1)
        im = Image.fromarray((arr * 255 + .5).astype(np.uint8), "RGBA")
        if size:
            im = im.resize(size, Image.LANCZOS)
        return im.convert("RGB") if self.opaque else im


def spline(p, n=24):
    """Catmull-Rom through the points."""
    p = np.asarray(p, np.float32)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(q) - 2):
        t = np.linspace(0, 1, n, endpoint=False)[:, None]
        a, b, c, d = q[i - 1], q[i], q[i + 1], q[i + 2]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack(out + [p[-1:]])


