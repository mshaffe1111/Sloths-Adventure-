"""THE GREAT TREE (5-7, ENG-W5C 12-22): one huge trunk and its boughs, and the hollow arch, made ONLY from paint the game owns: the bark of
World 5's twilight trunks (src/assets/backdrops/w5twi1-mid.webp, w5twi2-mid.webp), quilted. No new paint, no flat bark.
  python3 tools/art/w5/greattree.py [out dir]      -> w5-greattree.webp, w5-treearch.webp, greattree.json
How: every clean window of bark (no flower, web, petal or moss) is a patch; patches are laid side by side, each chosen to match its
neighbours and the light where it lands (cool on the left, warm on the right, as the painted trunks are), and cut together along the seam
where they differ least (image quilting). The sheet is then warped to the trunk's taper and along each bough, given its painted outline and
round shading, and hazed so that it stands back behind the logs he walks on."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, 'src/assets/w5tree')
rng = np.random.default_rng(57)
K = 0.6                      # sheet px a world px
PW, PH, OX, OY = 84, 150, 28, 44


def bark():
    """every clean patch of painted bark: its pixels and its mean colour"""
    ps = []
    for n in ('w5twi1-mid', 'w5twi2-mid'):
        im = np.asarray(Image.open(os.path.join(R, 'src/assets/backdrops', n + '.webp')).convert('RGBA')).astype(np.float32)
        r, g, b, a = [im[..., i] for i in range(4)]
        lum = .3 * r + .59 * g + .11 * b
        ok = (a > 252) & (lum < 142) & (g < r + 4) & (g < b + 6) & (np.abs(r - b) < 75)
        flower = nd.binary_dilation(lum > 168, iterations=7)
        moss = nd.binary_dilation(nd.binary_opening((g > r + 6) | (g > b + 12), iterations=2), iterations=5)
        good = nd.binary_erosion(ok | nd.binary_closing(ok, iterations=3), iterations=2) & ~flower & ~moss & (a > 252)
        good[:75] = False
        S = np.pad(good.astype(np.int64).cumsum(0).cumsum(1), ((1, 0), (1, 0)))
        for y in range(0, im.shape[0] - PH, 7):
            for x in range(0, im.shape[1] - PW, 5):
                if S[y + PH, x + PW] - S[y, x + PW] - S[y + PH, x] + S[y, x] >= PW * PH * .985:
                    q = im[y:y + PH, x:x + PW, :3]
                    # (no web's shadow, knot hole or painted green edge in it)
                    sat = q.max(2) - q.min(2)
                    if (lum[y:y + PH, x:x + PW] < 52).mean() > .012 or ((sat < 26) & (lum[y:y + PH, x:x + PW] > 84)).mean() > .004 or (q[..., 1] > q[..., 0] - 4).mean() > .02: continue
                    ps += [q, q[:, ::-1]]
    return np.stack(ps)


def cut(err):
    """the least-difference seam down an overlap's error (h, w): for each row, the column where the new patch begins"""
    e = err.copy()
    for i in range(1, len(e)):
        e[i] += nd.minimum_filter1d(e[i - 1], 3, mode='nearest')
    j = [int(e[-1].argmin())]
    for i in range(len(e) - 2, -1, -1):
        lo = max(0, j[-1] - 1); j.append(lo + int(e[i, lo:j[-1] + 2].argmin()))
    return np.array(j[::-1])


def quilt(P, w, h, light):
    """a w x h sheet of bark; light(u) the mean colour wanted at u (0..1) across it"""
    M = P.mean((1, 2)); L = np.zeros((h + PH, w + PW, 3), np.float32); used = np.zeros(len(P))
    for y in range(0, h, PH - OY):
        for x in range(0, w, PW - OX):
            c = 2.2 * ((M - light(min(1, (x + PW / 2) / w))) ** 2).sum(1)
            if x: c = c + ((P[:, :, :OX] - L[y:y + PH, x:x + OX]) ** 2).mean((1, 2, 3)) * (1 if not y else 1)
            if y: c = c + ((P[:, :OY] - L[y:y + OY, x:x + PW]) ** 2).mean((1, 2, 3))
            c = c * (1 + 1.2 * used)
            k = int(rng.choice(np.argsort(c)[:8])); used[max(0, k - 8):k + 9] += .6; used[k] += 1; p = P[k]
            m = np.ones((PH, PW), np.float32); old = L[y:y + PH, x:x + PW]
            if x:
                for i, j in enumerate(cut(((p[:, :OX] - old[:, :OX]) ** 2).sum(2))): m[i, :j] = 0
            if y:
                for i, j in enumerate(cut(((p[:OY] - old[:OY]) ** 2).sum(2).T)): m[:j, i] = 0
            m = nd.gaussian_filter(m, 1.6)[..., None]
            if not x: m[:, :3] = np.maximum(m[:, :3], m[:, 3:4])
            old[:] = p * m + old * (1 - m) if (x or y) else p
    return L[:h, :w]


def limb(can, sheet, pts, wide, line=3.0, ends=0.0, roll=0.0, ink=1.0, dark=.42, start=0):
    """lay bark along a curve: pts (sheet px) from its root to its end, `wide` its widths along it; round shading, a dark painted outline.
    `ends`: the share of its length its end fades over"""
    from math import comb
    H, W = can.shape[:2]; pts = np.array(pts, float); n = len(pts) - 1
    N = int(np.hypot(*np.diff(pts, axis=0).T).sum() / 2.5) + 20; t = np.linspace(0, 1, N)
    C = sum(comb(n, i) * ((1 - t) ** (n - i) * t ** i)[:, None] * pts[i] for i in range(n + 1))
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(C, axis=0).T))]
    e = np.linspace(0, s[-1], N); C = np.stack([np.interp(e, s, C[:, i]) for i in (0, 1)], 1); s = e  # (evenly along it)
    T = np.gradient(C, axis=0); T /= np.hypot(*T.T)[:, None]
    wd = np.interp(t, np.linspace(0, 1, len(wide)), wide) / 2
    wob = nd.gaussian_filter1d(rng.normal(0, 1, N), 14); wob = wob / (np.abs(wob).max() + 1e-6) * min(7, max(wide) * .05)
    near = np.full((H, W), 1e9, np.float32); own = np.full((H, W), -1, np.int32); B = int(max(wide) / 2) + 14
    for i in range(0, N, 3):  # each pixel's nearest point on the curve
        x, y = C[i]; x0, x1, y0, y1 = int(max(0, x - B)), int(min(W, x + B)), int(max(0, y - B)), int(min(H, y + B))
        if x1 <= x0 or y1 <= y0: continue
        yy, xx = np.mgrid[y0:y1, x0:x1]; d = ((xx - x) ** 2 + (yy - y) ** 2).astype(np.float32); m = d < near[y0:y1, x0:x1]
        near[y0:y1, x0:x1][m] = d[m]; own[y0:y1, x0:x1][m] = i
    iy, ix = np.nonzero(own >= 0); k = own[iy, ix]; dx, dy = ix - C[k, 0], iy - C[k, 1]
    al = dx * T[k, 0] + dy * T[k, 1]; off = -dx * T[k, 1] + dy * T[k, 0]
    pos = np.clip(np.interp(s[k] + al, s, np.arange(N)), 0, N - 1); half = np.interp(pos, np.arange(N), wd + wob)
    ins = half - np.abs(off); keep = (ins > 0) & (np.abs(al) < 6); iy, ix, off, half, ins, al, k = [q[keep] for q in (iy, ix, off, half, ins, al, k)]
    S_ = s[k] + al; u = off / np.maximum(half, 1); sh, sw = sheet.shape[:2]; span = min(sw * .9, max(wide) * 1.05)
    sx = roll * (sw - span) + (u * .5 + .5) * span; sy = (sh - 2) - np.abs((S_ + start) % (2 * (sh - 2)) - (sh - 2))  # (there and back again up the sheet: no seam)
    col = np.stack([nd.map_coordinates(sheet[..., c], [sy, sx], order=1, mode='reflect') for c in range(3)], 1)
    col *= (1.06 - dark * np.abs(u) ** 2.4)[:, None]
    e = (np.clip((line - ins) / 1.5, 0, 1) * ink)[:, None]; col = col * (1 - e) + np.array([36, 22, 52]) * e
    a = np.clip(ins, 0, 1) * (np.clip((1 - S_ / s[-1]) / max(ends, 1e-6), 0, 1) if ends else 1)
    bg = can[iy, ix]; A = a[:, None]; na = A + bg[:, 3:4] * (1 - A)
    can[iy, ix, :3] = (col * A + bg[:, :3] * bg[:, 3:4] * (1 - A)) / np.maximum(na, 1e-6); can[iy, ix, 3] = na[:, 0]


def violet(rgb, lo, hi, keep=.16, gain=1.6):
    """World 1's greens turned to the evening's violet: its own light and dark, a little of its own colour kept"""
    l = np.clip((.3 * rgb[..., 0] + .59 * rgb[..., 1] + .11 * rgb[..., 2]) / 255 * gain, 0, 1)[..., None]
    return (np.array(lo) * (1 - l) + np.array(hi) * l) * (1 - keep) + rgb[..., :3] * keep


def crowns():
    """two leafy crowns from World 1's painted canopy (w1c-near.webp): their own tops, cut in leafy lobes below"""
    im = np.asarray(Image.open(os.path.join(R, 'src/assets/backdrops/w1c-near.webp')).convert('RGBA')).astype(np.float32); out = []
    for x0, y0, w, h in ((930, 905, 760, 400), (2700, 880, 860, 420)):
        q = im[y0:y0 + h, x0:x0 + w]; yy, xx = np.mgrid[0:h, 0:w].astype(float); m = np.zeros((h, w), bool)
        for i in range(26):  # (lobes of leaves round a broad low crown)
            t = i / 26 * 2 * np.pi; r = h * (.17 + .06 * rng.random()); m |= (xx - w / 2 - np.cos(t) * w * .37) ** 2 + (yy - h * .52 - np.sin(t) * h * .25) ** 2 < r * r
        m |= ((xx - w / 2) / (w * .4)) ** 2 + ((yy - h * .52) / (h * .3)) ** 2 < 1
        m &= q[..., 3] > 128; ins = nd.distance_transform_edt(m); c = violet(q[..., :3], (38, 26, 70), (158, 120, 190))
        c *= (1.04 - .3 * np.clip(yy / h - .35, 0, 1))[..., None]; e = np.clip((7 - ins) / 4, 0, 1)[..., None]
        out.append(np.dstack([c * (1 - e) + np.array([36, 22, 52]) * e, nd.gaussian_filter(m.astype(np.float32), 1)]))
    return out


def stamp(can, c, x, y, w, flip):
    im = Image.fromarray(np.dstack([c[..., :3], c[..., 3] * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    im = im.resize((int(w), int(w * c.shape[0] / c.shape[1])), Image.LANCZOS)
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    q = np.asarray(im).astype(np.float32); x0, y0 = int(x - im.width / 2), int(y - im.height / 2)
    X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(can.shape[1], x0 + im.width), min(can.shape[0], y0 + im.height)
    if X1 <= X0 or Y1 <= Y0: return
    q = q[Y0 - y0:Y1 - y0, X0 - x0:X1 - x0]; A = q[..., 3:4] / 255; bg = can[Y0:Y1, X0:X1]; na = A + bg[..., 3:4] * (1 - A)
    can[Y0:Y1, X0:X1, :3] = (q[..., :3] * A + bg[..., :3] * bg[..., 3:4] * (1 - A)) / np.maximum(na, 1e-6); can[Y0:Y1, X0:X1, 3] = na[..., 0]


def save(can, name, q=86):
    im = Image.fromarray(np.dstack([np.clip(can[..., :3], 0, 255), np.clip(can[..., 3] * 255, 0, 255)]).astype(np.uint8), 'RGBA')
    os.makedirs(OUT, exist_ok=True); im.save(os.path.join(OUT, name), quality=q, method=6); print(name, im.size, os.path.getsize(os.path.join(OUT, name)) // 1024, 'KB'); return im


# the trunk: 640 world px wide over its roots, 250 where it goes up into its own leaves, 5150 with them; its boughs reach REACH beyond its foot
FOOT, TOP, TALL, REACH = 640, 250, 5150, 560


def bark_sheet():
    c = os.environ.get('BARK_CACHE')
    if c and os.path.exists(c): return np.load(c)
    P = bark(); M = P.mean((1, 2)); o = M[:, 0] - M[:, 2]; print('clean patches', len(P))
    cool, warm = M[o < np.quantile(o, .2)].mean(0), M[o > np.quantile(o, .85)].mean(0)
    sh = quilt(P, int(700 * K) + 24, int(4460 * K) + 40, lambda u: cool + (warm - cool) * np.clip(u * 1.25 - .15, 0, 1))
    if c: np.save(c, sh)
    return sh


def tree(sheet):
    W, H = int((FOOT + 2 * REACH) * K), int(TALL * K)
    can = np.zeros((H, W, 4), np.float32); cx = W / 2; LEAF = crowns(); px = lambda x, up: (cx + x * K, H - up * K)
    inside = lambda p, w: (min(W - w * K / 2 - 3, max(w * K / 2 + 3, p[0])), p[1])  # (a leaf crown is never cut by the picture's edge)
    # the boughs, behind the trunk: their roots go into it, a leaf crown on each end and fork
    for i, (side, up, reach, th) in enumerate(((-1, 560, 540, 190), (1, 1010, 540, 200), (-1, 1560, 540, 185), (1, 2060, 530, 190), (-1, 2640, 540, 180), (1, 3120, 530, 170), (-1, 3680, 530, 160), (1, 4130, 510, 150), (-1, 4560, 470, 130))):
        h = (FOOT + (TOP - FOOT) * up / TALL) / 2; at = lambda q, dy: px(side * (h + q * reach), up + dy)
        crown = lambda q, dy, w: stamp(can, LEAF[(i + int(q * 3)) % 2], *inside(at(q, dy + 26), w), w * K, i % 2)
        crown(.92, 60, 380)
        limb(can, sheet, [px(side * (h - 60), up - 210), at(.16, -120), at(.34, 40), at(.62, 215)], [th * .62 * K, th * .4 * K, th * .16 * K], roll=.5, start=i * 90)
        # (its leaves go OVER the fork's end: laid behind it, the end stood in front of them sawn off flat, 5-7, 12-23)
        crown(.6, 235, 330)
        limb(can, sheet, [px(side * (h - 120), up - 250), at(.2, -170), at(.55, 40), at(1, 30)], [th * 1.5 * K, th * K, th * .66 * K, th * .24 * K], ends=.1, roll=.08 if side < 0 else .7, start=i * 140)
        stamp(can, LEAF[(i + 1) % 2], *inside(at(.88, -4), 260), 260 * K, i % 2 == 0)
    # the trunk: great columns grown together, each running down into a root. The outer ones first
    for i, (a, c, w, end) in enumerate(((-.37, -520, .26, 70), (.37, 530, .26, 70), (-.27, -350, .34, 80), (.28, 370, .34, 80), (-.13, -190, .36, 110), (.15, 210, .36, 110), (.01, 20, .40, 180))):
        g = (-1) ** i; at = lambda up: FOOT + (TOP - FOOT) * max(0, up - 420) / (TALL - 420)  # (how wide the tree is at this height)
        p = [px(a * at(u) + d * g, u) for u, d in ((TALL - 200, 0), (TALL * .72, 12), (TALL * .45, -16), (TALL * .2, 0), (420, 0))] + [px(a * FOOT + (c - a * FOOT) * .25, 90), px(c, -34)]
        limb(can, sheet, p, [w * at(u) * K for u in (TALL, TALL * .72, TALL * .45, TALL * .2, 420)] + [w * FOOT * .9 * K, end * K], line=2.6, roll=(a + .5) * .95, ink=.8, dark=.5, start=i * 210)
    # its own top leaves: the trunk goes up into them
    for x, up, w in ((-210, TALL - 210, 420), (220, TALL - 230, 430), (0, TALL - 130, 470), (-110, TALL - 340, 340), (130, TALL - 350, 350)): stamp(can, LEAF[(x > 0) * 1], *px(x, up), w * K, x < 0)
    # hazed: the evening's violet over it, less light and dark in it, so it stands back behind the logs he walks on
    can[..., :3] = can[..., :3] * .66 + np.array([98, 80, 146]) * .34
    return can


def arch(sheet, k=1.5, wide=170, solid=565, high=190):
    """THE HOLLOW ARCH: a trunk `wide` across and `solid` tall, open for `high` at its foot; exactly as wide as what is solid. Not hazed: it is
    in his way, so it stands forward like the logs"""
    W, H = int(wide * k), int((solid + high) * k); can = np.zeros((H, W, 4), np.float32); half = W / 2
    tmp = np.zeros((H, W + 80, 4), np.float32); cx = tmp.shape[1] / 2
    for a, w in ((-.31, .5), (.32, .5), (.0, .62)):
        limb(tmp, sheet, [(cx + a * W, -40), (cx + a * W * .94, H * .4), (cx + a * W * 1.04, H * .75), (cx + a * W * 1.1, H + 40)], [w * W, w * W * 1.02, w * W * 1.05], line=3.4, roll=.5 + a, dark=.55, start=int(300 + a * 900))
    can[:] = tmp[:, 40:40 + W]; can[..., :3] = can[..., :3] * np.array([.86, .80, .82]) + np.array([4, 0, 0])
    yy, xx = np.mgrid[0:H, 0:W].astype(float); x = (xx - half) / half
    can[..., 3] = np.maximum(can[..., 3], (np.abs(x) < 1).astype(np.float32)); bare = can[..., :3].sum(2) < 20; can[bare, :3] = (60, 42, 70)
    # the opening: a pointed-round arch, its legs left either side; dark and hollow inside, the evening showing through it
    top = H - high * k; r = .74; d = np.abs(x) / r; line = top + 74 * k * np.clip(d, 0, 1) ** 2.4; ins = np.where(d < 1, yy - line, -1); hole = (d < 1) & (ins > 0)
    rim = np.minimum(ins, (1 - d) * r * half); can[hole, :3] = np.array([30, 18, 46]); can[hole, 3] = np.clip(.86 - rim[hole] / (30 * k) * .62, .3, .86)
    e = (~hole) & nd.binary_dilation(hole, iterations=int(3 * k)); can[e, :3] = can[e, :3] * .35 + np.array([36, 22, 52]) * .65
    assert (can[:int(top) - 1, :, 3] > .98).all(), 'the arch is drawn narrower than it is solid'
    edge = np.minimum(xx, W - 1 - xx); q = (edge < 2.4 * k) & ~hole; can[q, :3] = (36, 22, 52)
    return can


def strips():
    """the view from up in the tree: World 1's canopy strips (w1c), in World 5's evening (no forest floor in them)"""
    for part, lo, hi, a in (('mid', (62, 44, 108), (196, 158, 222), .92), ('near', (34, 22, 66), (150, 112, 186), 1.0)):
        im = np.asarray(Image.open(os.path.join(R, 'src/assets/backdrops/w1c-%s.webp' % part)).convert('RGBA')).astype(np.float32)
        c, al = violet(im[..., :3], lo, hi, .12), im[..., 3] / 255 * a; v = (np.arange(im.shape[0]) / im.shape[0])[:, None]
        if part == 'mid':  # (evening mist between the far trunks: the forest's hills, black trees and orchids of the far strip do not show through)
            m = np.clip((v - .27) / .2, 0, 1); m = m * m * (3 - 2 * m) * .97; na = al + m * (1 - al)
            c = (c * al[..., None] + np.array([98, 72, 150]) * (m * (1 - al))[..., None]) / np.maximum(na, 1e-6)[..., None]; al = na
        else:  # (its foot goes down into dusk, evenly: up in the tree nothing ends it, and the drawing carries its last rows on down)
            d = np.clip((v - .74) / .24, 0, 1)[..., None]; c = c * (1 - d) + np.array([44, 30, 74]) * d
        save(np.dstack([c, al]), 'w5crown-%s.webp' % part, 84)


if __name__ == '__main__':
    sheet = bark_sheet(); os.makedirs(OUT, exist_ok=True)
    what = sys.argv[2] if len(sys.argv) > 2 else 'all'
    if what in ('all', 'tree'): save(tree(sheet), 'w5-greattree.webp')
    if what in ('all', 'arch'): save(arch(sheet), 'w5-treearch.webp', 90)
    if what in ('all', 'strips'): strips()
