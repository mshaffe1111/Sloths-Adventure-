#!/usr/bin/env python3
"""ART-W6, Wed 12-23: real holy figures out of World 7's painted backdrops (the lead's order). $0, no Hugging Face: old stonework in each strip's own colours and
line where a figure stood, and the strip's own roots, vines and leaves over it. python3 reference/art/w7-covers/cover.py <out dir> [strip ...]   (repo root)
Every strip keeps its size and its two ends untouched, so its seam is the old one."""
import os, sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
BD = os.environ.get('BD', 'src/assets/backdrops/'); SS = 3

def hx(s): return tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
def mask(size, poly, soft=0):
    """a polygon with smooth edges (drawn at 4 times and shrunk)"""
    xs, ys = [q[0] for q in poly], [q[1] for q in poly]; x0, y0, x1, y1 = int(min(xs)) - 2, int(min(ys)) - 2, int(max(xs)) + 3, int(max(ys)) + 3
    s = Image.new('L', ((x1 - x0) * 4, (y1 - y0) * 4)); ImageDraw.Draw(s).polygon([((x - x0) * 4, (y - y0) * 4) for x, y in poly], fill=255); m = Image.new('L', size); m.paste(s.resize((x1 - x0, y1 - y0), Image.LANCZOS), (x0, y0)); return m.filter(ImageFilter.GaussianBlur(soft)) if soft else m
def pen(im, pts, ink, w):
    """an ink line with smooth edges, round at its ends"""
    xs, ys = [q[0] for q in pts], [q[1] for q in pts]; x0, y0, x1, y1 = int(min(xs) - w) - 2, int(min(ys) - w) - 2, int(max(xs) + w) + 3, int(max(ys) + w) + 3
    c = Image.new('RGBA', ((x1 - x0) * 4, (y1 - y0) * 4), hx(ink) + (0,)); d = ImageDraw.Draw(c); L = [((x - x0) * 4, (y - y0) * 4) for x, y in pts]; d.line(L, fill=hx(ink) + (255,), width=round(w * 4), joint='curve')
    for x, y in (L[0], L[-1]): r = w * 2; d.ellipse((x - r, y - r, x + r, y + r), fill=hx(ink) + (255,))
    l = Image.new('RGBA', im.size); l.paste(c.resize((x1 - x0, y1 - y0), Image.LANCZOS), (x0, y0)); im.alpha_composite(l); return im
def wob(p, q, rnd, amp, n=None):
    """a hand-drawn line from p to q"""
    L = math.dist(p, q); n = n or max(2, int(L / 22)); nx, ny = -(q[1] - p[1]) / max(L, 1), (q[0] - p[0]) / max(L, 1); o = []
    for i in range(n + 1):
        t = i / n; d = 0 if i in (0, n) else rnd.uniform(-amp, amp); o.append((p[0] + (q[0] - p[0]) * t + nx * d, p[1] + (q[1] - p[1]) * t + ny * d))
    return o

def tones(im, box, k=1.0):
    """the stone's own colours there, by quarters: the middle of the paint, its lines left out"""
    a = np.asarray(im.crop(box)).astype(float); h, w = a.shape[:2]; o = []
    for y in (0, 1):
        for x in (0, 1):
            q = a[y * h // 2:(y + 1) * h // 2, x * w // 2:(x + 1) * w // 2].reshape(-1, 4); q = q[q[:, 3] > 230][:, :3]; Y = q.sum(1); q = q[(Y > np.percentile(Y, 45)) & (Y < np.percentile(Y, 85))]; o.append('#%02x%02x%02x' % tuple(int(v) for v in np.clip(q.mean(0) * k, 0, 255)))
    return o
def stones(im, quad, rows, tones, seed=1, ink='#0a0b0f', lw=5, inner=3, across=(1, 3), moss=None, edge=None, cracks=.45, keep=None, tilt=0, rough=5):
    """old masonry inside a four-cornered shape (tl, tr, br, bl), stood where the figure was. tones: (upper left, upper right, lower left, lower right)
    keep: a polygon it stays inside of (a frame that stands). edge: the outer line drawn, or not"""
    W, H = im.size; rnd = np.random.RandomState(seed); lay = Image.new('RGBA', (W * 1, H * 1)); x0, x1 = int(min(p[0] for p in quad)) - 14, int(max(p[0] for p in quad)) + 14; y0, y1 = int(min(p[1] for p in quad)) - 14, int(max(p[1] for p in quad)) + 14
    w, h = x1 - x0, y1 - y0; c = Image.new('RGBA', (w * SS, h * SS)); d = ImageDraw.Draw(c); tl, tr, br, bl = quad; T = [np.array(hx(t), float) for t in tones]
    def at(u, v): a = (tl[0] + (tr[0] - tl[0]) * u, tl[1] + (tr[1] - tl[1]) * u); b = (bl[0] + (br[0] - bl[0]) * u, bl[1] + (br[1] - bl[1]) * u); return (a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v)
    def S(pts): return [((x - x0) * SS, (y - y0) * SS) for x, y in pts]
    def tone(u, v): return (T[0] * (1 - u) + T[1] * u) * (1 - v) + (T[2] * (1 - u) + T[3] * u) * v
    vs = np.cumsum(np.r_[0, rnd.uniform(.8, 1.25, rows)]); vs /= vs[-1]; line = []; hw = {}
    for i in range(1, rows): hw[i] = [at(u, vs[i] + (rnd.uniform(-.012, .012) if 0 < u < 1 else 0)) for u in np.linspace(0, 1, 9)]
    hw[0], hw[rows] = [at(u, 0) for u in np.linspace(0, 1, 9)], [at(u, 1) for u in np.linspace(0, 1, 9)]
    def on(i, u): k = min(7, int(u * 8)); f = u * 8 - k; a, b = hw[i][k], hw[i][k + 1]; return (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
    last = []
    for i in range(rows):
        n = rnd.randint(across[0], across[1] + 1); us = np.cumsum(np.r_[0, rnd.uniform(.7, 1.4, n)]); us /= us[-1]
        for k in range(1, n):  # no joint stands over a joint
            for q in last:
                if abs(us[k] - q) < .1: us[k] = min(.85, max(.15, q + .16))
        last = list(us[1:-1])
        for k in range(n):
            a, b = us[k], us[k + 1]; top = [on(i, a + (b - a) * t) for t in np.linspace(0, 1, 6)]; bot = [on(i + 1, a + (b - a) * t) for t in np.linspace(1, 0, 6)]
            col = tone((a + b) / 2, (vs[i] + vs[i + 1]) / 2) * rnd.uniform(.90, 1.10); pts = S(top + bot); d.polygon(pts, fill=tuple(int(v) for v in np.clip(col, 0, 255)) + (255,))
            # a worn face: a lighter upper edge, a darker foot, two soft flats
            lo, hi = tuple(int(v) for v in np.clip(col * .80, 0, 255)), tuple(int(v) for v in np.clip(col * 1.16 + 5, 0, 255)); hgt = (bot[0][1] - top[0][1])
            d.polygon(S([on(i + 1, a + (b - a) * t) for t in (0, .35, .7, 1)] + [(p[0], p[1] - hgt * rnd.uniform(.14, .30)) for p in [on(i + 1, a + (b - a) * t) for t in (1, .6, .3, 0)]]), fill=lo + (255,))
            e = S([(x, y + inner * 1.2) for x, y in top]); d.line(e, fill=hi + (255,), width=int(inner * 1.1 * SS))
            if rnd.rand() < cracks:
                u = a + (b - a) * rnd.uniform(.25, .75); p = on(i, u); q = (p[0] + rnd.uniform(-.25, .25) * hgt, p[1] + hgt * rnd.uniform(.35, .75)); cr = wob(p, q, rnd, 6, 4); line.append((cr, inner * .75)); m = cr[2]; line.append((wob(m, (m[0] + rnd.uniform(-.3, .3) * hgt, m[1] + hgt * .16), rnd, 3, 2), inner * .55))
            if k: line.append((wob(on(i, a), on(i + 1, a), rnd, 2.5), inner * 1.15))
        if i: line.append(([(x, y) for x, y in hw[i]], inner * 1.3))
    for p, q in line: d.line(S(p), fill=hx(ink) + (255,), width=max(1, int(q * SS)), joint='curve')
    out = wob(tl, tr, rnd, rough) + wob(tr, br, rnd, rough) + wob(br, bl, rnd, rough) + wob(bl, tl, rnd, rough); sm = Image.new('L', c.size); ImageDraw.Draw(sm).polygon(S(out), fill=255)
    c.putalpha(Image.fromarray(np.minimum(np.asarray(sm), np.asarray(c.getchannel('A').filter(ImageFilter.MaxFilter(3)))))) if False else None
    base = Image.new('RGBA', c.size, tuple(int(v) for v in tone(.5, .5)) + (255,)); base.alpha_composite(c); base.putalpha(sm)
    if edge is not False: ImageDraw.Draw(base).line(S(out + out[:1]), fill=hx(ink) + (255,), width=int(lw * SS), joint='curve')
    if moss:
        md = ImageDraw.Draw(base); mc, ml = hx(moss[0]), hx(moss[1])
        for i, u, r in moss[2]:
            p = on(i, u); pts = []; r2 = r * rnd.uniform(1.6, 2.2)
            for k in range(13): t = k / 12; pts.append((p[0] - r2 + 2 * r2 * t, p[1] - r * .45 * math.sin(math.pi * t) - rnd.uniform(0, 2)))
            for k in range(13): t = 1 - k / 12; pts.append((p[0] - r2 + 2 * r2 * t, p[1] + r * (.25 + .75 * abs(math.sin(k * 1.35 + i))) * math.sin(math.pi * min(1, max(0, t)))))
            md.polygon(S(pts), fill=mc + (255,)); md.line(S([(x, y + inner) for x, y in pts[2:11]]), fill=ml + (255,), width=int(inner * SS)); md.line(S(pts + pts[:1]), fill=hx(ink) + (255,), width=int(inner * SS), joint='curve')
    lay.paste(base.resize((w, h), Image.LANCZOS), (x0, y0))
    if keep: lay.putalpha(Image.fromarray(np.minimum(np.asarray(lay.getchannel('A')), np.asarray(mask(im.size, keep)))))
    im.alpha_composite(lay); return im

def spline(P, n=60):
    P = [np.array(p, float) for p in P]; Q = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; o = []
    for i in range(1, len(Q) - 2):
        for t in np.linspace(0, 1, n // (len(P) - 1), endpoint=False):
            a, b, c, d = Q[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o + [P[-1]])
def roots(im, strands, ink='#0a0c0b', lw=4.5, seed=3, keep=None):
    """grown roots, back to front: each ((points), (widths along it), colour): one body, a dark side, a lit edge, long bark lines"""
    W, H = im.size; X = np.concatenate([np.array(s[0]) for s in strands]); m = 110; x0, y0 = int(max(0, X[:, 0].min() - m)), int(max(0, X[:, 1].min() - m)); x1, y1 = int(min(W, X[:, 0].max() + m)), int(min(H, X[:, 1].max() + m))
    c = Image.new('RGBA', ((x1 - x0) * SS, (y1 - y0) * SS)); rnd = np.random.RandomState(seed); S = lambda A: [((x - x0) * SS, (y - y0) * SS) for x, y in A]
    for pts, wid, col in strands:
        L = spline(pts); n = len(L); g = np.gradient(L, axis=0); N = np.stack([-g[:, 1], g[:, 0]], 1) / np.linalg.norm(g, axis=1)[:, None]; u = np.linspace(0, 1, n); w = np.interp(u, np.linspace(0, 1, len(wid)), wid) / 2; w = w * (1 + .05 * np.sin(u * 17 + rnd.uniform(0, 6)))
        off = lambda k: L + N * (w * k)[:, None]
        band = lambda a, b, cc: ImageDraw.Draw(c).polygon(S(np.concatenate([off(a), off(b)[::-1]])), fill=tuple(int(v) for v in np.clip(cc, 0, 255)) + (255,)); C = np.array(hx(col), float)
        band(-1, 1, C); band(-1, -.45, C * .72); band(.45, .82, C * 1.16 + 4)
        d = ImageDraw.Draw(c)
        for k in rnd.uniform(-.6, .7, max(1, int(max(wid) / 24))):
            i0 = rnd.randint(0, n // 2); i1 = min(n - 1, i0 + rnd.randint(n // 5, n // 2 + 2)); d.line(S(off(k)[i0:i1]), fill=hx(ink) + (255,), width=int(2.2 * SS), joint='curve')
        for k in (-1, 1): d.line(S(off(k)), fill=hx(ink) + (255,), width=int(lw * SS), joint='curve')
    c = c.resize((x1 - x0, y1 - y0), Image.LANCZOS); l = Image.new('RGBA', im.size); l.paste(c, (x0, y0))
    if keep: l.putalpha(Image.fromarray(np.minimum(np.asarray(l.getchannel('A')), np.asarray(mask(im.size, keep)))))
    im.alpha_composite(l); return im
def closesky(im, box, take):
    """what stood before the sky is gone: each row carried on from the clear columns `take` beside it"""
    a = np.asarray(im).astype(float); x0, y0, x1, y1 = box; s = a[y0:y1, take[0]:take[1], :3].mean(1); s = np.stack([np.convolve(np.pad(s[:, k], 4, 'edge'), np.ones(9) / 9, 'valid') for k in range(3)], 1)
    k = np.clip((x1 - np.arange(x0, x1)) / 14, 0, 1)[None, :, None]; a[y0:y1, x0:x1, :3] = a[y0:y1, x0:x1, :3] * (1 - k) + s[:, None] * k; return Image.fromarray(a.astype('uint8'))

def like(p, ref, box):
    """a piece from a sister strip in this strip's own colours (mean and spread of the solid paint in `box`)"""
    import cv2
    a = np.asarray(p); r = np.asarray(ref.crop(box)); f = lambda q: cv2.cvtColor(q[..., :3].astype(np.float32) / 255, cv2.COLOR_RGB2LAB); A, R = f(a), f(r); m, n = a[..., 3] > 200, r[..., 3] > 200
    B = (A - A[m].mean(0)) * np.clip(R[n].std(0) / (A[m].std(0) + 1e-3), .6, 1.5) + R[n].mean(0); return Image.fromarray(np.dstack([np.clip(cv2.cvtColor(B.astype(np.float32), cv2.COLOR_LAB2RGB), 0, 1) * 255, a[..., 3]]).astype('uint8'))

def piece(src, box, poly=None, dark=None, flip=False, scale=1, turn=0, bright=1.0, squeeze=1):
    """a piece of a painting: by its outline (poly, in the box) and, for vines and roots against a sky, by its own darkness (dark: lo, hi)"""
    a = src.crop(box); 
    al = np.asarray(a.getchannel('A'), float) / 255
    if poly: al = al * np.asarray(mask(a.size, poly), float) / 255
    if dark: Y = np.asarray(a.convert('RGB').convert('L'), float); t = np.clip((dark[1] - Y) / (dark[1] - dark[0]), 0, 1); al = al * t
    r = np.asarray(a.convert('RGB'), float) * bright; a = Image.fromarray(np.dstack([np.clip(r, 0, 255), al * 255]).astype('uint8'))
    if flip: a = a.transpose(Image.FLIP_LEFT_RIGHT)
    a = a.resize((max(1, round(a.width * scale * squeeze)), max(1, round(a.height * scale))), Image.LANCZOS)
    return a.rotate(turn, Image.BICUBIC, expand=True) if turn else a
def lay(im, p, x, y, inside=None):
    b = Image.new('RGBA', im.size); b.paste(p, (int(x), int(y)))
    if inside: b.putalpha(Image.fromarray(np.minimum(np.asarray(b.getchannel('A')), np.asarray(mask(im.size, inside)))))
    im.alpha_composite(b); return im
def bank(im, src, poly, box, line=None, ink='#0a0c0c', lw=4, seed=2):
    """a low bank: the strip's own paint from `box`, laid and mirrored over to fill `poly`, a hand-drawn line on its top"""
    p = src.crop(box); w, h = p.size; xs, ys = [q[0] for q in poly], [q[1] for q in poly]; x0, y0, x1, y1 = int(min(xs)), int(min(ys)), int(max(xs)) + 1, int(max(ys)) + 1; T = Image.new('RGBA', im.size)
    for j, y in enumerate(range(y0, y1, h)):
        for i, x in enumerate(range(x0, x1, w)): q = p.transpose(Image.FLIP_LEFT_RIGHT) if i % 2 else p; T.paste(q.transpose(Image.FLIP_TOP_BOTTOM) if j % 2 else q, (x, y))
    T.putalpha(mask(im.size, poly)); im.alpha_composite(T)
    if line: rnd = np.random.RandomState(seed); L = sum([wob(a, b, rnd, 4, max(2, int(math.dist(a, b) / 14))) for a, b in zip(line, line[1:])], []); ImageDraw.Draw(im).line(L, fill=hx(ink) + (255,), width=lw, joint='curve')
    return im
def rub(im, poly, soft=1):
    """out of a see-through strip altogether"""
    a = np.asarray(im).copy(); a[..., 3] = (a[..., 3] * (1 - np.asarray(mask(im.size, poly, soft), float) / 255)).astype('uint8'); return Image.fromarray(a)

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'strips.py')).read())
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n in sys.argv[2:] or STRIPS:
        im = Image.open(f'{BD}{n}.webp'); mode = im.mode; old = im.convert('RGBA'); new = STRIPS[n](old.copy()); assert new.size == old.size
        a, b = np.asarray(old), np.asarray(new); assert (a[:, :8] == b[:, :8]).all() and (a[:, -8:] == b[:, -8:]).all(), 'an end was touched'
        q = 90
        while True:
            (new if mode == 'RGBA' else new.convert('RGB')).save(f'{out}/{n}.webp', quality=q, method=5)
            if os.path.getsize(f'{out}/{n}.webp') <= max(250000, os.path.getsize(f'{BD}{n}.webp')) or q < 70: break
            q -= 3
        print(n, mode, new.size, q, os.path.getsize(f'{BD}{n}.webp'), '->', os.path.getsize(f'{out}/{n}.webp'))
