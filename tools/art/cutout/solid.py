"""solid.py (ART-W6, 12-31): the third fault of a cut-out: paint made see-through (enemies/butler-poses.webp: the background shone through his fur). Its colour is still in the file: inside the figure it is solid again.
Where nothing is left at all (his dizzy face) the fur is laid from the fur round it. $0. python3 solid.py <sheet> <out> [--q=95] [gone:x,y ...] [soft:x,y,w,h ...] [fur:r,g,b]  (gone: a point in a place with no paint; soft: a shadow, left as it is)"""
import sys, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
E8 = np.ones((3, 3), bool)
A = [v for v in sys.argv[1:] if not v.startswith('--')]; q = int(next((v[4:] for v in sys.argv if v.startswith('--q=')), 95)); a = np.asarray(Image.open(A[0]).convert('RGBA')).copy(); H, W = a.shape[:2]
gone = [tuple(map(int, v[5:].split(','))) for v in A[2:] if v[:5] == 'gone:']; FUR = next((tuple(map(int, v[4:].split(','))) for v in A[2:] if v[:4] == 'fur:'), None); soft = [tuple(map(int, v[5:].split(','))) for v in A[2:] if v[:5] == 'soft:']
al = a[..., 3]; lab, n = nd.label(al < 14, E8); fill = np.isin(lab, [lab[y, x] for x, y in gone if lab[y, x]]); air = (al < 14) & ~fill; size = np.bincount(lab.ravel()); speck = np.isin(lab, [k for k in range(1, n + 1) if size[k] <= 6 and (al[nd.binary_dilation(lab == k, E8, 1)] > 14).any() and not (nd.binary_dilation(lab == k, E8, 2) & (lab != k) & (al < 14)).any()]); fill |= speck; air &= ~speck
stay = np.zeros((H, W), bool)
for x, y, w, h in soft: stay[y:y + h, x:x + w] = True
deep = nd.distance_transform_edt(~air); inside = (deep > 1.5) & ~stay & ~fill; before = al.copy(); al[inside] = 255; al[(deep > 1) & (deep <= 1.5) & ~stay & ~fill] = np.maximum(al[(deep > 1) & (deep <= 1.5) & ~stay & ~fill], 170)
# the places without paint: small ones out of the light paint round them (never its ink), the large one in short hairs of his own fur; mixed by how much paint was left, so nothing painted is lost
big = nd.binary_dilation(fill, E8, 3) & ~air & (before < 150); lost = big | ((before < 45) & (deep > 2.6) & ~stay)
if lost.any():
    mn = a[..., :3].min(2); near = nd.binary_dilation(big, E8, 6); bad = lost | (before < 60) | (near & (mn < 62)); p = cv2.inpaint(a[..., :3].copy(), bad.astype(np.uint8), 3, cv2.INPAINT_TELEA).astype(np.float32); l2, m = nd.label(nd.binary_dilation(fill, E8, 3) & ~air, E8); r = np.random.default_rng(4)
    for k, s in enumerate(nd.find_objects(l2), 1):
        g = l2[s] == k
        if g.sum() < 700 or not FUR: continue
        yy, xx = np.mgrid[s]; cy, cx = nd.center_of_mass(l2 == k); lift = np.clip((cy - yy) / (g.shape[0] / 2), -1, 1)[..., None]; canvas = np.clip(np.array(FUR, float) + lift * (10, 13, 8), 0, 255).astype(np.uint8).copy(); at = np.flatnonzero(g)
        for _ in range(int(g.sum() / 8)):
            y, x = divmod(at[r.integers(0, len(at))], g.shape[1]); th = math.atan2(y + s[0].start - cy, x + s[1].start - cx) + r.normal(0, .3); L = r.uniform(3, 6); c = np.array(canvas[y, x], float) * r.choice((.965, 1.025)); cv2.line(canvas, (int(x * 8), int(y * 8)), (int((x + math.cos(th) * L) * 8), int((y + math.sin(th) * L) * 8)), tuple(np.clip(c, 0, 255)), 1, cv2.LINE_AA, 3)
        p[s] = np.where(g[..., None], canvas, p[s])
    k = np.clip((before.astype(np.float32) - 14) / 110, 0, 1)[..., None]; a[..., :3] = np.where(lost[..., None], a[..., :3] * k + p * (1 - k), a[..., :3]).round().clip(0, 255).astype(np.uint8); al[lost] = 255
for x, y, w, h in [tuple(map(int, v[5:].split(','))) for v in A[2:] if v[:5] == 'calm:']:  # (what the file had kept of the colour there is speckled: calmed, where it had been thin)
    z = np.s_[y:y + h, x:x + w]; c = a[z][..., :3].copy(); thin = (before[z] < 235) & (deep[z] > 2); L = c.astype(np.float32); okay = (~thin).astype(np.float32); base = cv2.GaussianBlur(L * okay[..., None], (0, 0), 5) / np.maximum(cv2.GaussianBlur(okay, (0, 0), 5), .02)[..., None]; m5 = cv2.medianBlur(c, 5).astype(np.float32); far = np.abs(L - m5).max(2, keepdims=True); t = np.clip(m5, None, 255); out = np.where(thin[..., None], np.where(far > 9, t, L), L)
    if FUR: k = np.clip((250 - before[z].astype(np.float32)) / 90, 0, 1); k = cv2.GaussianBlur(np.where(thin, k, 0).astype(np.float32), (0, 0), 1.2)[..., None] * thin[..., None]; hair = 1 + (cv2.GaussianBlur(np.random.default_rng(2).standard_normal((h, w)).astype(np.float32), (0, 0), sigmaX=.7, sigmaY=2.2) * .06)[..., None]; out = out * (1 - k) + np.array(FUR, np.float32) * hair * k
    a[z][..., :3] = out.round().clip(0, 255).astype(np.uint8)
print(A[0], 'solid again', int((al.astype(int) > before.astype(int) + 8).sum()), 'laid anew', int((lost & (before < 45)).sum())); a[..., 3] = al; Image.fromarray(a, 'RGBA').save(A[1], quality=q, alpha_quality=100, method=6)
