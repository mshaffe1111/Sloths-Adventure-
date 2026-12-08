"""The lead's cut for the 3-3 giant's props (HF takes on flat grey): the mud wall whole and broken, the ring, the print.

    python3 pieces.py <out dir> wall=<take> broke=<take> ring=<take> print=<take>

prop(): every piece over `min_px` kept (a broken wall's thrown chunks), the floor under it removed: a NEUTRAL change of the row's grey
(ratio 0.55-1.30, a shadow or a pale dust band) in the bottom `floor_frac` of the take is floor, not the piece. Each piece is scaled
by SCALE and written as webp; pieces.json gives its size and where it stands (`base`: the middle of its foot on the floor line).
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd


SCALE = 0.5


def prop(path, min_px=300, floor_frac=0.35, cut_top=0, keep_all=True, side_fade=0):
    im = np.asarray(Image.open(path).convert('RGB'), np.float32)
    H, W = im.shape[:2]
    # (the takes' grey is flat: one colour, from the edges of the top rows, so a piece that runs off a side does not become its own background)
    bg = np.median(np.concatenate([im[:100, :24], im[:100, -24:]], 1).reshape(-1, 3), 0)[None, None, :]
    a = np.clip((np.sqrt(((im - bg) ** 2).sum(-1)) - 14) / 20, 0, 1)
    r = im / np.maximum(bg, 1)
    neutral = (r.std(-1) < 0.04) & (r.mean(-1) > 0.55) & (r.mean(-1) < 1.30)
    low = np.zeros_like(neutral)
    low[int(H * (1 - floor_frac)):] = True
    fg = (a > 0.5) & ~(neutral & low)
    fg = nd.binary_opening(fg, iterations=2)
    solid = nd.binary_fill_holes(fg)
    lab, n = nd.label(solid)
    if n:
        sizes = nd.sum(solid, lab, range(1, n + 1))
        keep = [i + 1 for i, s in enumerate(sizes) if s >= min_px] if keep_all else [1 + int(np.argmax(sizes))]
        solid = np.isin(lab, keep)
    if cut_top:
        # (cut its top off flat, `cut_top` rows below the top of what was kept)
        solid[: np.nonzero(solid.any(1))[0][0] + cut_top] = False
    inner = nd.binary_erosion(solid, iterations=2)
    alpha = np.where(inner, 1.0, np.where(solid, np.clip(a, 0.4, 1.0), 0.0))
    if side_fade:
        # (a spill the painter ran off the take's sides thins out to nothing instead of ending in a straight cut)
        ramp = np.clip(np.minimum(np.arange(W), W - 1 - np.arange(W)) / side_fade, 0, 1)
        alpha = alpha * ramp[None, :]
    return im, alpha


def crop_scale(im, alpha, scale=SCALE):
    ys, xs = np.nonzero(alpha > 0.02)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    out = Image.fromarray(np.dstack([im[y0:y1, x0:x1], alpha[y0:y1, x0:x1] * 255]).astype(np.uint8), 'RGBA')
    return out.resize((max(1, round(out.width * scale)), max(1, round(out.height * scale))), Image.LANCZOS)


def base_of(piece):
    """the middle of its foot: the mean x of the bottom 12 rows' solid pixels, on its bottom edge"""
    a = np.asarray(piece)[:, :, 3]
    ys, xs = np.nonzero(a[-12:] > 128)
    return [round(float(xs.mean()), 1), float(a.shape[0])]


def main(out, takes):
    os.makedirs(out, exist_ok=True)
    meta = {'scale_from_take': SCALE, 'pieces': {}}
    if 'wall' in takes:
        # (the whole wall: its hollow top cut flat, so the cave roof meets it)
        im, al = prop(takes['wall'], keep_all=False, cut_top=387)
        p = crop_scale(im, al)
        p.save(f'{out}/wall-whole.webp', quality=92, method=6)
        meta['pieces']['wallWhole'] = {'file': 'wall-whole.webp', 'size': list(p.size), 'base': base_of(p),
                                       'note': 'the mud wall, whole: its top is cut flat to meet the cave roof; its foot spills on the floor line (the bottom edge)'}
    if 'broke' in takes:
        im, al = prop(takes['broke'], keep_all=True, side_fade=90)
        p = crop_scale(im, al)
        p.save(f'{out}/wall-broken.webp', quality=92, method=6)
        meta['pieces']['wallBroken'] = {'file': 'wall-broken.webp', 'size': list(p.size), 'base': base_of(p),
                                        'note': 'the same wall after the stamp: a low heap of lumps, two stumps, chunks thrown right. Stand its base on the whole wall\'s base'}
    if 'ring' in takes:
        im, al = prop(takes['ring'], keep_all=False, floor_frac=0.0)
        p = crop_scale(im, al)
        p.save(f'{out}/ring.webp', quality=92, method=6)
        meta['pieces']['ring'] = {'file': 'ring.webp', 'size': list(p.size), 'base': base_of(p), 'note': 'the ring of stones'}
    if 'print' in takes:
        # (the print: only its sole is kept, the largest piece; the toe marks the painter left are separate pieces and go)
        im, al = prop(takes['print'], keep_all=False, floor_frac=0.0)
        p = crop_scale(im, al, SCALE * 0.5)
        p.save(f'{out}/print.webp', quality=92, method=6)
        meta['pieces']['print'] = {'file': 'print.webp', 'size': list(p.size), 'base': base_of(p),
                                   'note': 'a footprint in the mud seen from above, heel left, claw scrapes pointing right: lay it flat (squash its height) on the floor at a print'}
    old = {}
    if os.path.exists(f'{out}/pieces.json'):
        old = json.load(open(f'{out}/pieces.json'))
    old.setdefault('pieces', {}).update(meta['pieces'])
    old['scale_from_take'] = SCALE
    json.dump(old, open(f'{out}/pieces.json', 'w'), indent=1)
    print(json.dumps(meta, indent=1))


if __name__ == '__main__':
    main(sys.argv[1], dict(a.split('=', 1) for a in sys.argv[2:]))
