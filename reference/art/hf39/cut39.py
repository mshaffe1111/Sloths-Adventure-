# cut39.py: key the flat light-grey background off 3-9's painted takes, trim, scale one creature's poses alike, save keyed WebP.
# usage: python cut39.py plan.json OUTDIR   (plan: {"groups": [{"name", "pxPerWorld", "worldLong", "base", "items": [[out, src, flip, grade, fit?]]}]})
import json, sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

def key(im):
    a = np.asarray(im.convert('RGB')).astype(np.int16)
    h, w, _ = a.shape
    b = np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)])
    bg = np.median(b, axis=0)
    d = np.abs(a - bg).max(axis=2)
    near = d < 22
    lab, n = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    clear = np.isin(lab, list(edge))
    # a painted cast shadow (a grey ellipse under the feet) and a white sticker rim are near-neutral and light: they go too, when they
    # touch the background already cleared; the dark outline keeps the flood out of the animal
    chroma = a.max(axis=2) - a.min(axis=2)
    lum = a.mean(axis=2)
    neutral = (chroma < 16) & (lum >= 140)
    lab3, _ = ndimage.label(neutral | clear)
    keep = set(np.unique(lab3[clear])) - {0}
    clear = np.isin(lab3, list(keep))
    # enclosed holes of plain background (between a curled tail and the legs): tighter test, and big enough to be a hole
    tight = d < 9
    lab2, n2 = ndimage.label(tight & ~clear)
    if n2:
        sizes = ndimage.sum(np.ones_like(lab2), lab2, index=np.arange(1, n2 + 1))
        big = np.arange(1, n2 + 1)[sizes > 400]
        clear |= np.isin(lab2, big)
    alpha = np.where(clear, 0, 255).astype(np.uint8)
    # one pixel of soft edge, never a light fringe: the edge takes the inner colour, only its alpha softens
    soft = ndimage.uniform_filter(alpha.astype(np.float32), 3)
    alpha = np.minimum(alpha, soft).astype(np.uint8)
    rgba = np.dstack([a.astype(np.uint8), alpha])
    return Image.fromarray(rgba, 'RGBA'), bg

def grade(im, sat, bri):
    from PIL import ImageEnhance
    rgb = im.convert('RGB'); al = im.getchannel('A')
    rgb = ImageEnhance.Color(rgb).enhance(sat); rgb = ImageEnhance.Brightness(rgb).enhance(bri)
    rgb.putalpha(al); return rgb

plan = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
sizes = {}
for g in plan['groups']:
    base, _ = key(Image.open(g['base']))
    bb = base.getchannel('A').point(lambda v: 255 if v > 128 else 0).getbbox()
    long_px = max(bb[2] - bb[0], bb[3] - bb[1])
    s = g['pxPerWorld'] * g['worldLong'] / long_px  # one scale for every pose of this creature
    for it in g['items']:
        name, src, flip, gr = it[:4]
        fit = len(it) > 4 and it[4]  # a walking pose: its long side is drawn the base's length, so the animal never grows or shrinks mid-walk
        im, bg = key(Image.open(src))
        if flip == 'rot': im = im.rotate(90, expand=True)
        elif flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        if gr: im = grade(im, gr[0], gr[1])
        bx = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
        im = im.crop((max(0, bx[0] - 4), max(0, bx[1] - 4), min(im.width, bx[2] + 4), min(im.height, bx[3] + 4)))
        k = g['pxPerWorld'] * g['worldLong'] / max(im.width, im.height) if fit else s
        im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
        im.save(f'{out}/{name}.webp', 'WEBP', lossless=True, exact=True)
        a = np.asarray(im.getchannel('A'))
        sizes[name] = {'px': [im.width, im.height], 'world': [round(im.width / g['pxPerWorld'], 1), round(im.height / g['pxPerWorld'], 1)],
                       'pxPerWorld': g['pxPerWorld'], 'src': src, 'flip': bool(flip), 'grade': gr, 'clear': round(float((a == 0).mean()), 3),
                       'bg': [int(v) for v in bg], 'fit': bool(fit)}
        print(name, im.size, sizes[name]['clear'])
json.dump(sizes, open(f'{out}/sizes.json', 'w'), indent=1)
