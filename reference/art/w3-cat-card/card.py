"""The ending's card of the cat (src/assets/story/cards/shadow-prowler.webp), with the cat of 3-10 on it (ART-W6, 12-30): his fur is ours, his head is the level's own, asleep (head.html), no collar.
python3 reference/art/w3-cat-card/card.py <out.webp> [--face]   (from src/card-before.webp, the card as it was, and src/head.png)
                                                        with --face: and Pokey has his own calm face (story sheet, face_calm_closed): the card had the back of a head on his front"""
import sys
from pathlib import Path
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage as N
D = Path(__file__).resolve().parent / 'src'
card = np.asarray(Image.open(D / 'card-before.webp').convert('RGB')).astype(np.float32); H, W = card.shape[:2]
at = lambda pts: [(760 + x / 2, 420 + y / 2) for x, y in pts]
def poly(pts, soft=0):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(at(pts), fill=255); m = np.asarray(m).astype(np.float32) / 255; return N.gaussian_filter(m, soft) if soft else m
# 1. where he is: his outline by hand, and in it only what is not moss (green) and not Pokey (brown, his white claws)
out = poly([(500, 286), (700, 286), (862, 318), (985, 394), (1078, 486), (1138, 598), (1158, 700), (1152, 804), (1116, 886), (1044, 938), (950, 968), (858, 972), (748, 942), (655, 895), (612, 856), (598, 878), (560, 892), (498, 892), (455, 892), (380, 872), (362, 836), (414, 758), (330, 796), (200, 756), (164, 752), (160, 688), (200, 660), (210, 580), (240, 500), (275, 436), (336, 374), (426, 314)]) > .5
r, g, b = (N.gaussian_filter(card[..., i], 1.2) for i in range(3))
moss = (g - r > 9) & (g > b - 4); him0 = (r - b > 14) | ((r > 120) & (g > 100))
face = poly([(320, 520), (600, 520), (600, 720), (330, 720)]) > .5  # (the old nose and eyes are his too)
cat = out & ~moss & (~him0 | face); cat = N.binary_opening(N.binary_closing(cat, iterations=3), iterations=2); cat = N.binary_fill_holes(cat | (out & face)) & out & ~(N.binary_opening(moss, iterations=3))
# 2. his fur: black before, ours now (the light on his back stays where the painter put it)
q = cv2.bilateralFilter(card.astype(np.uint8), 7, 14, 5).astype(np.float32); L = q @ np.array([.3, .5, .2], np.float32)
# (what lies outside his ink line is the wood's)
lab, n = N.label((L > 24) & cat); edge = np.unique(lab[N.binary_dilation(~cat, iterations=3) & cat]); size = N.sum_labels(np.ones_like(lab), lab, np.arange(n + 1)); cat &= ~np.isin(lab, [k for k in edge if k and size[k] < 900])
soft = N.gaussian_filter(N.binary_opening(cat, iterations=1).astype(np.float32), .8)
xs = [0, 13, 20, 28, 36, 50, 80, 130]; ys = np.array([(9, 9, 18), (11, 11, 21), (31, 34, 54), (49, 54, 81), (62, 69, 98), (80, 90, 124), (112, 128, 165), (140, 158, 190)], np.float32)
fur = np.stack([np.interp(L, xs, ys[:, i]) for i in range(3)], -1).astype(np.float32)
im = card * (1 - soft[..., None]) + fur * soft[..., None]
# 3. the old head goes: soft fur in its place (his neck and his chest in the shade of the new one)
old = poly([(232, 470), (278, 452), (345, 480), (430, 480), (520, 545), (586, 640), (590, 720), (540, 772), (470, 776), (400, 770), (300, 780), (172, 752), (160, 690), (206, 655)]) > .5
old = N.binary_dilation(old, iterations=4) & N.binary_dilation(cat, iterations=2) & ~((card[..., 0] - card[..., 2] > 14) & ~face & ~cat)
yy = np.mgrid[:H, :W][0]; u = np.clip((yy - 640) / 170, 0, 1)[..., None]; fill = np.array([58, 65, 93], np.float32) * (1 - u) + np.array([24, 26, 42], np.float32) * u
o = N.gaussian_filter(old.astype(np.float32), 1.5)[..., None] * (cat | old)[..., None]; im = im * (1 - o) + fill * o
z = poly([(172, 672), (230, 668), (300, 700), (300, 760), (176, 752)], 1.5)[..., None] * N.gaussian_filter(((r - b) < 14).astype(np.float32), .6)[..., None]; im = im * (1 - z) + np.array([31, 34, 54]) * z
# 4. his own head: no pale line round it (here nothing shines on him from behind), as large as he is, his chin on his paws
hd = Image.open(D / 'head.png').convert('RGBA'); a = np.asarray(hd).astype(np.float32).copy(); al = a[..., 3] > 128
deep = N.distance_transform_edt(al); cold = (a[..., 2] > 118) & (a[..., 2] - a[..., 0] > 38) & (a[..., 1] - a[..., 0] > 18)
cold = N.binary_dilation(N.binary_opening(cold, iterations=1), iterations=4); rim = cold & (deep < 30); a[..., 3][rim] = 0; al = N.binary_opening(a[..., 3] > 128, iterations=4); lab, n = N.label(al); al = lab == 1 + np.argmax(N.sum_labels(al, lab, np.arange(1, n + 1))); al = N.gaussian_filter(N.binary_closing(np.pad(al, 40), iterations=22)[40:-40, 40:-40].astype(np.float32), 9) > .5
fur6 = cv2.inpaint(a[::2, ::2, :3].astype(np.uint8), (cold & al)[::2, ::2].astype(np.uint8), 5, cv2.INPAINT_TELEA); fur6 = cv2.resize(fur6, (a.shape[1], a.shape[0])).astype(np.float32); w = N.gaussian_filter((cold & al).astype(np.float32), 1.5)[..., None]; a[..., :3] = a[..., :3] * (1 - w) + fur6 * w
ring = N.binary_dilation(al, iterations=5); ink = N.gaussian_filter((N.distance_transform_edt(al) < 5).astype(np.float32), 1.5)[..., None]; a[..., :3] = (a[..., :3] * np.array([.94, .94, .9])) * (1 - ink) + np.array([10, 10, 19]) * ink; a[..., 3] = N.gaussian_filter(ring.astype(np.float32), 1.5) * 255
hd = Image.fromarray(a.clip(0, 255).astype(np.uint8)); hd = hd.crop(hd.getbbox())
K, TURN, X, Y = .39, 14, 968, 716  # (how large, how far his nose is up, where its middle is)
hd = hd.resize((round(hd.width * K), round(hd.height * K)), Image.LANCZOS).rotate(TURN, Image.BICUBIC, expand=True)
pic = Image.fromarray(im.clip(0, 255).astype(np.uint8)).convert('RGBA'); lay = Image.new('RGBA', (W, H)); lay.paste(hd, (X - hd.width // 2, Y - hd.height // 2))
sh = N.gaussian_filter(np.asarray(lay)[..., 3].astype(np.float32) / 255, 9); sh = np.roll(sh, (9, 5), (0, 1)) * .5 * N.gaussian_filter(cat.astype(np.float32), 1); base = np.asarray(pic).astype(np.float32).copy(); base[..., :3] *= 1 - sh[..., None]; pic = Image.fromarray(base.astype(np.uint8)); pic.alpha_composite(lay)
# 5. Pokey's leg and his claws stay before him
leg = poly([(150, 690), (225, 690), (240, 748), (325, 790), (368, 750), (412, 758), (384, 836), (372, 890), (320, 925), (150, 910)], .8)[..., None]; warm = N.gaussian_filter(N.binary_dilation(N.binary_opening((r - b > 10) | (r > 105), iterations=1), iterations=3).astype(np.float32), .8)[..., None] * leg
end = np.asarray(pic.convert('RGB')).astype(np.float32) * (1 - warm) + card * warm
pic = Image.fromarray(end.clip(0, 255).astype(np.uint8)).convert('RGBA')
if '--face' in sys.argv:
    f = Image.open(D / 'pokey-calm.png').convert('RGBA'); m = Image.new('L', (624, 624), 0)
    ImageDraw.Draw(m).polygon([(80, 290), (95, 215), (150, 165), (210, 135), (290, 110), (335, 85), (460, 130), (490, 185), (520, 250), (534, 320), (528, 385), (500, 432), (458, 460), (420, 486), (360, 503), (300, 503), (232, 490), (180, 468), (152, 452), (120, 425), (95, 380)], fill=255)
    f = np.asarray(f.resize((624, 624), Image.LANCZOS)).astype(np.float32).copy(); f[..., 3] = np.minimum(f[..., 3], np.asarray(m))
    o = ((f[..., 0] - f[..., 2] - 60) / 60).clip(0, 1)[..., None]; f[..., :3] = f[..., :3] * (1 - o) + (f[..., :3] * np.array([.94, .99, 1.0]) + np.array([2, 6, 12])) * o  # (his fur as the card has it: less orange)
    k = N.binary_opening(f[..., 3] > 140, iterations=3); inn = N.distance_transform_edt(k); w = N.gaussian_filter((inn < 5).astype(np.float32), 1.2)[..., None]; f[..., :3] = f[..., :3] * (1 - w) + np.array([18, 13, 12]) * w; f[..., 3] = N.gaussian_filter(N.binary_dilation(k, iterations=3).astype(np.float32), 1.2) * 255
    f = Image.fromarray(f.clip(0, 255).astype(np.uint8)); f = f.crop(f.getbbox()); FK, FT, FX, FY = .425, -7, 790, 634
    f = f.resize((round(f.width * FK), round(f.height * FK)), Image.LANCZOS).rotate(FT, Image.BICUBIC, expand=True); lay = Image.new('RGBA', (W, H)); lay.paste(f, (FX - f.width // 2, FY - f.height // 2))
    sh = np.roll(N.gaussian_filter(np.asarray(lay)[..., 3].astype(np.float32) / 255, 7), (10, 2), (0, 1)) * .42; body = poly([(-100, 300), (175, 400), (165, 700), (100, 900), (-150, 900)], 2); base = np.asarray(pic).astype(np.float32).copy(); base[..., :3] *= 1 - (sh * body)[..., None]; pic = Image.fromarray(base.astype(np.uint8)); pic.alpha_composite(lay)
pic.convert('RGB').save(sys.argv[1], quality=88, method=6)
