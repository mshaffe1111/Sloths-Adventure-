"""The lead's export of the painted 3-3 giant (2026-12-08): every frame on ONE shared canvas in gC-79's coordinates (so the engine swaps
frames with no jump), the body of each frame with its lower legs cut away, the four lower legs as hinged pieces (from gC-79), all with
the same cave grade, scaled by SCALE. Writes <out>/giant-<frame>.webp, giant-leg-<name>.webp, giant.json (anchors in output px).
    python3 export.py <out dir> walk=<take> up=<take> sniff=<take> [turn=<take>] lie=<take>"""
import json, sys
import numpy as np
from PIL import Image
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from giantcut import key, grade
from register import fit, warp
from legs import LEGS, split

SCALE = 0.6
# the tip of its nose in each frame (canvas px, read by the lead off the exported frames at this scale; `turn` is its face seen
# front-on, so its nose's middle). The engine places a frame by these when its head must be somewhere (nose to nose over him)
NOSE = {'walk': [800, 190], 'up': [725, 25], 'sniff': [750, 502], 'turn': [636, 128]}
out = sys.argv[1]
takes = dict(a.split('=', 1) for a in sys.argv[2:])
bi, ba = key(takes['walk'])
H, W = ba.shape
frames, info = {}, {}
for name, path in takes.items():
    if name == 'lie':
        continue
    if name == 'walk':
        im, a = bi, ba; iou = 1.0; s = 1.0; tx = ty = 0
    else:
        pi, pa = key(path)
        iou, s, tx, ty = fit(ba, pa)
        im, a = warp(pi, s, tx, ty, (H, W)), warp(pa, s, tx, ty, (H, W))
    if name == 'sniff':                      # (the pool its nose stirs: not the animal)
        a[937:, 1300:] = 0
    g = grade(im, a)
    keep = {'sniff': ('frontFar',)}.get(name, ())
    body, legs = split(g, a, keep=keep)
    frames[name] = np.dstack([g, body * 255]).astype(np.uint8)
    info[name] = {'iou_to_walk': round(float(iou), 3), 'scale': round(float(s), 3), 'shift': [int(tx), int(ty)]}
    if name == 'walk':
        leg_pieces = legs
# one canvas: the union of every frame's box
boxes = [Image.fromarray(f).getbbox() for f in frames.values()]
X0, Y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
X1, Y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
Y1 = max(Y1, max(lp[1][3] for lp in leg_pieces.values()))
P = lambda x, y: [round((x - X0) * SCALE, 1), round((y - Y0) * SCALE, 1)]
cw, ch = round((X1 - X0) * SCALE), round((Y1 - Y0) * SCALE)
meta = {'scale_from_take': SCALE, 'canvas': [cw, ch], 'facing': 'right',
        'floor_y': P(0, max(lp[3][1] for lp in leg_pieces.values()))[1],
        'frames': {}, 'legs': {}, 'notes': {}}
for name, f in frames.items():
    Image.fromarray(f).crop((X0, Y0, X1, Y1)).resize((cw, ch), Image.LANCZOS).save(f'{out}/giant-{name}.webp', lossless=False, quality=92, method=6)
    meta['frames'][name] = dict(info[name], file=f'giant-{name}.webp', nose=NOSE.get(name))
for leg, (rgba, box, piv, foot) in leg_pieces.items():
    x0, y0, x1, y1 = box
    piece = Image.fromarray(rgba).crop(box)
    pw, ph = round((x1 - x0) * SCALE), round((y1 - y0) * SCALE)
    piece.resize((pw, ph), Image.LANCZOS).save(f'{out}/giant-leg-{leg}.webp', lossless=False, quality=92, method=6)
    meta['legs'][leg] = {'file': f'giant-leg-{leg}.webp', 'at_on_canvas': P(x0, y0), 'size': [pw, ph],
                         'pivot_in_piece': [round((piv[0] - x0) * SCALE, 1), round((piv[1] - y0) * SCALE, 1)],
                         'foot_in_piece': [round((foot[0] - x0) * SCALE, 1), round((foot[1] - y0) * SCALE, 1)],
                         'pivot_on_canvas': P(*piv), 'foot_on_canvas': P(*foot)}
if 'lie' in takes:
    li, la = key(takes['lie'])
    g = grade(li, la)
    L = Image.fromarray(np.dstack([g, la * 255]).astype(np.uint8)); bb = L.getbbox(); L = L.crop(bb)
    lw, lh = round(L.width * SCALE), round(L.height * SCALE)
    L.resize((lw, lh), Image.LANCZOS).save(f'{out}/giant-lie.webp', quality=92, method=6)
    meta['frames']['lie'] = {'file': 'giant-lie.webp', 'size': [lw, lh], 'floor_y': lh, 'own_canvas': True,
                             'note': 'lying asleep, its own canvas; its belly and tail on the floor at the bottom edge; no leg pieces'}
meta['notes'] = {
    'frames': 'walk = head low and forward (walking); up = head raised (lifting before a stop, listening); sniff = nose to the floor '
              '(the closing sniff; its far front leg is left in the body, the frontFar piece is not drawn); turn = its face turned to '
              'the camera, body unchanged (the tell toward him, and a look stop: the painter could not turn its head back along its '
              'own back without mirroring the whole animal, twice); lie = asleep. Same canvas for walk/up/sniff/turn: draw at the '
              'same place, swap by head state (a swap is a cut, or a short cross-fade; the bodies match to 98%). `nose`: its nose '
              'tip in canvas px.',
    'legs': 'Draw hindFar and frontFar BEHIND the body, hindNear and frontNear IN FRONT (of the body and of Pokey). Each turns about '
            'its pivot (top middle, at its fur line) so its foot lands on its print; the body above hides the join. A lifted foot: '
            'raise the piece and turn it a little toes-down.',
    'grade': 'cave relight baked in (cut/giantcut.py grade): dark cool fur, pale teal rim along its back, face kept readable.',
}
json.dump(meta, open(f'{out}/giant.json', 'w'), indent=1)
print(json.dumps({k: meta[k] for k in ('canvas', 'floor_y')}), {k: v.get('iou_to_walk') for k, v in meta['frames'].items()})
