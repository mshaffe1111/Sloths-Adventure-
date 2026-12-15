"""Cut 4-6 Mid-Dive's paintings (spec-46a; ENG-46A's art list A-E, 12-15). Files are 2x world; Pokey is 89 world (178 px here).
In the HF sandbox:  python cut46.py sheet <stills dir> <sheet.jpg>        every take, mists over a dark falls colour, the dive keyed
                    python cut46.py final <stills dir> <out dir> wake=<take> lane=<take> veil=<take> tallfall=<take>
                                    tuck=<take> plunge=<take> pullup=<take> flap=<take>
Mists (wake, lane, veil) are white on black: alpha from light. The dive is keyed off its cobalt ground. tallfall is opaque.
  wake-tile 400x800 (drawn 200 world wide, tiles top to bottom), wake-crown 400x300 (its thinning top), lane-tile 320x800 (160 world,
  tiles top to bottom), veil-tile 768x768 (tiles both ways, drawn over the whole view), tallfall 1200x2152 (the back layer),
  dive-<pose> 360 px on the long side (180 world). sizes.json lists them; check46.jpg shows them over the falls colour with Pokey's box."""
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw

FALLS = (34, 62, 66)


def lum_alpha(im, lo=14.0, hi=235.0):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    L = a.max(-1)
    al = np.clip((L - lo) / (hi - lo), 0, 1)
    c = np.clip(a / np.maximum(al, 0.25)[..., None], 0, 255)
    c = 0.35 * c + 0.65 * np.array([236, 246, 244], np.float32)  # a pale spray white, a little of the painting's own tint
    return Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8), 'RGBA')


def key(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    border = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    d = np.sqrt(((a - bg) ** 2).sum(-1))
    alpha = np.clip((d - 38.0) / 82.0, 0, 1)
    c = np.clip((a - (1 - alpha[..., None]) * bg) / np.maximum(alpha, 1e-3)[..., None], 0, 255)
    edge = (alpha > 0) & (alpha < 0.95)
    rg = (c[..., 0] + c[..., 1]) / 2
    c[..., 2] = np.where(edge & (c[..., 2] > rg + 20), rg + 20, c[..., 2])
    try:
        from scipy import ndimage
        lab, n = ndimage.label(alpha > 0.5)
        if n > 1:
            sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
            keep = np.isin(lab, [1 + int(np.argmax(sizes))])
            grown = ndimage.binary_dilation(keep, iterations=6)
            alpha = np.where(grown, alpha, 0)
    except ImportError:
        pass
    out = Image.fromarray(np.dstack([c, alpha * 255]).astype(np.uint8), 'RGBA')
    return out.crop(out.getbbox())


def wrap_v(im, band):
    """seamless top to bottom: the last `band` rows cross-fade into the first ones (height - band)."""
    a = np.asarray(im).astype(np.float32)
    h = a.shape[0]
    t = a[band:h].copy()
    w = np.linspace(0, 1, band)[:, None, None]
    t[-band:] = a[h - band:h] * (1 - w) + a[:band] * w
    return Image.fromarray(np.clip(t, 0, 255).astype(np.uint8), im.mode)


def wrap_h(im, band):
    return wrap_v(im.transpose(Image.TRANSPOSE), band).transpose(Image.TRANSPOSE)


def over(rgba, bg=FALLS):
    b = Image.new('RGBA', rgba.size, bg + (255,))
    b.alpha_composite(rgba)
    return b.convert('RGB')


def load(d, n):
    return Image.open(os.path.join(d, n + '.png')).convert('RGB')


if sys.argv[1] == 'sheet':
    D, OUT = sys.argv[2], sys.argv[3]
    names = sorted(f[:-4] for f in os.listdir(D) if f.endswith('.png') and not f.startswith(('sheet', 'carrier')))
    tw, th, cols = 180, 324, 5
    rows = (len(names) + cols - 1) // cols
    S = Image.new('RGB', (cols * tw, rows * (th + 14)), (20, 20, 20))
    dr = ImageDraw.Draw(S)
    for i, n in enumerate(names):
        im = load(D, n)
        if n.startswith(('wake', 'lane', 'veil')):
            im = over(lum_alpha(im))
        elif n.startswith('dive'):
            im = over(key(im))
        im.thumbnail((tw, th), Image.LANCZOS)
        x, y = (i % cols) * tw, (i // cols) * (th + 14)
        S.paste(im, (x + (tw - im.width) // 2, y + 14))
        dr.text((x + 2, y + 1), n, fill=(255, 255, 0))
    S.save(OUT, 'JPEG', quality=72)
    print('SHEET', OUT, S.size, os.path.getsize(OUT))
    sys.exit(0)

D, OUT = sys.argv[2], sys.argv[3]
pick = dict(a.split('=') for a in sys.argv[4:])
os.makedirs(OUT, exist_ok=True)
files, sizes = {}, {}


def save(name, im, q, lossless=False):
    p = os.path.join(OUT, name + '.webp')
    im.save(p, 'WEBP', quality=q, method=6, lossless=lossless)
    files[name] = im
    sizes[name] = {'px': list(im.size), 'world': [round(im.width / 2), round(im.height / 2)], 'bytes': os.path.getsize(p)}


w = lum_alpha(load(D, pick['wake']))
W, H = w.size
body = w.crop((0, int(H * 0.22), W, int(H * 0.78))).resize((400, 860), Image.LANCZOS)
save('wake-tile', wrap_v(body, 60), 82)
save('wake-crown', w.crop((0, 0, W, int(H * 0.34))).resize((400, 300), Image.LANCZOS), 82)
l = lum_alpha(load(D, pick['lane'])).resize((320, 860), Image.LANCZOS)
save('lane-tile', wrap_v(l, 60), 82)
v = lum_alpha(load(D, pick['veil'])).resize((828, 828), Image.LANCZOS)
save('veil-tile', wrap_h(wrap_v(v, 60), 60), 80)
save('tallfall', load(D, pick['tallfall']).resize((1200, 2152), Image.LANCZOS), 76)
for pose in ('tuck', 'plunge', 'pullup', 'flap'):
    k = key(load(D, pick[pose]))
    s = 360 / max(k.size)
    save('dive-' + pose, k.resize((round(k.width * s), round(k.height * s)), Image.LANCZOS), 90)
sizes['_picks'] = pick
json.dump(sizes, open(os.path.join(OUT, 'sizes.json'), 'w'), indent=1)

# check: each piece over the falls colour at file scale (2x), Pokey's box 178 px tall in red
C = Image.new('RGB', (2400, 1100), FALLS)
dr = ImageDraw.Draw(C)
x = 20
for n in ('wake-tile', 'wake-crown', 'lane-tile', 'veil-tile'):
    im = files[n]
    t = Image.new('RGBA', (im.width, im.height * (2 if 'tile' in n and n != 'veil-tile' else 1)), (0, 0, 0, 0))
    for k in range(t.height // im.height):
        t.alpha_composite(im, (0, k * im.height))
    if t.height > 1060:
        t = t.resize((round(t.width * 1060 / t.height), 1060), Image.LANCZOS)
    C.paste(over(t), (x, 20))
    dr.text((x, 4), n, fill=(255, 255, 0))
    x += t.width + 20
dr.rectangle((x, 900, x + 60, 1078), outline=(255, 0, 0), width=3)
x += 80
tf = files['tallfall'].resize((560, 1004), Image.LANCZOS)
C.paste(tf, (x, 40)); dr.text((x, 4), 'tallfall (half)', fill=(255, 255, 0)); x += 580
for k, pose in enumerate(('tuck', 'plunge', 'pullup', 'flap')):
    im = files['dive-' + pose]
    C.paste(over(im), (x + (k % 2) * 380, 20 + (k // 2) * 400))
    dr.text((x + (k % 2) * 380, 4 + (k // 2) * 400), pose, fill=(255, 255, 0))
dr.rectangle((x + 760, 800, x + 820, 978), outline=(255, 0, 0), width=3)
C = C.crop((0, 0, min(2400, x + 840), 1100))
C.save(os.path.join(OUT, 'check46.jpg'), 'JPEG', quality=70)
print('FINAL', json.dumps(sizes))
