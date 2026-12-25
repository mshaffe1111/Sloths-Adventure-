"""8-8's three from pictures we own ($0, nothing generated), after the gray ones: the cat from 3-9's jaguar cub (ENG-W89's cubs.py: bodies and heads apart), the round-eared one from World 4's capuchins in silver
fur, a night monkey; the harpy from 1-7's perched one.   python3 three.py <folder with cubs.py> <out folder>   (from the repo's root; numpy, scipy)"""
import sys, os, math
CUBS, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True); sys.argv = ['cubs.py', os.path.join(OUT, 'tmp'), 'x']; sys.path.insert(0, CUBS)
import cubs as C, numpy as np
from PIL import Image, ImageDraw, ImageChops, ImageFilter
K = 4; INK = (22, 17, 20, 255)
def fine(im, f): b = Image.new('RGBA', (im.width * K, im.height * K)); f(ImageDraw.Draw(b), lambda *p: [(x * K, y * K) for x, y in p]); im.alpha_composite(b.resize(im.size, Image.LANCZOS)); return im
def pad(im, l, t, r=0, b=0): q = Image.new('RGBA', (im.width + l + r, im.height + t + b)); q.alpha_composite(im, (l, t)); return q
def crop(im): return im.crop(im.getbbox())
def turn(im, a): return crop(im.rotate(a, resample=Image.BICUBIC, expand=True))
def lids(im, eyes, fur, w=3.0):
    """eyes shut: the fur over them, a heavy lid that hangs, three lashes"""
    for x, y, a, b in eyes:
        m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse((x - a, y - b, x + a, y + b), fill=255); im.paste(Image.new('RGBA', im.size, fur + (255,)), (0, 0), ImageChops.darker(m.filter(ImageFilter.GaussianBlur(1)), im.getchannel('A')))
        fine(im, lambda d, s: (d.arc(((x - a * .85) * K, (y - b * .9) * K, (x + a * .85) * K, (y + b * .55) * K), 15, 165, fill=INK, width=int(w * K)), [d.line(s((x + math.cos(math.radians(t)) * a * .85, y - b * .17 + math.sin(math.radians(t)) * b * .7), (x + math.cos(math.radians(t)) * a * 1.12, y - b * .1 + math.sin(math.radians(t)) * b * 1.08)), fill=INK, width=int(w * .7 * K)) for t in (145, 90, 35)]))
    return im
# ---------------------------------------------------------------- the cat
def coat(im):
    """gold to a cool gold-gray: she is not the cub of 8-9"""
    a = np.array(im).astype(float); c = a[..., :3]; g = (c * [.3, .59, .11]).sum(-1, keepdims=True); sat = c.max(-1, keepdims=True) - c.min(-1, keepdims=True); k = np.clip(sat / 90, 0, 1); q = g + (c - g) * .62; q = q * [.97, 1.0, 1.07] + [2, 3, 6]; a[..., :3] = c * (1 - k) + q * k; return Image.fromarray(a.clip(0, 255).astype('uint8'))
UP = 74 # (room over the head for her ears)
EAR = {'calm': ((139, 52, 53, 50), (88, 40), (121, 7), (74, -52), (152, 1), (184, 26), (190, -50)), 'walk': ((201, 57, 58, 55), (144, 44), (181, 7), (130, -56), (214, 2), (250, 30), (256, -54)), 'run': ((178, 103, 52, 50), (128, 92), (162, 59), (112, 0), (194, 56), (222, 78), (232, 2)), 'shut': ((198, 58, 58, 54), (141, 44), (178, 8), (126, -50), (212, 3), (246, 28), (252, -48))}
def eared(name, hang=False, cross=False):
    im, nape = C.HEADS[name]; im = coat(im); (cx, cy, rx, ry), *P = EAR[name]; a = np.array(im); yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; out = (((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 > 1) & (yy < cy - 8); a[out] = 0; im = pad(Image.fromarray(a), 60, UP, 60); s = lambda q: (q[0] + 60, q[1] + UP); l0, l1, lt, r0, r1, rt = map(s, P); 
    fur = (214, 190, 150); ins, tip = (120, 82, 84), (52, 42, 44)
    def ear(d, S, p, q, t, dangling=False):
        mid = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
        if dangling: # (over, and down beside her face)
            o = (p[0] - 14, p[1] - 36); e = (p[0] - 36, p[1] + 58); path = lambda g: [(q[0] - g, q[1] + g * .6)] + [tuple((1 - u) ** 2 * (q[i] - (g if i == 0 else -g)) + 2 * u * (1 - u) * (o[i] - (16 if i == 0 else 14) + g * (1.0 if i == 0 else 1.5)) + u * u * (e[i] + (g * .5 if i == 0 else -g * 2.6)) for i in (0, 1)) for u in np.linspace(0, 1, 16)] + [tuple((1 - u) ** 2 * (e[i] + (g * .5 if i == 0 else -g * 2.6)) + 2 * u * (1 - u) * ((p[0] + 4 - g, p[1] + 22)[i]) + u * u * (p[i] + (g * .3 if i == 0 else 0)) for i in (0, 1)) for u in np.linspace(0, 1, 12)]
        else:
            bow = lambda a, b, k: [tuple((1 - u) ** 2 * a[i] + 2 * u * (1 - u) * ((a[i] + b[i]) / 2 + (((a[i] + b[i]) / 2 - mid[i]) * k)) + u * u * b[i] for i in (0, 1)) for u in np.linspace(0, 1, 12)]
            path = lambda g: (lambda f: bow(f(p), f(t), .42) + bow(f(t), f(q), .42))(lambda v: (v[0] + (mid[0] * .62 + t[0] * .38 - v[0]) * g / 30, v[1] + (mid[1] * .62 + t[1] * .38 - v[1]) * g / 30))
        d.polygon(S(*path(0)), fill=INK); d.polygon(S(*path(4.2)), fill=fur + (255,)); d.polygon(S(*path(11)), fill=ins + (255,))
    b = Image.new('RGBA', im.size); fine(b, lambda d, S: (ear(d, S, r0, r1, rt), None if hang else ear(d, S, l0, l1, lt))); b.alpha_composite(im); im = b
    if hang: fine(im, lambda d, S: ear(d, S, (l0[0] + 6, l0[1] - 8), (l1[0] + 4, l1[1] + 2), lt, True))
    if cross:
        e = {'walk': ((198, 40, 222, 46), (246, 40, 234, 46)), 'calm': ((130, 34, 153, 41), (182, 35, 170, 41))}[name]; fine(im, lambda d, S: [d.line(S((x0 + 60, y0 + UP), (x1 + 60, y1 + UP)), fill=INK, width=int(6 * K)) for x0, y0, x1, y1 in e])
    return im, (nape[0] + 60, nape[1] + UP)
def cat(body, head, at=(0, 0), tilt=0, size=1.0, legs=1.0, belly=0, rings=(), **k):
    B = coat(C.body(body)); bx, by = C.nape(body)
    if rings: # (her tail is ringed)
        m = Image.new('RGBA', B.size); fine(m, lambda d, S: [d.line(S((x0, y0), (x1, y1)), fill=(58, 44, 42, 255), width=int(w * K)) for x0, y0, x1, y1, w in rings]); al = ImageChops.darker(m.getchannel('A'), B.getchannel('A')); m.putalpha(al); B.alpha_composite(m)
    if legs != 1: q = B.crop((0, belly, B.width, B.height)); q = q.resize((q.width, round(q.height * legs)), Image.LANCZOS); n = Image.new('RGBA', (B.width, belly + q.height)); n.alpha_composite(B.crop((0, 0, B.width, belly)), (0, 0)); n.alpha_composite(q, (0, belly)); B = n
    H, (hx, hy) = eared(head, **k); PD = 170; c = pad(B, PD, PD, PD, PD); q = Image.new('RGBA', (c.width * 2, c.height * 2)); q.alpha_composite(H.resize((round(H.width * size * 2), round(H.height * size * 2)), Image.LANCZOS), (round((bx + PD + at[0]) * 2 - hx * size * 2), round((by + PD + at[1]) * 2 - hy * size * 2))); q = q.rotate(tilt, center=((bx + PD + at[0]) * 2, (by + PD + at[1]) * 2), resample=Image.BICUBIC).resize(c.size, Image.LANCZOS); c.alpha_composite(q); return crop(c)
def cats():
    R = {}
    R['strolls 1'] = cat('stand', 'walk', (-3, -4), size=1.08, legs=1.34, belly=150); R['strolls 2'] = cat('stride', 'walk', (-3, -4), size=1.08, legs=1.34, belly=150)
    R['hit: one ear hangs'] = turn(cat('stand', 'walk', (-3, -4), 8, 1.08, legs=1.34, belly=150, hang=True, cross=True), -8)
    R['up, about to stamp'] = turn(cat('pounce', 'run', (2, 4), -100, 1.08), 100)
    b = coat(C.body('stand')).transpose(Image.FLIP_TOP_BOTTOM); H, (hx, hy) = eared('calm'); H = H.rotate(-24, resample=Image.BICUBIC, center=(hx, hy)); bx, by = C.nape('stand'); c = pad(b, 170, 170, 170, 170); c.alpha_composite(H, (round(bx + 170 + 14 - hx), round(b.height - by + 170 + 34 - hy))); R['on her back'] = crop(c)
    R['asleep'] = cat('lie', 'shut'); q = cat('sit', 'shut', (6, 4), 0, 1.1); R['in bed'] = crop(q.crop((round(q.width * .36), 0, q.width, round(q.height * .86)))); R['sits up in the door'] = cat('sit', 'calm', (-3, -2), 0, 1.08); return R
# ---------------------------------------------------------------- the round-eared one: a night monkey
def sheet(p, x, y, w, h): return Image.open(f'src/assets/{p}').convert('RGBA').crop((x, y, x + w, y + h))
CAP = {'walk': (1343, 1186, 166, 125), 'fists': (1368, 1038, 123, 135), 'startled': (1124, 880, 151, 148), 'point': (1226, 1038, 138, 136), 'sit': (800, 880, 143, 150), 'worried': (829, 1186, 108, 128)}
def silver(im):
    """brown to silver, the dark line round it kept; the holes the cutting left in its chest are filled with its own pale fur"""
    from scipy import ndimage
    a = np.array(im).astype(float); on = a[..., 3] > 120; solid = ndimage.binary_fill_holes(ndimage.binary_closing(on, np.ones((3, 3)))); lab, n = ndimage.label(solid & ~on)
    for j in range(1, n + 1):
        h = lab == j
        if 4 < h.sum() < 1500: a[h] = [236, 226, 206, 255]
    c = a[..., :3]; L = c.max(-1); sat = L - c.min(-1); fur = np.clip((104 - L) / 26, 0, 1) * np.clip((L - 34) / 14, 0, 1); t = np.clip((L - 34) / 60, 0, 1)[..., None]; new = np.array([112, 116, 136]) * (1 - t) + np.array([176, 180, 198]) * t
    c = c * (1 - fur[..., None]) + new * fur[..., None]; pink = np.clip((c[..., 0] - c[..., 1] - 26) / 40, 0, 1)[..., None]; c = c * (1 - pink * .5) + (c.mean(-1, keepdims=True) * [1.02, .94, .92]) * pink * .5; a[..., :3] = c; return Image.fromarray(a.clip(0, 255).astype('uint8'))
def big(im, k=3): return im.resize((im.width * k, im.height * k), Image.LANCZOS)
def monkey(n, flip=False): q = big(silver(sheet('props/w4-props.webp', *CAP[n]))); return q.transpose(Image.FLIP_LEFT_RIGHT) if flip else q
def monkeys():
    R = {}; R['strolls'] = crop(monkey('walk', True)); w = monkey('walk', True); R['strolls 2'] = crop(turn(w, 7)); R['hit'] = turn(monkey('worried'), 8); R['up, about to stamp'] = crop(monkey('startled')); R['on her back'] = turn(monkey('startled'), 104)
    f = lids(monkey('fists'), [(123, 107, 24, 25), (171, 107, 22, 25)], (232, 196, 188), 5); R['in bed'] = crop(f.crop((78, 0, 262, 215))); R['sits up in the door'] = crop(monkey('fists')); return R
# ---------------------------------------------------------------- the bird: World 8's own owl (in its rules a friend; the harpy fears it), the perched harpy's body under her when she stands
import json
def owl(k):
    from scipy import ndimage
    f = json.load(open('src/assets/w6to10/creatures/owl.json'))['frames'][k]; im = Image.open('src/assets/w6to10/creatures/owl-anim.webp').convert('RGBA').crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])); a = np.array(im).astype(float); on = a[..., 3] > 110; solid = ndimage.binary_fill_holes(ndimage.binary_closing(np.pad(on, 8), np.ones((7, 7)))[8:-8, 8:-8] | on); h = solid & ~on; idx = ndimage.distance_transform_edt(~(on & (a[..., :3].max(-1) > 95)), return_distances=False, return_indices=True); a[..., :3][h] = a[..., :3][idx[0], idx[1]][h]; a[..., 3][h] = 255
    raw = Image.fromarray(a.astype('uint8')); q = feather(raw); eye = {'defeat_00': (222, 146, 45, 47), 'defeat_02': (236, 152, 45, 47)}.get(k)
    if eye: x, y, u, v = eye; m = Image.new('L', q.size, 0); ImageDraw.Draw(m).ellipse((x - u, y - v, x + u, y + v), fill=255); q.paste(raw, (0, 0), ImageChops.darker(m.filter(ImageFilter.GaussianBlur(2)), raw.getchannel('A')))
    return q
def feather(im, lift=(74, 70, 80)): q = ImageChops.screen(im.convert('RGB'), Image.new('RGB', im.size, lift)).convert('RGBA'); q.putalpha(im.getchannel('A')); return q
def round_cut(im, cx, cy, rx, ry, more=()):
    m = Image.new('L', (im.width * 2, im.height * 2), 0); d = ImageDraw.Draw(m); d.ellipse([v * 2 for v in (cx - rx, cy - ry, cx + rx, cy + ry)], fill=255); [d.polygon([(x * 2, y * 2) for x, y in q], fill=255) for q in more]; q = im.copy(); q.putalpha(ImageChops.darker(im.getchannel('A'), m.resize(im.size, Image.LANCZOS))); return q
def edge(im, w=3): a = im.getchannel('A'); b = Image.new('RGBA', im.size, INK); b.putalpha(a.filter(ImageFilter.MaxFilter(w * 2 + 1))); b.alpha_composite(im); return b
def beak():
    """the perched harpy's beak, seen from the front"""
    im = crop(Image.open('src/assets/w1-678/w17-harpy-perchfeet-turn.webp').convert('RGBA')); q = im.crop((206, 36, 262, 124)); a = np.array(q).astype(float); L = a[..., :3].max(-1); sat = L - a[..., :3].min(-1); from scipy import ndimage; m = (L > 70) & (sat < 34) & (L < 215); m = ndimage.binary_opening(m, np.ones((3, 3))); lab, n = ndimage.label(m); yy = np.mgrid[0:m.shape[0], 0:m.shape[1]][0]; best = max(range(1, n + 1), key=lambda k: ((lab == k) & (yy > 34)).sum()); m = ndimage.binary_fill_holes(ndimage.binary_dilation(lab == best, np.ones((3, 3)), 2)); m[:22] = False; a[..., 3] = np.where(m, a[..., 3], 0); return crop(Image.fromarray(a.astype('uint8')))
def front(shut, dizzy=False):
    """her half face, the near one, and the same turned round: she looks right at you. Shut: heavy lids over the same eyes"""
    im, c, cut = owl('defeat_00'), (214, 134, 62, 66), 252
    q = round_cut(im, *c, more=([(160, 70), (200, 60), (215, 90), (180, 110)],)); x0 = c[0] - c[2] - 10; h = q.crop((x0, 0, cut, q.height)); w = Image.new('RGBA', (h.width * 2, h.height)); under = ImageDraw.Draw(w); under.ellipse((h.width - 62, 112, h.width + 62, 203), fill=(140, 130, 132, 255)); w.alpha_composite(h, (0, 0)); w.alpha_composite(h.transpose(Image.FLIP_LEFT_RIGHT), (h.width, 0))
    if shut: ex = 226 - x0; lids(w, [(ex, 146, 31, 33), (2 * h.width - ex, 146, 31, 33)], (136, 124, 126), 5)
    b = beak(); b = b.resize((round(b.width * 1.05), round(b.height * 1.05)), Image.LANCZOS); w.alpha_composite(edge(pad(b, 6, 6, 6, 6), 2), (h.width - b.width // 2 - 6, 146)); return edge(crop(pad(crop(w), 8, 8, 8, 8)), 2)
def perch():
    """the harpy of 1-7 without her head and without her branch, brown as the owl"""
    im = Image.open('src/assets/w1-678/w17-harpy-perchfeet-turn.webp').convert('RGBA'); im = crop(im); a = np.array(im).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    a[(yy > 318) & ~((r > 165) & (r - b > 90))] = 0; a[yy > 368] = 0; a[yy < 92] = 0; leg = (r - b > 60) & (yy > 280); L = a[..., :3].max(-1, keepdims=True); k = np.clip(L / 78, 0, 1.25); br = np.array([92, 78, 72]) * k; a[..., :3] = np.where(leg[..., None], a[..., :3], br); from scipy import ndimage; lab, n = ndimage.label(a[..., 3] > 60); z = ndimage.sum(np.ones(lab.shape), lab, range(1, n + 1)); a[lab != 1 + int(np.argmax(z))] = 0; return edge(pad(feather(Image.fromarray(a.clip(0, 255).astype('uint8')), (70, 66, 76)), 4, 4, 4, 4), 2)
def stands(shut=False, tilt=0, look=1): B = pad(perch(), 60, 110, 90); H = front(shut); H = H.resize((round(H.width * 1.22), round(H.height * 1.22)), Image.LANCZOS).rotate(tilt, resample=Image.BICUBIC, expand=True); B.alpha_composite(H, (round(232 + 60 - H.width / 2), round(158 - H.height / 2 + 4))); return crop(B)
def owls():
    R = {'strolls': stands(), 'strolls 2': stands(tilt=10), 'hit: up she goes': turn(owl('defeat_00'), 14), 'up, about to stamp': turn(owl('defeat_02'), 38), 'in bed': front(True), 'asleep': stands(True, -8), 'out of her door, upside down': front(False).rotate(180)}
    b = turn(perch().transpose(Image.FLIP_TOP_BOTTOM), 42); c = pad(b, 40, 40, 160, 60); h = front(False).rotate(-20, resample=Image.BICUBIC, expand=True); c.alpha_composite(h, (c.width - h.width - 10, c.height - h.height - 4)); R['on her back'] = crop(c); return R
if __name__ == '__main__':
    R = {'cat': cats(), 'monkey': monkeys(), 'owl': owls()}
    for who, q in R.items():
        W = Image.new('RGB', (4 * 420, 2 * 420), (40, 50, 92)); d = ImageDraw.Draw(W)
        for i, (k, im) in enumerate(q.items()): im.save(f'{OUT}/{who}-{i}.png'); s = min(390 / im.width, 380 / im.height, 1.5); z = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS); x, y = i % 4 * 420, i // 4 * 420; W.paste(z, (x + (420 - z.width) // 2, y + 412 - z.height), z); d.text((x + 6, y + 4), k, fill='white')
        W.save(f'{OUT}/{who}.jpg', quality=90)
