"""Small software renderer for the porcelain of "Chameli" (also used by "Shikara"): every shape is a parametric
surface, sampled densely and splatted into depth / normal / colour buffers; light, shadow and occlusion are done
afterwards on the whole picture. numpy only, no GPU. Units: cqw, x right, y down, z towards the viewer."""
import numpy as np
from PIL import Image

F = np.float32


def _box(a, r, ax):
    a = np.moveaxis(a, ax, 0); i = int(r); f = r - i; n = len(a)
    c = np.concatenate([np.zeros((1, *a.shape[1:]), F), np.cumsum(np.pad(a, ((i + 1, i + 1), (0, 0)), "edge"), 0, dtype=np.float64).astype(np.float64)], 0)
    k = np.arange(n) + i + 1; core = c[k + i + 1] - c[k - i]; wide = c[k + i + 2] - c[k - i - 1]
    return np.moveaxis(((core * (1 - f) + wide * f) / (2 * r + 1)).astype(F), 0, ax)


def blur(a, sigma):
    """Gaussian blur of a 2D float array: three box passes each way (small sigmas: two taps)."""
    if sigma < 0.05: return a
    r = max(0.0, (np.sqrt(4 * sigma**2 + 1) - 1) / 2)
    for _ in range(3): a = _box(_box(a, r, 0), r, 1)
    return a


def shift(a, dy, dx):
    """Move a picture by whole pixels; the edge is repeated."""
    dy, dx = int(round(dy)), int(round(dx)); h, w = a.shape
    return a[np.clip(np.arange(h) - dy, 0, h - 1)][:, np.clip(np.arange(w) - dx, 0, w - 1)]


def _lerp(A, n, ax):
    g = np.linspace(0, A.shape[ax] - 1, n, dtype=F); i = np.minimum(g.astype(int), A.shape[ax] - 2); f = (g - i).reshape([-1 if k == ax else 1 for k in range(A.ndim)])
    return np.take(A, i, ax) * (1 - f) + np.take(A, i + 1, ax) * f


def spline(p, n=24):
    p = np.asarray(p, F); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); t = np.linspace(0, 1, n, endpoint=False, dtype=F)[:, None]; o = []
    for a, b, c, d in zip(q, q[1:], q[2:], q[3:]):
        o.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3))
    return np.vstack(o + [p[-1:]])


def rot(ax, ay, az):
    a, b, c = np.cos([ax, ay, az]); d, e, f = np.sin([ax, ay, az])
    return (np.array([[c, -f, 0], [f, c, 0], [0, 0, 1]]) @ np.array([[b, 0, e], [0, 1, 0], [-e, 0, b]]) @ np.array([[1, 0, 0], [0, a, -d], [0, d, a]])).astype(F)


class Stage:
    def __init__(s, w, h, px, y0=0.0):
        s.px, s.y0, s.W, s.H = px, y0, int(round(w * px)), int(round(h * px))
        s.z = np.full((s.H, s.W), -99, F); s.n = np.zeros((s.H, s.W, 3), F); s.c = np.zeros((s.H, s.W, 3), F); s.m = np.zeros((s.H, s.W), np.uint8)

    def surf(s, P, col, mat=1, dense=1.0):
        """P: (a, b, 3) grid of points. col: one colour or an (a, b, 3) grid. mat: number kept per pixel.
        dense: more samples, for grids whose points are unevenly spaced."""
        P = np.asarray(P, F)
        ext = lambda ax: np.sqrt((np.diff(P[..., :2], axis=ax) ** 2).sum(-1)).sum(ax).max() * s.px * 1.45 * dense
        na, nb = int(ext(0)) + 3, int(ext(1)) + 3
        up = lambda A: _lerp(_lerp(A, na, 0), nb, 1).astype(F)
        du, dv = np.gradient(P, axis=0), np.gradient(P, axis=1)
        N = np.cross(du, dv); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9
        Q, N = up(P), up(N); N *= np.where(N[..., 2:] < 0, -1, 1); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9
        C = up(np.broadcast_to(np.asarray(col, F), P.shape)) if np.ndim(col) == 3 else np.broadcast_to(np.asarray(col, F), Q.shape)
        x, y = (Q[..., 0] * s.px).astype(int).ravel(), ((Q[..., 1] - s.y0) * s.px).astype(int).ravel(); z = Q[..., 2].ravel()
        k = np.flatnonzero((x >= 0) & (x < s.W) & (y >= 0) & (y < s.H)); k = k[np.argsort(z[k], kind="stable")]; i = y[k] * s.W + x[k]
        ok = z[k] >= s.z.ravel()[i]; k, i = k[ok], i[ok]
        s.z.reshape(-1)[i] = z[k]; s.n.reshape(-1, 3)[i] = N.reshape(-1, 3)[k]; s.c.reshape(-1, 3)[i] = C.reshape(-1, 3)[k]; s.m.reshape(-1)[i] = mat

    def tube(s, path, r, col, mat=1, sides=14, n=12):
        p = spline(path, n); d = np.gradient(p, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
        r = np.interp(np.linspace(0, 1, len(p)), np.linspace(0, 1, np.size(r)), np.ravel(r)).astype(F)[:, None, None]
        a = np.cross(d, [0.03, 0.02, 1]); a /= np.linalg.norm(a, axis=1, keepdims=True) + 1e-9; b = np.cross(d, a)
        t = np.linspace(0, 2 * np.pi, sides * 2, dtype=F)[None, :, None]
        s.surf(p[:, None] + r * (np.cos(t) * a[:, None] + np.sin(t) * b[:, None]), col, mat); return p


def shadow(z, L, px, reach=14.0, steps=42, soft=0.09):
    """Light left (0..1) after the height field blocks a light from direction L (towards the light)."""
    out = np.ones_like(z); h = float(np.hypot(L[0], L[1]))
    for k in range(1, steps + 1):
        d = reach * (k / steps) ** 1.6; dx, dy = L[0] / h * d * px, L[1] / h * d * px
        over = shift(z, -dy, -dx) - z - d * L[2] / h - 0.03
        out = np.minimum(out, 1 - np.clip(over / (soft * d + 0.12), 0, 1)); del over
    return blur(out, 0.07 * px)


def occlusion(z, px, sizes=(0.6, 1.6, 4.5), gain=(0.5, 0.42, 0.3)):
    o = np.ones_like(z)
    for r, g in zip(sizes, gain):
        d = blur(z, r * px) - z; o *= 1 - np.clip(d / (r * 1.1), 0, 1) * g
    return o


def noise(shape, size, rng, octaves=3):
    o = np.zeros(shape, F)
    for k in range(octaves):
        s = size / 2**k; g = rng.standard_normal((int(shape[0] / s) + 4, int(shape[1] / s) + 4)).astype(F)
        b = Image.fromarray(g).resize((int(g.shape[1] * s), int(g.shape[0] * s)), Image.BICUBIC); o += np.asarray(b)[int(s) : int(s) + shape[0], int(s) : int(s) + shape[1]] * 0.55**k
    return o
