"""THE NIGHT-WING MONARCH FROM OUR OWN PAINT (8-10; DIRECT-62): python3 tools/art/w8/monarch.py -> src/assets/w8/monarch.webp + .json (carvedSheet.ts reads it).
Her body, her face and her folded wings are the sleeping bat we own and never showed (w1to4art/w3-new.webp#bat-asleep); her spread wing and her open eye the fruit bat's of World 8 (w6to10/creatures/fruitbat-fly).
Dyed to the old Monarch's colours (enemies/monarch-atlas.webp: slate fur, plum wings, a silver ruff); her eyes gold, never red. The moon's light runs along the INSIDE of her edge, from above, once for her
hanging (`h`) and once upright (`u`). Units: her own px, 360 from her feet to the tips of her ears; (0, 0) is where her feet hold the bough."""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

R = os.path.join(os.path.dirname(__file__), '../../..'); A = lambda p: Image.open(os.path.join(R, 'src/assets', p)).convert('RGBA')
AX, AY = 250.5, 60  # her middle, and where her claws close, in the crop
src = A('w1to4art/w3-new.webp').crop((624, 0, 1014, 420))
W, H = 502, 440; bat = Image.new('RGBA', (W, H)); bat.paste(src, (0, 0))
half = [(250, 121), (237, 109), (224, 93), (227, 88), (222, 77), (224, 60), (216, 54), (207, 55), (199, 57), (190, 66), (192, 76), (203, 91), (206, 101), (200, 120), (193, 143), (196, 152), (210, 163), (202, 180), (196, 200), (193, 230), (194, 250),
        (183, 256), (190, 283), (205, 311), (197, 320), (192, 338), (196, 356), (190, 362), (183, 376), (180, 400), (185, 420), (201, 419), (216, 407), (227, 393), (238, 401), (250, 406)]
whole = half + [(2 * AX - x, y) for x, y in reversed(half)]


def poly(ps, size, soft=0.7, k=4):
    m = Image.new('L', (size[0] * k, size[1] * k)); ImageDraw.Draw(m).polygon([(x * k, y * k) for x, y in ps], fill=255)
    m = m.resize(size, Image.LANCZOS); return m.filter(ImageFilter.GaussianBlur(soft)) if soft else m


def mul(im, m):
    o = im.copy(); o.putalpha(Image.fromarray((np.asarray(im.getchannel('A'), float) * np.asarray(m, float) / 255).astype('uint8'))); return o


def dye(im, stops, pink=None):
    """her own light and dark, in other colours; `pink`: where the ears stay rosy"""
    a = np.asarray(im, float); lum = (a[..., 0] * .3 + a[..., 1] * .55 + a[..., 2] * .15) / 255; xs = [s[0] for s in stops]
    out = np.stack([np.interp(lum, xs, [s[1][c] for s in stops]) for c in range(3)] + [a[..., 3]], -1)
    if pink is not None:
        rosy = np.clip((a[..., 0] - a[..., 1] - 38) / 30, 0, 1) * np.clip((a[..., 2] - a[..., 1] + 14) / 14, 0, 1) * (np.asarray(pink, float) / 255); q = np.stack([np.interp(lum, [0, .3, .7], c) for c in ((40, 120, 226), (24, 66, 160), (48, 104, 190))], -1)
        out[..., :3] = out[..., :3] * (1 - rosy[..., None]) + q * rosy[..., None]
    return Image.fromarray(out.clip(0, 255).astype('uint8'), 'RGBA')


FUR = [(0, (12, 12, 30)), (.12, (30, 32, 62)), (.3, (74, 80, 124)), (.45, (118, 128, 176)), (.58, (164, 176, 218)), (.72, (212, 222, 250)), (1, (244, 248, 255))]
SKIN = [(0, (13, 10, 30)), (.1, (34, 26, 56)), (.16, (58, 45, 86)), (.24, (86, 69, 120)), (.36, (130, 112, 166)), (.6, (190, 172, 226)), (1, (240, 236, 255))]


def moon(im, up, deep=7, most=.95):
    """light along the inside of the edge: from above, and a breath of it all round; no line outside her"""
    a = np.asarray(im, float); al = a[..., 3] / 255; pad = Image.new('L', (im.width + 40, im.height + 40)); pad.paste(im.getchannel('A'), (20, 20))
    b = np.asarray(pad.filter(ImageFilter.GaussianBlur(deep / 1.6)), float) / 255; gy, gx = np.gradient(b); g = np.hypot(gx, gy) + 1e-6; ny = (gy / g * (1 if up else -1)); f = b[20:-20, 20:-20]; ny = ny[20:-20, 20:-20]; gx = (gx / g)[20:-20, 20:-20]
    edge = np.clip((0.9 - f) / .36, 0, 1) * al; side = np.clip(ny * .9 + gx * .35 + .18, 0, 1) * .8 + .16
    k = (edge * side * most)[..., None]; a[..., :3] = a[..., :3] * (1 - k) + np.array([206, 226, 255.]) * k; return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')


bm = poly(whole, (W, H)); ears = poly([(178, 355), (232, 355), (232, 425), (178, 425)], (W, H), 0); ears.paste(ears.transpose(Image.FLIP_LEFT_RIGHT), (1, 0), ears.transpose(Image.FLIP_LEFT_RIGHT))
body = dye(mul(bat, bm), FUR, ears)
# (the silver ruff is hers: a breath more light over it)
# (asleep, a child sees it at once: the two lines of her shut eyes a little stronger)
for x0 in (206, 258):
    b = (x0, 326, x0 + 38, 352); c = body.crop(b); dark = c.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.6)); m = Image.fromarray((np.clip((50 - np.asarray(dark.convert('L'), float)) / 22, 0, 1) * 255).astype('uint8')); dark.putalpha(c.getchannel('A')); c.paste(Image.new('RGBA', c.size, (14, 12, 34, 255)), (0, 0), m); body.paste(c, b)
ruff = Image.new('L', (W, H)); ImageDraw.Draw(ruff).ellipse((206, 250, 295, 300), fill=90); ruff = ruff.filter(ImageFilter.GaussianBlur(9)); a = np.asarray(body, float); k = np.asarray(ruff, float)[..., None] / 255; a[..., :3] += (np.array([236, 242, 255.]) - a[..., :3]) * k * .75; body = Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
# her ears by themselves (she turns them), and fur where they grew
em = poly([(205, 351), (194, 358), (182, 375), (178, 400), (183, 421), (202, 421), (217, 408), (229, 394), (226, 376), (214, 362)], (W, H), .5); ear = mul(body, em)
fur = body.filter(ImageFilter.GaussianBlur(5)); hole = poly([(203, 350), (214, 364), (226, 378), (229, 393), (221, 398), (210, 384), (203, 370), (200, 356)], (W, H), 1.2); a = np.asarray(body, float).copy(); E1 = np.asarray(em, float) / 255; E2 = E1[:, ::-1]; E2 = np.roll(E2, 1, 1); a[..., 3] *= (1 - np.maximum(E1, E2)); body = Image.fromarray(a.astype('uint8'), 'RGBA')
patch = Image.new('RGBA', (W, H), (92, 100, 148, 255)); patch = mul(patch, hole); patch = Image.alpha_composite(patch, patch.transpose(Image.FLIP_LEFT_RIGHT).transform((W, H), Image.AFFINE, (1, 0, -1, 0, 1, 0))); body = Image.alpha_composite(patch, body)
# her folded wing, gone on with under her body, so that it may move
wing = bat.crop((0, 0, 250, H)); w = np.asarray(wing).copy(); hide = np.asarray(poly(half + [(250, 121)], (250, H), 0)) > 20; near = hide & (np.arange(250)[None, :] < 224) & (np.arange(H)[:, None] > 122) & (np.arange(H)[:, None] < 316)
w[hide] = 0; w[near] = (40, 28, 30, 255); w[:, 226:] = 0; w[:122, 200:] = 0; w[400:, 178:] = 0; w[:, :100] = 0; wing = Image.fromarray(w, 'RGBA'); wing = dye(wing, SKIN)
# wrapped up in both of them, her back to him: a bundle, and two ears
shape = poly([(250, 122), (234, 116), (218, 118), (202, 142), (184, 186), (175, 236), (174, 290), (182, 340), (198, 378), (222, 396), (250, 401)] + [(2 * AX - x, y) for x, y in ((222, 396), (198, 378), (182, 340), (174, 290), (175, 236), (184, 186), (202, 142), (218, 118), (234, 116))], (W, H), 1.6)
half_w = wing.transpose(Image.FLIP_LEFT_RIGHT); lay = Image.new('RGBA', (W, H)); lay.paste(half_w, (4 + 256 - (250 - 112) - 0, 0), half_w)  # (its long finger down her middle)
under = Image.new('RGBA', (W, H), (66, 52, 96, 255)); sh = np.asarray(under, float); xx = np.abs(np.arange(W) - AX) / 78; sh[..., :3] *= (1.12 - .55 * xx[None, :, None] ** 1.6).clip(.4, 1.2); under = Image.fromarray(sh.clip(0, 255).astype('uint8'), 'RGBA')
L = lay.transpose(Image.FLIP_LEFT_RIGHT); right = Image.new('RGBA', (W, H)); right.paste(L, (1, 0), L)
wrap = Image.alpha_composite(Image.alpha_composite(under, right), lay); wrap = mul(wrap, shape); rimd = np.asarray(shape.filter(ImageFilter.GaussianBlur(3)), float) / 255; a = np.asarray(wrap, float); a[..., :3] = a[..., :3] * np.clip((rimd - .52) / .3, .18, 1)[..., None]; wrap = Image.fromarray(a.astype('uint8'), 'RGBA')
feet = mul(body, poly([(180, 50), (322, 50), (322, 126), (180, 126)], (W, H), 1.5)); wrap = Image.alpha_composite(feet, wrap)
# the thumb of a wing, that holds a page
claw = mul(wing, poly([(150, 372), (160, 376), (178, 378), (180, 402), (150, 404)], (250, H), 1.0))
# a yawn: a small round dark mouth and her tongue, laid over her own
k = 6; yawn = Image.new('RGBA', (40 * k, 44 * k)); d = ImageDraw.Draw(yawn); d.ellipse((4 * k, 4 * k, 36 * k, 40 * k), fill=(20, 12, 34, 255)); d.ellipse((7 * k, 7 * k, 33 * k, 37 * k), fill=(74, 34, 78, 255)); tongue = Image.new('RGBA', yawn.size); ImageDraw.Draw(tongue).ellipse((10 * k, 4 * k, 30 * k, 21 * k), fill=(226, 134, 160, 255))
tongue.putalpha(Image.fromarray(np.minimum(np.asarray(tongue.getchannel('A')), np.where(((np.arange(44 * k)[:, None] - 22 * k) / (15 * k)) ** 2 + ((np.arange(40 * k)[None, :] - 20 * k) / (13 * k)) ** 2 < 1, 255, 0)).astype('uint8'))); yawn = Image.alpha_composite(yawn, tongue).filter(ImageFilter.GaussianBlur(k * .7)).resize((40, 44), Image.LANCZOS)
# her spread wing: the fruit bat's near one
j = json.load(open(os.path.join(R, 'src/assets/w6to10/creatures/fruitbat-fly.json'))); f = j['frames'][j['seq']['fly'][0]]; fly = A('w6to10/creatures/fruitbat-fly-anim.webp').crop((f['x'], f['y'], f['x'] + 250, f['y'] + 230))
al = fly.getchannel('A').filter(ImageFilter.GaussianBlur(1.1)); fly.putalpha(al.point(lambda v: max(0, min(255, int((v - 100) * 2.6)))))  # (its cut edge was steps)
spread = mul(fly, poly([(-2, 12), (30, -2), (90, -2), (140, 20), (152, 27), (150, 14), (166, 14), (173, 40), (196, 72), (216, 92), (232, 105), (226, 122), (209, 119), (188, 132), (165, 149), (158, 141), (150, 130), (120, 108), (104, 120), (97, 114), (80, 80), (44, 66), (40, 40), (20, 24)], fly.size)).crop((0, 0, 234, 152)); spread = dye(spread, SKIN)
spread = spread.resize((round(234 * 1.3), round(152 * 1.3)), Image.LANCZOS)
# her open eye, and half shut: the gold ones that look out of the old tree in 8-2 (w8/giant.webp, ART-W6), a little more honey than orange; and paper white is no light of the moon
g = json.load(open(os.path.join(R, 'src/assets/w8/giant.json'))); G = A('w8/giant.webp')


def eye(n):
    b = g[n]; c = G.crop((b[0] + 31, b[1] + 28, b[0] + 177, b[1] + 174)); a = np.asarray(c, float); warm = np.clip((a[..., 0] - a[..., 2] - 40) / 60, 0, 1)[..., None]
    a[..., :3] = a[..., :3] * (1 - warm) + (a[..., :3] * np.array([1.0, 1.08, 1.05]) + np.array([12, 18, 14.])) * warm; return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA').resize((74, 74), Image.LANCZOS)


# a page: the written sheet of our scroll (items/scroll.webp), its own ragged sides, laid level
S = A('items/scroll.webp'); page = mul(S, poly([(163, 122), (200, 116), (262, 104), (330, 92), (372, 84), (380, 120), (384, 150), (380, 168), (390, 190), (396, 228), (404, 262), (398, 276), (350, 284), (300, 292), (230, 304), (178, 312), (180, 280), (172, 250), (178, 232), (168, 206), (170, 176), (160, 150)], S.size, 1.1)).rotate(-9.5, Image.BICUBIC, center=(280, 200)).crop((140, 80, 430, 330)); page = page.crop(page.getbbox()); page = page.resize((120, round(120 * page.height / page.width)), Image.LANCZOS)
q = np.asarray(page, float); q[..., :3] = (q[..., :3] - 128) * 1.12 + 128 + np.array([26, 28, 44]); page = Image.fromarray(q.clip(0, 255).astype('uint8'), 'RGBA')
# one of Dot's feathers (props/dot-props.webp), standing: folded down it is her own teal, raised it is gold, and white
F = A('props/dot-props.webp').crop((1055, 529, 1251, 741)).rotate(32, Image.BICUBIC, expand=True); F = F.crop(F.getbbox()); F = F.resize((round(F.width * 170 / F.height), 170), Image.LANCZOS)
tint = lambda im, c: Image.fromarray(np.concatenate([(np.asarray(im, float)[..., :3] * np.array(c)).clip(0, 255), np.asarray(im, float)[..., 3:]], -1).astype('uint8'), 'RGBA')

# THE PLACE SHE WILL HANG AT: only her outline, a breath of moonlight, as 8-2 shows the boughs of the other world
al = np.maximum(np.asarray(bat.getchannel('A'), float), 0); ga = Image.fromarray(al.astype('uint8')).filter(ImageFilter.GaussianBlur(1.5)).point(lambda v: 255 if v > 110 else 0); big_ = ga.filter(ImageFilter.MaxFilter(7)); thin_ = ga.filter(ImageFilter.MinFilter(5)); ln = (np.asarray(big_, float) - np.asarray(thin_, float)); ln = np.asarray(Image.fromarray(ln.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6)), float); gl = np.asarray(big_.filter(ImageFilter.GaussianBlur(7)), float) * .16
ghost = Image.fromarray(np.dstack([np.full(ln.shape, 226.), np.full(ln.shape, 222.), np.full(ln.shape, 255.), np.maximum(ln * .95, gl)]).clip(0, 255).astype('uint8'), 'RGBA')
# Dot with a wing over her eyes: she cannot look (characters/dot-perch-atlas.webp: her own wing, lifted)
B = A('characters/dot-perch-atlas.webp'); d0 = B.crop((264, 210, 528, 420)); d2 = B.crop((528, 210, 792, 420)); W0 = mul(d2, poly([(48, 100), (70, 88), (120, 82), (160, 84), (176, 100), (172, 128), (150, 144), (122, 142), (80, 126), (50, 112)], d2.size, 1.0))
T = Image.new('RGBA', (264, 250)); T.paste(W0, (0, 40)); T = T.rotate(-62, Image.BICUBIC, center=(160, 150)); hid = Image.new('RGBA', (264, 250)); hid.paste(d0, (0, 40)); hid = Image.alpha_composite(hid, T)

parts = {}
def add(n, im, x, y, s=1.0): b = im.getbbox(); parts[n] = (im.crop(b), (x + b[0]) * s, (y + b[1]) * s, s)
up = lambda im: im.rotate(180)
add('body-h', moon(body, True), -AX, -AY); add('body-u', moon(up(body), True), -(W - AX), -(H - AY))
add('fold-h', moon(wing, True), -AX, -AY); add('fold-u', moon(up(wing), True), -(250 - AX), -(H - AY))
EX, EY = 212, 370
add('ear-h', moon(ear, True), -EX, -EY); add('ear-u', moon(up(ear), True), -(W - EX), -(H - EY)); add('wrap', moon(wrap, True, 9), -AX, -AY); add('claw', moon(claw, True), -178, -386); add('yawn-h', yawn, -20, -22); add('yawn-u', up(yawn), -20, -22)
add('ghost', ghost, -AX, -AY); add('dotHid', hid, -126, -247)
# HIS LIDS, from inside: the dark fur round his own eyes (w8/mountain.webp, ART-W6), laid on and on in patches that are cut where they meet with the least to see (no mirror image: it stood there as a seam down
# the middle, the lead 12-26), a tile that goes on into itself; plum for the night, and quiet
def quilt(src, w, h, B=72, O=24, seed=8):
    r = np.random.default_rng(seed); s = B - O; ny, nx = -(-h // s) + 1, -(-w // s) + 1; out = np.zeros((ny * s + O, nx * s + O, 3)); H8, W8 = src.shape[:2]
    def cut(e):  # the way of least difference down through e
        c = e.copy()
        for i in range(1, len(c)): p = np.pad(c[i - 1], 1, constant_values=1e9); c[i] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
        k = int(c[-1].argmin()); m = np.zeros_like(e)
        for i in range(len(c) - 1, -1, -1):
            m[i, k:] = 1
            if i: lo = max(0, k - 1); k = lo + int(c[i - 1][lo:k + 2].argmin())
        return m
    for j in range(ny):
        for i in range(nx):
            y, x = j * s, i * s; best = None
            for _ in range(140):
                v, u = r.integers(0, H8 - B), r.integers(0, W8 - B); p = src[v:v + B, u:u + B]; e = 0
                if i: e += ((p[:, :O] - out[y:y + B, x:x + O]) ** 2).sum()
                if j: e += ((p[:O] - out[y:y + O, x:x + B]) ** 2).sum()
                if best is None or e < best[0]: best = (e, p)
            p = best[1]; m = np.ones((B, B))
            if i: m[:, :O] = np.minimum(m[:, :O], cut(((p[:, :O] - out[y:y + B, x:x + O]) ** 2).sum(-1)))
            if j: m[:O] = np.minimum(m[:O], cut(((p[:O] - out[y:y + O, x:x + B]) ** 2).sum(-1).T).T)
            m = np.asarray(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6)), float)[..., None] / 255
            if not i and not j: m[:] = 1
            out[y:y + B, x:x + B] = out[y:y + B, x:x + B] * (1 - m) + p * m
    return out


def endless(q, w, h, f=56):
    """its far edges run over into its near ones"""
    q = q[:h + f, :w + f].copy(); u = np.linspace(0, 1, f); u = u * u * (3 - 2 * u)
    q[:, :f] = q[:, w:w + f] * (1 - u[None, :, None]) + q[:, :f] * u[None, :, None]; q[:f] = q[h:h + f] * (1 - u[:, None, None]) + q[:f] * u[:, None, None]; return q[:h, :w]


M = A('w8/mountain.webp').crop((1130, 500, 1430, 780)); q = np.asarray(M, float)[..., :3]; low = np.asarray(M.filter(ImageFilter.GaussianBlur(22)), float)[..., :3]; q = q - low; q = endless(quilt(q, 420 + 80, 440 + 80), 420, 440)
q = q.mean(-1, keepdims=True) * np.array([1.05, .85, 1.0]) + np.array([62, 42, 66]); add('lidfur', Image.fromarray(np.dstack([q.clip(0, 255), np.full(q.shape[:2], 255)]).astype('uint8'), 'RGBA'), 0, 0)
# HER BED: the wood's own moss and small flowers (blooms.webp mossA), thin at both ends
bl = json.load(open(os.path.join(R, 'src/assets/w8/blooms.json')))['mossA']; mo = A('w8/blooms.webp').crop((bl[0], bl[1], bl[0] + bl[2], bl[1] + bl[3])); q = np.asarray(mo, float); xs = np.arange(mo.width) / mo.width; q[..., 3] *= np.clip(np.minimum(xs, 1 - xs) / .22, 0, 1)[None, :] ** .8 * (np.arange(mo.height)[:, None] < 44 - 14 * np.abs(xs - .5)[None, :] * 2); q[..., :3] *= 1.18; add('bed', Image.fromarray(q.clip(0, 255).astype('uint8'), 'RGBA'), -mo.width / 2, 0)
add('eye', eye('eyes3'), -37, -37); add('half', eye('eyes2'), -37, -37); add('page', page, -page.width / 2, -page.height / 2)
for n, c in (('plumeGold', (1.0, .86, .46)), ('plumeWhite', (1.04, 1.04, 1.04))): add(n, tint(F, c), -F.width / 2, -F.height)
add('spread-u', moon(spread, True), -215 * 1.3, -110 * 1.3); s2 = spread.transpose(Image.FLIP_TOP_BOTTOM); add('spread-h', moon(s2, True), -215 * 1.3, -(152 - 110) * 1.3)
# HIS LASHES, five, each its own bend, thin to nothing, the light on one side: they hang from the edge of his lid (0, 0 is where the first one grows; one every 28)
def lash(bend, long, k=6):
    im = Image.new('RGBA', (28 * k, 64 * k)); d = ImageDraw.Draw(im)
    for i in range(400):
        u = i / 399; x = 14 + bend * u * u; y = 2 + long * u; r = 1.9 * (1 - u) ** .8 + .12; d.ellipse([(x - r) * k, (y - r) * k, (x + r) * k, (y + r) * k], fill=(26, 14, 26, 255))
        if .06 < u < .8: r2 = r * .3; d.ellipse([(x - r * .45 - r2) * k, (y - r2) * k, (x - r * .45 + r2) * k, (y + r2) * k], fill=(96, 62, 66, 255))
    return im.resize((28, 64), Image.LANCZOS)
row5 = Image.new('RGBA', (140, 64))
for i, (b5, l5) in enumerate(((3, 44), (5, 52), (7, 38), (4, 56), (8, 47))): row5.paste(lash(b5, l5), (28 * i, 0))
add('lashes', row5, 0, 0)
# A LEAF OF HER BOOK, with nothing written on it (the last picture turns all her pages once; the words are set by the game): the same scroll, its ink taken out from what lies round it, twice as big, the grain put back
w9 = S.crop((166, 112, 384, 268)).convert('RGB'); q = np.asarray(w9, float); clean = np.asarray(w9.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(7)), float)
L9 = (520, 372); big9 = np.asarray(Image.fromarray(clean.astype('uint8')).resize(L9, Image.BICUBIC), float); rng9 = np.random.default_rng(5); yy, xx = np.mgrid[0:L9[1], 0:L9[0]]
soft = lambda k, a: (lambda z: (z - z.mean()) / z.std() * a)(np.asarray(Image.fromarray((rng9.random((L9[1] // k + 2, L9[0] // k + 2)) * 255).astype('uint8')).resize((L9[0], L9[1]), Image.BICUBIC), float))
edge = np.minimum(np.minimum(xx, L9[0] - 1 - xx), np.minimum(yy, L9[1] - 1 - yy)) - 7 - soft(26, 2.6) - soft(7, 1.3); body = big9.mean((0, 1)) + (big9 - big9.mean((0, 1))) * .5 + (soft(2, 1.6) + soft(9, 2.2) + soft(60, 3.5))[..., None] + np.array([20, 20, 30]); worn = np.clip(1 - edge / 34, 0, 1)[..., None] ** 1.7
body = body * (1 - worn * .42) + np.array([150, 96, 58]) * worn * .42; line = np.clip(1.6 - np.abs(edge - 1.2), 0, 1)[..., None] * .55; body = body * (1 - line) + np.array([92, 52, 40]) * line
add('leaf', Image.fromarray(np.dstack([body.clip(0, 255), np.clip(edge + .5, 0, 1) * 255]).astype('uint8'), 'RGBA'), -L9[0] / 2, 0)

if __name__ == '__main__':
    # (what is only ever seen small is kept small: a big picture shrunk every frame is what a phone pays for)
    LESS = {'eye': .55, 'half': .55, 'page': .7, 'plumeGold': .55, 'plumeWhite': .55, 'dotHid': .5, 'claw': .8, 'ghost': .6, 'yawn-h': .8, 'yawn-u': .8, 'bed': .75}; full = {n: q[0].size for n, q in parts.items()}
    for n, k in LESS.items(): im, *r = parts[n]; parts[n] = (im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS), *r)
    x = y = h = 0; at = {}; WID = 1400
    for n, (im, *_r) in parts.items():
        if x + im.width > WID: x = 0; y += h + 2; h = 0
        at[n] = (x, y); x += im.width + 2; h = max(h, im.height)
    sheet = Image.new('RGBA', (WID, y + h))
    for n, (im, *_r) in parts.items(): sheet.paste(im, at[n])
    sheet.save(os.path.join(R, 'src/assets/w8/monarch.webp'), quality=90, method=6, exact=False)
    json.dump({n: [*at[n], im.width, im.height, round(px, 2), round(py, 2), *full[n]] for n, (im, px, py, s) in parts.items()}, open(os.path.join(R, 'src/assets/w8/monarch.json'), 'w')); print({n: im.size for n, (im, *_r) in parts.items()}, sheet.size)
