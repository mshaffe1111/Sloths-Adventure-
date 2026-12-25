"""python3 rooms.py <pieces.json of cut8.py> <out folder>: 8-8's rooms as one sheet, tree-rooms.webp + tree-rooms.json (name: x y w h). The far wood is World 8's own picture and stays where it is"""
import base64, io, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
P = {k: Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))).convert('RGBA') for k, v in json.load(open(sys.argv[1])).items() if k != 'far'}; OUT = sys.argv[2]
P['near'] = P['near'].crop((60, 0, 2520, 606)).resize((1640, 404), Image.LANCZOS); P['fill'] = P['fill'].resize((512, 512), Image.LANCZOS); P['hollow'] = P['hollow'].crop((135, 73, 345, 363)); P['liana'] = P['liana'].crop((0, 90, 71, 340)); P['lip'] = P['lip'].resize((512, 80), Image.LANCZOS); P['roots'] = P['roots']
def bare(im):
    """8-7's babies come with a pale blue light all round them, for a lit wood: here it was a sticker's edge (DIRECT-57, 12-25). From outside in to the ink of her own line, and that a little soft"""
    a = np.asarray(im).astype(float); r, g, b, al = (a[..., k] for k in range(4)); pale = (al < 200) | ((b > r + 10) & (b >= g - 2) & (a[..., :3].max(-1) > 70)); lab, n = ndimage.label(np.pad(pale, ((1, 0), (1, 1)), constant_values=True)); out = (lab == lab[0, 0])[1:, 1:-1]
    # (the foot of a picture is cut straight: nothing comes in from there but beside her)
    keep = ndimage.binary_erosion(~out, iterations=1, border_value=1); lab, n = ndimage.label(keep); keep = lab == 1 + np.argmax(ndimage.sum(keep, lab, range(1, n + 1))); soft = np.clip(ndimage.gaussian_filter(keep.astype(float), .7) * 2 - .35, 0, 1)
    ink = ndimage.distance_transform_edt(~keep, return_distances=False, return_indices=True); a[..., :3] = a[..., :3][tuple(ink)]; a[..., 3] = np.minimum(soft * 255, np.where(keep, 255, al)); return Image.fromarray(a.astype('uint8'))
for n in ('pup', 'otter1', 'otter2', 'capy1', 'capy2', 'duck1', 'duck2'): P[n] = bare(P[n])
order = sorted(P, key=lambda n: -P[n].height); W = 1644; x = y = row = 0; at = {}
for n in order:
    im = P[n]
    if x + im.width + 2 > W: x = 0; y += row + 2; row = 0
    at[n] = (x, y); x += im.width + 2; row = max(row, im.height)
S = Image.new('RGBA', (W, y + row)); [S.paste(P[n], at[n]) for n in order]; S.save(OUT + '/tree-rooms.webp', quality=88, method=6, alpha_quality=92); json.dump({n: [*at[n], P[n].width, P[n].height] for n in sorted(P)}, open(OUT + '/tree-rooms.json', 'w'), separators=(',', ':')); print(S.size, os.path.getsize(OUT + '/tree-rooms.webp') // 1024, 'KB', {n: P[n].size for n in P})
