"""The green vine of 7-4 out of World 7's own painted liana (vine-anchors.webp, the run liana-1): its brush and its light, turned green, more of its own leaves on it. PARTS=<dir> python3 vine.py, after heads.py
part `twoVine`: a run that repeats, 42 x 210 game px, its stem's middle at x 0."""
import json, os, numpy as np, cv2
D = os.environ['PARTS']; A = '../../../src/assets/w7/vine-anchors'; F = json.load(open(A + '.json'))['frames']; I = cv2.imread(A + '.webp', -1).astype(np.float32); cut = lambda n: I[F[n]['y']:F[n]['y'] + F[n]['h'], F[n]['x']:F[n]['x'] + F[n]['w']].copy()
a, b = cut('liana-1'), cut('liana-3'); H = a.shape[0]
row = a[:, :, 3] > 200; stem = np.median([np.flatnonzero(r).mean() for r in row if 20 < r.sum() < 40]); wide = np.median([r.sum() for r in row if 20 < r.sum() < 40]); W = 96; out = np.zeros((H, W, 4), np.float32)
def put(src, x, y):
    h, w = src.shape[:2]; ys = (np.arange(h) + int(y)) % H; x = int(x); x0, x1 = max(0, -x), min(w, W - x); s = src[:, x0:x1]; k = s[:, :, 3:] / 255; t = out[ys, x + x0:x + x1]; al = k + t[:, :, 3:] / 255 * (1 - k); t[:, :, :3] = (s[:, :, :3] * k + t[:, :, :3] * t[:, :, 3:] / 255 * (1 - k)) / np.maximum(al, 1e-4); t[:, :, 3:] = al * 255; out[ys, x + x0:x + x1] = t
def leaf(src, side, y0, y1, sx):  # the paint outside the stem: a leaf with its stalk
    p = src[y0:y1].copy(); xs = np.arange(p.shape[1]); p[:, (xs < sx) if side > 0 else (xs > sx), 3] = 0; q = (p[:, sx - 2:] if side > 0 else p[:, :sx + 2][:, ::-1]).copy(); n, l, st, _ = cv2.connectedComponentsWithStats((q[:, :, 3] > 60).astype(np.uint8)); q[l != 1 + int(np.argmax(st[1:, 4])), 3] = 0; q[:, :, :3] *= q[:, :, 3:] / 255; q = cv2.resize(q, None, fx=1.45, fy=1.45, interpolation=cv2.INTER_CUBIC); q[:, :, 3] = np.clip(q[:, :, 3], 0, 255); q[:, :, :3] = np.clip(q[:, :, :3] / np.maximum(q[:, :, 3:] / 255, 1e-3), 0, 255); return q
def edge(src, side, y0, y1): m = src[:, :, 3] > 200; e = [np.flatnonzero(r) for r in m]; ref = [(r.max() if side > 0 else r.min()) for r in e if len(r)]; return int(np.median(ref))
L = [leaf(a, 1, 80, 138, edge(a, 1, 0, 0)), leaf(a, -1, 170, 232, edge(a, -1, 0, 0)), leaf(b, 1, 70, 128, edge(b, 1, 0, 0)), leaf(b, -1, 160, 222, edge(b, -1, 0, 0))]
c, h2 = W / 2, wide / 2
for i, y in enumerate((4, 66, 214, 262, 330, 404, 468)): q = L[i % 4]; r = i % 2 == 0; put(q if r else q[:, ::-1], c + h2 - 3 if r else c - h2 + 3 - q.shape[1], y)
put(a, c - stem, 0)
# green: its own light and shade kept, stem a dark one, leaves a bright one
v = out[:, :, :3].max(2) / 255; far = np.clip((abs(np.arange(W) - c) - h2 + 1) / 3, 0, 1)[None]; v = np.clip((v - .3) * 1.75 + .04, 0, 1); lo, mid, hi = (np.array(q, np.float32) for q in ((26, 44, 24), (52, 122, 78), (112, 196, 150)))
def ramp(m, h): t = v[..., None]; return np.where(t < .5, lo + (m - lo) * t * 2, m + (h - m) * (t - .5) * 2)
out[:, :, :3] = ramp(mid, hi) * (1 - far[..., None]) + ramp(np.array((56, 152, 104.)), np.array((104, 220, 176.))) * far[..., None]
k = 2 * 13.5 / wide; w, h = 2 * 42, 2 * 210; m = out.copy(); m[:, :, :3] *= m[:, :, 3:] / 255; m = cv2.resize(m, (round(W * k), h), interpolation=cv2.INTER_AREA); m[:, :, :3] /= np.maximum(m[:, :, 3:] / 255, 1e-3)
pad = np.zeros((h, w, 4), np.float32); o = (w - m.shape[1]) // 2; s = m[:, max(0, -o):max(0, -o) + min(w, m.shape[1])]; pad[:, max(0, o):max(0, o) + s.shape[1]] = s
cv2.imwrite(D + '/twoVine.png', np.clip(pad, 0, 255).astype(np.uint8)); B = json.load(open(D + '/boxes.json')); B['twoVine'] = [-21, 0, 42, 210]; json.dump(B, open(D + '/boxes.json', 'w')); print('stem', stem, wide, 'k', k)
