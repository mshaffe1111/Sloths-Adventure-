"""4-4's kept paintings, finished. Runs in the HF sandbox after cut44.py: python final44.py <stills dir> <cut dir> <out dir> PICKS...
PICKS are name=take (e.g. post=post-s37). Copies each kept cut to <name>.webp, and finishes three by hand-picked rules:
 - bolt-1/2/3: the takes drew twigs and saplings at the bolt's foot; keep the bolt's upper part (BOLT_KEEP of its height) and fade
   its foot out over the last 18% (it ends in cloud); 256 wide.
 - storm-sky: the takes drew cliff tops in the lower third that read as ground under the lines; the lower half is pushed back into
   the mist (blend toward the picture's own mist colour, 0 at 42% height rising to 0.82 at the foot); 2048 x 1152, opaque.
Writes check44.jpg: every kept piece on dark and light beside Pokey's 89 px box (2 px per world px; the sky at 1/4)."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw

SRC, CUT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
picks = dict(a.split('=', 1) for a in sys.argv[4:])
os.makedirs(OUT, exist_ok=True)
BOLT_KEEP = {'bolt-s11': 0.70, 'bolt-s23': 0.78, 'bolt-s37': 0.72}



def key_black(im):
    """as cut44.py: alpha from brightness on black, colour un-premultiplied"""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    alpha = np.clip((a.max(-1) - 18.0) / (200.0 - 18.0), 0, 1) ** 0.85
    c = np.clip(a / np.maximum(alpha, 1e-3)[..., None], 0, 255)
    return Image.fromarray(np.dstack([c, alpha * 255]).astype(np.uint8), 'RGBA')


def crop(im, pad=2):
    bb = im.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
    if not bb:
        return im
    x0, y0, x1, y1 = bb
    return im.crop((max(0, x0 - pad), max(0, y0 - pad), min(im.width, x1 + pad), min(im.height, y1 + pad)))


kept = []
for name, take in picks.items():
    if name.startswith('bolt'):
        im = Image.open(os.path.join(SRC, take + '.png'))
        k = crop(key_black(im))
        k = k.crop((0, 0, k.width, int(k.height * BOLT_KEEP[take])))
        k = crop(k)
        a = np.asarray(k).astype(np.float32)
        h = a.shape[0]
        f0 = int(h * 0.82)
        ramp = np.ones(h, np.float32)
        ramp[f0:] = np.linspace(1, 0, h - f0)
        a[..., 3] *= ramp[:, None]
        k = Image.fromarray(a.astype(np.uint8), 'RGBA')
        s = 256 / k.width
        out = k.resize((256, round(k.height * s)), Image.LANCZOS)
    elif name == 'storm-sky':
        im = Image.open(os.path.join(SRC, take + '.png')).convert('RGB').resize((2048, 1152), Image.LANCZOS)
        a = np.asarray(im).astype(np.float32)
        h = a.shape[0]
        lum = a.mean(-1)
        mist = np.median(a[int(h * 0.55):][lum[int(h * 0.55):] > np.percentile(lum[int(h * 0.55):], 85)], axis=0)
        w = np.zeros(h, np.float32)
        y0 = int(h * 0.42)
        w[y0:] = np.linspace(0, 0.82, h - y0) ** 1.2
        a = a * (1 - w[:, None, None]) + mist * w[:, None, None]
        out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGB')
        out.save(os.path.join(OUT, name + '.webp'), quality=84, method=6)
        kept.append((name, out.convert('RGBA')))
        print(name, take, out.size, 'mist', mist.round())
        continue
    else:
        out = Image.open(os.path.join(CUT, take + '.webp')).convert('RGBA')
    out.save(os.path.join(OUT, name + '.webp'), quality=90, method=6)
    kept.append((name, out))
    print(name, take, out.size)

cells = []
for name, im in kept:
    if im.width > 600:
        im = im.resize((im.width // 4, im.height // 4))
    ch = max(im.height, 178) + 26
    cell = Image.new('RGB', (im.width * 2 + 140, ch), (255, 255, 255))
    for i, bg in enumerate(((30, 36, 44), (205, 210, 214))):
        p = Image.new('RGBA', (im.width + 70, ch), bg + (255,))
        d = ImageDraw.Draw(p)
        foot = ch - 6
        d.rectangle((6, foot - 178, 62, foot), outline=(230, 40, 40, 255), width=2)
        p.alpha_composite(im, (66, foot - im.height))
        d.text((4, 2), name, fill=(255, 255, 255, 255) if i == 0 else (0, 0, 0, 255))
        cell.paste(p.convert('RGB'), (i * (im.width + 70), 0))
    cells.append(cell)
cols, cur, hh = [], [], 0
for c in cells:
    if hh + c.height > 1500 and cur:
        cols.append(cur); cur, hh = [], 0
    cur.append(c); hh += c.height + 4
cols.append(cur)
sheet = Image.new('RGB', (sum(max(c.width for c in col) + 8 for col in cols), max(sum(c.height + 4 for c in col) for col in cols)), (255, 255, 255))
x = 0
for col in cols:
    y = 0
    for c in col:
        sheet.paste(c, (x, y)); y += c.height + 4
    x += max(c.width for c in col) + 8
sheet.save(os.path.join(OUT, 'check44.jpg'), quality=78)
print('check', sheet.size, len(kept))
