"""mend.py (ART-W6, 1-1): the last see-through spots, each in its own box. python3 mend.py <sheet> <out> [--q=95] [thin] [P:x,y,w,h] [H:x,y] [F:x,y] [f:x,y,r,g,b] [S:x,y,w,h] [G:x,y,r] [W:x,y,w,h]
thin: paint that is half see-through and shut in on all sides by solid paint is solid again, everywhere on the sheet (its color is still in the file; what fades out into the air stays);
eaten: the holes holes.py finds in light paint are closed; P: in this box the white that touches the open is paper and goes; G:x,y,r: a point in a gray plate of paper shading, r px round it; W: a box without any white paint: all white goes; w: the same, only what is whiter than the last number; H: a point in white paper shut in by paint: it goes; F: a point in a hole eaten into the paint: closed from the paint round it; f: the same in this color; Q:r,g,b,x,y,x,y...: this color laid UNDER what is there, in this shape; S: in this box everything inside the figure is solid. $0, nothing repainted."""
import sys, numpy as np, cv2, os
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import paper_off
E8 = np.ones((3, 3), bool)
def thin(a):
    al = a[..., 3]; half = (al >= 14) & (al < 250); lab, n = nd.label(half, E8); near = nd.binary_dilation(al < 14, E8, 1); bad = np.unique(lab[near & half]); sz = np.bincount(lab.ravel(), minlength=n + 1); ok = np.ones(n + 1, bool); ok[0] = False; ok[bad] = False; ok &= sz >= 3; m = ok[lab]
    # (a thin line that runs into the soft edge: only what lies deeper than three px)
    deep = nd.distance_transform_edt(al >= 14) > 3.2; l2, k = nd.label(half & deep & ~m, E8); s2 = np.bincount(l2.ravel(), minlength=k + 1); e = nd.grey_dilation(l2, footprint=E8) * ((al >= 250)); tot = np.bincount(nd.grey_dilation(l2, footprint=E8)[(l2 == 0)].ravel(), minlength=k + 1); sol = np.bincount(e.ravel(), minlength=k + 1); g = (sol > .8 * np.maximum(tot, 1)) & (s2 < 6000); g[0] = False; m |= g[l2]; o = a.copy(); o[..., 3][m] = 255; return o, int(m.sum())
def fill(a, x, y, col=None):
    al = a[..., 3]; lab, _ = nd.label(al < 128, E8); k = lab[y, x]
    if not k: print('no hole at', x, y); return a
    m = lab == k; ys, xs = np.nonzero(m); print('hole', x, y, m.sum())
    if m.sum() > 9000: print('TOO BIG, left'); return a
    w = np.s_[max(0, ys.min() - 20):ys.max() + 21, max(0, xs.min() - 20):xs.max() + 21]; p = a[w].copy(); q = m[w]; g = nd.binary_dilation(q, E8, 2); mn = p[..., :3].min(2).astype(int); src = (p[..., 3] > 240) & ~g; ring = nd.binary_dilation(q, E8, 7) & src; med = np.median(mn[ring]) if ring.any() else 128; bad = ~src | (ring & (mn < med - 45)); r = cv2.inpaint(p[..., :3].copy(), (bad & nd.binary_dilation(q, E8, 9)).astype(np.uint8), 4, cv2.INPAINT_TELEA) if col is None else np.broadcast_to(np.array(col, np.uint8), p[..., :3].shape)
    need = q | (g & (p[..., 3] < 250)); t = np.clip(p[..., 3:].astype(np.float32) / 255, 0, 1) * (~q)[..., None]; p[..., :3] = np.where(need[..., None], p[..., :3] * t + r * (1 - t), p[..., :3]).round().astype(np.uint8); p[..., 3][need] = 255; o = a.copy(); o[w] = p; return o
if __name__ == '__main__':
    A = [v for v in sys.argv[1:] if not v.startswith('--')]; q = int(next((v[4:] for v in sys.argv if v.startswith('--q=')), 95)); a = np.asarray(Image.open(A[0]).convert('RGBA')).copy(); b = a.copy()
    for v in A[2:]:
        if v == 'thin': a, n = thin(a); print('thin', n); continue
        if v == 'eaten': import holes; lab, good = holes.find(a, 4, 140, 2600, 5); a, n = holes.close(a, lab, good); print('eaten', n); continue
        k, n = v[0], tuple(map(int, v[2:].split(',')))
        if k == 'Q':
            m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [np.array(n[3:]).reshape(-1, 2) * 8], 255, cv2.LINE_AA, 3); m = m.astype(np.float32) / 255; al = a[..., 3].astype(np.float32) / 255; t = al + m * (1 - al); w = m > 0; c = (a[..., :3] * al[..., None] + np.array(n[:3], np.float32) * (m * (1 - al))[..., None]) / np.maximum(t, 1e-3)[..., None]; a[w] = np.dstack([c, t * 255]).round().clip(0, 255).astype(np.uint8)[w]; continue
        if k == 'P': x, y, w, h = n; z = np.s_[y:y + h, x:x + w]; a[z] = paper_off.crumbs(paper_off.clean(a[z].copy(), small=10 ** 9)[0]) if '--crumbs' in sys.argv else paper_off.clean(a[z].copy(), small=10 ** 9)[0]
        elif k == 'H': x, y = n; z = np.s_[max(0, y - 60):y + 60, max(0, x - 60):x + 60]; a[z] = paper_off.off(a[z].copy(), holes=[(x - max(0, x - 60), y - max(0, y - 60))])[0]
        elif k == 'G': x, y, r = n; X, Y = max(0, x - r), max(0, y - r); z = np.s_[Y:y + r, X:x + r]; a[z] = paper_off.off(a[z].copy(), holes=[(x - X, y - Y)])[0]
        elif k == 'W': x, y, w, h = n; z = np.s_[y:y + h, x:x + w]; a[z] = paper_off.clean(a[z].copy(), small=5)[0]
        elif k == 'w': x, y, w, h, at = n; z = np.s_[y:y + h, x:x + w]; a[z] = paper_off.off(a[z].copy(), core_at=at, small=9)[0]
        elif k == 'F': a = fill(a, *n)
        elif k == 'f': a = fill(a, n[0], n[1], n[2:])
        elif k == 'S': x, y, w, h = n; al = a[y:y + h, x:x + w, 3]; al[nd.distance_transform_edt(al >= 14) > 1.6] = 255
    print(A[0], 'more solid', int((a[..., 3].astype(int) > b[..., 3].astype(int) + 8).sum()), 'less', int((a[..., 3].astype(int) < b[..., 3].astype(int) - 8).sum())); Image.fromarray(a, 'RGBA').save(A[1], quality=q, alpha_quality=100, method=6)
