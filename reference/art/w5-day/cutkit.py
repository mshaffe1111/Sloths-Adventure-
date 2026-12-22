"""ART-W5C's cutting tools, shared by both atlases (12-22). Pieces are RGBA images; sizes in game px (Pokey 89.1), SHIP sheet px per game px.
key            the plain background away, gaps in the key colour cut, ground shadow and white rim off, edge recoloured from inside
from_black     light painted on black -> see-through (steam, web, light pool)
fit / anchored scale a piece to its box; a pose keeps its idle's canvas, scale and feet
tile_x, tile_y cut a repeat along the cheapest path (no cross-fade, so nothing ghosts)
shorten        take rows out of the middle along a cheapest path (one table in three heights)
squash, breath bend the painted pixels (feet stay put)
flat_top       y of the flat standing top; report() writes rects and catalog rows"""
import json
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
SHIP, POKEY = 3, 89.1


def border(a):
    return np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0)


def key(im, dehalo=False, shadow=False, tol=60, pocket=22, keep=0.01, spill=2):
    a = np.asarray(im.convert('RGB')).astype(np.float32); bg = border(a)
    d = np.sqrt(((a - bg) ** 2).sum(2)); near = d < tol
    if shadow:
        un = a / np.maximum(np.linalg.norm(a, axis=2, keepdims=True), 1)
        near |= np.linalg.norm(un - bg / np.linalg.norm(bg), axis=2) < 0.05
    lab, _ = ndimage.label(near)
    fg = ~np.isin(lab, list(set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}))
    lp, n = ndimage.label((d < pocket) & fg)
    if n:
        z = ndimage.sum(np.ones_like(d), lp, range(1, n + 1)); fg &= ~np.isin(lp, [i + 1 for i, v in enumerate(z) if v > 0.0003 * d.size])
    l2, n = ndimage.label(fg)
    if n:
        z = ndimage.sum(fg, l2, range(1, n + 1)); fg = np.isin(l2, [i + 1 for i, v in enumerate(z) if v >= keep * z.max()])
    if dehalo:
        mn, mx = a.min(2), a.max(2)
        cand = (mn > 200) & (mx - mn < 40) & fg & ~ndimage.binary_erosion(fg, iterations=10); g = ~fg
        for _ in range(12):
            g = g | (ndimage.binary_dilation(g) & cand)
        fg &= ~g
    al = fg.astype(np.float32); rim = fg & ~ndimage.binary_erosion(fg, iterations=spill)
    al[rim] = np.minimum(al[rim], np.clip((d[rim] - 25) / 55, 0, 1))
    al = np.asarray(Image.fromarray((al * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))).astype(np.float32) / 255
    al = np.where(fg, al, 0); inner = ndimage.binary_erosion(fg, iterations=spill + 1); rgb = a.copy()
    if inner.any():
        ix = ndimage.distance_transform_edt(~inner, return_distances=False, return_indices=True)
        rgb = np.where((rim | ~fg)[..., None], a[ix[0], ix[1]], a)
    return Image.fromarray(np.dstack([rgb, al * 255]).round().astype(np.uint8), 'RGBA')


def from_black(im, floor=10, gain=1.0):
    a = np.asarray(im.convert('RGB')).astype(np.float32); al = np.clip((a.max(2) - floor) / (255 - floor) * gain, 0, 1)
    rgb = np.clip(a / np.maximum(al, 0.02)[..., None], 0, 255)
    return Image.fromarray(np.dstack([rgb, al * 255]).astype(np.uint8), 'RGBA')


def _up(im, w, h):  # resize with the colour weighted by its alpha, so no dark or key fringe comes in
    a = np.asarray(im).astype(np.float32); al = a[..., 3:] / 255
    p = [Image.fromarray(c).resize((w, h), Image.LANCZOS) for c in np.moveaxis(np.dstack([a[..., :3] * al, al * 255]), 2, 0)]
    p = np.dstack([np.asarray(c) for c in p]); al = np.clip(p[..., 3:], 0, 255)
    return Image.fromarray(np.dstack([np.clip(p[..., :3] / np.maximum(al / 255, 1 / 255), 0, 255), al]).round().astype(np.uint8), 'RGBA')


def fit(k, box, exact=False):
    k = k.crop(k.getbbox()); s = min(box[0] / k.width, box[1] / k.height)
    w, h = (box if exact else (k.width * s, k.height * s))
    return _up(k, max(1, round(w * SHIP)), max(1, round(h * SHIP)))


def anchored(idle, poses, box):
    """idle and poses share one canvas. Returns {name: (image, footX, footY)} in ship px: one scale (the idle's), feet = the idle's bottom middle."""
    b = idle.getbbox(); s = min(box[0] / (b[2] - b[0]), box[1] / (b[3] - b[1])) * SHIP; fx, fy = (b[0] + b[2]) / 2, b[3]; out = {}
    for n, p in poses.items():
        c = p.getbbox(); q = p.crop(c)
        out[n] = (_up(q, round(q.width * s), round(q.height * s)), round((fx - c[0]) * s, 1), round((fy - c[1]) * s, 1))
    return out


def _path(cost):  # cheapest top-to-bottom path, one column a row
    h, w = cost.shape; c = cost.copy()
    for y in range(1, h):
        p = np.pad(c[y - 1], 1, constant_values=np.inf); c[y] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
    x = [int(np.argmin(c[-1]))]
    for y in range(h - 2, -1, -1):
        lo = max(0, x[-1] - 1); x.append(lo + int(np.argmin(c[y, lo:x[-1] + 2])))
    return np.array(x[::-1])


def _join(L, R):  # two equal overlaps -> one, left pixels up to the path, right after it
    pre = lambda a: np.dstack([a[..., :3] * (a[..., 3:] / 255), a[..., 3:]])
    p = _path(((pre(L) - pre(R)) ** 2).sum(2)); m = np.arange(L.shape[1])[None] < p[:, None]
    return np.where(m[..., None], L, R), float(np.sqrt(((pre(L) - pre(R)) ** 2).sum(2))[np.arange(len(p)), p].mean())


def tile_x(im, width, x0=None, overlap=None, step=6):
    """a repeat `width` px wide from im: the start is searched so its two ends match best. Returns (tile, mean join error 0-441)"""
    a = np.asarray(im).astype(np.float32); ov = overlap or max(12, width // 6); best = None
    for x in ([x0] if x0 is not None else range(0, a.shape[1] - width - ov + 1, step)):
        head, tail = a[:, x:x + ov], a[:, x + width:x + width + ov]
        j, e = _join(tail, head)
        if best is None or e < best[0]:
            best = (e, x, j)
    if best is None:
        raise ValueError(f'the painting is {a.shape[1]} px wide, a {width} px repeat needs {width + ov}')
    e, x, j = best; t = a[:, x:x + width].copy(); t[:, :ov] = j
    return Image.fromarray(t.round().astype(np.uint8), 'RGBA'), round(e, 1)


def tile_y(im, height, **k):
    t, e = tile_x(im.transpose(Image.Transpose.TRANSPOSE), height, **k); return t.transpose(Image.Transpose.TRANSPOSE), e


def shorten(im, height, top, bottom, overlap=24):
    """im cut to `height` px: its first `top` and last `bottom` rows kept whole, rows taken out between them along a cheapest path"""
    a = np.asarray(im).astype(np.float32).transpose(1, 0, 2); cut = im.height - height; best = None
    if cut <= 0:
        return im, 0.0
    for y in range(top, im.height - bottom - cut - overlap + 1, 2):
        j, e = _join(a[:, y:y + overlap], a[:, y + cut:y + cut + overlap])
        if best is None or e < best[0]:
            best = (e, y, j)
    if best is None:
        raise ValueError('too little left between top and bottom')
    e, y, j = best; o = np.concatenate([a[:, :y], j, a[:, y + cut + overlap:]], 1).transpose(1, 0, 2)
    return Image.fromarray(o.round().astype(np.uint8), 'RGBA'), round(e, 1)


def squash(im, sx, sy, bulge=0.0):
    """wider and lower (or the reverse), the foot on its line; bulge > 0 widens the lower half more"""
    w, h = round(im.width * sx * (1 + max(0, bulge))), round(im.height * sy); r = np.asarray(_up(im, round(im.width * sx), h)); o = np.zeros((h, w, 4), np.uint8)
    for y in range(h):
        k = 1 + bulge * np.sin(np.pi * min(1, y / h * 1.25 + 0.0)) * (y / h); n = max(1, min(w, round(r.shape[1] * k)))
        o[y, (w - n) // 2:(w - n) // 2 + n] = np.asarray(Image.fromarray(r[y:y + 1]).resize((n, 1), Image.BILINEAR))
    return Image.fromarray(o, 'RGBA')


def breath(im, up=0.04):
    """a second breath: the body risen by `up` of its height, the lowest quarter still"""
    h = im.height; nh = round(h * (1 + up)); a = np.asarray(im).astype(np.float32); y = np.arange(nh); foot = h * 0.25
    src = np.where(y >= nh - foot, y - (nh - h), y * (h - foot) / max(1, nh - foot))
    p = a.copy(); p[..., :3] *= p[..., 3:] / 255; lo = np.clip(np.floor(src).astype(int), 0, h - 1); hi = np.clip(lo + 1, 0, h - 1); f = (src - lo)[:, None, None]
    q = p[lo] * (1 - f) + p[hi] * f; q[..., :3] /= np.maximum(q[..., 3:] / 255, 1 / 255)
    return Image.fromarray(np.clip(q, 0, 255).round().astype(np.uint8), 'RGBA')


def flat_top(im, x0=0.2, x1=0.8):
    """(y of the top, how far it wanders) in game px over the middle of the piece"""
    a = np.asarray(im)[..., 3] > 128; t = [int(np.argmax(a[:, x])) for x in range(int(a.shape[1] * x0), max(int(a.shape[1] * x0) + 1, int(a.shape[1] * x1))) if a[:, x].any()]
    return round(float(np.median(t)) / SHIP, 1), round((np.percentile(t, 95) - np.percentile(t, 5)) / SHIP, 1)


def pack(pieces, path, sheet_w=2048, pad=6, quality=92):
    """pieces {name: RGBA}. Writes the webp, returns {name: (x, y, w, h)}. Refuses a sheet over 4096 px (PERFORMANCE-RULES.md)."""
    x = y = pad; row = 0; at = {}
    for n in sorted(pieces, key=lambda n: (-pieces[n].height, n)):
        im = pieces[n]
        if x + im.width + pad > sheet_w:
            x, y, row = pad, y + row + pad, 0
        at[n] = (x, y, im.width, im.height); x += im.width + pad; row = max(row, im.height)
    H = y + row + pad
    assert H <= 4096 and all(a[0] + a[2] <= sheet_w for a in at.values()), (H, 'sheet too big')
    S = Image.new('RGBA', (sheet_w, H), (0, 0, 0, 0))
    for n, a in at.items():
        S.paste(pieces[n], a[:2])
    S.save(path, 'WEBP', quality=quality, method=6)
    return at, S.size
