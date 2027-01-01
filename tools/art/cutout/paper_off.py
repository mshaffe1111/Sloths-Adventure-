"""paper_off.py (ART-W6, 12-31): the white paper a cut-out was painted on, taken off where it was left: under his claws, between his legs, in the holes of his cape. $0, our own files, nothing repainted.
Paper is what is near white and without colour AND touches the open or stands in a hole of its own; its soft edge is parted into paper and paint (the paint keeps its colour and gets the alpha it had).
No picture's place or size changes. python3 paper_off.py <sheet.webp> <out.webp> [x,y,w,h ...] [x,y ...]   (four numbers: a box in which nothing is paper; two: a point in a small hole that is;
--open: only what touches the open is paper, a glint in an eye stays; --only: the named points alone, for whoever has painted white;
--crumbs: and the loose specks and the thin light rim outside the ink; s:x,y a last little patch, named by hand)"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
E8 = np.ones((3, 3), bool)
def off(a, keep=(), core_at=205, steps=4, small=5, most=0, holes=None):
    a = a.astype(np.float32); rgb, al = a[..., :3].copy(), a[..., 3].copy(); mn, mx = rgb.min(2), rgb.max(2); H, W = al.shape; free = np.ones((H, W), bool)
    for x, y, w, h in keep: free[y:y + h, x:x + w] = False
    vis = al > 8; core = vis & free & (mn > core_at) & (mx - mn < 30)
    lab, n = nd.label(core, E8); size = np.bincount(lab.ravel()); open_ = np.zeros(n + 1, bool); open_[np.unique(lab[nd.binary_dilation(al < 24, E8, 2)])] = True; ok = (open_ & (size <= most)) if most else open_ | (size >= small); ok[0] = False; core = ok[lab]
    if holes is not None:  # (named by hand: a hole whose paper the cape had tinted)
        lab, n = nd.label(vis & (mn > 138), E8); core = np.zeros((H, W), bool)
        for x, y in holes: q = lab[max(0, y - 1):y + 2, max(0, x - 1):x + 2]; core |= np.isin(lab, np.unique(q[q > 0]))
    # the paint under the soft edge: the darkest near it (the ink)
    ink = nd.minimum_filter(np.where(vis, mn, 255), 5); idx = np.arange(H * W).reshape(H, W); order = np.where(vis & ~core, mn, 999); best = order.copy(); arg = idx.copy()
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            s = np.roll(order, (dy, dx), (0, 1)); j = np.roll(idx, (dy, dx), (0, 1)); m = s < best; best[m] = s[m]; arg[m] = j[m]
    F = rgb.reshape(-1, 3)[arg]; cur = core.copy(); val = np.where(core, 255, 0).astype(np.float32); t = np.where(core, 1, 0).astype(np.float32); white = 246.
    for _ in range(steps):
        near = nd.maximum_filter(np.where(cur, val, 0), 3); new = vis & free & ~cur & (near > 0) & (mn < near - 6) & (mn > best + 22)
        if not new.any(): break
        t[new] = np.clip((mn[new] - best[new]) / np.maximum(white - best[new], 1), 0, 1); cur |= new; val[new] = mn[new]
    soft = cur & ~core; rgb[soft] = F[soft]; al = al * (1 - t); al[core] = 0; out = a.copy(); ch = cur; out[..., :3][soft] = rgb[soft]; out[..., 3][ch] = al[ch]
    # crumbs that hung on the paper alone
    lab, n = nd.label(out[..., 3] > 20, E8); was, m = nd.label(a[..., 3] > 20, E8); sz = np.bincount(lab.ravel()); touched = np.zeros(n + 1, bool); touched[np.unique(lab[nd.binary_dilation(ch, E8, 2)])] = True; crumb = touched & (sz < 14); crumb[0] = False; c = crumb[lab]; out[..., 3][c] = 0
    gone = (out[..., 3] < 1); out[..., :3][gone] = 0
    return out.round().clip(0, 255).astype(np.uint8), core, soft
def clean(a, keep=(), gray=158, holes=(), small=5, only=False):
    """the paper; and then the gray crumbs of it at the edge (its shaded rests: small, and open to the air)"""
    if only: return off(a, keep, holes=holes)  # (whoever has painted white of its own: the named spots and nothing else)
    o, c, s = off(a, keep, small=small); o, c2, s2 = off(o, keep, gray, 3, 5, 34); o, c3, s3 = off(o, keep, gray, 3, 5, 34); c4 = s4 = c * False
    if len(holes): o, c4, s4 = off(o, keep, holes=holes)
    return o, c | c2 | c3 | c4, s | s2 | s3 | s4
def crumbs(o, keep=(), light=92):
    """what still glints along his outline: small light islands that hang on nothing, and a light rim one or two px thin outside the ink"""
    o = o.astype(np.float32); H, W = o.shape[:2]; free = np.ones((H, W), bool)
    for x, y, w, h in keep: free[y:y + h, x:x + w] = False
    for turn in range(3):
        al = o[..., 3]; mn, mx = o[..., :3].min(2), o[..., :3].max(2); lit = (al > 10) & (mn > light) & (mx - mn < 42)
        lab, n = nd.label(al > 24, E8); size = np.bincount(lab.ravel()); lights = np.bincount(lab.ravel(), (lit * 1.).ravel()); isle = (size < 70) & (lights > .3 * size); isle[0] = False; m = isle[lab] & free; o[..., 3][nd.binary_dilation(m, E8) & (lab * ~isle[lab] == 0)] = 0
        al = o[..., 3]; open_ = nd.binary_dilation(al < 60, E8); thick = nd.binary_dilation(nd.binary_opening(lit & (al > 60), np.ones((3, 3), bool)), E8); ink = nd.minimum_filter(np.where(al > 120, mn, 255), 5)
        rim = lit & free & open_ & ~thick & (mn > ink + 38)
        o[..., 3][rim] = 0
    o[..., :3][o[..., 3] < 1] = 0; return o.round().clip(0, 255).astype(np.uint8)
def spots(o, at):
    """the last little patches, each named by hand: the light one at this point, and its soft edge"""
    o = o.astype(np.float32)
    for x, y in at:
        w = np.s_[max(0, y - 14):y + 15, max(0, x - 14):x + 15]; p = o[w]; mn, mx, al = p[..., :3].min(2), p[..., :3].max(2), p[..., 3]; lab, _ = nd.label((al > 30) & (mn > 96) & (mx - mn < 40), E8); cy, cx = y - max(0, y - 14), x - max(0, x - 14); k = lab[cy, cx]
        if k: m = lab == k; al[m] = 0; e = nd.binary_dilation(m, E8) & ~m & (mn > 62); al[e] *= .35; p[..., :3][e] *= .5
    return o.round().clip(0, 255).astype(np.uint8)
if __name__ == '__main__':
    A = [v for v in sys.argv if not v.startswith('--')]; q = [tuple(map(int, v.split(','))) for v in A[3:] if v[0] != 's']; K = [b for b in q if len(b) == 4]; i = Image.open(A[1]).convert('RGBA')
    o, c, s = clean(np.asarray(i), K, holes=[b for b in q if len(b) == 2], small=10 ** 9 if '--open' in sys.argv else 5, only='--only' in sys.argv)
    if '--crumbs' in sys.argv: o = crumbs(o, K)
    o = spots(o, [tuple(map(int, v[2:].split(','))) for v in A[3:] if v[0] == 's'])
    print(A[1], 'paper', int(c.sum()), 'soft', int(s.sum())); Image.fromarray(o, 'RGBA').save(A[2], quality=int(next((v[4:] for v in sys.argv if v.startswith('--q=')), 90)), alpha_quality=100, method=6)
