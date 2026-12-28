#!/usr/bin/env python3
"""World 8's gray hour (8-9; ENG-W6BASKET, 12-24): one set of strips out of our own w8 painting, nothing painted new, no money.
The last hour before morning: slate above, one nearly white band low down behind the trees, mist between the trunks.

 - the wood is w8-mid. The file fades its crowns out towards the top, but the paint under the fade is whole: the fade is taken out again. The painting ends there at a straight line;
   over that line stand three different leaf clumps of the same painting, in three sizes, turned and mirrored, no two humps in a row alike;
 - the far trees are the same wood again, small and pale (the old far strip has the moon in it);
 - near: w8-near with the blue taken out.

  python3 tools/art/w8/grayhour.py <out dir> [stem, w8gray]
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'src/assets/backdrops')
H, CUT, FULL = 1302, 342, 534  # the strip's height; the painting's straight top; from here down the file never faded
load = lambda p: Image.open(f'{SRC}/w8-{p}.webp').convert('RGBA')
to = lambda a: Image.fromarray(np.clip(a, 0, 255).astype('uint8'))

def tint(im, lo, hi, k, light=1.0):
    a = im.getchannel('A'); g = ImageOps.grayscale(im.convert('RGB')).point(lambda v: min(255, int(v * light)))
    r = Image.blend(im.convert('RGB'), ImageOps.colorize(g, lo, hi), k).convert('RGBA'); r.putalpha(a); return r

def whole(im):
    a = np.array(im).astype(float); m = a[..., 3].max(axis=1) / 255; al = a[..., 3]
    al[:FULL] = np.clip(al[:FULL] / np.maximum(m[:FULL, None], .02), 0, 255); al[:CUT] = 0; return to(a)

def one(c):
    """only the biggest piece of it: no scraps in the air"""
    from scipy import ndimage
    a = np.array(c); lab, n = ndimage.label(a[..., 3] > 90); big = 1 + np.argmax(ndimage.sum(np.ones(lab.shape), lab, range(1, n + 1)))
    a[..., 3] = np.minimum(a[..., 3], np.array(to((lab == big) * 255.0).filter(ImageFilter.MaxFilter(3)))); return Image.fromarray(a)
def cut(im, pts):
    x0, y0, x1, y1 = min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts); c = im.crop((x0, y0, x1, y1))
    m = Image.new('L', (c.width * 2, c.height * 2)); ImageDraw.Draw(m).polygon([((x - x0) * 2, (y - y0) * 2) for x, y in pts], fill=255)
    c.putalpha(to(np.array(c)[..., 3] * (np.array(m.resize(c.size, Image.LANCZOS)) / 255.0))); return one(c)
def soft(c, bottom, left=0, right=0):
    a = np.array(c).astype(float); h, w = a.shape[:2]; k = np.clip(np.linspace(1, 0, h)[:, None] / bottom, 0, 1); k = k * k * (3 - 2 * k) * np.ones((1, w)); x = np.arange(w)[None, :]
    if left: k = k * np.clip(x / left, 0, 1)
    if right: k = k * np.clip((w - 1 - x) / right, 0, 1)
    a[..., 3] *= k; return to(a)

def clumps(im):
    W = im.width; two = Image.new('RGBA', (W + 500, H)); two.paste(im, (0, 0)); two.paste(im.crop((0, 0, 500, H)), (W, 0))
    # the round one: the banyan's left shoulder and the right half of the bough beside it
    s = 1302 / 720; P = lambda pts: [(int(x * s), int(y * s)) for x, y in pts]
    b = cut(two, P([(806, 300), (806, 256), (842, 232), (872, 209), (912, 209), (912, 300)])); a = cut(two, P([(602, 229), (660, 229), (735, 270), (735, 318), (602, 318)]))
    m = Image.new('RGBA', (b.width + a.width - 47, 200)); t = m.copy(); t.paste(soft(a, .01, 40), (b.width - 47, 0)); m.paste(b, (0, 14)); m = one(Image.alpha_composite(m, t).crop((0, 0, m.width, 166)))
    # the long one, where the picture begins again; the little bush on its own bough
    p = cut(two, [(3126, 640), (3124, 590), (3136, 562), (3150, 546), (3186, 537), (3186, 519), (3206, 506), (3226, 505), (3233, 486), (3250, 470), (3300, 452), (3336, 449), (3352, 490), (3400, 494), (3456, 520), (3446, 560), (3400, 586), (3376, 590), (3300, 600), (3290, 640)])
    q = cut(two, [(18, 966), (18, 950), (34, 905), (64, 900), (62, 872), (96, 850), (128, 846), (212, 872), (238, 900), (230, 930), (194, 948), (150, 946), (110, 966), (100, 1000), (46, 1000)])
    # (the bush is full of light leaves: brought down to the shade of the others, or they look at you)
    d = np.array(q).astype(float); l = d[..., :3].mean(axis=2, keepdims=True); d[..., :3] *= np.minimum(1, (62 + np.maximum(0, l - 62) * .18) / np.maximum(1, l)); q = to(d)
    # (hangs: with its own lower leaves, for where nothing of the crown is under it)
    return {'round': soft(m, .4), 'long': soft(p, .4), 'bush': soft(q, .35), 'hangs': p}

def crowned(seed=11):
    im = whole(load('mid')); W = im.width; al0 = np.array(im)[..., 3]; on = al0[CUT + 3] > 100; C = clumps(im); r = np.random.default_rng(seed); o = im.copy(); runs = []; s = None
    for x in range(W + 1):
        k = x < W and on[x]
        if k and s is None: s = x
        if not k and s is not None: runs.append([s, x]); s = None
    if len(runs) > 1 and runs[0][0] == 0 and runs[-1][1] == W: runs[0][0] = runs.pop()[0] - W  # (one crown goes on where the picture begins again)
    js = [runs[0]]
    for a in runs[1:]:
        if a[0] - js[-1][1] < 84: js[-1][1] = a[1]
        else: js.append(a)
    def stamp(x, y, what, k, flip):
        """x: its middle; y: its top"""
        nonlocal o
        w0 = C[what].width * k / 2; low = [CUT + 40, int(max(CUT + 60, y + C[what].height * k * .92))]; under = np.mean([al0[z, int(u) % W] > 128 for z in low for u in np.linspace(x - w0, x + w0, 24)])
        if under < .82: k = min(.8, k * C[what].width / C['hangs'].width); y += 6; what = 'hangs'
        q = C[what].rotate(r.uniform(-13, 13), Image.BICUBIC, expand=True); q = q.resize((max(8, int(q.width * k * r.uniform(.92, 1.12))), max(8, int(q.height * k * r.uniform(.92, 1.1)))), Image.LANCZOS)
        q = ImageOps.mirror(q) if flip else q; d = np.array(q).astype(float); d[..., :3] *= r.uniform(.86, 1.08); q = to(d)
        for ox in (0, W, -W):
            px = int(x - q.width / 2) + ox
            if -q.width < px < W: t = Image.new('RGBA', o.size); t.paste(q, (px, int(y))); o = Image.alpha_composite(o, t)
        return q.width
    size = {'round': 1.0, 'long': .95, 'bush': .8}  # (each brought to about the same breadth, then small, middle or big)
    for a, b in js:
        L = b - a; last = (None, None)
        if L < 110: stamp((a + b) / 2, CUT - 26, 'bush', .6, r.random() < .5); continue
        for row in (1, 0):
            x = a + (.12 if row else .015) * L; end = b - (.14 if row else .05) * L
            while x < end:
                u = np.clip((x - a) / L, 0, 1); dome = 1 - (2 * u - 1) ** 2
                pick = [(w, z) for w in ('round', 'long', 'bush') for z in (.62, .9, 1.25) if w != last[0] and z != last[1] and (z < 1.2 or dome > .45)]
                w, z = pick[r.integers(len(pick))]; last = (w, z); k = z * size[w]; h = C[w].height * k
                step = C[w].width * k * r.uniform(.42, .6); stamp(x + step * .5, CUT + 8 - h * (.34 + .16 * dome) - row * (22 + 74 * dome) * r.uniform(.7, 1.15), w, k, r.random() < .5); x += step
    # (no straight cut may show: over it there is paint wherever there is paint under it)
    al = np.array(o)[..., 3]; bare = [x for x in range(W) if al0[CUT + 3, x] > 200 and al[CUT - 6, x] < 235]
    n = 0
    while bare and n < 90: stamp(bare[0] + 40, CUT - 40, 'round' if n % 2 else 'long', .4, r.random() < .5); n += 1; al = np.array(o)[..., 3]; bare = [x for x in range(W) if al0[CUT + 3, x] > 200 and al[CUT - 6, x] < 235]
    # (nor any sky through a clump's soft underside: behind the clumps, down to the old line, the crown's own dark)
    a = np.array(o); solid = a[..., 3] > 200; top = np.where(solid.any(axis=0), solid.argmax(axis=0), H); top = np.max([np.roll(top, d) for d in range(-22, 23, 2)], axis=0); yy = np.arange(H)[:, None]; row = np.array(im.filter(ImageFilter.GaussianBlur(14)))[CUT + 40, :, :3]
    back = np.zeros((H, W, 4), 'uint8'); back[..., :3] = row[None, :, :]; back[..., 3] = 255 * ((yy > top + 6) & (yy < CUT + 6) & (al0[CUT + 3] > 200)[None, :]); o = Image.alpha_composite(Image.fromarray(back).filter(ImageFilter.GaussianBlur(1.5)), o)
    print('crowns', js, 'patched', n, 'bare columns left', len(bare)); return o

def rows(h, ys, cs): t = np.arange(h); return np.stack([np.interp(t, [y * H for y in ys], [c[i] for c in cs]) for i in range(3)], 1)
# (the light stands where the trunks' gaps are seen over the ground of the level, sideways: rows .5 to .67 of the far strip)
SKY = ([-.36, .08, .30, .46, .56, .67, .96], [(66, 78, 110), (86, 100, 133), (130, 143, 166), (196, 201, 198), (244, 240, 212), (240, 235, 208), (140, 146, 164)])
MIST = np.array((200, 204, 210), float)
def far(wood, W=2134):  # (2100 to 2800 wide: stageBackdrops.test.ts)
    grain = np.random.default_rng(1).uniform(-.8, .8, (H, W, 1)); c = to(np.repeat(rows(H, *SKY)[:, None, :], W, axis=1) + grain).convert('RGBA')
    # (one row of them only: a second, nearer one stood in all the gaps and shut the light out)
    for n, lo, hi, foot, shift, turn in [(2, (150, 160, 180), (184, 191, 203), .725, 300, True)]:
        w = W // n; h = round(H * w / wood.width); s = wood.resize((w, h), Image.LANCZOS); s = tint(ImageOps.mirror(s) if turn else s, lo, hi, .97); y = int(H * foot - h * .97); t = Image.new('RGBA', c.size)
        for i in range(-1, n + 1): t.paste(s, (i * w + shift % w, y))
        a = np.array(t); under = a[y + h - 5, :, :3].mean(axis=0); a[y + h - 4:, :, :3] = under; a[y + h - 4:, :, 3] = 255; c = Image.alpha_composite(c, Image.fromarray(a))
        yy = np.arange(H)[:, None] / H; f = np.zeros((H, W, 4)); f[..., :3] = MIST; f[..., 3] = 150 * np.clip(1 - np.abs(yy - foot - .01) / .08, 0, 1) ** 1.3; c = Image.alpha_composite(c, to(f))
    return c.convert('RGB')
def sky(W=2134, h=513):
    ys, cs = SKY; g = rows(h, [(y * H + h - .05 * H) / H for y in ys], cs); a = np.zeros((h, W, 4)); a[..., :3] = g[:, None, :] + np.random.default_rng(2).uniform(-.8, .8, (h, W, 1)); a[..., 3] = 255 * np.clip((h - 1 - np.arange(h)) / (.05 * H), 0, 1)[:, None]; return to(a)
# (the lead, 12-24: behind the big banyan, upright, it was all dark: two gaps between the flutes of its trunk, as its own roots leave them)
GAPS = [([(2190, 800), (2176, 846), (2163, 902), (2153, 960), (2141, 1030), (2126, 1110)], [(2190, 800), (2193, 850), (2188, 905), (2181, 965), (2176, 1035), (2166, 1110)]),
        ([(2264, 712), (2254, 772), (2250, 840), (2243, 905), (2241, 975), (2231, 1040), (2218, 1110)], [(2264, 712), (2272, 768), (2286, 836), (2291, 912), (2303, 985), (2307, 1045), (2322, 1110)])]
ROOTS = [([(2266, 730), (2262, 800), (2269, 870), (2264, 940), (2272, 1010), (2268, 1060), (2275, 1112)], 7), ([(2272, 1000), (2284, 1050), (2300, 1112)], 5)]  # (a root hangs through the wide one)
def smooth(p, n=60):
    from scipy.interpolate import CubicSpline
    a = np.array(p, float); t = np.linspace(0, 1, len(a)); u = np.linspace(0, 1, n); return [tuple(q) for q in np.stack([CubicSpline(t, a[:, i])(u) for i in (0, 1)], 1)]
def gaps(wood):
    k = 3; x0, x1, y0, y1 = 2100, 2340, 700, 1120; box = wood.crop((x0, y0, x1, y1)); m = Image.new('L', (box.width * k, box.height * k)); e = m.copy(); dm, de = ImageDraw.Draw(m), ImageDraw.Draw(e)
    for l, r in GAPS:
        L, Q = [[((x - x0) * k, (y - y0) * k) for x, y in smooth(q)] for q in (l, r)]; dm.polygon(L + Q[::-1], fill=255); de.line(L, fill=255, width=9); de.line(Q, fill=255, width=9)
    for q, w in ROOTS: dm.line([((x - x0) * k, (y - y0) * k) for x, y in smooth(q)], fill=0, width=w * k, joint='curve')
    m, e = [np.array(q.resize(box.size, Image.LANCZOS)) / 255.0 for q in (m, e)]; a = np.array(box).astype(float); fade = np.clip((y1 - y0 - 1 - np.arange(box.height)) / 40, 0, 1)[:, None]  # (they end in the mist of the ground)
    m, e = m * fade, e * fade; a[..., 3] *= 1 - m * (1 - e); a[..., :3] = a[..., :3] * (1 - e[..., None]) + np.array((14, 16, 24)) * e[..., None]; a[..., 3] = np.maximum(a[..., 3], 255 * e * (m > 0)); wood = wood.copy(); wood.paste(to(a), (x0, y0)); return wood
def mid(wood):
    a = np.array(tint(gaps(wood), (44, 47, 68), (194, 200, 209), .84)).astype(float); k = .30 * np.clip(1 - np.abs(np.arange(H) / H - .76) / .17, 0, 1)[:, None, None]; a[..., :3] += (MIST - a[..., :3]) * k; return to(a)

def low(im, over=230):
    """its lowest rows go down softly into one even dark: under them the game goes on in the last row's colour, and in a hole a level line stood where the leaves ended (the lead, 12-26)"""
    a = np.array(im).astype(float); flat = a[-1, :, :3].mean(axis=0) * .9; h = a.shape[0]; k = np.clip((np.arange(h) - (h - over)) / (over - 6), 0, 1); k = (k * k * (3 - 2 * k))[:, None, None]; a[..., :3] += (flat - a[..., :3]) * k; return to(a)

if __name__ == '__main__':
    out, stem = sys.argv[1], (sys.argv[2:] + ['w8gray'])[0]; os.makedirs(out, exist_ok=True); w = crowned()
    for n, im in (('far', far(w)), ('sky', sky()), ('mid', mid(w)), ('near', low(tint(load('near'), (24, 26, 38), (214, 218, 214), .7)))): im.save(f'{out}/{stem}-{n}.webp', quality=84, method=5); print(n, im.size, os.path.getsize(f'{out}/{stem}-{n}.webp') // 1024, 'KB')
