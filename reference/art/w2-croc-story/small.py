"""CROCUS REX WHERE THE STORY SHOWS HIM (ART-W6, 12-30; $0): calm, loud, and on his back, laughing, all with the flower crown and the yellow eye of 2-10, and no collar.
python3 reference/art/w2-croc-story/small.py  -> src/assets/w2-ferry/crocus-small.webp, and prints the numbers for src/game/crocusSmall.ts
From src/guard-0-whole.webp (his two story pictures, mended: guardian-heads/croc.py) and 2-10's own sheet, src/assets/w2-ferry/crocus.webp (`over`, `crown`). In the river his back was under water: here he lies on land, so he gets one."""
import json
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
from scipy.interpolate import make_interp_spline
D = Path(__file__).resolve().parent; R = D.parents[2]; INK = (20, 22, 16); Q = .5 # (story pictures: px of the sheet to a px of theirs)
J = json.loads((R / 'src/assets/w2-ferry/crocus.json').read_text()); S2 = Image.open(R / 'src/assets/w2-ferry/crocus.webp').convert('RGBA'); part = lambda n: S2.crop((J[n][0], J[n][1], J[n][0] + J[n][2], J[n][1] + J[n][3]))
G = Image.open(D / 'src/guard-0-whole.webp').convert('RGBA'); CROWN = part('crown')
def curve(p, n=240): p = np.array(p, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; return make_interp_spline(t, p, min(3, len(p) - 1))(np.linspace(0, t[-1], n))
def area(size, p, soft=0, Z=3):
    m = Image.new('L', (size[0] * Z, size[1] * Z)); ImageDraw.Draw(m).polygon([(x * Z, y * Z) for x, y in p], fill=255); a = np.asarray(m.resize(size, Image.BOX)) / 255.; return N.gaussian_filter(a, soft) if soft else a
def ink(im, p, w, col=INK, thin=.45, Z=3):
    l = Image.new('RGBA', (im.width * Z, im.height * Z), col + (0,)); d = ImageDraw.Draw(l); q = curve(p, 500)
    for k, (x, y) in enumerate(q): r = w / 2 * (thin + (1 - thin) * min(1, 6 * k / 500, 6 * (1 - k / 500))); d.ellipse([(x - r) * Z, (y - r) * Z, (x + r) * Z, (y + r) * Z], fill=col + (255,))
    im.alpha_composite(l.resize(im.size, Image.LANCZOS))
def over(a, m, col): m = m[..., None]; al = a[..., 3:] / 255; o = m + al * (1 - m); a[..., :3] = np.where(o > 0, (np.broadcast_to(np.array(col, float), a[..., :3].shape) * m + a[..., :3] * al * (1 - m)) / np.maximum(o, 1e-6), a[..., :3]); a[..., 3:] = o * 255
def crown(im, x, y, w, turn):
    """the flower crown, `w` wide, the middle of its green foot at x, y"""
    c = CROWN.resize((round(w), round(w * CROWN.height / CROWN.width)), Image.LANCZOS); p = Image.new('RGBA', im.size); p.alpha_composite(c, (round(x - c.width * .5), round(y - c.height * .86))); im.alpha_composite(p.rotate(turn, center=(x, y), resample=Image.BICUBIC))
def head(box, gold, hide, line, at):
    """one of the two story pictures without its gold crown"""
    im = G.crop(box); a = np.asarray(im).astype(float).copy(); a[..., 3] *= 1 - area(im.size, gold); over(a, area(im.size, hide), (62, 64, 42)); im = Image.fromarray(a.round().clip(0, 255).astype('uint8'), 'RGBA'); ink(im, line, 6.5); crown(im, *at); return im
# (px of each picture; the calm one's box begins at 0, 678, the loud one's at 0, 0)
o = lambda p, x, y: [(u + x, v + y) for u, v in p]
calm = head((0, 678, 1512, 1274), o([(36, 20), (246, 20), (246, 118), (208, 138), (200, 156), (188, 152), (160, 140), (120, 140), (84, 142), (60, 150), (48, 128)], 1060, 42), o([(52, 152), (84, 141), (120, 138), (160, 135), (196, 137), (214, 142), (206, 158), (186, 156), (160, 144), (120, 144)], 1060, 42), o([(42, 148), (84, 141), (120, 138), (160, 135), (196, 137), (222, 142)], 1060, 42), (1060 + 128, 42 + 146, 196, -3))
loud = head((0, 0, 1644, 676), o([(20, 8), (236, 8), (232, 100), (214, 126), (160, 131), (148, 118), (122, 116), (104, 126), (97, 160), (78, 162), (58, 140), (52, 104), (24, 84)], 1180, 10), o([(76, 166), (92, 146), (108, 126), (126, 117), (148, 118), (166, 126), (214, 124), (214, 134), (160, 134), (140, 124), (112, 130), (100, 164)], 1180, 10), o([(52, 180), (76, 164), (94, 144), (108, 126), (126, 117), (148, 118), (170, 125), (214, 124)], 1180, 10), (1180 + 146, 10 + 128, 204, 3))
a = np.asarray(loud).astype(float).copy(); yy, xx = np.mgrid[0:loud.height, 0:loud.width]; e = (((xx - 1306) / 13) ** 2 + ((yy - 163) / 17) ** 2 < 1) & (a[..., :3].max(-1) > 84); v = (a[..., :3].max(-1) / 205).clip(.4, 1.1)[..., None]; w = N.gaussian_filter(e.astype(float), .8)[..., None]; a[..., :3] = a[..., :3] * (1 - w) + np.array((250, 204, 58)) * v * w; loud = Image.fromarray(a.round().clip(0, 255).astype('uint8'), 'RGBA')
# ON HIS BACK (px of `over`, moved 40 down and 10 to the right for the crown and the line)
M = 40; src = part('over'); big = Image.new('RGBA', (src.width + 30, src.height + M + 20)); big.alpha_composite(src, (10, M)); a = np.asarray(big).astype(float).copy(); yy, xx = np.mgrid[0:big.height, 0:big.width]; at = lambda p: [(x + 10, y + M) for x, y in p]
arm = [(790, 196), (812, 184), (850, 205), (884, 244), (930, 288), (962, 300), (1000, 292), (1034, 298), (1042, 318), (1036, 336), (966, 336), (936, 322), (898, 302), (850, 286), (812, 262)]; limb = np.asarray(big).astype(float).copy(); la = area(big.size, at(arm)); skin = N.gaussian_filter(limb[..., :3] * (limb[..., 3:] > 200), (9, 9, 0)) / np.maximum(N.gaussian_filter((limb[..., 3:] > 200).astype(float), (9, 9, 0)), 1e-3); k = (limb[..., 3:] < 200); edge = area(big.size, at([(790, 262), (812, 226), (846, 246), (884, 272), (930, 304), (962, 318), (985, 318), (985, 345), (790, 345)])); k = (k | ((edge > .5)[..., None] & (limb[..., :3].max(-1, keepdims=True) < 84))); k = N.binary_dilation(k[..., 0], iterations=2)[..., None]; limb[..., :3] = np.where(k, np.array((92, 92, 56.)) + (skin - 90) * .25, limb[..., :3]); limb[..., 3] = 255 * la
low = [(296, 154), (330, 186), (372, 236), (430, 286), (510, 316), (630, 324), (750, 318), (822, 296), (866, 262), (884, 226)]; lc = curve(low)
# (what hung in the water goes; his back is dark, with rows of scales)
a[..., 3] *= 1 - area(big.size, at([(300, 162), (340, 190), (372, 212), (440, 226), (700, 226), (800, 214), (846, 214), (900, 252), (960, 300), (1080, 280), (1080, 345), (900, 345), (300, 345), (352, 250)]), 5)
body = area(big.size, at([tuple(p) for p in lc] + [(880, 200), (800, 190), (440, 190), (330, 160)])); d = np.clip((yy - M - 206) / 105, 0, 1)[..., None]; hide = np.array((98, 98, 60.)) * (1 - d) + np.array((44, 48, 33.)) * d + N.gaussian_filter(np.random.default_rng(2).normal(size=a.shape[:2] + (1,)), (2, 7, 0)) * 26
al = a[..., 3:] / 255; m = body[..., None]; o_ = al + m * (1 - al); a[..., :3] = np.where(o_ > 0, (a[..., :3] * al + hide * m * (1 - al)) / np.maximum(o_, 1e-6), 0); a[..., 3:] = o_ * 255
# (his tail: one clean line round it to its tip, and under its root)
root = [(128, 196), (150, 186), (190, 183), (230, 186), (262, 178), (286, 164), (302, 155)]; a[..., 3] *= 1 - area(big.size, at([tuple(q) for q in curve(root)] + [(302, 230), (128, 230)]))
inner = [(112, 244), (128, 268), (152, 292), (190, 309), (240, 314), (292, 320), (338, 338)]; outer = [(338, 338), (292, 350), (236, 358), (180, 358), (128, 346), (84, 318), (48, 274), (22, 232)]
a[..., 3] *= 1 - area(big.size, at([(30, 246), (112, 244), (140, 240), (345, 300), (345, 385), (0, 385), (0, 240)])) * (1 - area(big.size, at([tuple(p) for p in curve(inner)] + [tuple(p) for p in curve(outer)] + [(60, 200)])))
a[..., 3] *= 1 - np.maximum(np.clip((xx - 10 - 222) / 22, 0, 1), np.clip((yy - M - 338) / 6, 0, 1) * (xx > 168)) * ((yy - M > 300) & (xx < 360)); tail = area(big.size, at([tuple(p) for p in curve(inner)] + [tuple(p) for p in curve(outer)])); al = a[..., 3:] / 255; m = tail[..., None]; o_ = al + m * (1 - al); t = np.clip((yy - M - 312) / 40, 0, 1)[..., None]; col = np.array((104, 104, 62.)) * (1 - t) + np.array((44, 48, 33.)) * t; a[..., :3] = np.where(o_ > 0, (a[..., :3] * al + col * m * (1 - al)) / np.maximum(o_, 1e-6), 0); a[..., 3:] = o_ * 255
# (his jaw, that the water cut off straight)
chin = np.array((136, 108, 74.)) - np.clip((yy - M - 236) / 40, 0, 1)[..., None] * np.array((34, 28, 20.))
jaw = [(868, 214), (900, 240), (944, 262), (1000, 273), (1064, 274), (1124, 268), (1176, 258)]; m = area(big.size, at([tuple(p) for p in curve(jaw)] + [(1176, 240), (1100, 236), (940, 236), (880, 200)])) * (yy - M > 205); a[..., 3] *= 1 - area(big.size, at([(858, 196), (884, 196), (930, 232), (1100, 232), (1180, 250), (1180, 300), (858, 300)]), 3) * (yy - M > 200) * (1 - np.clip((xx - 1100) / 12, 0, 1)); al = a[..., 3:] / 255; m = np.maximum(m, area(big.size, at([(856, 190), (886, 194), (932, 228), (1112, 228), (1112, 262), (940, 262), (856, 222)])))[..., None]; o_ = al + m * (1 - al); a[..., :3] = np.where(o_ > 0, (a[..., :3] * al + chin * m * (1 - al)) / np.maximum(o_, 1e-6), 0); a[..., 3:] = o_ * 255
flat = area(big.size, at([(930, 243), (1104, 243), (1104, 256), (930, 256)]), 1) * (a[..., :3].max(-1) < 90); a[..., :3] = a[..., :3] * (1 - flat[..., None]) + chin * flat[..., None]
lying = Image.fromarray(a.round().clip(0, 255).astype('uint8'), 'RGBA'); ink(lying, at(low), 5); ink(lying, at(root), 4.5); ink(lying, at(inner), 4.5); ink(lying, at(outer), 5); ink(lying, at(jaw), 4.5)
for r, (y0, n) in enumerate(((244, 9), (268, 8), (292, 6))):
    for k in range(n): x = 420 + r * 26 + k * 46; ink(lying, at([(x, y0), (x + 12, y0 + 12), (x + 32, y0 + 13), (x + 44, y0 + 2)]), 3, (28, 31, 21))
a = np.asarray(lying).astype(float).copy(); a[..., :3] *= .77; lying = Image.fromarray(a.round().astype('uint8'), 'RGBA'); limb[..., :3] *= .77
lying.alpha_composite(Image.fromarray(limb.round().clip(0, 255).astype('uint8'), 'RGBA')); ink(lying, at([(812, 185), (850, 206), (884, 245), (930, 289), (964, 301)]), 4.5); ink(lying, at([(814, 264), (850, 287), (898, 303), (936, 323), (968, 336)]), 4.5)
crown(lying, 10 + 880, M + 52, 150, -9)
# THE SHEET
def half(im, k): b = im.getchannel('A').point(lambda v: 255 if v > 30 else 0).getbbox(); c = im.crop(b); return c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS), b
KO = .155 / (.8 / 1.5 / 4 / Q); P = {}; x = 0; row = []
for n, im, k, foot in (('calm', calm, Q, (24 + 181.8 * 4, 24 + 141.3 * 4)), ('loud', loud, Q, (24 + 240 * 4, 24 + 161.1 * 4)), ('laughs', lying, KO, (10 + 590, M + 340))):
    c, b = half(im, k); P[n] = dict(x=x, y=0, w=c.width, h=c.height, footX=round((foot[0] - b[0]) * k), footY=round((foot[1] - b[1]) * k)); row.append((x, c)); x += c.width + 40
s = Image.new('RGBA', (x - 40, max(c.height for _, c in row)))
for X, c in row: s.paste(c, (X, 0))
out = R / 'src/assets/w2-ferry/crocus-small.webp'; s.save(out, quality=90, method=6, alpha_quality=95); print(s.size, out.stat().st_size, 'K', .8 / 1.5 / 4 / Q); print(P)
