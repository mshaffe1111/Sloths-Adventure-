"""8-2's last scene: HIMSELF, ASLEEP, AS BIG AS A HILL (DIRECT-65, 12-25). From the story page we own (story/hd/pokey-3.webp, the curled-up one on the right), $0, nothing made. The lead's conditions, 12:35 PM: his outline no
thicker than about three of Pokey's own; the grain between his hands cleaned; the straight cut at his lower right covered by leaves (dreamArt.ts lays them). python3 giant.py <repo> <out jpg> <row.json> <ART-W6's reference/art/w8-small/cut>  ->  src/assets/w8/giant.webp, giant.json"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
repo, out = sys.argv[1:3]; K = 4.4 # px of the world to one of the page's; the picture has one dot a world px
im = Image.open(repo + '/src/assets/story/hd/pokey-3.webp').convert('RGBA').crop((940, 10, 1235, 285)); W, H = round(295 * K), round(275 * K)
a = np.asarray(im).astype(float); al = a[..., 3] > 128; lab, n = nd.label(al); big = 1 + np.argmax(nd.sum(al, lab, range(1, n + 1))); m = nd.binary_fill_holes(lab == big); rgb = a[..., :3].copy()
# (the page's ragged light rim goes: every dot by the edge takes the colour a little further in)
core = nd.binary_erosion(m, iterations=2); i = nd.distance_transform_edt(~core, return_distances=False, return_indices=True); rgb = rgb[i[0], i[1]]
rgb = np.stack([nd.median_filter(rgb[..., c], 3) for c in range(3)], -1)
# grown as a drawing grows: twice, smoothed along its edges, the edges drawn tight again
f = rgb
while f.shape[0] < H - 1:
    s = min(2, H / f.shape[0]); f = np.stack([nd.zoom(f[..., c], s, order=3) for c in range(3)], -1); G = nd.gaussian_filter(f, (1.15, 1.15, 0)); lo, hi = nd.minimum_filter(G, (3, 3, 1)), nd.maximum_filter(G, (3, 3, 1)); f = np.clip(G + 1.6 * (G - nd.gaussian_filter(G, (2, 2, 0))), lo, hi)
f = f[:H, :W]; s = nd.gaussian_filter(nd.zoom(m.astype(float), (f.shape[0] / 275, f.shape[1] / 295), order=1), 11); mask = np.clip((s - .5) * 9 + .5, 0, 1); f = np.clip(f, 0, 255)
# HIS LINES, THINNER: what is dark and thin is taken off, made narrower, and laid on again. Not his eye, his mouth, his nose
Y, X = np.mgrid[:f.shape[0], :f.shape[1]] / K; lum = f.mean(-1); f = np.stack([nd.median_filter(f[..., c], footprint=np.hypot(*np.mgrid[-4:5, -4:5]) <= 4.5) for c in range(3)], -1); closed = np.stack([nd.grey_closing(f[..., c], footprint=np.hypot(*np.mgrid[-11:12, -11:12]) <= 11.5) for c in range(3)], -1); D = closed - f; thin = np.stack([nd.minimum_filter(D[..., c], footprint=(np.hypot(*np.mgrid[-3:4, -3:4]) <= 3.2)) for c in range(3)], -1); thin = nd.gaussian_filter(np.clip(thin * 1.35, 0, D.max((0, 1))), (1, 1, 0))
keep = (np.hypot((X - 197) / 17, (Y - 104) / 15) < 1) | (np.hypot((X - 205) / 18, (Y - 140) / 17) < 1) | (np.hypot((X - 221) / 16, (Y - 66) / 10) < 1) | (np.hypot((X - 268) / 14, (Y - 110) / 14) < 1); keep = nd.gaussian_filter(keep.astype(float), 6)[..., None]
f = f * keep + np.clip(closed - thin, 0, 255) * (1 - keep)
# the grain between his hands goes: his chest, in shade, one colour, a little darker below
q = Image.new('L', (f.shape[1], f.shape[0])); ImageDraw.Draw(q).polygon([(905, 752), (960, 768), (1040, 768), (1092, 752), (1040, 828), (1006, 890), (1004, 950), (1040, 992), (1075, 1010), (950, 1075), (948, 1030), (905, 960), (872, 918), (885, 890), (925, 868), (938, 828), (925, 800)], fill=255); q = np.asarray(q.filter(ImageFilter.GaussianBlur(3))).astype(float)[..., None] / 255; c = np.array((122, 80, 54.)) - np.clip((Y * K - 760) / 300, 0, 1)[..., None] * np.array((26, 18, 12.)); f = f * (1 - q) + c * q
# and one clean line all round him, 7 px of the world
d = nd.distance_transform_edt(mask > .5); line = np.clip((8.5 - d) / 2.5, 0, 1)[..., None] * (d > 0)[..., None]; f = f * (1 - line) + np.array((92, 52, 30.)) * line
o = Image.fromarray(np.concatenate([np.clip(f, 0, 255), mask[..., None] * 255], -1).astype('uint8'), 'RGBA'); 
# with him on the sheet: the clouds he lies in, and the ground
import json, os
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'still.py')).read(); keepv = (out, K, o); small4 = sys.argv[4]; sys.argv = ['', repo, sys.argv[3], '', '']; exec(src[:src.index('def still(W, H')]); out, K, o = keepv
def bank(far, near, fl):
    c = ramp(CLOUD, tuple(int(v * .82) for v in far), near, 20, 104); b = Image.new('RGBA', CLOUD.size, near + (0,)); mm = Image.new('L', (1, CLOUD.height)); [mm.putpixel((0, v), int(min(255, 170 * min(1, v / 190) + max(0, v - 250) * 2))) for v in range(CLOUD.height)]; b.putalpha(ImageChops.multiply(mm.resize(CLOUD.size), CLOUD.getchannel('A'))); c = Image.alpha_composite(c, b); c = ImageOps.mirror(c) if fl else c; return c.resize((1760, 233), Image.LANCZOS)
m = MOSS.crop((0, 0, MOSS.width, int(MOSS.height * .4))); m = m.resize((int(m.width * 66 / m.height), 66), Image.LANCZOS); m = ramp(m, (40, 78, 62), (214, 236, 168), 14, 150)
# (himself and the cloud before him are ART-W6's since 12-25: reference/art/w8-mountain, src/assets/w8/mountain.webp; `o` goes only to the test picture)
P = [('bankB', bank((150, 196, 170), (206, 232, 196), False), 0, 0, 1760 / 2400), ('moss', m, 0, -18.5, 1.5)]
# the last sleeper, and who sits in the old tree behind the door (ART-W6, 13a6f6bbd, reference/art/w8-small/cut)
sm = lambda n, k: (lambda q: q.resize((round(q.width * k), round(q.height * k)), Image.LANCZOS))(Image.open(f'{small4}/{n}.webp').convert('RGBA'))
P += [('who', sm('who', .75), -350, -616, 1.5)] + [(f'eyes{k}', sm(f'who-{f}', 2 / 3), -95, -388, 2) for k, f in enumerate(('shut', 'sleepy', 'half', 'open'))] + [(n, sm(f, 2 / 3), -60, -128, 2) for n, f in (('beetle1', 'beetle-asleep'), ('beetle2', 'beetle-asleep2'), ('beetleUp', 'beetle-awake'))]
# DOT, a feather short: the lower feather of her tail is gone (her own picture, characters/dot-perch-atlas.webp: wings folded, and her beak open); and the firefly there is to find (props-made/w8c.webp, off its leaf)
bird = Image.open(repo + '/src/assets/characters/dot-perch-atlas.webp').convert('RGBA')
for n, (bx, by), dy in (('dot_shut', (264, 210), 0), ('dot_yawn', (264, 0), 6)):
    q = bird.crop((bx, by, bx + 264, by + 210)); cut_ = Image.new('L', (1056, 840), 255); ImageDraw.Draw(cut_).polygon([(v * 4, (w_ + dy) * 4) for v, w_ in ((188, 157), (203, 152.5), (213, 154), (226, 162), (241, 168.5), (262, 178), (262, 192), (225, 190), (188, 172))], fill=0); q.putalpha(ImageChops.multiply(q.getchannel('A'), cut_.resize(q.size, Image.LANCZOS))); P.append((n, q, -40, -66, 264 / 84))
fly = np.asarray(Image.open(repo + '/src/assets/w6to10/props-made/w8c.webp').convert('RGB').crop((836, 150, 906, 224))).astype(float); k_ = np.clip((np.minimum(fly[..., 0], fly[..., 1]) - 128) / 60, 0, 1) * np.clip((fly[..., 1] - fly[..., 2]) / 40, 0, 1); fly = Image.fromarray(np.dstack([np.clip(fly * 1.04, 0, 255), k_ * 255]).astype('uint8'), 'RGBA'); fly = fly.crop(fly.getbbox()); P.append(('firefly', fly, -fly.width / 4, -fly.height / 4, 2)); print('firefly', fly.size)
rows = []; x = 0
for q in P: # (the small ones side by side)
    if rows and x + q[1].width <= 1760 and q[1].height <= rows[-1][0] and q[0][:4] == rows[-1][1][:4]: rows[-1][2].append((q, x))
    else: x = 0; rows.append([q[1].height, q[0], [(q, 0)]])
    x += q[1].width + 2
sh = Image.new('RGBA', (1760, sum(r[0] + 2 for r in rows))); y = 0; at = {}
for hh, _, r in rows:
    for (n, q, px, py, dd), xx in r: sh.paste(q, (xx, y)); at[n] = [xx, y, q.width, q.height, px, py, round(q.width / dd, 2), round(q.height / dd, 2)]
    y += hh + 2
sh.save(repo + '/src/assets/w8/giant.webp', quality=86, method=6); open(repo + '/src/assets/w8/giant.json', 'w').write(json.dumps(at, separators=(',', ':')) + '\n'); print(sh.size, at)
b = Image.new('RGBA', o.size, (150, 176, 128, 255)); b.alpha_composite(o)
p = Image.open(repo + '/src/assets/hero/journal-poses.webp').convert('RGBA').crop((0, 0, 200, 162)); p = p.crop(p.getbbox()); p = p.resize((int(p.width * 72 / p.height), 72), Image.LANCZOS); b.alpha_composite(p, (880, 392)); b.convert('RGB').save(out, quality=88)
