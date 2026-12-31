"""pelt.py (ART-W6, 12-31): fur as it is painted: tuft over tuft, each its own dark root, body and lit edge, on a form lit from above. $0, no painter. Built on sculpt.py (the World 7 stone's own tools)."""
import sys, os, math
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)) + '/../w7-paint']
import sculpt
from sculpt import *
S = sculpt.S
INK = (30, 25, 27); L = np.array((-.34, -.74, .58)); L = L / np.linalg.norm(L)
def oval(x, y, rx, ry, a=0., n=60, pw=1.):
    c, s = math.cos(a), math.sin(a); f = lambda v: math.copysign(abs(v) ** pw, v)
    return [[(x + f(math.cos(t)) * rx * c - f(math.sin(t)) * ry * s, y + f(math.cos(t)) * rx * s + f(math.sin(t)) * ry * c) for t in np.linspace(0, TAU, n, False)]]
def curve(p, n=10, closed=True):
    """a smooth line through the points (Catmull-Rom)"""
    p = np.array(p, float); N = len(p); out = []; g = (lambda i: p[i % N]) if closed else (lambda i: p[min(max(i, 0), N - 1)])
    for i in range(N if closed else N - 1):
        a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2)
        for t in np.arange(n) / n: out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: out.append(p[-1])
    return [np.array(out)]
def both(right): """the right half (from the top down), and its mirror"""; return curve(right + [(-x, y) for x, y in right[::-1] if abs(x) > .01])
def blur(m, r): return cv2.GaussianBlur(np.asarray(m, np.float32), (0, 0), max(.3, r * S))
def tone(o, h, base, amb=.36, dark=(.42, .40, .47), hi=1.62, cool=(6, 8, 14)):
    """a height as light: cool and deep under it, warm where the light falls"""
    h = blur(h, .8); nx, ny = -np.gradient(h, axis=1) * S, -np.gradient(h, axis=0) * S; d = (nx * L[0] + ny * L[1] + L[2]) / np.sqrt(nx * nx + ny * ny + 1); ao = np.clip((blur(h, 9) - h) / 10, 0, .5); q = np.clip(amb + d * .72 - ao, 0, 1.15)
    b = np.array(base, np.float32); lo = b * np.array(dark) + np.array(cool); up = np.clip(b * hi + 10, 0, 250); return np.where(q[..., None] < .62, lerp(lo, b, smooth(.02, .62, q)[..., None]), lerp(b, up, smooth(.62, 1.12, q)[..., None])).astype(np.float32), q
def poly(img, p, col): cv2.fillPoly(img, [np.round(p * 16).astype(np.int32)], col, cv2.LINE_AA, 4)
def tufts(o, col, m, flow, seed, n, long=11., wide=3.2, order=None, rough=.16, spread=.16, dark=.72, lite=1.2, over=0.):
    """`col` painted over with n tufts lying the way `flow(x, y)` says; those farther down it are laid first. Gives the picture and its edge (the mask with the tufts that stand over it)"""
    r = np.random.default_rng(seed); img = np.clip(col, 0, 255).astype(np.uint8).copy(); edge = (np.clip(m, 0, 1) * 255).astype(np.uint8); ys, xs = np.nonzero(m > .5)
    if not len(ys): return col, m
    k = r.integers(0, len(ys), n); x, y = xs[k] / S + o.x, ys[k] / S + o.y; q = (order or (lambda x, y: -y))(x, y); src = cv2.GaussianBlur(col.astype(np.float32), (0, 0), 1.2 * S); ins = nd.distance_transform_edt(m > .5) / S
    for i in np.argsort(q):
        a = flow(x[i], y[i]) + r.normal(0, spread); l = long * r.uniform(.6, 1.35); w = wide * r.uniform(.6, 1.3); e = np.array((math.cos(a), math.sin(a))); v = np.array((-e[1], e[0])); bend = r.normal(0, .18) * l; t = np.linspace(0, 1, 6)
        P = np.array((x[i] - o.x, y[i] - o.y)); mid = P + e * (t[:, None] * l) + v * (bend * t[:, None] ** 2); h = w * .5 * np.sin(np.pi * (.18 + .82 * t)) ** .8; h[-1] = 0; A, B = mid + v * h[:, None], mid - v * h[:, None]
        X, Y = min(o.W - 1, max(0, int((P[0] + e[0] * l * .4) * S))), min(o.H - 1, max(0, int((P[1] + e[1] * l * .4) * S))); c = src[Y, X] * r.uniform(1 - rough, 1 + rough)
        if ins[ys[k[i]], xs[k[i]]] < long * .8 and over <= 0 and m[min(o.H - 1, max(0, int(mid[-1][1] * S))), min(o.W - 1, max(0, int(mid[-1][0] * S)))] < .5: continue
        f = np.r_[A, B[::-1]] * S; dn = np.array((.5, .8)) * S * min(1, w / 3); poly(img, f + dn, tuple(float(u) for u in np.clip(c * dark, 0, 255))); poly(img, f, tuple(float(u) for u in np.clip(c, 0, 255))); g = np.r_[mid + v * (h * .75)[:, None] * (1 if (v @ L[:2]) > 0 else -1), (mid + v * (h * .2)[:, None] * (1 if (v @ L[:2]) > 0 else -1))[::-1]] * S; poly(img, g, tuple(float(u) for u in np.clip(c * lite + 5, 0, 255)))
        if over > 0 and ins[ys[k[i]], xs[k[i]]] < over: poly(edge, f, 255)
    return img.astype(np.float32), edge / 255.
def rim(o, m, w=3., seed=5, col=INK, a=.97, keep=1):
    """the ink line round it, a little uneven, thicker underneath"""
    m = np.asarray(m, np.float32); ins = nd.distance_transform_edt(m > .5) / S; out = nd.distance_transform_edt(m < .5) / S; q = np.where(m > .5, ins, -out); gy = cv2.Sobel(blur(m, 2), cv2.CV_32F, 0, 1); ww = w * (1 + .16 * o.noise(16, seed)) * (1 + .35 * np.clip(-gy / (np.abs(gy).max() + 1e-6) * 1.4, -.5, 1)); paint(o, smooth(-.8, -.15, q) * smooth(ww * .72 + .45, ww * .72 - .4, q) * keep, col, a)
def pelt(o, m, h, base, flow, seed, n, line=3., over=5., extra=None, locks=(), melt=None, **k):
    """a furred piece whole: form, light, tufts, ink"""
    c, q = tone(o, h, base)
    if extra is not None: c = extra(c, q)
    img, e = tufts(o, c, m, flow, seed, n, over=over, **k); e = np.maximum(m, e) if over > 0 else m.copy()
    for x, y, a, l in locks:  # (a lock that stands over the edge)
        t = np.linspace(0, 1, 9)[:, None]; e1 = np.array((math.cos(a), math.sin(a))); v = np.array((-e1[1], e1[0])); mid = np.array((x, y)) + e1 * l * t + v * l * .22 * t * t * (1 if a < 1.57 else -1); w = l * .3 * (1 - t) ** .8; e = np.maximum(e, o.mask([np.r_[mid + v * w, (mid - v * w)[::-1]]]))
    if locks: at = nd.distance_transform_edt(m < .97, return_distances=False, return_indices=True); c, img = c[at[0], at[1]] * 1., img[at[0], at[1]]
    if melt: e = e * smooth(melt[2] * .55, melt[2] * 1.3, np.hypot(o.gx - melt[0], o.gy - melt[1]))  # (here it grows out of what is behind it: no edge)
    o.over(lerp(c, img, .86), e)
    if line: rim(o, np.maximum(m, e) if melt else e, line, seed, keep=1 if melt is None else smooth(melt[2] * 1., melt[2] * 1.6, np.hypot(o.gx - melt[0], o.gy - melt[1])))
    return e
def line(o, d, w, col=INK, a=1., taper=True): paint(o, o.groove(d, w, taper=taper), col, a)
def fade(o, y0, y1, seed=3): o.a *= 1 - smooth(y0, y1, o.gy + o.noise(26, seed) * 5)
