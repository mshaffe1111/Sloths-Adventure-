"""8-6: THE LIT WINDOW IN ITS FAR TREE, and THE BOUGH THAT THROWS HIM (ART-W6, 12-24). The tree is World 1's giant ceiba (M-09-a), far off and blue with night; the round window is cut out of grandma's
door's picture (story/plates/grandma-door), its glass taken out, so that somebody can walk behind its bars; the bough is World 2's limb (w2-props limbShort), by moonlight. Nothing bought.
    python3 far.py <game tree> <out dir>   -> far.webp, far.json, look-far.jpg"""
import csv, json, re, sys
import cv2, numpy as np
import scipy.ndimage as nd
from PIL import Image
root, out = sys.argv[1], sys.argv[2]; S = root + '/src/assets/'
ramp = lambda v, c: np.stack([np.interp(np.clip(v, 0, 1), np.linspace(0, 1, len(c)), np.array(c, float)[:, i]) for i in range(3)], -1)
def fit(a, kx, ky=None):
    p = np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]).astype(np.float32); p = cv2.resize(p, None, fx=kx, fy=ky or kx, interpolation=cv2.INTER_AREA if kx < 1 else cv2.INTER_CUBIC); p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3); return np.clip(p, 0, 255).round().astype(np.uint8)
def flat(l, on, s, lo=4, hi=97): b = nd.gaussian_filter(l * on, s) / np.maximum(nd.gaussian_filter(on.astype(np.float32), s), 1e-3); t = l / np.maximum(b, 6); lo, hi = np.percentile(t[on], [lo, hi]); return np.clip((t - lo) / (hi - lo), 0, 1)
W3 = np.array((.3, .59, .11), np.float32)
# ---- the far tree: K px of the world a px of its picture; its foot drawn longer, it stands deep in the wood
K, HT = .5, 1.25; A = np.asarray(Image.open(S + 'w1-1109/M-09-a.png').convert('RGBA')).astype(np.float32); on = A[..., 3] > 128; H, W = on.shape; yy = np.mgrid[0:H, 0:W][0] / H
t = flat(A[..., :3] @ W3, on, 50); first = np.where(on.any(0), on.argmax(0), H); dep = np.clip((np.mgrid[0:H, 0:W][0] - first[None]) / 330, 0, 1); crown = np.clip((560 - np.mgrid[0:H, 0:W][0]) / 60, 0, 1)
v = .22 + .34 * t + crown * (.26 * (1 - dep) - .10 * dep); xx = np.mgrid[0:H, 0:W][1]; v = v + (1 - crown) * .10 * np.clip(1 - np.abs(xx - 577) / 130, 0, 1)
c = ramp(v, [(12, 22, 44), (20, 36, 66), (34, 58, 94), (58, 90, 130), (104, 142, 180)]); a = A[..., 3] * np.clip((1.0 - yy) / .09, 0, 1); T = np.dstack([c, a])
up, low = T[:1227], T[1227:]; tree = np.vstack([fit(up, K * HT), cv2.resize(fit(low, K * HT, K * HT * 1.7), (round(W * K * HT), round(523 * K * HT * 1.7)))])
# ---- the window: its wood kept, its glass out
P = np.asarray(Image.open(S + 'story/plates/grandma-door.webp').convert('RGBA').crop((1728, 1912, 1878, 2088))).astype(np.float32); h, w = P.shape[:2]; y_, x_ = np.mgrid[0:h, 0:w].astype(np.float32)
cx, cy, rx, ry = 72.5, 89.5, 64.5, 74.5; r = np.hypot((x_ - cx) / rx, (y_ - cy) / ry); ring = np.clip((1 - r) * 40, 0, 1)
glass = np.clip((.735 - np.hypot((x_ - 76) / rx, (y_ - 90) / ry)) * 40, 0, 1) * (1 - np.maximum(np.clip(5.2 - np.abs(x_ - 76), 0, 1), np.clip(4.8 - np.abs(y_ - 91), 0, 1)))
P[..., :3] *= np.array((.86, .74, .62)); P[..., 3] = 255 * ring * (1 - glass); win = fit(P, .8)
# ---- the bough
for q in csv.reader(open(root + '/reference/art/CATALOG-MASTER.csv')):
    if q[0] == 'w2-props#limbShort': f, *g = re.match(r'(\S+?)#\S+ \((\d+),(\d+) (\d+)x(\d+)\)', q[2]).groups(); g = [int(n) for n in g]
B = np.asarray(Image.open(root + '/' + f).convert('RGBA').crop((g[0], g[1], g[0] + g[2], g[1] + g[3]))).astype(np.float32); on = B[..., 3] > 128; t = flat(B[..., :3] @ W3, on, 34); t[:, 268:292] = np.minimum(t, nd.uniform_filter1d(t, 9, axis=1))[:, 268:292]; green = nd.gaussian_filter(((B[..., 1] * 1.09 > B[..., 0]) & on).astype(np.float32), 1.)[..., None]
first = np.where(on.any(0), on.argmax(0), g[3]); d = np.clip((np.mgrid[0:g[3], 0:g[2]][0] - first[None]) / 60, 0, 1); v = .20 + .50 * t + .24 * (1 - d)
B[..., :3] = ramp(v, [(9, 14, 26), (26, 36, 54), (64, 80, 104), (124, 146, 172), (204, 222, 236)]) * (1 - green) + ramp(v, [(7, 13, 25), (14, 34, 48), (34, 74, 92), (92, 140, 158), (212, 232, 240)]) * green; bough = fit(B, .9)
parts = {'tree': tree.astype(np.uint8), 'window': win, 'bough': bough}; at = {'tree': [0, 0, tree.shape[1], tree.shape[0]], 'window': [tree.shape[1] + 4, 0, win.shape[1], win.shape[0]], 'bough': [tree.shape[1] + 4, win.shape[0] + 4, bough.shape[1], bough.shape[0]]}
I = Image.new('RGBA', (tree.shape[1] + 4 + bough.shape[1], tree.shape[0])); [I.paste(Image.fromarray(parts[n]), tuple(at[n][:2])) for n in parts]; I.save(out + '/far.webp', quality=86, method=6)
json.dump({'treeHi': HT, 'hole': [round(577 * K, 1), round(770 * K, 1)], 'parts': at}, open(out + '/far.json', 'w'))
Z = Image.new('RGB', I.size, (30, 80, 140)); Z.paste(I, (0, 0), I); Z.save(out + '/look-far.jpg', quality=92); print(I.size, at)
