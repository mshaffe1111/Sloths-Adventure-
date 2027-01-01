"""The front page's pictures, out of our own paint ($0): python3 tools/art/front/bake.py [grounds] [cast]
  grounds  w<n>-up.webp / w<n>-side.webp: each world's far, middle and near strip laid together as ONE still, as the living title laid them
  cast     one cut piece a guardian, at twice the size it is drawn; its feet are in front-cast.json (px of the piece)
"""
import sys, json, os
from PIL import Image, ImageFilter, ImageDraw, ImageChops, ImageEnhance
import numpy as np
A = 'src/assets/'; O = A + 'front/'
# ---- the grounds: a field of UNITS, its ground line at GY, K px a unit
FIELD = {'up': (560, 1040, 640, 1.35), 'side': (1120, 560, 330, 1.25)}
def strip(n, p): return Image.open(f'{A}backdrops/w{n}-{p}.webp').convert('RGBA')
def ground_row(im):
    a = np.asarray(im.resize((64, 64)))[:, :, 3]
    for y in range(64):
        if (a[y] > 160).sum() > 64 * .82: return y / 64
    return .78
def lay(dst, im, x0, top, h):
    k = h / im.height; tw = max(1, round(im.width * k)); s = im.resize((tw, round(h)), Image.LANCZOS)
    x = int(x0) % tw - tw
    while x < dst.width: dst.alpha_composite(s, (max(0, x), max(0, int(top))), (max(0, -x), max(0, -int(top)))) if x + tw > 0 else None; x += tw
OFF = {}  # a world's own sideways place of its strips (shares of their width), chosen by eye
def ground(n, way):
    W, H, GY, K = FIELD[way]; w, h, gy = round(W * K), round(H * K), round(GY * K)
    far, mid, near = strip(n, 'far'), strip(n, 'mid'), strip(n, 'near')
    of, om, on = OFF.get((n, way), (.35, .2, .1))
    px = np.asarray(far.resize((24, 12)).convert('RGB')).astype(float); nd = np.asarray(near.resize((24, 12))).astype(float)
    low = nd[8:][nd[8:][:, :, 3] > 128]; shade = (low[:, :3].mean(0) if len(low) else px.mean((0, 1)) * .6) * .55
    light = np.minimum(255, px[:3].mean((0, 1)) * [.7, .7, .6] + [90, 74, 50])
    im = Image.new('RGBA', (w, h), (11, 26, 19, 255)); fh = gy * 1.28
    lay(im, far.filter(ImageFilter.GaussianBlur(4)), of * w, -h * .02, max(fh, h * .8))
    lay(im, mid, om * w, -h * .02, max(fh, h * .8))
    # the mist low in the trees, where the group stands
    m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m); d.ellipse((-w * .2, gy - h * .26, w * 1.2, gy + h * .06), fill=120); m = m.filter(ImageFilter.GaussianBlur(h * .05))
    tint = tuple(int(v) for v in light * .45 + np.array([235, 240, 236]) * .55); im.paste(Image.new('RGBA', im.size, tint + (255,)), (0, 0), m)
    f = f'{O}w{n}-{way}.webp'; im.convert('RGB').save(f, quality=68, method=6); back = os.path.getsize(f) // 1024
    # in front of the guardians' feet: the near strip and the forest's floor, with nothing behind it
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    nh = (520 if way == 'up' else 400) * K; gr = ground_row(near); lay(im, near, on * w, gy - gr * nh, nh)
    # the forest's floor falls into its shade
    y = np.arange(h); foot = gy + (1 - gr) * nh; t = np.clip((y - (gy + 20 * K)) / max(1, foot - gy - 30 * K), 0, 1)
    sh = Image.fromarray(np.repeat((t * 255).astype('uint8')[:, None], w, 1)); im.paste(Image.new('RGBA', im.size, tuple(int(v * .62) for v in shade) + (255,)), (0, 0), sh)
    f = f.replace('.webp', '-near.webp'); top = im.getbbox()[1]; im.save(f, quality=68, method=6, alpha_quality=70); return f, im.size, top, back, os.path.getsize(f) // 1024, [int(v) for v in shade]
# ---- the cast: sheet, box in it, feet in the box, px it is drawn high (twice the units)
CAST = {
 'venom': ('enemies/venom-small', (0, 0, 377, 425), (190, 420), 300), 'croc': ('w2-ferry/crocus-small', (0, 0, 733, 272), (364, 268), 190), 'cat': ('w3-310/cat-small', (0, 0, 451, 394), (264, 390), 230),
 'eagle': ('w4-410/her-small', (0, 0, 799, 421), (388, 230), 230), 'queen': ('w5-510/queen-small', (0, 0, 671, 428), (336, 422), 250), 'reaver': ('w6/reaver-small', (0, 0, 247, 452), (103, 447), 230),
 'golem': ('w7/golem-small', (0, 0, 742, 734), (371, 730), 520), 'monarch': ('w8/monarch-small', (0, 0, 620, 400), (310, 394), 250), 'drake': ('story/drake/drake-sit', (0, 0, 636, 626), (370, 566), 480),
 'general': ('enemies/ironclaw-atlas', (0, 0, 257, 196), (120, 196), 120),
 'pokey': ('title/clip-pokey-idle', (0, 0, 276, 453), (148.4, 451.5), 290), 'meeca': ('title/clip-meeca-idle', (0, 0, 358, 393), (166.6, 392), 251.5),
}
def cast():
    out = {}
    for k, (sheet, (x, y, w, h), (ax, ay), high) in CAST.items():
        im = Image.open(f'{A}{sheet}.webp').convert('RGBA').crop((x, y, x + w, y + h)); s = min(1, high / h); im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
        im.save(f'{O}{k}.webp', quality=82, method=6, alpha_quality=90); out[k] = {'w': im.width, 'h': im.height, 'ax': round(ax * s, 1), 'ay': round(ay * s, 1)}; print(k, out[k], os.path.getsize(f'{O}{k}.webp') // 1024, 'KB')
    json.dump(out, open(O + 'front-cast.json', 'w'))
if __name__ == '__main__':
    a = sys.argv[1:] or ['grounds', 'cast']
    if 'cast' in a: cast()
    if 'grounds' in a:
        from concurrent.futures import ProcessPoolExecutor
        with ProcessPoolExecutor(3) as ex:
            for r in ex.map(ground, [n for n in range(1, 11) for _ in '12'], ['up', 'side'] * 10): print(r)
