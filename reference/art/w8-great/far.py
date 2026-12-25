"""8-6: THE LIT WINDOW IN ITS FAR TREE, and THE BOUGH THAT THROWS HIM (ART-W6, 12-24). The tree is World 1's giant ceiba (M-09-a), far off and blue with night; the window is a tall narrow opening in its own
wood (the hollow stump M-06-a), dark or with a candle's light in it: she who walks there is only a shape; the bough is World 2's limb (w2-props limbShort), by moonlight. Nothing bought.
    python3 far.py <game tree> <out dir>   -> far.webp, far.json, look-far.jpg"""
import csv, json, re, sys
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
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
# ---- the window: a tall narrow opening in the trunk's own wood, the hollow stump's (M-06-a) left side and its mirror a little narrower (mushrooms grow over the right one); blue with night like its tree
P = np.asarray(Image.open(S + 'w1-1109/M-06-a.png').convert('RGBA').crop((360, 100, 488, 440))).astype(np.float32); right = cv2.resize(P[:, ::-1], None, fx=.86, fy=1, interpolation=cv2.INTER_AREA); P = np.hstack([P, right]); h, w = P.shape[:2]
half = [(188, 50), (172, 74), (152, 98), (132, 128), (117, 164), (113, 200), (121, 236), (139, 266), (164, 290), (188, 297)]; hole = [(x - 60, y) for x, y in half] + [(128 + (188 - x) * .86, y + 5 * np.sin(y / 40)) for x, y in half[::-1]]
m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.int32(hole)], 255, cv2.LINE_AA); inn = nd.gaussian_filter(m / 255., 1.6); far = nd.distance_transform_edt(m < 128)
t = flat(P[..., :3] @ W3, np.ones((h, w), bool), 30); v = .30 + .44 * t; c = ramp(v, [(12, 22, 44), (20, 36, 66), (34, 58, 94), (58, 90, 130), (104, 142, 180)])
lit = np.exp(-far / 13.) * (.45 + .75 * t) * (.55 + .45 * np.linspace(0, 1, h)[:, None]); c = c + lit[..., None] * np.array((120, 100, 62.)); P = np.dstack([np.clip(c, 0, 255), 255 * np.clip((36 - far) / 16, 0, 1) * (1 - inn)]); win = fit(P[8:334], 1.)
# ---- the bough
for q in csv.reader(open(root + '/reference/art/CATALOG-MASTER.csv')):
    if q[0] == 'w2-props#limbShort': f, *g = re.match(r'(\S+?)#\S+ \((\d+),(\d+) (\d+)x(\d+)\)', q[2]).groups(); g = [int(n) for n in g]
B = np.asarray(Image.open(root + '/' + f).convert('RGBA').crop((g[0], g[1], g[0] + g[2], g[1] + g[3]))).astype(np.float32); on = B[..., 3] > 128; t = flat(B[..., :3] @ W3, on, 34); t[:, 268:292] = np.minimum(t, nd.uniform_filter1d(t, 9, axis=1))[:, 268:292]; green = nd.gaussian_filter(((B[..., 1] * 1.09 > B[..., 0]) & on).astype(np.float32), 1.)[..., None]
first = np.where(on.any(0), on.argmax(0), g[3]); d = np.clip((np.mgrid[0:g[3], 0:g[2]][0] - first[None]) / 60, 0, 1); v = .20 + .50 * t + .24 * (1 - d)
B[..., :3] = ramp(v, [(9, 14, 26), (26, 36, 54), (64, 80, 104), (124, 146, 172), (204, 222, 236)]) * (1 - green) + ramp(v, [(7, 13, 25), (14, 34, 48), (34, 74, 92), (92, 140, 158), (212, 232, 240)]) * green; bough = fit(B, .9)
import she
parts = {'look': she.draw('look'), 'walk': she.draw('walk'), 'tree': tree.astype(np.uint8), 'window': win, 'bough': bough}; at = {'tree': [0, 0, tree.shape[1], tree.shape[0]], 'window': [tree.shape[1] + 4, 0, win.shape[1], win.shape[0]], 'bough': [tree.shape[1] + 4, win.shape[0] + 4, bough.shape[1], bough.shape[0]]}; X = tree.shape[1] + 4
for n in ('look', 'walk'): at[n] = [X + (0 if n == 'look' else parts[n].shape[1] + 4), win.shape[0] + bough.shape[0] + 8, parts[n].shape[1], parts[n].shape[0]]
I = Image.new('RGBA', (tree.shape[1] + 4 + bough.shape[1], tree.shape[0])); [I.paste(Image.fromarray(parts[n]), tuple(at[n][:2])) for n in parts]; I.save(out + '/far.webp', quality=86, method=6)
json.dump({'treeHi': HT, 'hole': [round(577 * K, 1), round(770 * K, 1)], 'she': [[round(float(x), 1), round(float(y), 1)] for x, y in she.FRONT], 'parts': at}, open(out + '/far.json', 'w'))
Z = Image.new('RGB', I.size, (30, 80, 140)); Z.paste(I, (0, 0), I); Z.save(out + '/look-far.jpg', quality=92); print(I.size, at)
