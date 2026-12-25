#!/usr/bin/env python3
"""8-4 LANTERN RUN'S SHEET (DIRECT-68, 12-25), made only of pictures the game already owns; nothing is drawn new and nothing was bought.

  python3 tools/art/w8/home84.py      writes src/assets/w8/home.webp and home.json (partSheet.ts: in the picture x, y, w, h; in the game's px x, y, w, h)
                                      and the level's sky, src/assets/backdrops/w8deep-sky.webp and -far.webp (World 6's night, its moon taken out)

The flower is World 5's moonflower (w5moon/moonflower.webp): the open one without its stem, its light warm at the throat and its veins kept; the bud, hung head down, for one he took and,
pale blue, for a cold one. `front` is its two front petals, laid over his lap. The crown is ART-W6's leafy domes, those without hanging moss (crowns.webp of 8-6, t-eng-swim f67a213e6; kept
with their great tree seen from afar in reference/art/w8-home/leafy.webp), laid over each other and turned from the sea's green to night blue. The trunk is World 8's kit's, its wood twice, once upside down, so that it meets itself without a seam.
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
EMBER = [(30, 22, 26), (62, 42, 36), (104, 68, 44), (146, 98, 54), (186, 132, 74), (214, 168, 106)]
T = (441, 440, 470)
parts = {}  # name: (picture, game px x, y, w, h)
W, H = 78, 78 * 690 / 884
for n, im, r in (('open', head, GOLD), ('front', front, GOLD), ('double', head, AMBER)): parts[n] = (paint(im, r, T), -W / 2, -H * .62, W, H)
for n, r in (('shut', DUSK), ('cold', ICE), ('ember', EMBER)): parts[n] = (paint(bud, r, None, 185, 1.4), -17, -36, 34, 73)
lf = np.asarray(leaf).astype(float).copy(); lf[..., :3] *= (.8, .92, .85); parts['leaf'] = (Image.fromarray(lf.astype('uint8')), 0, -23, 46, 24)

# his jar (empty: the lights in it are counted and drawn alive), and the moth
jar = np.asarray(Image.open('reference/art/w8-home/jar.webp').convert('RGBA')).astype(float).copy()
hot = (jar[..., 0] > jar[..., 2] + 6) & (np.arange(110)[:, None] > 42) & (np.arange(110)[:, None] < 100) & (np.arange(62)[None] > 8) & (np.arange(62)[None] < 54)
hot = np.asarray(Image.fromarray((hot * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0
clean = np.median(jar[50:95, 14:48][~hot[50:95, 14:48]], axis=0); jar[hot, :3] = clean[:3]
parts['jar'] = (Image.fromarray(jar.astype('uint8')), -11.5, -20.5, 23, 41)
# (and as large as he holds it up at the end: the painting itself, off its magenta, its two lights painted out, the loose end of its rope hung on the other side as it hangs on this one)
B = np.asarray(Image.open('tools/art/hfbatch/starts/w8lantern/jar-dim-painted.png').convert('RGB')).astype(float); m = np.clip((np.minimum(B[..., 0], B[..., 2]) - B[..., 1] - 40) / 110, 0, 1); big = np.dstack([B, 255 * (1 - m)])
spill = np.maximum(0, np.minimum(big[..., 0], big[..., 2]) - big[..., 1] - 25) * (m > 0); big[..., 0] -= spill; big[..., 2] -= spill
yy, xx = np.mgrid[:512, :512]; box = np.asarray(Image.fromarray((((yy > 235) & (yy < 372) & (xx > 200) & (xx < 326)) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(7))).astype(float)[..., None] / 255
big[..., :3] += (np.median(big[190:215, 200:326].reshape(-1, 4), axis=0)[:3] - big[..., :3]) * np.clip(box * 1.6, 0, 1)
mid = 255; left = big[:, :mid].copy(); rope = (yy[:, :mid] < 78) | ((yy[:, :mid] < 160) & (xx[:, :mid] < 183)); flip = left[:, ::-1]; rf = rope[:, ::-1]; right = big[:, mid:2 * mid].copy(); right[yy[:, :mid] < 78] = 0; right[(yy[:, :mid] < 118) & (xx[:, :mid] > 70)] = 0; right[rf] = np.where(flip[rf][:, 3:] > 0, flip[rf], right[rf]); big[:, mid:2 * mid] = right
big = Image.fromarray(np.clip(big, 0, 255).astype('uint8')); big = big.crop(big.getbbox()); parts['jarBig'] = (big.resize((round(big.width * 300 / big.height), 300), Image.LANCZOS), -39, -70, 78, 78 * big.height / big.width)
parts['moth'] = (Image.open('reference/art/w8-home/moth.webp').convert('RGBA'), -27, -16, 54, 31)

# the tree: the kit's great trunk, its foot, and its wood to go on for ever; the crown
K = rd('kits/w8.webp'); TOP = 8; tr = K.crop((142, TOP, 514, 604)); k = 290 / 372  # (the kit's cut lies in ink: that line would lie across the trunk at every join)
parts['foot'] = (tr, -145, -(604 - TOP) * k + 2, 290, (604 - TOP) * k)
wood = tr.crop((0, 0, 372, 300)); two = Image.new('RGBA', (372, 600)); two.paste(wood, (0, 0)); two.paste(wood.transpose(Image.FLIP_TOP_BOTTOM), (0, 300))
parts['wood'] = (two, -145, -600 * k, 290, 600 * k)
# (the trunks he climbs are of the same tree: the kit's blue log without its moss, its wood on for ever as the great one's, and its round foot)
lg = np.asarray(K.crop((1192, 104, 1392, 380))).astype(float).copy(); g = lum(lg); lg[..., :3] = np.clip((g + (lg[..., :3] - g) * .78) * (1.1, 1.14, 1.08), 0, 255); lg = Image.fromarray(lg.astype('uint8'))
lw = lg.crop((0, 0, 200, 220)); two = Image.new('RGBA', (200, 440)); two.paste(lw, (0, 0)); two.paste(lw.transpose(Image.FLIP_TOP_BOTTOM), (0, 220)); kp = 88 / 200
parts['post'] = (two, -44, -440 * kp, 88, 440 * kp); parts['postFoot'] = (lg, -44, -276 * kp, 88, 276 * kp)

LEAFY, LAT = Image.open('reference/art/w8-home/leafy.webp').convert('RGBA'), json.load(open('reference/art/w8-home/leafy.json'))
leafy = lambda n: LEAFY.crop((LAT[n][0], LAT[n][1], LAT[n][0] + LAT[n][2], LAT[n][1] + LAT[n][3]))
def night(im, dim, mul=(.88, .88, 1.1)):
    a = np.asarray(im).astype(float).copy(); a[..., :3] = np.clip(a[..., :3] * np.array(mul) * dim, 0, 255); return Image.fromarray(a.astype('uint8'))
Z, CW, CH = 1.4, 940, 760; crown = Image.new('RGBA', (round(CW * Z), round(CH * Z)))
def lay(n, x, y, k, flip, dim):
    b = leafy(n); b = b.transpose(Image.FLIP_LEFT_RIGHT) if flip else b; b = night(b.resize((round(b.width * k * Z / 1.6), round(b.height * k * Z / 1.6)), Image.LANCZOS), dim)
    crown.alpha_composite(b, (max(0, round(x * Z - b.width / 2)), max(0, round(y * Z - b.height / 2))))
# (first the shade inside it, so that no sky shows between its boughs; then its domes from the back to the front, the high ones in the moon)
for x, y, k in ((300, 250, 1.5), (640, 250, 1.5), (470, 340, 1.6), (240, 420, 1.5), (700, 420, 1.5), (470, 500, 1.6)): lay('mangrove', x, y, k, x > 470, .34)
for n, x, y, k, flip, dim in (('ceiba', 470, 112, 1.2, 0, .98), ('fig', 262, 190, 1.08, 1, .88), ('ceiba', 688, 196, 1.12, 1, .88), ('mangrove', 476, 216, 1.12, 0, .96), ('ceiba', 188, 336, 1.06, 0, .8), ('fig', 752, 344, 1.06, 0, .8),
                              ('mangrove', 336, 318, 1.06, 1, .86), ('mangrove', 616, 326, 1.08, 0, .84), ('fig', 214, 492, 1.1, 0, .68), ('ceiba', 736, 496, 1.1, 1, .68), ('mangrove', 480, 440, 1.1, 1, .72), ('mangrove', 352, 600, 1.0, 0, .58), ('mangrove', 600, 604, 1.0, 1, .58), ('bush', 476, 640, 1.2, 0, .54)): lay(n, x, y, k, flip, dim)
tq = night(leafy('bush'), .8); parts['tuft'] = (tq, -56, -46, 112, 112 * tq.height / tq.width)  # (on the end of each trunk he climbs)
parts['crown'] = (crown, -CW / 2, -372, CW, CH)
# (what he sees far below when he stands up in it: the other crowns, dim, going down into the dark; the strip meets itself left and right)
BW, BH, bz = 760, 250, 1.4; below = Image.new('RGBA', (round(BW * bz), round(BH * bz)))
for n, x, y, k, flip, dim in (('ceiba', 90, 62, .62, 0, .5), ('fig', 330, 54, .6, 1, .46), ('ceiba', 590, 66, .66, 1, .5), ('mangrove', 212, 84, .6, 0, .44), ('mangrove', 462, 88, .64, 1, .44), ('mangrove', 712, 92, .6, 0, .44),
                              ('fig', 20, 132, .74, 0, .4), ('ceiba', 268, 138, .78, 1, .4), ('fig', 540, 142, .76, 0, .38), ('fig', 780, 132, .74, 0, .4)):
    b = leafy(n); b = b.transpose(Image.FLIP_LEFT_RIGHT) if flip else b; b = night(b.resize((round(b.width * k * bz / 1.6), round(b.height * k * bz / 1.6)), Image.LANCZOS), dim)
    big = Image.new('RGBA', (below.width * 3, below.height)); big.alpha_composite(b, (round(below.width + x * bz - b.width / 2), round(y * bz - b.height / 2)))
    for q in range(3): below.alpha_composite(big.crop((below.width * q, 0, below.width * (q + 1), below.height)))
ba = np.asarray(below).astype(float).copy(); u = np.clip((np.arange(ba.shape[0]) / bz - 110) / 90, 0, 1)[:, None]; ba[..., 3] *= 1 - u * u * (3 - 2 * u); parts['below'] = (Image.fromarray(ba.astype('uint8')), 0, 0, BW, BH)
# (the same tree from afar: its crown and the top of its trunk, which goes down behind the wood)
af = np.asarray(night(leafy('afar'), .62, (.8, .86, 1.0))).astype(float).copy(); u = np.clip((np.arange(af.shape[0]) - 480) / 380, 0, 1)[:, None]; af[..., 3] *= 1 - u * u * (3 - 2 * u)
parts['afar'] = (Image.fromarray(af.astype('uint8')), -130, -112, 260, 260 * af.shape[0] / af.shape[1])

# the gate, shut and open
G = rd('props/gates/w8.webp'); gw = 176; kg = gw / 487
parts['gate'] = (G.crop((0, 0, 487, 552)), -gw / 2, -552 * kg + 4, gw, 552 * kg)
parts['gateOpen'] = (G.crop((490, 0, 974, 566)), -gw / 2, -566 * kg + 8, gw, 566 * kg)

SCALE = {'post': 2.27, 'postFoot': 2.27, 'afar': 2.5, 'tuft': 2.2, 'open': 3, 'front': 3, 'double': 3, 'shut': 3, 'cold': 3, 'ember': 3, 'leaf': 2.5, 'moth': 2.2, 'gate': 2.2, 'gateOpen': 2.2}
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
