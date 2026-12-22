#!/usr/bin/env python3
"""
The trunks of a World 5 forest carried on up off the screen (ENG-LIGHT, 12-22; the lead: "the big trees must go on up off the screen", and of the first
way, their own bark folded to and fro: "the mirrored buds and the kink at one height show plainly").

A middle strip's trees are painted to the strip's top and fade out there; upright a phone shows more than half a strip over that. This paints the rest: for each
trunk, from a row where it stands whole (`join`), its own bark's colours across its width (its flowers left out), with grain lines and soft patches of light
drawn on as the strip's painter has them, its inked edges going on up, wavering a little, each tree its own way; and a few of the strip's own orchids set on it at uneven heights, never two trees alike. The
strip's flowers and webs that stand over the join stay as painted. Written as <set>-midup.webp at SCALE of the strip's size: its foot is the strip's row
`join`, its height UP strips. scenery.ts lays it under the strip's first rows (w5SeamData.ts `rise`).

  tools/art/w5/trunksup.py w5dusk1 w5dusk2 ...      (needs numpy, pillow, opencv)
"""
import sys
import cv2
import numpy as np
from PIL import Image

D = 'src/assets/backdrops/'
SCALE = 0.75
UP = 0.86         # height over the join, in strips
SETS = {          # the join (share of the strip's height), a seed, and how near its petals an orchid's magenta heart lies (px)
    'w5dusk1': dict(join=0.321, seed=5, heart=17),
    'w5dusk2': dict(join=0.300, seed=11),
    'w5twi1': dict(join=0.262, seed=7),
    'w5twi2': dict(join=0.430, seed=3),
    'w5night': dict(join=0.3326, seed=7),
}


def smooth(v, r):
    k = np.hanning(2 * r + 3)[1:-1]
    return np.convolve(np.pad(v, r, mode='edge'), k / k.sum(), mode='valid')


def noise(n, rng, waves):
    """a slow uneven waver, 0 at its start"""
    y = np.arange(n)
    out = sum(a * np.sin(y / p + rng.uniform(0, 6.28)) for a, p in waves)
    return (out - out[0]) * np.clip(y / 80, 0, 1)


def flowers(rgb, a):
    """where the strip is not bark: petals and webs (pale), stems and moss (green), buds"""
    f = rgb.astype(float)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    sat = f.max(-1) - f.min(-1)
    pale = (lum > 150) & (sat < 95)
    pink = (r > 185) & (b > 110) & (g > 60) & (r - g > 40) & (b > g - 5) & (lum > 120)
    green = (g > b + 14) & (g > r - 28) & (lum > 45)
    return (pale | pink | green) & (a > 60)


def trunk_edges(solid, c, y0, y1):
    """left and right edge of the bark run that holds column c, row by row"""
    L, R = [], []
    for y in range(y0, y1):
        row = solid[y]
        x = c
        while x > 0 and row[x - 1]:
            x -= 1
        z = c
        while z < len(row) - 1 and row[z + 1]:
            z += 1
        L.append(x)
        R.append(z)
        c = (x + z) // 2 if z - x > 60 else c
    return np.array(L, float), np.array(R, float)


def orchids(rgb, a, reach):
    """the strip's own whole orchids, cut out with their inked edge: (picture, alpha) of each"""
    f = rgb.astype(float)
    lum = f @ [0.3, 0.59, 0.11]
    heart = (f[..., 0] > 135) & (f[..., 2] > 95) & (f[..., 0] - f[..., 1] > 55) & (f[..., 2] - f[..., 1] > 15)
    near = cv2.dilate(((lum > 175) & (a > 200)).astype('uint8'), np.ones((reach, reach), 'uint8')) > 0
    petal = (((lum > 175) | (heart & near)) & (a > 200)).astype('uint8')
    petal = cv2.morphologyEx(petal, cv2.MORPH_OPEN, np.ones((7, 7), 'uint8'))
    petal = cv2.morphologyEx(petal, cv2.MORPH_CLOSE, np.ones((25, 25), 'uint8'))
    n, lab, st, _ = cv2.connectedComponentsWithStats(petal)
    out = []
    for i in range(1, n):
        x, y, w, h, area = st[i]
        if not (120 < w < 270 and 120 < h < 290) or area < 0.42 * w * h or x < 8 or x + w > rgb.shape[1] - 8 or y < 175 or not 0.7 < w / h < 1.35:
            continue
        m = (lab == i).astype('uint8')
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        m = cv2.drawContours(np.zeros_like(m), cs, -1, 1, -1)
        # (no scrap of bark hanging off it, and only a flower with its heart showing: a bud is none)
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))
        if (heart & (m > 0)).sum() < 500:
            continue
        m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
        soft = np.minimum(cv2.GaussianBlur(m.astype(float), (0, 0), 1.2), a / 255.0)
        p = 8
        s = np.s_[y - p:y + h + p, x - p:x + w + p]
        out.append((area, rgb[s].astype(float), soft[s]))
    out.sort(key=lambda q: -q[0])
    return [(q[1], q[2]) for q in out]


def lay(E, A, pic, al, cx, cy):
    h, w = al.shape
    x0, y0 = int(cx - w / 2), int(cy - h / 2)
    H, W = A.shape
    for x in (x0, x0 - W, x0 + W):
        sx, dx = max(0, -x), max(0, x)
        ww = min(w - sx, W - dx)
        sy, dy = max(0, -y0), max(0, y0)
        hh = min(h - sy, H - dy)
        if ww <= 0 or hh <= 0:
            continue
        q = al[sy:sy + hh, sx:sx + ww, None]
        E[dy:dy + hh, dx:dx + ww] = pic[sy:sy + hh, sx:sx + ww] * q + E[dy:dy + hh, dx:dx + ww] * (1 - q)
        A[dy:dy + hh, dx:dx + ww] = np.maximum(A[dy:dy + hh, dx:dx + ww], q[..., 0])


def make(name, debug=None):
    cfg = SETS[name]
    rng = np.random.default_rng(cfg['seed'])
    src = np.asarray(Image.open(f'{D}{name}-mid.webp').convert('RGBA'))
    h, w = src.shape[:2]
    # three copies side by side, so a trunk over the strip's edge is whole in the middle one
    big = np.concatenate([src, src, src], axis=1)
    rgb, a = big[..., :3].copy(), big[..., 3]
    j, up = round(cfg['join'] * h), round(UP * h)
    fl = flowers(rgb, a)
    fat = cv2.dilate(fl.astype('uint8'), np.ones((9, 9), 'uint8')) > 0
    bark = (a > 200) & ~fl
    # the trunks: long runs of bark at the join, small breaks in them closed
    row = cv2.morphologyEx((a[j - 6:j + 6] > 200).all(0).astype('uint8')[None], cv2.MORPH_OPEN, np.ones((1, 61), 'uint8'))[0]
    barkish = cv2.morphologyEx(bark[j:j + 150].astype('uint8'), cv2.MORPH_CLOSE, np.ones((1, 9), 'uint8')).mean(0)
    d = np.diff(np.concatenate([[0], ((row > 0) & (barkish > 0.35)).astype(int), [0]]))
    runs = [[s, e] for s, e in zip(np.where(d == 1)[0], np.where(d == -1)[0])]
    merged = []
    for s, e in runs:
        if merged and s - merged[-1][1] < 70:
            merged[-1][1] = e
        else:
            merged.append([s, e])
    trunks = [(s, e) for s, e in merged if e - s > 110 and w <= (s + e) / 2 < 2 * w]
    H = up
    E = np.zeros((H, w, 3))
    A = np.zeros((H, w))
    kinds = orchids(src[..., :3], src[..., 3], cfg.get('heart', 29))
    band = min(300, round(0.24 * h))
    solid = cv2.morphologyEx(((a > 200) & ~(fl & False)).astype('uint8'), cv2.MORPH_CLOSE, np.ones((3, 3), 'uint8')) > 0
    spots = []
    for ti, (s, e) in enumerate(trunks):
        # its edges under the join, flowers over them aside: a straight line through the rows where bark is the edge
        Ls, Rs = [], []
        for y in range(j, j + band):
            xs = np.where(bark[y, max(0, s - 60):e + 60])[0]
            if len(xs) > 40:
                Ls.append((y, xs[0] + max(0, s - 60)))
                Rs.append((y, xs[-1] + max(0, s - 60)))
        L0 = np.median([x for y, x in Ls if y < j + 40]) if any(y < j + 40 for y, _ in Ls) else s
        R0 = np.median([x for y, x in Rs if y < j + 40]) if any(y < j + 40 for y, _ in Rs) else e
        # its bark's colour across it: the middle colour of each hundredth of its width, over the band, where it is bark and no flower
        U = 240
        got = [[] for _ in range(U)]
        for i in range(0, band, 2):
            y = j + i
            u = np.arange(U)
            x = np.clip((L0 + (R0 - L0) * (u + 0.5) / U).round().astype(int), 0, big.shape[1] - 1)
            ok = bark[y, x] & ~fat[y, x] & (rgb[y, x].astype(int).sum(1) > 200) & (np.ptp(rgb[y, x].astype(int), axis=1) > 42)
            for q in np.where(ok)[0]:
                got[q].append(rgb[y, x[q]])
        have = [q for q in range(U) if len(got[q]) > 8]
        prof = np.stack([np.interp(np.arange(U), have, [np.median([v[c] for v in got[q]]) for q in have]) for c in range(3)], 1)
        prof = np.stack([smooth(prof[:, c], 13) for c in range(3)], 1)
        ink = prof.min(0) * 0.42
        yy = np.arange(H)
        slopeL, slopeR = rng.uniform(-0.01, 0.05), rng.uniform(-0.05, 0.01)
        Lx = L0 + slopeL * yy + noise(H, rng, ((9, 97), (2.4, 37), (0.7, 13)))
        Rx = R0 + slopeR * yy + noise(H, rng, ((9, 83), (2.4, 41), (0.7, 15)))
        wob = noise(H, rng, ((7, 120), (4, 47)))
        # soft patches of light and shade, long up and down
        patch = cv2.resize(rng.normal(0, 1, (H // 90 + 3, 7)), (U, H), interpolation=cv2.INTER_CUBIC) * 0.045
        fine = cv2.resize(rng.normal(0, 1, (H // 26 + 3, 26)), (U, H), interpolation=cv2.INTER_CUBIC) * 0.016
        # the grain: thin inked lines that run with the trunk, begin and end, thicker in their middle
        grain = np.zeros((H, U))
        for _ in range(int(26 * (e - s) / 260)):
            u0, k0, n = rng.uniform(0.06, 0.94) * U, rng.uniform(-150, H), rng.uniform(110, 420)
            ph, amp = rng.uniform(0, 6.28), rng.uniform(1.5, 6)
            strong, wide = rng.uniform(0.3, 0.85), rng.uniform(0.9, 1.9)
            for k in range(max(0, int(k0)), min(H, int(k0 + n))):
                t = min(1.0, max(0.0, (k - k0) / n))
                c = u0 + amp * np.sin(k / 57 + ph) + 0.35 * amp * np.sin(k / 19 + ph * 2)
                half = wide * np.sin(np.pi * t) ** 0.6 * 240 / (e - s)
                a0, b0 = int(c - half - 2), int(c + half + 3)
                for q in range(max(0, a0), min(U, b0)):
                    grain[k, q] = max(grain[k, q], strong * min(1, max(0, half - abs(q - c) + 0.6)) * np.sin(np.pi * t) ** 0.4)
        for k in range(H):
            y = H - 1 - k
            l, r = Lx[k], Rx[k]
            xs = np.arange(int(np.floor(l)), int(np.ceil(r)) + 1)
            u = np.clip((xs - l) / (r - l), 0, 1) * (U - 1)
            uu = np.clip(u + wob[k] * np.sin(np.pi * u / (U - 1)), 0, U - 1.001)
            g = uu.astype(int)
            fr = (uu - g)[:, None]
            c = prof[g] * (1 - fr) + prof[g + 1] * fr
            c = c * (1 + patch[k, g] + fine[k, g])[:, None]
            m = (grain[k, g] * (1 - fr[:, 0]) + grain[k, g + 1] * fr[:, 0])[:, None]
            c = c * (1 - m) + (c * 0.45 + ink * 0.25) * m
            # (its inked edge)
            edge = np.clip(5.2 - np.minimum(xs - l, r - xs), 0, 1)[:, None]
            c = c * (1 - edge) + ink * edge
            al = np.clip(np.minimum(xs - l + 0.5, r - xs + 0.5), 0, 1)
            wx = xs % w
            E[y, wx] = c * al[:, None] + E[y, wx] * (1 - al[:, None])
            A[y, wx] = np.maximum(A[y, wx], al)
        # over the join it is the strip's own bark still, passing into this in 170 rows
        for k in range(170):
            y, sy = H - 1 - k, j - 1 - k
            t = 1 - k / 170
            t = t * t * (3 - 2 * t)
            xs = np.arange(int(Lx[k]) + 3, int(Rx[k]) - 2)
            ok = (a[sy, xs] > 230).astype(float) * t
            E[y, xs % w] = rgb[sy, xs] * ok[:, None] + E[y, xs % w] * (1 - ok[:, None])
        # its orchids: every 230 to 400 rows, first one side then the other, each its own size and lean
        k = rng.uniform(60, 240)
        side = 1 if ti % 2 else -1
        while k < H - 40 and kinds:
            pic, al = kinds[int(rng.integers(len(kinds)))]
            z = rng.uniform(0.72, 1.0)
            if rng.random() < 0.5:
                pic, al = pic[:, ::-1], al[:, ::-1]
            ph, pw = al.shape
            rot = cv2.getRotationMatrix2D((pw / 2, ph / 2), rng.uniform(-24, 24), z)
            pic = cv2.warpAffine(pic, rot, (pw, ph), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            al = cv2.warpAffine(al, rot, (pw, ph), flags=cv2.INTER_LINEAR)
            edge = Lx[int(k)] if side < 0 else Rx[int(k)]
            cx = edge - side * rng.uniform(-8, 46)
            spots.append((pic, al, cx % w, H - 1 - k))
            k += rng.uniform(230, 420)
            side = -side if rng.random() < 0.75 else side
    for q in spots:
        lay(E, A, *q)
    # what the strip itself has over the join that is no bark: flowers whole, webs, as painted
    top = max(0, H - j)
    own = src[max(0, j - H):j]
    lum = own[..., :3].astype(float) @ [0.3, 0.59, 0.11]
    f = own[..., :3].astype(float)
    pale = (lum > 165) & (f.max(-1) - f.min(-1) < 80) & (own[..., 3] > 40)
    near = cv2.dilate(pale.astype('uint8'), np.ones((25, 25), 'uint8')) > 0
    heart = near & (f[..., 0] > 135) & (f[..., 2] > 95) & (f[..., 0] - f[..., 1] > 55) & (f[..., 2] - f[..., 1] > 15)
    keep = cv2.morphologyEx((pale | heart).astype('uint8'), cv2.MORPH_CLOSE, np.ones((5, 5), 'uint8'))
    # (a flower the strip's own top cuts through is left out whole; a web's threads fade out up there by themselves)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(keep, cv2.MORPH_OPEN, np.ones((9, 9), 'uint8')))
    cut = np.zeros_like(keep)
    for q in range(1, n):
        x, y, ww, hh, area = st[q]
        if y + top + j - H < 0.165 * h and y + hh < keep.shape[0] - 2 and area > 500:
            cut |= (lab == q).astype('uint8')
    cut = cv2.dilate(cut, np.ones((23, 23), 'uint8'))
    n, lab, st, _ = cv2.connectedComponentsWithStats(keep)
    keep = np.isin(lab, [q for q in range(1, n) if st[q][4] > 260]).astype('uint8')
    # (and what is left thins out toward the strip's own top)
    rise = np.clip(((np.arange(keep.shape[0]) + j - keep.shape[0]) / h - 0.16) / 0.07, 0, 1)[:, None]
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(keep, cv2.MORPH_OPEN, np.ones((9, 9), 'uint8')))
    whole = cv2.dilate(np.isin(lab, [q for q in range(1, n) if st[q][4] > 3500]).astype('uint8'), np.ones((9, 9), 'uint8'))
    keep = cv2.dilate(keep, np.ones((7, 7), 'uint8')).astype(float) * (cut == 0) * np.maximum(rise, whole)
    k2 = cv2.GaussianBlur(keep, (0, 0), 1.4) * (own[..., 3] / 255.0)
    E[top:] = own[..., :3] * k2[..., None] + E[top:] * (1 - k2[..., None])
    A[top:] = np.maximum(A[top:], k2)
    out = np.dstack([np.clip(E, 0, 255), A * 255]).round().astype('uint8')
    im = Image.fromarray(out, 'RGBA')
    small = im.resize((round(w * SCALE), round(H * SCALE)), Image.LANCZOS)
    small.save(f'{D}{name}-midup.webp', quality=86, alpha_quality=90, method=6)
    print(name, 'trunks', [(int(s % w), int(e - s)) for s, e in trunks], 'orchids', len(kinds), 'laid', len(spots), small.size)
    if debug:
        full = np.zeros((H + h - j, w, 4), 'uint8')
        full[:H] = out
        full[H:] = src[j:]
        bg = Image.new('RGBA', (w, H + h - j), (226, 160, 150, 255))
        bg.alpha_composite(Image.fromarray(full, 'RGBA'))
        bg.convert('RGB').resize((w // 2, (H + h - j) // 2), Image.LANCZOS).save(debug)


if __name__ == '__main__':
    for n in sys.argv[1:]:
        n, _, dbg = n.partition(':')
        make(n, dbg or None)
