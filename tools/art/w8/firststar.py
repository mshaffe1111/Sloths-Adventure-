#!/usr/bin/env python3
"""THE NIGHT BEFORE ITS FIRST STAR (8-1's end; ENG-W5T, 12-24): World 8's own night, its stars and its moon painted over with the sky round them, so the star that comes out there is the first light and the only one. Nothing bought.
   python3 tools/art/w8/firststar.py <out dir>      reads src/assets/backdrops/w8night-far.webp, writes w8first-far.webp and -sky.webp; its trees and near strip are w8night's (paintedBackdrops.ts TREES_OF)
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
D, out = 'src/assets/backdrops/', sys.argv[1]
def pil(m): return Image.fromarray((m * 255).astype('uint8'))
def grow(m, n): return np.array(pil(m).filter(ImageFilter.MaxFilter(n))) > 127
def small(m, most):
    """only what stands by itself and is no bigger than a star"""
    h, w = m.shape; seen = np.zeros_like(m); keep = np.zeros_like(m)
    for y0, x0 in zip(*np.nonzero(m)):
        if seen[y0, x0]: continue
        seen[y0, x0] = True; stack, blob = [(y0, x0)], []
        while stack:
            y, x = stack.pop(); blob.append((y, x))
            for v, u in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1), (y - 1, x - 1), (y + 1, x + 1), (y - 1, x + 1), (y + 1, x - 1)):
                if 0 <= v < h and 0 <= u < w and m[v, u] and not seen[v, u]: seen[v, u] = True; stack.append((v, u))
        q = np.array(blob)
        if np.ptp(q[:, 0]) <= most and np.ptp(q[:, 1]) <= most: keep[q[:, 0], q[:, 1]] = True
    return keep
def blank(rgb, thr, alone):
    im = Image.fromarray(rgb); w, h = im.size; a = np.array(im).astype(float)
    b = np.array(im.resize((w // 5, h // 5), Image.BOX).filter(ImageFilter.MedianFilter(21)).filter(ImageFilter.GaussianBlur(2)).resize((w, h), Image.BICUBIC)).astype(float)
    # (a star and its glow are warm: they stand out in red far more than in blue; a cloud's edge and a leaf's do so in both)
    m = ((a[..., 0] - b[..., 0]) > thr) & ((a[..., 0] - b[..., 0]) > 0.9 * (a[..., 2] - b[..., 2]))
    # (among trees, clouds and a moon: small things by themselves, on open sky)
    if alone: m = small(m & (b[..., 2] > b[..., 0] + 62) & (b[..., 0] < 56) & (b[..., 2] > 96) & (a[..., 0] > 62), 62)
    # (round a star only sky is painted, never the leaf, the vine or the cloud beside it)
    sky = (a[..., 2] > a[..., 0] + 58) & (a[..., 0] < 66) & (a[..., 2] > 84); near = grow(~sky & ~grow(m, 7), 3)
    m = grow(m, 29) & ~near if alone else grow(m, 19)
    if alone: # (a few that stand in the leaves or are only a breath of light, by hand)
        yy, xx = np.mgrid[:h, :w]
        for x, y, n in ((2165, 70, 10), (560, 192, 10), (1829, 84, 20), (1951, 116, 20), (1088, 342, 12), (997, 293, 14), (785, 134, 16), (543, 384, 12), (1412, 130, 14)): m |= (xx - x) ** 2 + (yy - y) ** 2 < n * n
    fill, wgt, acc, got = a * ~m[..., None], (~m).astype(float), np.zeros_like(a), np.zeros((h, w))
    for r in (4, 9, 19, 39):
        f = np.stack([np.array(Image.fromarray(fill[..., c].astype('uint8')).filter(ImageFilter.BoxBlur(r))).astype(float) for c in range(3)], 2); g = np.array(pil(wgt).filter(ImageFilter.BoxBlur(r))).astype(float) / 255
        ok = (got == 0) & (g > 0.25); acc[ok] = f[ok] / g[ok][:, None]; got[ok] = 1
    acc[got == 0] = b[got == 0]; mix = np.where(m[..., None], acc, a); mix = np.stack([np.array(Image.fromarray(np.clip(mix[..., c], 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(3))).astype(float) for c in range(3)], 2)
    soft = np.array(pil(m).filter(ImageFilter.GaussianBlur(2))).astype(float)[..., None] / 255; return np.clip(a * (1 - soft) + mix * soft, 0, 255).astype('uint8'), m
def moonless(rgb):
    """the moon goes too, or it is the first light in the sky: the sky beside it, row by row, stands where it stood; the glow it threw round itself is taken off; and the clouds, which had their light from it, are dimmer"""
    a = rgb.astype(float); h, w = a.shape[:2]; cx, cy, R = 1876, 347, 152; yy, xx = np.mgrid[:h, :w]; d = np.hypot(xx - cx, yy - cy)
    row = np.median(a[:, 1400:1500], axis=1); n = 700; ys = np.arange(n); fit = np.stack([np.polyval(np.polyfit(ys[40:560], row[40:560, c], 3), np.minimum(np.arange(h), 560)) for c in range(3)], 1); base = np.repeat(fit[:, None, :], w, 1)
    # (how much lighter than its row the sky is, by how far it is from the moon: left of it and over it is open sky)
    ring, glow = (xx < cx) & (yy < cy + 60) & (yy > 60), np.zeros((520, 3))
    for k in range(R, 520, 6):
        q = ring & (d >= k) & (d < k + 6) & (a[..., 2] > a[..., 0] + 58) & (a[..., 0] < 66); glow[k:k + 6] = np.clip(np.median((a - base)[q], axis=0), 0, None) if q.sum() > 40 else 0
    glow[:R] = glow[R]; glow = np.stack([np.convolve(np.pad(glow[:, c], 15, 'edge'), np.ones(31) / 31, 'valid') for c in range(3)], 1); glow *= np.clip((500 - np.arange(520)) / 120, 0, 1)[:, None]
    leafy = grow((a[..., 2] < 84) & (d > R), 5); lit = np.where(leafy, 0.3, 1)[..., None]
    b = a - glow[np.minimum(d, 519).astype(int)] * lit
    # (the place itself: what the sky round it is now, spread in from its rim, along each line and up and down)
    y0, y1 = cy - R - 40, cy + R + 40; hole = np.clip((R + 26 - d) / 24, 0, 1)[..., None]
    L, Rr = b[y0:y1, cx - R - 60:cx - R - 28].mean(1), b[y0:y1, cx + R + 28:cx + R + 60].mean(1); sm = lambda q: np.stack([np.convolve(np.pad(q[:, c], 25, 'edge'), np.ones(51) / 51, 'valid') for c in range(3)], 1); L, Rr = sm(L), sm(Rr)
    t = np.clip((xx[y0:y1] - (cx - R - 44)) / (2 * R + 88.0), 0, 1)[..., None]; plate = b.copy(); plate[y0:y1] = L[:, None] * (1 - t) + Rr[:, None] * t
    b = b * (1 - hole) + plate * hole
    # (a little of the painting's own grain, so the place is not a flat disc)
    grain = np.roll(a - np.stack([np.array(Image.fromarray(a[..., c].astype('uint8')).filter(ImageFilter.GaussianBlur(3))).astype(float) for c in range(3)], 2), 420, axis=1); b += np.clip(grain, -3, 3) * hole
    cloud = np.clip((b[..., 0] - 48) / 30, 0, 1) * (b[..., 2] > b[..., 0] + 48) * np.clip((1000 - yy) / 200, 0, 1); cloud = np.array(pil(cloud).filter(ImageFilter.GaussianBlur(1.5))).astype(float)[..., None] / 255
    # (and its path on the water)
    path = np.exp(-((xx - 1840) / 95.0) ** 2 - ((yy - 1030) / 110.0) ** 2) * (yy > 925); calm = np.array(Image.fromarray(b.clip(0, 255).astype('uint8')).resize((w // 8, h // 8), Image.BOX).filter(ImageFilter.MedianFilter(9)).resize((w, h), Image.BICUBIC)).astype(float); b = b + (np.minimum(b, calm) - b) * np.clip(path * 1.3, 0, 0.9)[..., None]
    return np.clip(b * (1 - cloud) + (base + (b - base) * 0.62) * cloud, 0, 255).astype('uint8')
def above(far, H=513, lap=65):
    """what is over the far strip, held upright: the old one was a band nearly black with a straight edge (the lead, 12-25). Its open sky goes on up, a little deeper; and over its branches the leaves close, clump over
    clump of its own. Its last `lap` rows lie over the strip's own first ones: the sky fades into it, the leaves hang down over it"""
    a = far.astype(float); w = a.shape[1]; top = H - lap; rng = np.random.RandomState(12); soft = lambda m, r: np.array(pil(np.clip(m, 0, 1)).filter(ImageFilter.GaussianBlur(r))).astype(float) / 255
    open_ = a[:60, 700:1000].mean((0, 1)); step = np.polyfit(np.arange(300), a[:300, 700:1000].mean(1), 1)[0]; k = np.arange(top)[::-1, None]
    sky = np.repeat(np.clip(open_ - step * np.minimum(k, 220 + (k - 220) * 0.3), 6, 255)[:, None], w, 1) + rng.normal(0, 0.8, (top, w, 1))
    o = np.concatenate([sky, a[:lap]]); al = np.concatenate([np.ones(top), 0.5 + 0.5 * np.cos(np.pi * (np.arange(lap) + 0.5) / lap)])[:, None].repeat(w, 1)
    def clump(x0, x1, h, own):
        """leaves only, cut out of the painting and closed: over its flat top it goes on mirrored, its inner end (the `own` one, 0 left, 1 right, is the painting's) is round and scalloped, and all of it has the painting's dark line round it"""
        up = 84; b = np.concatenate([a[:up, x0:x1][::-1], a[:h, x0:x1]]); n, H1 = x1 - x0, h + up; yy, xx = np.mgrid[:H1, :n]; e = (n - 1 - xx) if own == 0 else xx; v = np.abs((yy - H1 * 0.5) / (H1 * 0.5))
        m = (b[..., 2] - b[..., 1] < 50) & (e > 96 * v ** 2.2 + 10 * np.abs(np.sin(yy / 13.0))) & (yy > 40 * (np.clip(1 - e / 200, 0, 1)) + 7 * np.abs(np.sin(xx / 14.0)))
        m = np.array(pil(m.astype(float)).filter(ImageFilter.MedianFilter(5))) > 127; core = ~grow(~m, 5); c = soft(core.astype(float), 0.9)[..., None]; m = soft(m.astype(float), 0.7); return np.dstack([b * c + b * 0.38 * (1 - c), m[..., None] * 255])
    kinds = [clump(1080, 1500, 236, 0), clump(330, 612, 232, 1)]; wood = np.array([14, 32, 44.]); d = (np.arange(w) - 1092) % w
    inner = np.clip(np.minimum(d - 110, 596 + w - 1092 - 110 - d) / 12, 0, 1)[None, :, None] * (np.arange(H)[:, None, None] < top + 4); o = o * (1 - inner) + wood * inner; al = np.maximum(al, inner[..., 0]) # (dark between them)
    # (the strip's own leaves beside the opening first: closed over its flat edge)
    for x0, x1 in ((330, 612), (1078, 1400)): m = soft((a[:106, x0:x1, 2] - a[:106, x0:x1, 1] < 50).astype(float), 0.7)[::-1, :, None]; at = (slice(top - 106, top), slice(x0, x1)); o[at] = o[at] * (1 - m) + a[:106, x0:x1][::-1] * m
    for j in range(8): # (from the lowest up: a clump's round top lies under the ones over it)
        L, R = 560 + 20 * j, 1130 - 18 * j; x = R + rng.uniform(-14, 14); foot = top + (62 if not j else 40 - 58 * j); first = True
        while True:
            kind = rng.randint(2); c = Image.fromarray(kinds[kind].clip(0, 255).astype('uint8'), 'RGBA'); z = rng.uniform(0.8, 1.08); ends = x >= L + w - c.width * z - 12; c = c.resize((int(c.width * z), int(c.height * z)), Image.LANCZOS); c = c.transpose(Image.FLIP_LEFT_RIGHT) if (kind == 1 if first else kind == 0 if ends else rng.rand() < 0.5) else c; first = False; c = np.array(c).astype(float); n = c.shape[1]
            end = L + w; x = min(x, end - n + rng.uniform(-10, 10)); at = np.arange(int(x), int(x) + n) % w; y0 = int(foot + (rng.uniform(-24, 2) if not j else rng.uniform(-34, 10)) - c.shape[0]); lo, hi = max(0, y0), min(H, y0 + c.shape[0])
            if hi > lo: q = c[lo - y0:hi - y0]; m = q[..., 3:] / 255; o[lo:hi, at] = o[lo:hi, at] * (1 - m) + q[..., :3] * rng.uniform(0.78, 1.0) * m; al[lo:hi, at] = np.maximum(al[lo:hi, at], m[..., 0])
            if x >= end - n - 12: break
            x += n * (rng.uniform(0.28, 0.4) if not j else rng.uniform(0.4, 0.6))
    return np.dstack([o, al * 255]).clip(0, 255).astype('uint8')
im = Image.open(f'{D}w8night-far.webp'); a = np.array(im.convert('RGB')); r, m = blank(a, 14, True); r = moonless(r)
# (turned by 35 of 100 of its width: it runs on into itself, and so its wide open sky hangs over the end of 8-1, where the star comes)
r = np.roll(r, -int(0.35 * r.shape[1]), axis=1)
for part, o, q in (('far', Image.fromarray(r), 88), ('sky', Image.fromarray(above(r)), 88)): o.save(f'{out}/w8first-{part}.webp', quality=q, method=6); print(part, o.size, o.mode, round(100 * m.mean(), 2), '% painted over')
