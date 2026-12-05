"""ART-33: cut the giant ground sloth into parts for ENG-33B (K6: drawn in parts, near legs IN FRONT of Pokey, body behind).

    python3 -I tools/art/hf33/cutgiant.py <lit take.png> <parts.json> <out dir> [--plate <plate take.png>] [--dark <dark take.png>|code]

parts.json (written by hand after looking at the take; coordinates in take px):
  {"ground_y": 892, "parts": {"<name>": {"poly": [[x, y], ...], "pivot": [x, y], "layer": "far"|"back"|"front"|"near",
                                         "keep": [[x, y], ...]?}}}
  - body is everything else; it is cut from the PLATE take when given (the near legs painted away, its flank painted where they were),
    so the near legs can swing without a hole behind them; otherwise from the lit take.
  - layer: far (far legs, behind the body), back (the tail, behind the body), front (the head, over the body), near (the near legs, the
    only parts drawn OVER Pokey). Draw order: far, back, body, front, [Pokey], near.
  - a part's poly is what it TAKES from the take; the body loses that area (so a swung part leaves no stale copy), except inside its
    optional 'keep' poly (a neck or hip base kept in the body too, under the part, so a turn never opens a gap at the join).
Scale: 445 world px tall standing (5x Pokey's 89.1, inventory.ts pokey_units) = ground_y minus the top of the animal; the cut keeps the
take's own px (no resampling) and records cpu = cut px per world px.
Writes <out>/<part>.png (lit) and <part>-dark.png, <out>/giant.json (each part: file, box in the whole, pivot in part px and in world
px from the animal's foot line / back, layer, draw order, cpu), <out>/rest.png + rest-dark.png (all parts put back: must match the take),
<out>/swing.png (legs +-10 deg, head -8 deg, tail +6 deg at their pivots: the pivots checked by eye). Prints the rest-pose match.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

POKEY = 89.1
TALL = 5 * POKEY
GREY = np.array([128, 128, 128], np.float32)
ORDER = ['far', 'back', 'body', 'front', 'near']


def arg(flag, default=None):
    return sys.argv[sys.argv.index(flag) + 1] if flag in sys.argv else default


def key(path):
    """the animal's alpha: keyed from the flat grey (soft 18..42 colour distance), the largest piece only, small holes filled"""
    im = np.asarray(Image.open(path).convert('RGB'), np.float32)
    off = np.sqrt(((im - GREY) ** 2).sum(-1))
    a = np.clip((off - 18) / 24, 0, 1)
    lab, n = nd.label(a > 0.08)
    if n:
        big = 1 + int(np.argmax(nd.sum(a > 0.08, lab, range(1, n + 1))))
        solid = nd.binary_fill_holes(lab == big)
        a = np.where(solid, np.maximum(a, nd.binary_erosion(solid, iterations=3) * 1.0), 0)
    return im, a


def polymask(shape, poly, feather=2.5):
    m = Image.new('L', (shape[1], shape[0]), 0)
    if poly:
        ImageDraw.Draw(m).polygon([tuple(p) for p in poly], fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(feather)), np.float32) / 255


def relight(rgb, a):
    """the code dark version: the lit cut sunk to deep blue-black, a thin blue-green glowworm rim on its TOP-facing edges"""
    inside = a > 0.5
    d = nd.distance_transform_edt(inside)
    top = np.clip(a - np.roll(a, 7, axis=0), 0, 1)              # edges that face up (the light is above and behind)
    top = nd.grey_dilation(top, size=(9, 3))
    rim = np.clip(1 - d / 7, 0, 1) * np.clip(top * 1.6, 0, 1)
    base = rgb * np.array([0.13, 0.17, 0.22]) + np.array([4, 8, 14])
    glow = np.array([110, 255, 205], np.float32)
    return base * (1 - rim[..., None] * 0.85) + glow * rim[..., None] * 0.85


def main():
    lit, parts_json, out = sys.argv[1], sys.argv[2], sys.argv[3]
    plate, dark = arg('--plate'), arg('--dark', 'code')
    spec = json.load(open(parts_json))
    os.makedirs(out, exist_ok=True)
    rgb, a = key(lit)
    H, W = a.shape
    prgb, pa = key(plate) if plate else (rgb, a)
    if dark != 'code':
        drgb, da = key(dark)
        iou = ((da > 0.5) & (a > 0.5)).sum() / max(1, ((da > 0.5) | (a > 0.5)).sum())
        print(f'dark take outline match (IoU) {iou:.3f}', 'OK' if iou >= 0.93 else 'TOO FAR: the code relight is used')
        if iou < 0.93:
            dark = 'code'
    ys = np.where(a.max(1) > 0.5)[0]
    top_y, ground_y = int(ys.min()), int(spec.get('ground_y', ys.max()))
    cpu = (ground_y - top_y) / TALL
    print(f'animal {ground_y - top_y} px tall = {TALL:.0f} world px: cpu {cpu:.3f} cut px a world px')
    taken = np.zeros_like(a); kept = np.zeros_like(a)
    cuts = {}
    for name, p in spec['parts'].items():
        m = polymask(a.shape, p['poly'])
        src_rgb, src_a = (rgb, a)
        pa_ = src_a * m
        cuts[name] = (src_rgb, pa_, p)
        if p['layer'] != 'near':  # the near legs never cut the body: with a plate the body has fur there; without one a stale copy
            taken = np.maximum(taken, m)  # under the leg beats a grey slit (the dry run, swing.jpg)
        if p.get('keep'):
            kept = np.maximum(kept, polymask(a.shape, p['keep']))
    body_a = pa * (1 - taken * (1 - kept))
    cuts['body'] = (prgb, body_a, {'layer': 'body', 'pivot': None})
    meta = {'cpu': round(cpu, 4), 'tall_world': TALL, 'pokey_units': POKEY, 'take': os.path.basename(lit),
            'plate': os.path.basename(plate) if plate else None, 'dark': 'code relight' if dark == 'code' else os.path.basename(dark),
            'draw_order': 'far, back, body, front, [Pokey], near', 'parts': {}}
    rest = np.zeros((H, W, 4), np.float32); restd = np.zeros((H, W, 4), np.float32)
    pieces = {}
    for name, (src_rgb, pa_, p) in sorted(cuts.items(), key=lambda kv: ORDER.index(kv[1][2]['layer'])):
        ys_, xs_ = np.where(pa_ > 0.02)
        x0, y0, x1, y1 = int(xs_.min()), int(ys_.min()), int(xs_.max()) + 1, int(ys_.max()) + 1
        if dark == 'code':
            d_rgb = relight(src_rgb, a if src_rgb is rgb else pa)
        else:
            d_rgb = drgb
        for tag, col, acc in (('', src_rgb, rest), ('-dark', d_rgb, restd)):
            piece = np.dstack([col, pa_ * 255])[y0:y1, x0:x1].clip(0, 255).astype(np.uint8)
            Image.fromarray(piece).save(os.path.join(out, f'{name}{tag}.png'), optimize=True)
            al = pa_[..., None]
            acc[..., :3] = acc[..., :3] * (1 - al) + col * al
            acc[..., 3:] = acc[..., 3:] * (1 - al) + al
        pv = p.get('pivot')
        meta['parts'][name] = {'file': f'{name}.png', 'dark': f'{name}-dark.png', 'layer': p['layer'], 'box': [int(x0), int(y0), int(x1 - x0), int(y1 - y0)],
                               'pivot_px': [round(pv[0] - x0, 1), round(pv[1] - y0, 1)] if pv else None,
                               'pivot_world': [round((pv[0] - x0) / cpu, 1), round((pv[1] - y0) / cpu, 1)] if pv else None,
                               'at_world': [round(x0 / cpu, 1), round((y0 - ground_y) / cpu, 1)]}
        pieces[name] = (np.dstack([src_rgb, pa_ * 255]).clip(0, 255).astype(np.uint8), pv, p['layer'])
    meta['note'] = ('box: the part\'s place in the take (px); at_world: its top-left in world px from the take\'s left edge and the foot '
                    'line (y up is negative); pivot_px: in the part\'s own px; pivot_world: the same in world px')
    json.dump(meta, open(os.path.join(out, 'giant.json'), 'w'), indent=1)
    diff = np.abs(rest[..., :3] - rgb) * (a[..., None] > 0.5)
    hole = ((a > 0.5) & (rest[..., 3] < 0.5)).sum()
    print(f'rest pose vs the take: mean abs diff {diff.sum() / max(1, (a > 0.5).sum() * 3):.2f} (0-255) inside the animal, '
          f'{hole} px of holes', 'OK' if hole < 50 else 'HOLES')
    for tag, acc in (('rest', rest), ('rest-dark', restd)):
        bg = np.full((H, W, 3), 128 if tag == 'rest' else 22, np.float32)
        Image.fromarray((bg * (1 - acc[..., 3:]) + acc[..., :3] * acc[..., 3:]).clip(0, 255).astype(np.uint8)).save(os.path.join(out, tag + '.jpg'), quality=85)
    # swing: each part turned at its pivot (legs +-10, head -8, tail +6): any gap or stale copy shows here
    frames = []
    for sgn in (1, -1):
        fr = Image.new('RGBA', (W, H), (128, 128, 128, 255))
        for name, (arr, pv, layer) in sorted(pieces.items(), key=lambda kv: ORDER.index(kv[1][2])):
            im = Image.fromarray(arr)
            if pv:
                ang = {'far': 10, 'near': -10, 'front': 8, 'back': 6}[layer] * sgn * (1 if 'Front' in name or layer != 'far' and layer != 'near' else -1)
                im = im.rotate(ang, center=tuple(pv), resample=Image.BICUBIC)
            fr.alpha_composite(im)
        frames.append(fr.convert('RGB').resize((W // 2, H // 2)))
    sw = Image.new('RGB', (W // 2, H)); sw.paste(frames[0], (0, 0)); sw.paste(frames[1], (0, H // 2)); sw.save(os.path.join(out, 'swing.jpg'), quality=85)
    print('wrote', out)


main()
