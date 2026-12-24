#!/usr/bin/env python3
"""World 6's gray trees END IN A SQUARE TOP where their painting stops, upright, against the sky strip over it (the lead, 12-23, on 6-2; ENG-W6A).
Cured in the SKY strip alone: its own flat-cut stubs of those trunks are painted out, the far strip's trunk shows through where the two overlap, and each
goes on up in its own bark, leaning as it leaned, thinner and thinner, to a point, the two great ones with a few bare twigs.
  python3 tools/art/w6/treetops.py w6 w6white w6ink w6gold [--look out.webp]     then: node tools/perf/stripink.mjs
Run on sky strips that have not been through it (git show c820d7ff4:src/assets/backdrops/<set>-sky.webp, or ART-W6's strips)."""
import sys, os, math
import numpy as np
from PIL import Image, ImageDraw
B = 'src/assets/backdrops/'
OVER = 0.05  # (scenery.ts SKY_OVERLAP)
STUB = 62    # how far over the seam the sky strips' own stubs reach (rows)
CUT = 12     # the far strip's row where what grows begins
W0 = 2640
# what runs off the top, on the gray set: from, to, how it leans going up (px a px), how far it goes on, twigs. The ink and the gold set are it mirrored
CUTS = [(68, 85, -0.42, 74, 0), (146, 166, -0.20, 92, 0), (335, 390, 0.02, 268, 1), (418, 444, 0.34, 30, 0), (2190, 2241, 0.17, 236, 1)]
MIRROR = {'w6ink', 'w6gold'}
# the painted outline's colour
INK = {'w6': (20, 26, 27), 'w6white': (142, 138, 108), 'w6ink': (22, 21, 20), 'w6gold': (56, 26, 60)}
TWIGS = [(0.16, 1, 118, 0.2), (0.38, -1, 92, 0.5), (0.52, 1, 50, 0.9), (0.74, -1, 44, 0.8)]

def cure(name):
    far = Image.open(f'{B}{name}-far.webp').convert('RGB'); sky = Image.open(f'{B}{name}-sky.webp').convert('RGBA')
    F = np.asarray(far).astype(float); K = np.asarray(sky).astype(float).copy(); W, H = sky.size; assert W == W0
    ov = round(far.height * OVER); top = H - ov; ink = np.array(INK[name], float); y0 = top - STUB
    # the stubs out: each row filled across from the sky on either side of them, as the two strips show it together (a stub beside another goes with it)
    C = K.copy(); al = K[top:, :, 3:4] / 255; C[top:, :, :3] = K[top:, :, :3] * al + F[:ov] * (1 - al)
    for a, b, lean in [(CUTS[0][0], CUTS[0][1], CUTS[0][2]), (CUTS[1][0], CUTS[1][1], CUTS[1][2]), (CUTS[2][0], CUTS[3][1] + 16, 0), (CUTS[4][0], CUTS[4][1], CUTS[4][2])]:
        if name in MIRROR: a, b, lean = W - b, W - a, -lean
        for y in range(y0, top + CUT):
            c = (a + b) / 2 + lean * (top + CUT - y); r = (b - a) / 2 + 15; x0, x1 = int(c - r), int(c + r)
            L_, R_ = (np.median(C[max(y0, y - 3):y + 4][:, np.arange(q, q + 14) % W, :3], axis=(0, 1)) for q in (x0 - 14, x1))
            x = np.arange(x0 - 8, x1 + 8); v = np.clip((x - x0) / (x1 - x0), 0, 1)[:, None]; v = v * v * (3 - 2 * v)
            k = np.clip(np.minimum(x - x0 + 8, x1 + 8 - x) / 14, 0, 1)[:, None] * min(1, (y - y0) / 14)
            fill = L_ * (1 - v) + R_ * v; at_ = x % W
            K[y, at_, :3] = C[y, at_, :3] * (1 - k) + fill * k; K[y, at_, 3] = 255
    A = np.zeros((H, W, 4)); twigs = []; X = np.arange(W)
    for a, b, lean, L, great in CUTS:
        if name in MIRROR: a, b, lean = W - b, W - a, -lean
        wide = b - a; mid = (a + b) / 2; d = 1 if lean > 0 else -1
        # the trunk through the sky lying over it
        for y in range(top + CUT, H): K[y, :, 3] *= 1 - np.clip((wide / 2 + 7 - np.abs(X - mid - lean * (top + CUT - y))) / 6, 0, 1)
        at = lambda t: mid + lean * t + d * 0.10 * t * t / L
        w_at = lambda u: wide * (1 - u) ** 0.66 * (1 - 0.10 * math.sin(u * 9 + a))
        for t in range(L):
            w = w_at(t / L); c = at(t); y = top + CUT - 1 - t
            if w < 0.8: break
            src = F[CUT + (t % 34 if (t // 34) % 2 == 0 else 33 - t % 34)]; x0, x1 = c - w / 2, c + w / 2
            for x in range(math.floor(x0), math.ceil(x1) + 1):
                cov = max(0, min(x + 1, x1) - max(x, x0))
                if cov <= 0: continue
                v = min(1, max(0, (x + .5 - x0) / w)); col = src[int(a + 2 + v * (wide - 4)) % W]
                if x + .5 - x0 < 2.4 or x1 - x - .5 < 2.4: col = np.minimum(col, ink)
                A[y, x % W] = (*col, 255 * min(1, cov))
        if great:
            body = F[CUT:CUT + 34, a + 6:b - 6].mean((0, 1))
            for u, s, ln, hook in TWIGS:
                s = s * d; twigs.append((at(u * L) + s * w_at(u) * 0.3, top + CUT - u * L, s, ln, 8.5 * (1 - u * 0.7), hook, body))
    SS = 2; T = Image.new('RGBA', (W * SS, H * SS)); g = ImageDraw.Draw(T)
    def stick(p, w0, col, more):
        for i in range(len(p) - 1):
            (x, y), (x2, y2) = p[i], p[i + 1]; m = max(1, int(math.hypot(x2 - x, y2 - y)))
            for j in range(m + 1):
                u = (i + j / m) / (len(p) - 1); r = (max(0.5, w0 * (1 - u)) / 2 + more) * SS; Q = (x + (x2 - x) * j / m) * SS; Y = (y + (y2 - y) * j / m) * SS
                for o in (-W * SS, 0, W * SS): g.ellipse([Q + o - r, Y - r, Q + o + r, Y + r], fill=tuple(int(v) for v in col) + (255,))
    for more in (1.3, 0):
        for x, y, s, ln, w0, hook, col in twigs:
            p = [(x + s * ln * u, y - ln * (0.34 * u + hook * 0.5 * u * u) + 3 * math.sin(u * 8 + ln)) for u in np.linspace(0, 1, 10)]
            q = [(p[4][0] + s * ln * 0.34 * u, p[4][1] + ln * (0.12 * u - 0.05 * u * u)) for u in np.linspace(0, 1, 5)]
            r = [(p[7][0] + s * ln * 0.10 * u, p[7][1] - ln * 0.26 * u) for u in np.linspace(0, 1, 4)]
            for pts, w in ((p, w0), (q, w0 * 0.45), (r, w0 * 0.3)): stick(pts, w, ink if more else col, more)
    T = np.asarray(T.resize((W, H), Image.LANCZOS)).astype(float)
    for lay in (T, A):
        al = lay[..., 3:4] / 255; K[..., :3] = K[..., :3] * (1 - al) + lay[..., :3] * al; K[..., 3:4] = np.maximum(K[..., 3:4], lay[..., 3:4])
    out = f'{B}{name}-sky.webp'; Image.fromarray(np.clip(K, 0, 255).astype('uint8'), 'RGBA').save(out, quality=92, method=6); print(name, os.path.getsize(out) // 1024, 'KB')
    c = Image.new('RGBA', (W, top + 400)); c.paste(far.convert('RGBA').crop((0, 0, W, 400)), (0, top)); c.alpha_composite(Image.open(out).convert('RGBA'), (0, 0)); return c.convert('RGB')
if __name__ == '__main__':
    look = sys.argv[sys.argv.index('--look') + 1] if '--look' in sys.argv else None
    pics = [cure(n) for n in sys.argv[1:] if n in INK]
    if look:
        w = 1500; pics = [p.resize((w, round(p.height * w / p.width))) for p in pics]; o = Image.new('RGB', (w, sum(p.height + 6 for p in pics)), 'white'); y = 0
        for p in pics: o.paste(p, (0, y)); y += p.height + 6
        o.save(look, quality=88)
