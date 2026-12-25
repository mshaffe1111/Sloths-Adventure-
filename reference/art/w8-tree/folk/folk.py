"""8-8's three as the game bends them: bodies and heads apart, the eyes drawn by the game ($0: nothing made new).   TROOP_IN=<get.py's folder> TROOP=<folder with 8-3's troop.webp/.json> python3 folk.py <out folder>   (from the repo's root)
the night monkey is 8-3's own (ENG-W5E, reference/art/w8-troop: World 4's monkeys, her head, her fur); the spotted cat 3-9's cub, cooler, longer ears; the owl World 8's, on 1-7's perched harpy's body
folk.json: k px of the picture for one of the world; a body: x y w h, its foot (ax, ay), its neck (from the foot, world px); a head: x y w h, its neck, eyes [x, y, rx, ry] and mouth from its neck (world px)"""
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); sys.argv = ['three.py', HERE, OUT + '/tmp']
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter
import three as T, puppet as P
C = T.C; K = 2.8; INK = (22, 17, 24, 255); parts = {}; meta = {}
def poly(im, pts, keep=False, s=1.0, soft=.6):
    m = Image.new('L', (im.width * 2, im.height * 2), 0); d = ImageDraw.Draw(m); [d.polygon([(x * s * 2, y * s * 2) for x, y in q], fill=255) for q in pts]; m = m.resize(im.size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(soft)); q = im.copy(); q.putalpha(ImageChops.darker(im.getchannel('A'), m if keep else ImageChops.invert(m))); return q
def moonrim(q, px=1.5, k=.8, col=(188, 210, 250)):
    """the moon's light along her upper edge, as 8-3's has it: she is dark, and so is the tree"""
    e = Image.new('L', (q.width + 20, q.height + 20)); a = q.getchannel('A'); e.paste(a, (10, 10)); r = px * K; s = ImageChops.offset(e, round(r * .5), round(r * .85)); g = ImageChops.subtract(e, s).filter(ImageFilter.GaussianBlur(K * .3)); g = ImageChops.multiply(g, e).point(lambda v: int(v * k)).crop((10, 10, 10 + q.width, 10 + q.height)); o = q.copy(); o.alpha_composite(Image.merge('RGBA', (*[Image.new('L', q.size, v) for v in col], g))); return o
def put(n, im, scale, foot, neck=None, eyes=None, mouth=None):
    """`scale`: world px for one of the picture's; foot, neck, eyes in the picture's px"""
    w, h = max(1, round(im.width * scale * K)), max(1, round(im.height * scale * K)); q = im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'); q = moonrim(q) if n[0] in 'mo' and not n.endswith('ball') else q; b = q.getbbox(); q = q.crop(b); parts[n] = q; f = lambda p: [round((p[0] - foot[0]) * scale, 1), round((p[1] - foot[1]) * scale, 1)]
    meta[n] = dict(a=[round(foot[0] * scale * K - b[0], 1), round(foot[1] * scale * K - b[1], 1)]); 
    if neck: meta[n]['neck'] = f(neck)
    if eyes: meta[n]['eyes'] = [f(e[:2]) + [round(e[2] * scale, 1), round(e[3] * scale, 1)] for e in eyes]
    if mouth: meta[n]['mouth'] = f(mouth)
def ballof(fur, face, tail, r=60):
    """rolled up: her own fur in a round, the face tucked in, eyes shut by the game's own picture of it"""
    n = r * 2 + 16; c = Image.new('RGBA', (n, n)); m = Image.new('L', (n * 2, n * 2), 0); ImageDraw.Draw(m).ellipse((16, 16, n * 2 - 16, n * 2 - 16), fill=255); m = m.resize((n, n), Image.LANCZOS); q = fur.resize((n, n), Image.LANCZOS); q.putalpha(m); ring = Image.new('RGBA', (n, n), INK); ring.putalpha(m.filter(ImageFilter.MaxFilter(7))); c.alpha_composite(ring); c.alpha_composite(q)
    yy, xx = np.mgrid[0:n, 0:n]; sh = Image.fromarray((np.clip((np.hypot(xx - n * .4, yy - n * .36) / r - .7) / .7, 0, 1) * 110).astype('uint8')); d = Image.new('RGBA', (n, n), (18, 16, 40, 255)); d.putalpha(ImageChops.darker(sh, m)); c.alpha_composite(d)
    if tail: # (her own tail, laid round her)
        q = tail.resize((round(n * .19), round(n * 1.02)), Image.LANCZOS); a = np.asarray(q).astype(float); R = r * .86; w = q.width; N = n * 2; yy, xx = np.mgrid[0:N, 0:N] / 2; rr = np.hypot(xx - n / 2, yy - n / 2); an = (np.arctan2(yy - n / 2, xx - n / 2) - math.radians(35)) % (2 * np.pi); v = an * R; u = rr - R + w / 2; ok = (u >= 0) & (u < w - 1) & (v < q.height - 1); o = np.zeros((N, N, 4)); o[ok] = a[v[ok].astype(int), u[ok].astype(int)]; c.alpha_composite(Image.fromarray(o.astype('uint8')).resize((n, n), Image.LANCZOS))
    k = r * 1.3 / face.width; f = face.resize((round(face.width * k), round(face.height * k)), Image.LANCZOS).rotate(-24, resample=Image.BICUBIC, expand=True); c.alpha_composite(f, (max(0, min(n - f.width, round(n * .56 - f.width / 2))), round(n * .47 - f.height / 2))); return c
from scipy import ndimage
def ringed(light, dark, seed, long=104, wide=15):
    im = np.asarray(Image.open('src/assets/props/dressnew-w1.webp').convert('RGBA').crop((0, 1307, 322, 1593))).astype(float); mid = np.array([(272, 138), (287, 116), (296, 90), (296, 66), (288, 38), (270, 14), (246, 10), (222, 11), (198, 14), (174, 22)], float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(mid, axis=0).T))]; O = 2; n, w = int(long * K * O), int(wide * K * O); t = np.linspace(0, d[-1], n); g = np.ones(61 * O) / (61 * O); fine = np.linspace(0, d[-1], 600)
    sm = lambda q: ndimage.gaussian_filter1d(np.interp(fine, d, q), 14, mode='nearest'); cx, cy = sm(mid[:, 0]), sm(mid[:, 1]); tx, ty = np.gradient(cx), np.gradient(cy); l = np.hypot(tx, ty); off = np.linspace(-13, 13, w); X = np.interp(t, fine, cx)[:, None] - np.interp(t, fine, ty / l)[:, None] * off; Y = np.interp(t, fine, cy)[:, None] + np.interp(t, fine, tx / l)[:, None] * off
    xi, yi = np.clip(X.round().astype(int), 0, 321), np.clip(Y.round().astype(int), 0, 285); a = im[yi, xi]; L = a[..., :3].max(-1); good = (a[..., 3] > 200) & (L > 74); idx = ndimage.distance_transform_edt(~good, return_distances=False, return_indices=True, sampling=(3, 1)); a = a[idx[0], idx[1]]; pale = ndimage.gaussian_filter((a[..., 1] > 118).astype(float), 1.1 * O)[..., None]
    col = np.array(dark, float) * (1 - pale) + np.array(light, float) * pale; u = np.linspace(0, 1, n); half = (4.0 + 2.6 * np.clip(u / .7, 0, 1)) * K * O * np.sqrt(np.clip((1.0 - u) / .1, 0, 1)); side = np.abs(np.arange(w) - w / 2)[None, :] / np.maximum(half[:, None], 1); col *= (1.08 - .3 * np.clip(side, 0, 1) ** 2)[..., None]; rng = np.random.default_rng(seed); R = Image.new('L', (w, n), 0); D = ImageDraw.Draw(R); D.polygon([(w / 2 - half[y], y) for y in range(0, n, 5)] + [(w / 2 + half[y], y) for y in range(n - 1, -1, -5)], fill=255)
    for y in np.arange(.03, .95, .016):
        for e in (-1, 1): r = int(y * n); x = w / 2 + e * half[r]; D.polygon([(x - e * 5 * O, r - 4 * O), (x - e * 5 * O, r + 6 * O), (x + e * rng.uniform(.6, 2.6) * O, r + rng.uniform(9, 15) * O)], fill=255)
    core = np.asarray(R.filter(ImageFilter.MinFilter(2 * O * 2 + 1))).astype(float)[..., None] / 255; col = col * core + np.array(INK[:3]) * (1 - core); return Image.fromarray(np.dstack([col.clip(0, 255), np.asarray(R)]).astype('uint8')).convert('RGBa').resize((w // O, n // O), Image.LANCZOS).convert('RGBA')
# ---------------------------------------------------------------- the night monkey
TR = os.environ['TROOP'] + '/'; J = json.load(open(TR + 'troop.json')); SH = Image.open(TR + 'troop.webp').convert('RGBA'); part = lambda n: moonlit(SH.crop((J[n][0], J[n][1], J[n][0] + J[n][2], J[n][1] + J[n][3])))
Z = 4; SM = .58
def moonlit(im, add=(22, 22, 29)):
    """in this tree it is darker behind her than in 8-3's sky: her fur a little lighter, the skin as it is"""
    a = np.asarray(im).astype(float); L = a[..., :3].max(-1, keepdims=True); fur = np.clip((190 - L) / 40, 0, 1) * np.clip((L - 40) / 30, 0, 1); a[..., :3] = (a[..., :3] * (1 + .14 * fur) + np.array(add) * fur).clip(0, 255); return Image.fromarray(a.astype('uint8'))
src = lambda n: moonlit(P.night(P.smooth(Image.open(P.A + n + '.png').convert('RGBA'), Z)))
a = poly(src('capRunPetal'), [[(84, -5), (86, 28), (86, 50), (96, 52), (101, 60), (108, 68), (118, 78), (200, 78), (200, -5)], [(-5, 30), (47, 34), (53, 50), (42, 72), (37, 82), (30, 90), (-5, 90)]], s=Z)
put('m-a', a, SM / Z, (90 * Z, 122 * Z), (100 * Z, 52 * Z)); meta['m-a']['tail'] = [round((49 - 90) * SM, 1), round((54 - 122) * SM, 1)]
b = poly(src('capWalk'), [[(-5, -5), (86, -5), (88, 40), (84, 50), (66, 60), (52, 72), (-5, 78)], [(108, -5), (170, -5), (170, 82), (128, 83), (121, 78), (112, 68)]], s=Z).transpose(Image.FLIP_LEFT_RIGHT); W = b.width / Z
put('m-b', b, SM / Z, ((W - 84) * Z, 122 * Z), ((W - 66) * Z, 54 * Z)); meta['m-b']['tail'] = [round((84 - 116) * SM, 1), round((74 - 122) * SM, 1)]
u = poly(src('capStartled'), [[(30, -5), (110, -5), (110, 42), (100, 54), (88, 66), (76, 71), (52, 70), (40, 62), (32, 46)], [(79, 119), (80, 108), (100, 96), (116, 68), (152, 58), (152, 102), (130, 96), (112, 110), (94, 120)]], s=Z)
put('m-up', u, SM / Z, (62 * Z, 146 * Z), (66 * Z, 62 * Z)); meta['m-up']['tail'] = [round((78 - 62) * SM, 1), round((112 - 146) * SM, 1)]
HS = .72; k0 = 2.5
for n, m, mo in (('calm', 'm-head', (4, 17)), ('joy', 'm-yawn', (-3, 18))):
    im = part(n).transpose(Image.ROTATE_180); ax, ay = J[n][2] - J[n][4], J[n][3] - J[n][5]; e = [(ax - x * k0, ay - y * k0, 10.8 * k0, 10.8 * k0) for x, y in J['eyes'][n]]; neck = (ax + (2 if n == 'joy' else 0) * k0, ay + 24 * k0); put(m, im, HS / k0, neck, eyes=e, mouth=(ax + mo[0] * k0, ay + mo[1] * k0))
sit = part('sit'); s2 = Image.new('RGBA', (sit.width + 40, sit.height + 40)); s2.alpha_composite(sit, (20, 30)); s2 = s2.rotate(12, resample=Image.BICUBIC, expand=True); s2 = s2.crop(s2.getbbox()); put('m-back', s2, .8 / k0, (s2.width * .5, s2.height), (s2.width * .43, s2.height * .30)); meta['m-back']['tail'] = [-27, -9]
put('m-tail', part('tail'), .6 / k0, (J['tail'][4], 0))
face = part('calm').transpose(Image.ROTATE_180); shut = Image.new('RGBA', face.size); ld = part('lid').transpose(Image.ROTATE_180)
for x, y in J['eyes']['calm']: shut.alpha_composite(ld, (round(J['calm'][2] - J['calm'][4] - x * k0 - ld.width / 2), round(J['calm'][3] - J['calm'][5] - y * k0 - ld.height / 2)))
shut.alpha_composite(face)
fur = src('capStartled').crop((44 * Z, 76 * Z, 78 * Z, 108 * Z)); z = ballof(fur, shut, part('tail')); put('m-ball', z, 46 / z.width, (z.width / 2, z.height / 2))
# ---------------------------------------------------------------- the spotted cat
SC = .43; EARS = {'calm': ((139, 52, 53, 50), (88, 40), (121, 7), (86, -28), (152, 1), (184, 26), (187, -28))}; T.EAR['calm'] = EARS['calm']
def blank(im, eyes, fur):
    for x, y, a, b in eyes: m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse((x - a, y - b, x + a, y + b), fill=255); im.paste(Image.new('RGBA', im.size, fur + (255,)), (0, 0), ImageChops.darker(m.filter(ImageFilter.GaussianBlur(1)), im.getchannel('A')))
    return im
EYE = [(140.6 + 60, 54.5 + T.UP, 15.5, 16), (174.2 + 60, 52.5 + T.UP, 8, 14)]
for n, hang, cross in (('c-head', False, False), ('c-hang', True, False)):
    h, (nx, ny) = T.eared('calm', hang=hang, cross=cross); h = blank(h, EYE, (196, 172, 136)); put(n, h, SC, (nx - 2, ny - 4), eyes=EYE, mouth=(166 + 60, 77 + T.UP))
def bod(n, legs=1.0, belly=0):
    B = T.coat(C.body(n)); 
    if legs != 1: q = B.crop((0, belly, B.width, B.height)); q = q.resize((q.width, round(q.height * legs)), Image.LANCZOS); c = Image.new('RGBA', (B.width, belly + q.height)); c.alpha_composite(B.crop((0, 0, B.width, belly))); c.alpha_composite(q, (0, belly)); B = c
    return B, C.nape(n)
for n, m in (('stand', 'c-a'), ('stride', 'c-b')):
    B, (nx, ny) = bod(n, 1.34, 150); bb = B.getbbox(); put(m, B, SC, ((bb[0] + bb[2]) / 2 + 14, bb[3]), (nx, ny))
B, (nx, ny) = bod('pounce'); PD = 200; c = T.pad(B, PD, PD, PD, PD); c = c.rotate(100, center=(nx + PD, ny + PD), resample=Image.BICUBIC); bb = c.getbbox(); put('c-up', c, SC, ((bb[0] + bb[2]) / 2 - 10, bb[3]), (nx + PD, ny + PD))
B, (nx, ny) = bod('stand'); f = B.transpose(Image.FLIP_TOP_BOTTOM); ny = B.height - ny; bb = f.getbbox(); put('c-back', f, SC * .95, ((bb[0] + bb[2]) / 2, bb[3] - 4), (nx + 8, ny + 6))
B, (nx, ny) = bod('sit'); q = B.crop((0, 0, B.width, B.height)); bb = q.getbbox(); put('c-sit', q, SC, ((bb[0] + bb[2]) / 2 + 20, bb[3]), (nx + 3, ny + 2))
h, _ = T.eared('shut'); h = h.crop(h.getbbox()); B, _ = bod('stand'); fur = B.crop((110, 108, 190, 170)); bb = fur.getbbox(); z = ballof(fur, T.crop(C.HEADS['shut'][0] and T.coat(C.HEADS['shut'][0])), ringed((222, 200, 160), (62, 48, 46), 5)); put('c-ball', z, 46 / z.width, (z.width / 2, z.height / 2))
# ---------------------------------------------------------------- the owl
SO = .235; b = T.perch(); bb = b.getbbox(); put('o-body', b, SO, (240, bb[3]), (236, 150))
h = T.front(False); hw, hh = h.size; e0 = 0
arr = np.array(h).astype(float); am = (arr[..., 0] > 150) & (arr[..., 0] - arr[..., 2] > 60) & (arr[..., 3] > 200); ys, xs = np.nonzero(am); L = xs < hw / 2; ex, ey = xs[L].mean(), ys[L].mean(); print('owl eyes', ex, ey, hw, hh)
OE = [(ex, ey, 33, 35), (hw - ex, ey, 33, 35)]; put('o-head', h, SO * 1.22, (hw / 2, hh * .88), eyes=OE, mouth=(hw / 2, hh * .80))
fl = T.turn(T.owl('defeat_00'), 14); put('o-fly', fl, .235, (fl.width * .52, fl.height))
bk = T.turn(T.perch().transpose(Image.FLIP_TOP_BOTTOM), 42); put('o-back', bk, SO * .9, (bk.width * .5, bk.height), (bk.width * .80, bk.height * .62))
fur = T.perch().crop((128, 128, 206, 206)); z = ballof(fur, T.front(True), None); put('o-ball', z, 46 / z.width, (z.width / 2, z.height / 2))
# ---------------------------------------------------------------- the ringed tails: 1-?'s coati's own, laid straight, its holes filled from beside them, a clean edge (it hangs along a shelf: how far a knock is heard)
for n, a, b in (('c-tail', (222, 200, 160), (62, 48, 46)), ('o-tail', (158, 146, 144), (92, 80, 82))): q = ringed(a, b, 5); put(n, q, 1 / K, (q.width / 2, 0))
# her body from the front, sitting up behind a door; the owl's wing, hanging
q = part('body').transpose(Image.ROTATE_180); put('m-torso', q, .72 / k0, (q.width / 2, q.height), (q.width / 2, 8 * k0))
q = poly(T.perch(), [[(96, 170), (118, 140), (150, 118), (186, 112), (206, 124), (211, 150), (204, 180), (182, 202), (150, 216), (120, 224), (100, 232), (66, 244), (38, 244), (52, 216), (74, 200)]], keep=True); q = T.edge(T.pad(T.crop(q), 6, 6, 6, 6), 2).rotate(62, resample=Image.BICUBIC, expand=True); q = T.crop(q); put('o-wing', q, SO * .95, (q.width * .5, 6))
# ---------------------------------------------------------------- the sheet
order = sorted(parts, key=lambda n: -parts[n].height); W = 1024; x = y = row = 0; at = {}
for n in order:
    im = parts[n]
    if x + im.width + 2 > W: x = 0; y += row + 2; row = 0
    at[n] = (x, y); x += im.width + 2; row = max(row, im.height)
S = Image.new('RGBA', (W, y + row)); [S.paste(parts[n], at[n]) for n in order]; [meta[n].update(r=[*at[n], parts[n].width, parts[n].height]) for n in order]
S.save(OUT + '/folk.webp', quality=90, method=6, alpha_quality=95); json.dump({'k': K, 'p': {n: meta[n] for n in sorted(meta)}}, open(OUT + '/folk.json', 'w'), separators=(',', ':')); bg = Image.new('RGBA', S.size, (52, 62, 104, 255)); bg.alpha_composite(S); bg.convert('RGB').save(OUT + '/folk.png'); print(S.size, os.path.getsize(OUT + '/folk.webp') // 1024, 'KB')
