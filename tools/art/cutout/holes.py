"""holes.py (ART-W6, 12-31): the other fault of a cut-out: holes eaten into the paint, through which the sky shows. A true gap (between two feathers, two legs) is lined with ink; a hole eaten into white fur or a
bright plate is not. $0, nothing repainted: a hole is closed with the paint that stands round it. No picture's place or size changes.
python3 holes.py <sheet.webp> <out.webp> [--q=92] [--light=150] [--wide=7] [no:x,y f:x,y d:x,y ...]   (--light: only in paint this light; no: a point in one that is a true gap; f:x,y and d:x,y: a point in a larger hole, to be closed with light paint, with
what stands round it; F: light, and it breaks out through the outline)"""
import sys, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
E8 = np.ones((3, 3), bool)
def disk(r): y, x = np.mgrid[-r:r + 1, -r:r + 1]; return (x * x + y * y <= r * r + r).astype(np.uint8)
def find(a, wide=7, light=150, most=2600, least=6, full=128):
    """the holes: narrow or closed places without paint, with light paint round them and no ink. Gives their labels and the good ones' numbers"""
    al = a[..., 3]; solid = (al > full).astype(np.uint8); closed = cv2.morphologyEx(cv2.copyMakeBorder(solid, 20, 20, 20, 20, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, disk(wide))[20:-20, 20:-20]; shut = nd.binary_fill_holes(solid) & (solid == 0); lab0, n0 = nd.label(shut, E8); sz0 = np.bincount(lab0.ravel()); shut = shut & (sz0[lab0] <= most)
    gap = ((closed > 0) | shut) & (solid == 0); rgb = a[..., :3].astype(np.float32); mn = rgb.min(2); sure = (al > 200).astype(np.float32)
    # point by point: how much ink, how much light paint stands round it (a hole that breaks out through the outline is a hole all the same)
    box = lambda v, r: cv2.blur(v.astype(np.float32), (2 * r + 1, 2 * r + 1), borderType=cv2.BORDER_CONSTANT); al8 = box(sure, 5); ink = box(sure * (mn < 80), 5) / np.maximum(al8, 1e-3); fair = box(sure * (mn >= light), 5) / np.maximum(al8, 1e-3)
    eaten = gap & (al8 > .30) & (ink < .26) & (fair > .60); lab, n = nd.label(eaten, E8); size = np.bincount(lab.ravel(), minlength=n + 1); return lab, [k for k in range(1, n + 1) if least <= size[k] <= most]
def close(a, lab, good, no=()):
    good = [k for k in good if k not in {lab[y, x] for x, y in no}]; m = np.isin(lab, good); o = a.copy()
    if not m.any(): return o, 0
    grow = nd.binary_dilation(m, E8, 2); soft = grow & (a[..., 3] < 250) & nd.binary_dilation(a[..., 3] > 128, E8, 3); need = m | soft; bad = need | (a[..., 3] < 200)
    for s in nd.find_objects(nd.label(nd.binary_dilation(m, E8, 6), E8)[0]):
        w = np.s_[max(0, s[0].start - 6):s[0].stop + 6, max(0, s[1].start - 6):s[1].stop + 6]; n = need[w]; p = cv2.inpaint(a[..., :3][w].astype(np.uint8).copy(), bad[w].astype(np.uint8), 4, cv2.INPAINT_TELEA); p = np.where(n[..., None], cv2.GaussianBlur(p, (0, 0), .7), p); o[..., :3][w] = np.where(n[..., None], p, o[..., :3][w])
    o[..., 3][m] = 255; o[..., 3][soft] = np.maximum(o[..., 3][soft], np.where(nd.uniform_filter((o[..., 3] > 200).astype(np.float32), 3)[soft] > .7, 255, 0)); return o, int(m.sum())
def named(o, at, wide=4):
    """larger holes, each named by hand: (x, y, light) a point in it; light: only the light paint round it may run in (the beard, not the dark cheek beside it)"""
    solid = o[..., 3] > 128; lab, _ = nd.label((cv2.morphologyEx(solid.astype(np.uint8), cv2.MORPH_CLOSE, disk(wide)) > 0) & ~solid | (nd.binary_fill_holes(solid) & ~solid), E8); n = 0
    for x, y, fair in at:
        k = lab[y, x]
        if not k: print('no hole at', x, y); continue
        ys, xs = np.nonzero(lab == k); w = np.s_[max(0, ys.min() - 16):ys.max() + 17, max(0, xs.min() - 16):xs.max() + 17]; m = lab[w] == k; g = nd.binary_dilation(m, E8, 2); p = o[w]; mn = p[..., :3].min(2); need = m | (g & (p[..., 3] < 250)); src = p[..., 3] > 235
        if fair: src &= mn > 105; src = nd.binary_erosion(src, E8, 1)
        far = nd.distance_transform_edt(~m) > 14; bad = (~src & ~far) | need; q = cv2.inpaint(p[..., :3].copy(), bad.astype(np.uint8), 5, cv2.INPAINT_TELEA); q = cv2.GaussianBlur(q, (0, 0), 1.); p[..., :3][need] = q[need]; p[..., 3][need] = 255; n += int(m.sum())
    return o, n
if __name__ == '__main__':
    A = [v for v in sys.argv if not v.startswith('--')]; f = lambda n, d: int(next((v.split('=')[1] for v in sys.argv if v.startswith(f'--{n}=')), d)); a = np.asarray(Image.open(A[1]).convert('RGBA')); lab, good = find(a, f('wide', 7), f('light', 150)); no = [tuple(map(int, v[3:].split(','))) for v in A[3:] if v[:3] == 'no:']; o, n = close(a, lab, good, no)
    # what is now a closed dot in the paint
    for turn in range(2): lab, more = find(o, 2, f('light', 150), 220, 1, 235); inner = nd.binary_erosion(nd.binary_fill_holes(o[..., 3] > 128), E8, 2); more = [k for k in more if inner[lab == k].all()]; o, k = close(o, lab, more, no); n += k
    o, k = named(o, [(*map(int, v[2:].split(',')), v[0] == 'f') for v in A[3:] if v[:2] in ('f:', 'd:')]); n += k; o, k = named(o, [(*map(int, v[2:].split(',')), True) for v in A[3:] if v[:2] == 'F:'], 9); n += k
    print(A[1], 'holes', len(good), 'px', n); Image.fromarray(o, 'RGBA').save(A[2], quality=f('q', 92), alpha_quality=100, method=6)
