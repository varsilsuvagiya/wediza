"""Draws the eCard "Sonal": beaten gold leaf, a border painted in vermilion with a brush, a kumkum seal with rice.
   python scripts/render/ecard/ec-sonal.py [scale=1] [out.png]     scale 0.5 = quick draft
Units are cqw (the card is 100 x 200). Paint is a coverage mask drawn at 2x, then lit together with the leaf."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

S = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
W, H = int(1080 * S), int(2160 * S)
U, M = W / 100, 2 * W / 100                      # px per unit: final, paint mask
rng = np.random.default_rng(11)
f32 = np.float32
SEAL = (70, 34.5, 14.6)                        # x, y, radius

def blur(a, s):
    s *= S
    fy, fx = np.fft.fftfreq(a.shape[0])[:, None], np.fft.rfftfreq(a.shape[1])[None]
    return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi * s) ** 2 * (fx * fx + fy * fy)), a.shape).astype(f32)

def noise(s, seed):
    n = blur(np.random.default_rng(seed).standard_normal((H, W)).astype(f32), s)
    return n / n.std()

def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

# ---------------------------------------------------------------- brush
mask = Image.new("L", (2 * W, 2 * H), 0)
pen = ImageDraw.Draw(mask)
V = lambda *p: np.array(p, dtype=float)

def bez(p0, p1, p2, p3, n=40):
    t = np.linspace(0, 1, n)[:, None]
    return (1-t)**3*V(*p0) + 3*(1-t)**2*t*V(*p1) + 3*(1-t)*t*t*V(*p2) + t**3*V(*p3)

def dot(p, r, ink=255):
    a = np.linspace(0, 2*np.pi, 22, endpoint=False); q = rng.uniform(0, 6.28, 2)
    rr = r * (1 + .07*np.sin(2*a+q[0]) + .05*np.sin(3*a+q[1]))
    pen.polygon([tuple(x) for x in np.c_[p[0] + rr*np.cos(a), p[1] + rr*np.sin(a)] * M], fill=ink)

def stroke(pts, w, prof=None, ink=255):
    """One pull of the brush: width w * prof(t), with the small swell of a hand."""
    pts = np.asarray(pts, float); d = np.gradient(pts, axis=0); d /= np.maximum(np.hypot(*d.T), 1e-6)[:, None]
    t = np.linspace(0, 1, len(pts)); L = np.hypot(*np.diff(pts, axis=0).T).sum(); k = rng.uniform(0, 6.28, 3)
    wob = 1 + .10*np.sin(t*L*.9+k[0]) + .07*np.sin(t*L*2.3+k[1])
    r = w/2 * wob * (prof(t) if prof else 1); n = np.c_[-d[:, 1], d[:, 0]]
    pts = pts + n * (.05*np.sin(t*L*.35+k[2]))[:, None]
    pen.polygon([tuple(x) for x in np.r_[pts + n*r[:, None], (pts - n*r[:, None])[::-1]] * M], fill=ink)
    for p, q in ((pts[0], r[0]), (pts[-1], r[-1])):
        if q > .04: dot(p, q, ink)

comma_p = lambda t: np.sin(np.pi * np.clip(t, 0, 1)**.62)**.8 + .05
taper = lambda t: .35 + .65*np.sin(np.pi*t)**.6

def comma(p, a, L, w, bend=.25, ink=255):
    """Petal or leaf: thin start, full belly, pointed end."""
    c, s = np.cos(a), np.sin(a); R = lambda x, y: (p[0] + x*c - y*s, p[1] + x*s + y*c)
    L *= rng.uniform(.93, 1.07); bend += rng.normal(0, .03)
    stroke(bez(R(0, 0), R(L*.35, -bend*L*.5), R(L*.7, -bend*L*.5), R(L, bend*L*.25), 18), w*rng.uniform(.92, 1.08), comma_p, ink)

def leaf(p, a, L, w, bend=.2):
    comma(p, a, L, w, bend)
    c, s = np.cos(a), np.sin(a)
    stroke([(p[0]+x*L*c + bend*L*.3*np.sin(np.pi*x)*s, p[1]+x*L*s - bend*L*.3*np.sin(np.pi*x)*c) for x in np.linspace(.2, .78, 8)], w*.13, taper, 0)

def flower(p, R, n=8, a0=None, two=True):
    a0 = rng.uniform(0, 6) if a0 is None else a0
    for i in range(n):
        a = a0 + i*2*np.pi/n + rng.normal(0, .03)
        comma((p[0]+.36*R*np.cos(a), p[1]+.36*R*np.sin(a)), a, R*.66, R*2.15/n*1.5, .1)
        if two: dot((p[0]+R*1.1*np.cos(a+np.pi/n), p[1]+R*1.1*np.sin(a+np.pi/n)), R*.075)
    dot(p, R*.2)

def bud(p, a, L):
    for d, k in ((-.5, .8), (.5, .8), (0, 1)):
        comma(p, a+d, L*k, L*.36, .15*np.sign(d))
    dot((p[0]+L*1.25*np.cos(a), p[1]+L*1.25*np.sin(a)), L*.09)

def vine(a, b, amp, n):
    """Running creeper from a to b with n half waves: a flower or a bud in every bay."""
    a, b = V(*a), V(*b); L = np.hypot(*(b-a)); d = (b-a)/L; nn = V(-d[1], d[0]); th = np.arctan2(d[1], d[0])
    at = lambda t: a + d*L*t + nn*amp*.62*np.sin(np.pi*n*t)
    stroke([at(t) for t in np.linspace(0, 1, 22*n)], .34)
    for i in range(n):
        t = (i+.5)/n; side = -1 if i % 2 else 1           # the stem is on `side`, the bay is opposite
        root = at(t - .30/n); c = a + d*L*t - nn*side*amp*.34
        stroke(bez(root, root + d*.28*L/n, c - d*.2*L/n + nn*side*amp*.5, c, 16), .24)
        if i % 2: flower(c - nn*side*amp*.12, amp*.86, 7, two=False)
        else: bud(c + nn*side*amp*.25, th - side*np.pi/2*.93, amp*1.15)
        e = at(t + .14/n)
        leaf(e, th - side*.75, amp*1.25, amp*.50, .25*side)
        leaf(at(t - .1/n), th + np.pi + side*.62, amp*.95, amp*.38, -.2*side)
        dot(a + d*L*(t+.5/n) + nn*side*amp*.95, .22); dot(a + d*L*(t+.42/n) - nn*side*amp*.98, .16)

def line(a, b, w):
    n = int(np.hypot(b[0]-a[0], b[1]-a[1])) + 2
    stroke(np.c_[np.linspace(a[0], b[0], n), np.linspace(a[1], b[1], n)], w)

def offset(P, d):
    """Inner contour of a closed path at distance d."""
    t = np.roll(P, -1, 0) - np.roll(P, 1, 0); t /= np.hypot(*t.T)[:, None]; n = np.c_[-t[:, 1], t[:, 0]]
    area = .5*np.sum(P[:, 0]*np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1)*P[:, 1])
    Q = P + n*d*np.sign(area)
    return Q[np.min(np.hypot(*(Q[:, None]-P[None]).transpose(2, 0, 1)), 1) > d*.97]

def along(P, gap):
    P = np.r_[P, P[:1]]; s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; n = max(3, round(s[-1]/gap)); q = np.arange(n)/n*s[-1]
    X = np.c_[np.interp(q, s, P[:, 0]), np.interp(q, s, P[:, 1])]; d = np.roll(X, -1, 0) - np.roll(X, 1, 0)
    return X, np.arctan2(d[:, 1], d[:, 0])

def kairi(c, h, m):
    """Mango motif, height about h, tip bending to side m."""
    G = lambda x, y: (c[0] + m*x*h, c[1] + y*h)
    P = np.r_[bez(G(.33, -.50), G(.10, -.60), G(-.36, -.30), G(-.36, .16), 60)[:-1], bez(G(-.36, .16), G(-.36, .40), G(-.18, .50), G(0, .50), 34)[:-1],
              bez(G(0, .50), G(.20, .50), G(.35, .36), G(.35, .16), 34)[:-1], bez(G(.35, .16), G(.35, -.10), G(.02, -.14), G(.06, -.34), 40)[:-1],
              bez(G(.06, -.34), G(.09, -.48), G(.26, -.42), G(.33, -.50), 24)[:-1]]
    closed = np.r_[P, P[:2]]
    X, A = along(P, h*.062)                                # feathered outside
    for p, a in zip(X, A):
        if p[1] > c[1] - h*.42: comma(p - V(np.sin(a), -np.cos(a))*m*h*.022, a + m*np.pi/2 - m*.55, h*.085, h*.040, .2*m)
    stroke(closed, h*.034)
    a1 = offset(P, h*.055); stroke(np.r_[a1, a1[:1]], h*.011)
    for p, _ in zip(*along(offset(P, h*.085), h*.040)): dot(p, h*.0115)
    a2 = offset(P, h*.115); stroke(np.r_[a2, a2[:1]], h*.017)
    # inside: a stem that rises to the tip, one flower, leaves
    base = V(*G(-.02, .36)); stem = bez(base, G(-.02, .2), G(-.17, -.08), G(-.03, -.27), 30); stroke(stem, h*.016, taper)
    flower(G(.01, .13), h*.135, 9, two=False)
    for i, s in ((15, 1), (18, -1), (21, 1), (24, -1)):
        q = stem[i]; leaf(q, np.arctan2(*(stem[i+1]-stem[i-1])[::-1]) + s*.72, h*(.13 - .003*i), h*.042, .2*s)
    bud(stem[-1], np.arctan2(*(stem[-1]-stem[-4])[::-1]), h*.075)
    for x in (-.13, .13): comma(G(x*.4, .36), np.arctan2(-.10, m*x), h*.16, h*.05, -.3*np.sign(m*x))

def sprig(p, h):
    stroke(bez(p, (p[0]+.3, p[1]-h*.3), (p[0]-.3, p[1]-h*.6), (p[0], p[1]-h*.72), 24), .32, taper)
    for k, s in ((.12, 1), (.16, -1), (.34, 1), (.38, -1), (.53, 1), (.56, -1)):
        leaf((p[0], p[1]-h*k), -np.pi/2 + s*.85, h*.2*(1.1-k*.5), h*.066, .25*s)
    bud((p[0], p[1]-h*.70), -np.pi/2, h*.2)

# ---------------------------------------------------------------- the painted border: a sari, narrow sides and a deep pallu
L0, R0, T0, B0, P0 = 3.2, 96.8, 3.2, 196.8, 158.4
def box(i, w, b=B0):
    for a, c in (((L0+i, T0+i), (R0-i, T0+i)), ((R0-i, T0+i), (R0-i, b-i)), ((R0-i, b-i), (L0+i, b-i)), ((L0+i, b-i), (L0+i, T0+i))): line(a, c, w)
box(0, .95); box(1.15, .2); box(7.9, .2); box(8.75, .5)
mid = 4.55
vine((L0+mid, T0+9), (L0+mid, P0-1.5), 2.35, 17); vine((R0-mid, P0-1.5), (R0-mid, T0+9), 2.35, 17)
vine((L0+9, T0+mid), (46.5, T0+mid), 2.3, 5); vine((R0-9, T0+mid), (53.5, T0+mid), 2.3, 5)
for x in (L0+mid, 50, R0-mid): flower((x, T0+mid), 2.5, 9)
X = np.arange(L0+10.6, R0-10, 1.47)
for x in X: dot((x, T0+10), .2)
for y in np.arange(T0+10.0, P0-9, 1.47): dot((L0+9.95, y), .2); dot((R0-9.95, y), .2)
# pallu: temple spires, lines, mangoes, creeper
pen.rectangle([(L0+1.6)*M, (P0-.8)*M, (R0-1.6)*M, (B0-1.5)*M], fill=0)
n = 21; gap = (R0-L0-19.5)/n
for i in range(n):
    x = L0+9.75+gap*(i+.5); h = 5.2 + .25*rng.normal()
    for j, (hh, ww) in enumerate(((1, 1), (.72, .74), (.46, .5))):       # stepped spire built from three pulls
        y = P0-.6-h*(1-hh)*.9; comma((x, P0-.4), -np.pi/2, h*hh, gap*.62*ww, 0) if j == 0 else None
    dot((x, P0-h-1.3), .24)
    dot((x+gap/2, P0-2.1), .17)
for y, w in ((P0, .75), (P0+1.3, .2), (P0+31.0, .2), (P0+32.1, .5)): line((L0+1.4, y), (R0-1.4, y), w)
cy = P0+16.8
for x, m in ((16.5, 1), (35.5, 1), (64.5, -1), (83.5, -1)): kairi((x, cy), 23, m)
sprig((50, P0+29.6), 25.5)
for s_ in (-1, 1):                                                              # ground between the mangoes
    comma((50+s_*.6, P0+29.4), -np.pi/2+s_*1.15, 5.2, 1.5, .5*s_)
    for x, y, q in ((7.2, 11, .26), (7.0, 27.5, .3), (26.4, 9, .26), (26.4, 24.6, .26), (45, 5, .3), (45.3, 8, .2), (55.5-50+36, 3.6, .22)): dot((50+s_*(50-x), P0+y), q)
for x in (26.4, 73.6):
    for y, r in ((P0+4.2, .5), (P0+28.6, .5)): flower((x, y), 1.9, 7, two=False)
for x in (7.2, 92.8): flower((x, P0+5), 1.9, 7, two=False)
vine((L0+2, P0+35.1), (50, P0+35.1), 1.75, 9); vine((R0-2, P0+35.1), (50, P0+35.1), 1.75, 9)

# ring of pressed dots round the seal
sx, sy, sr = SEAL
for i in range(30):
    a = i*2*np.pi/30 + rng.normal(0, .012); dot((sx+(sr+2.5)*np.cos(a), sy+(sr+2.5)*np.sin(a)), .56*rng.uniform(.85, 1.12))
for i in range(60):
    a = (i+.5)*2*np.pi/60; 
    if i % 2: dot((sx+(sr+4.1)*np.cos(a-.052), sy+(sr+4.1)*np.sin(a-.052)), .2)
paint = np.asarray(mask.resize((W, H), Image.LANCZOS), f32) / 255

# ---------------------------------------------------------------- beaten gold leaf
yy, xx = np.mgrid[0:H, 0:W].astype(f32); ux, uy = xx/U, yy/U
text = step(11, 15, ux)*step(11, 15, 100-ux)*step(12, 17, uy)*step(8, 2, uy-(P0-8))  # calm area under the words
h = np.full((H, W), 9, f32); pitch = 2.5
for gy in np.arange(-1, 200/pitch+1):
    for gx in np.arange(-1, 100/pitch+1):
        cx, cyy = (gx+(gy % 2)*.5+rng.normal(0, .27))*pitch, (gy+rng.normal(0, .27))*pitch; r = 3.6
        x0, x1, y0, y1 = [int(np.clip(v*U, 0, m)) for v, m in ((cx-r, W), (cx+r, W), (cyy-r, H), (cyy+r, H))]
        if x1 <= x0 or y1 <= y0: continue
        k = rng.uniform(.8, 1.25); q = ((ux[y0:y1, x0:x1]-cx)**2 + (uy[y0:y1, x0:x1]-cyy)**2)*k*.055 + rng.normal(0, .035)
        h[y0:y1, x0:x1] = np.minimum(h[y0:y1, x0:x1], q)
h = blur(h, 2.2)
wr = noise(7, 3); wr = np.exp(-(wr/.055)**2)*step(.1, 1.4, noise(40, 4))      # fine creases of the leaf
crease = blur(wr, .9)
foil = np.zeros((H, W), f32)                                                   # crinkle: ridged noise in three sizes
for s_, k_, sd in ((3.2, .030, 31), (7.5, .060, 32), (19, .085, 33)):
    n_ = noise(s_, sd) + .6*noise(s_*1.9, sd+10); foil -= k_*np.sqrt(n_*n_+.012)
hh = h*.34*(1-.5*text) + foil*(1-.42*text) + crease*.02 + noise(1.0, 5)*.0020 + noise(30, 6)*.05
# sheets of leaf, laid with an overlap
tone = np.zeros((H, W), f32); seam = np.zeros((H, W), f32)
jx, jy = noise(14, 7)*.28, noise(14, 8)*.28
for e in (0, 31.5, 65.5): 
    d = ux+jx-e-.02*uy; tone += .5*step(-.05, .05, d)*(1 if e != 31.5 else -1.6); seam = np.maximum(seam, np.exp(-(d/.16)**2)) if e else seam
for e in (28.5, 62, 96.5, 129, 163):
    d = uy+jy-e+.03*(ux-50); tone += step(-.05, .05, d)*rng.choice([-.8, .8]); seam = np.maximum(seam, np.exp(-(d/.16)**2))
tone -= tone.mean()
dd = hh + (blur(seam, 1)*.03)*(1-.4*text)
gy_, gx_ = np.gradient(dd*U)
lit = -(gx_*.62 + gy_*.78)
sheen = .10*np.sin((ux*.8+uy*.55)*.052+.4) + .07*noise(150, 9) - .0011*(uy-90)
v = .63 + .30*np.tanh(lit*2.6) + .16*np.sin(lit*5.5 + sheen*9)*(1-.45*text) + sheen*.8 + tone*.03 + noise(.7, 10)*.014
v = np.where(text > 0, v*(1-.25*text) + .25*text*.70, v)
ramp = np.array([(0, 92, 54, 20), (.25, 158, 112, 42), (.45, 205, 160, 74), (.62, 231, 194, 110), (.80, 248, 222, 152), (1, 255, 244, 205), (1.3, 255, 250, 232)], f32)
rgb = np.stack([np.interp(v, ramp[:, 0], ramp[:, i]) for i in (1, 2, 3)], -1).astype(f32)
wear = np.clip(seam*step(.75, 1.9, noise(3, 12)) + .8*step(2.55, 3.1, noise(1.6, 13)+.35*wr), 0, 1)*(1-.45*text)  # red clay under the leaf
rgb += (np.array([158, 74, 40], f32)-rgb)*(wear*.72)[..., None]

# ---------------------------------------------------------------- vermilion paint on the leaf
pool = np.clip(paint - blur(paint, 2.4), 0, 1)*paint
body = blur(paint, 1.5)*paint; py, px = np.gradient(blur(paint, 1.0)*S*3.2)
spec = -(px*.62 + py*.78)
dry = step(1.05, 2.2, noise(1.0, 15) + .55*noise(9, 16) - .5*crease)*.5
op = paint*(.965-dry*.8*(1-pool))
col = np.array([186, 29, 14], f32)*(1 + .055*noise(8, 17) + .03*noise(.8, 18))[..., None]
col *= (1 - .34*np.clip(pool*1.6, 0, 1) + .30*lit*.6)[..., None]; col += np.clip(spec, 0, 1)[..., None]*np.array([120, 66, 44], f32)*.75 - np.clip(-spec, 0, 1)[..., None]*40
sh = blur(paint, 1.3); sh = np.roll(sh, (max(1, round(1.6*S)), max(1, round(1.3*S))), (0, 1))
rgb *= (1-.22*sh*(1-paint))[..., None]
rgb += (col-rgb)*op[..., None]

# ---------------------------------------------------------------- kumkum: dry powder pressed into a disc
dx, dy = ux-sx, uy-sy; rr = np.hypot(dx, dy); ang = np.arctan2(dy, dx)
gr = np.random.default_rng(21).standard_normal((H, W)).astype(f32); fine = blur(gr, .75); fine /= fine.std(); clump = noise(2.2, 22); big = noise(13, 23)
edge = sr + .30*big + .14*clump + .10*fine
disc = step(.12, -.12, rr-edge)
fall = (fine + .9*clump > 2.0 + .62*np.clip(rr-sr, 0, 9)).astype(f32)*(rr < sr+7)*(rr > sr-1); fall = np.clip(blur(fall, .55)*1.5, 0, 1)
ht = .035*fine + .05*clump + .10*big + 1.3*step(0, 1.5, edge-rr)*.35 - .30*np.exp(-((rr-sr*.80)/.42)**2)   # a ring pressed by the stamp
ky, kx = np.gradient(blur(ht, .6)*U*.55); kl = -(kx*.62+ky*.78)
kum = np.array([176, 20, 16], f32)*(1 + .9*np.clip(kl, -.8, .9) + .05*big - .12*np.exp(-((rr-sr*.80)/.5)**2))[..., None] + np.clip(kl, 0, 1)[..., None]*np.array([40, 22, 14], f32)
ds = np.roll(blur(disc, 3.5), (round(4*S), round(3*S)), (0, 1)); rgb *= (1-.34*ds*(1-disc))[..., None]
ka = np.maximum(disc, fall*.9); rgb += (kum-rgb)*ka[..., None]
# rice grains stuck on the seal
for gx, gyv, a, L in ((-9.6, 7.4, .5, 1.5), (-7.5, 9.6, -.5, 1.45), (-10.9, 5.0, 1.5, 1.35), (-5.0, 11.2, .15, 1.5), (-13.3, 9.3, .9, 1.45), (10.6, -6.4, -.9, 1.4), (11.9, -8.9, .3, 1.35), (-8.9, 13.2, -.25, 1.4)):
    X0, Y0 = dx-gx, dy-gyv; c, s = np.cos(a), np.sin(a); p = (X0*c+Y0*s)/L; q = (-X0*s+Y0*c)/(L*.36)*(1+.16*p)
    rho = p*p*(1+.15*np.clip(p, -1, 1)) + q*q; g = step(1.06, .94, rho); z = np.sqrt(np.clip(1-rho, 0, 1))
    shd = np.exp(-(((X0-.28)*c+(Y0-.36)*s)/L)**2*1.1 - ((-(X0-.28)*s+(Y0-.36)*c)/(L*.42))**2*1.1)
    rgb *= (1-.55*shd*(1-g))[..., None]
    nx, ny = p*c-q*s, p*s+q*c; l = np.clip(-.5*nx-.62*ny+.62*z, 0, 1.2)
    grain = np.array([250, 240, 216], f32)*(.50+.56*l + .03*np.sin(q*5))[..., None] + (np.clip(l-.86, 0, 1)*90)[..., None] - (1-z)[..., None]*np.array([0, 22, 30], f32)
    rgb += (grain-rgb)*g[..., None]

vig = 1 - .15*step(.62, 1.12, np.hypot((ux-46)/62, (uy-92)/118)); rgb *= vig[..., None]
img = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
if len(sys.argv) > 2: img.save(sys.argv[2])
else:
    out = Path(__file__).resolve().parents[3]/"public/templates/ecard/ec-sonal/card.webp"; out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, quality=78, method=6); print(out, out.stat().st_size//1024, "KB")
