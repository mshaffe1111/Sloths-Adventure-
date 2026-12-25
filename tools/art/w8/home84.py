#!/usr/bin/env python3
"""8-4 LANTERN RUN'S SHEET (DIRECT-68, 12-25), made only of pictures the game already owns; nothing is drawn new and nothing was bought.

  python3 tools/art/w8/home84.py      writes src/assets/w8/home.webp and home.json (partSheet.ts: in the picture x, y, w, h; in the game's px x, y, w, h)
                                      and the level's sky, src/assets/backdrops/w8deep-sky.webp and -far.webp (World 6's night, its moon taken out)

The flower is World 5's moonflower (w5moon/moonflower.webp): the open one without its stem, its light warm at the throat and its veins kept; the bud, hung head down, for one he took and,
pale blue, for a cold one. `front` is its two front petals, laid over his lap. The crown is the firefly tree's (w8/lantern.webp), whose top the old picture cuts off flat: two of its own
clumps of leaves are laid over the cut and two over its trunk. The trunk is World 8's kit's, its wood twice, once upside down, so that it meets itself without a seam.
"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'))
A = 'src/assets/'
rd = lambda p: Image.open(A + p).convert('RGBA')

def poly(im, pts, soft=0.8):
    q = Image.new('L', im.size, 0); ImageDraw.Draw(q).polygon(pts, fill=255); q = q.filter(ImageFilter.GaussianBlur(soft))
    a = np.asarray(im).copy(); a[..., 3] = (a[..., 3].astype(float) * np.asarray(q) / 255).astype('uint8'); return Image.fromarray(a)
lum = lambda a: (a[..., :3] * [.3, .59, .11]).sum(-1, keepdims=True)
def paint(im, ramp, throat=None, mid=205, gain=1.55):
    """its light and shade drawn out round `mid`, then coloured by a ramp (dark, body, bright); `throat`: (x, y, r) where the light sits in it"""
    a = np.asarray(im).astype(float).copy(); g = np.clip((lum(a) - mid) * gain + mid, 0, 255)[..., 0] / 255
    # (what turns away from the throat is deeper: a petal, not a flat yellow)
    if throat:
        y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; far = np.clip(np.hypot(x - throat[0], y - throat[1]) / throat[2], 0, 1); g = g * (1.06 - .34 * far ** 1.3)
    xs = np.linspace(0, 1, len(ramp)); a[..., :3] = np.stack([np.interp(g, xs, [c[k] for c in ramp]) for k in range(3)], -1)
    return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))

# the flower
m = rd('w5moon/moonflower.webp')
stem = [(640, 690), (640, 641), (520, 629), (489, 622), (452, 674), (396, 614), (368, 631), (240, 641), (240, 690)]
head = poly(m, [(0, 0), (884, 0), (884, 690)] + stem + [(0, 690)]).crop((0, 0, 884, 690))
front = poly(m, [(120, 470), (186, 432), (270, 398), (372, 432), (441, 470), (510, 432), (610, 398), (716, 432), (760, 500), (770, 690)] + stem + [(120, 690)]).crop((0, 0, 884, 690))
bud = m.crop((890, 0, 1200, 665)).rotate(180)
leaf = m.crop((470, 712, 712, 838))
GOLD = [(58, 36, 20), (120, 74, 30), (196, 130, 44), (240, 184, 74), (255, 222, 128), (255, 244, 196)]
AMBER = [(56, 26, 16), (112, 50, 22), (176, 88, 32), (222, 126, 48), (246, 168, 84), (255, 214, 146)]
DUSK = [(20, 22, 34), (34, 38, 56), (52, 58, 82), (72, 80, 108), (92, 102, 132), (112, 124, 154)]
ICE = [(24, 34, 62), (52, 74, 126), (92, 124, 190), (134, 168, 230), (178, 206, 250), (226, 240, 255)]
T = (441, 440, 470)
parts = {}  # name: (picture, game px x, y, w, h)
W, H = 78, 78 * 690 / 884
for n, im, r in (('open', head, GOLD), ('front', front, GOLD), ('double', head, AMBER)): parts[n] = (paint(im, r, T), -W / 2, -H * .62, W, H)
for n, r in (('shut', DUSK), ('cold', ICE)): parts[n] = (paint(bud, r, None, 185, 1.4), -17, -36, 34, 73)
lf = np.asarray(leaf).astype(float).copy(); lf[..., :3] *= (.8, .92, .85); parts['leaf'] = (Image.fromarray(lf.astype('uint8')), 0, -23, 46, 24)

# his jar (empty: the lights in it are counted and drawn alive), and the moth
L = rd('w8/lantern.webp'); jar = np.asarray(L.crop((67, 0, 129, 110))).astype(float).copy()
hot = (jar[..., 0] > jar[..., 2] + 6) & (np.arange(110)[:, None] > 42) & (np.arange(110)[:, None] < 100) & (np.arange(62)[None] > 8) & (np.arange(62)[None] < 54)
hot = np.asarray(Image.fromarray((hot * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0
clean = np.median(jar[50:95, 14:48][~hot[50:95, 14:48]], axis=0); jar[hot, :3] = clean[:3]
parts['jar'] = (Image.fromarray(jar.astype('uint8')), -11.5, -20.5, 23, 41)
parts['moth'] = (L.crop((133, 0, 299, 96)), -27, -16, 54, 31)

# the tree: the kit's great trunk, its foot, and its wood to go on for ever; the crown
K = rd('kits/w8.webp'); TOP = 8; tr = K.crop((142, TOP, 514, 604)); k = 290 / 372  # (the kit's cut lies in ink: that line would lie across the trunk at every join)
parts['foot'] = (tr, -145, -(604 - TOP) * k + 2, 290, (604 - TOP) * k)
wood = tr.crop((0, 0, 372, 300)); two = Image.new('RGBA', (372, 600)); two.paste(wood, (0, 0)); two.paste(wood.transpose(Image.FLIP_TOP_BOTTOM), (0, 300))
parts['wood'] = (two, -145, -600 * k, 290, 600 * k)
C = L.crop((513, 0, 1107, 440)); 
# (one clump of its leaves, along its own ink line, in the picture at twice its size)
TUFT = [(72, 390), (105, 372), (112, 350), (150, 334), (195, 344), (215, 352), (235, 330), (275, 321), (315, 340), (328, 382), (345, 355), (375, 344), (397, 365), (402, 384), (440, 374), (482, 385), (490, 410), (472, 431), (500, 440), (509, 465),
        (500, 491), (470, 498), (456, 494), (461, 520), (446, 538), (420, 538), (399, 529), (390, 551), (360, 558), (336, 551), (342, 580), (325, 606), (300, 616), (277, 613), (274, 645), (250, 671), (225, 676), (200, 666), (183, 645), (180, 627),
        (165, 638), (145, 631), (131, 610), (132, 585), (145, 565), (155, 556), (110, 545), (75, 543), (40, 541), (15, 526), (2, 500), (4, 475), (20, 455), (55, 445), (75, 437), (45, 436), (26, 420), (27, 404), (60, 404)]
tuft = poly(C, [(x / 2, y / 2) for x, y in TUFT], .6)
def crisp(im, k):
    """bigger by k, its ink about as fine as it was: drawn up, each line's soft rim given back to the leaf beside it, and sharpened a little"""
    b = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); al = np.asarray(b.getchannel('A')).astype(float); q = b.convert('RGB')
    q = Image.blend(q, q.filter(ImageFilter.MaxFilter(3)), .6).filter(ImageFilter.UnsharpMask(1.6, 70, 2)).convert('RGBA')
    q.putalpha(Image.fromarray(np.clip((al - 96) * 2.6 + 96, 0, 255).astype('uint8'))); return q
crown = Image.new('RGBA', (660, 540)); ox, oy = 33, 78
def lay(im, x, y, k, flip=False, dim=1.0):
    b = im.crop(im.getbbox()); b = b.transpose(Image.FLIP_LEFT_RIGHT) if flip else b; b = b.resize((round(b.width * k), round(b.height * k)), Image.LANCZOS)
    a = np.asarray(b).astype(float).copy(); a[..., :3] *= dim; b = Image.fromarray(np.clip(a, 0, 255).astype('uint8')); crown.alpha_composite(b, (round(ox + x - b.width / 2), round(oy + y - b.height / 2)))
crown.alpha_composite(poly(C, [(0, 0), (594, 0), (594, 440), (400, 440), (400, 372), (210, 372), (210, 440), (0, 440)], 1), (ox, oy))
# (over the flat cut, the back ones first; then over the trunk)
for x, y, k, flip, dim in ((212, 30, .8, 0, .92), (396, 34, .84, 1, .92), (330, -8, .78, 1, 1.0), (262, 2, .86, 0, 1.06), (236, 372, .8, 1, .8), (372, 374, .82, 0, .84), (304, 398, .7, 1, .92)): lay(tuft, x, y, k, bool(flip), dim)
tq = tuft.crop(tuft.getbbox()); parts['tuft'] = (crisp(tq, 1.1), -62, -46, 124, 124 * tq.height / tq.width)  # (on the end of each trunk he climbs)
c0 = 1.42; parts['crown'] = (crisp(crown, 2.1), -330 * c0, -290 * c0, 660 * c0, 540 * c0)

# the gate, shut and open
G = rd('props/gates/w8.webp'); gw = 176; kg = gw / 487
parts['gate'] = (G.crop((0, 0, 487, 552)), -gw / 2, -552 * kg + 4, gw, 552 * kg)
parts['gateOpen'] = (G.crop((490, 0, 974, 566)), -gw / 2, -566 * kg + 8, gw, 566 * kg)

SCALE = {'open': 3, 'front': 3, 'double': 3, 'shut': 3, 'cold': 3, 'leaf': 2.5, 'moth': 2.2, 'gate': 2.2, 'gateOpen': 2.2}
cut = {}
for n, (im, x, y, w, h) in parts.items():
    if n in SCALE: im = im.resize((round(w * SCALE[n]), round(h * SCALE[n])), Image.LANCZOS)
    cut[n] = (im, [round(v, 2) for v in (x, y, w, h)])
at, X, Y, row = {}, 0, 0, 0
for n in sorted(cut, key=lambda q: -cut[q][0].height):
    im = cut[n][0]
    if X + im.width > 1400: X, Y, row = 0, Y + row + 4, 0
    at[n] = [X, Y, im.width, im.height] + cut[n][1]; X += im.width + 4; row = max(row, im.height)
sheet = Image.new('RGBA', (max(v[0] + v[2] for v in at.values()), Y + row))
for n, v in at.items(): sheet.paste(cut[n][0], (v[0], v[1]))
sheet.save(A + 'w8/home.webp', quality=90, method=6); json.dump(at, open(A + 'w8/home.json', 'w'))
print('home.webp', sheet.size, os.path.getsize(A + 'w8/home.webp') // 1024, 'KB')

# the sky: each row of World 6's night carried straight across its moon from both sides, and the moon's light on the water with it
z = 2159 / 1400; rng = np.random.default_rng(8)
def smooth(v, n):
    w = np.ones(n) / n; p = np.pad(v, ((n // 2, n // 2), (0, 0)), 'edge'); return np.stack([np.convolve(p[:, c], w, 'valid')[:len(v)] for c in range(3)], 1)
def fill(a, x0, x1, y0, y1, soft=60, n=41, grain=1.2, fade=0):
    x0, x1 = int(x0 * z), int(x1 * z); y1 = min(y1, a.shape[0])
    l, r = (smooth(np.percentile(a[y0:y1, q0:q1], 40, 1), n) for q0, q1 in ((x0 - 190, x0 - 4), (x1 + 4, x1 + 190)))
    u = np.linspace(0, 1, x1 - x0)[None, :, None]; u = u * u * (3 - 2 * u); f = l[:, None] * (1 - u) + r[:, None] * u + rng.normal(0, grain, (y1 - y0, x1 - x0))[..., None]
    q = np.minimum(1, np.minimum(np.arange(x1 - x0), np.arange(x1 - x0)[::-1]) / soft)[None, :, None]; q = q * q * (3 - 2 * q)
    if fade: e = np.minimum(1, np.arange(y1 - y0)[::-1] / fade)[:, None, None]; q = q * e * e * (3 - 2 * e)
    a[y0:y1, x0:x1] = a[y0:y1, x0:x1] * (1 - q) + f * q
B = A + 'backdrops/'; put = lambda a, n: Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(B + n, quality=90, method=6)
s = np.asarray(Image.open(B + 'w6night-sky.webp').convert('RGB')).astype(float).copy(); fill(s, 640, 1190, 0, 513, 120, 91); put(s, 'w8deep-sky.webp')
f = np.asarray(Image.open(B + 'w6night-far.webp').convert('RGB')).astype(float).copy(); y = lambda d: int((d - 352) * z)
fill(f, 640, 1160, 0, y(590), 120, 91, fade=90); fill(f, 640, 1130, y(913), 1302, 40, 31, .8); put(f, 'w8deep-far.webp')
print('w8deep', *(os.path.getsize(B + f'w8deep-{q}.webp') // 1024 for q in ('sky', 'far')), 'KB')
