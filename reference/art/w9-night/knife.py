"""World 9's own far painting, w9-far.webp (ART-W6, 12-30, the lead's word), $0: two pictures had been set side by side with a knife, a rock ended in a dead straight upright line. The rock gets its other side, and from there
down the cut wanders and has the ink of one rock before another; the same knife's line in the smoke is smoothed over. Nothing else is touched.   python3 knife.py <old.webp> <new.webp>"""
import sys, io, numpy as np, cv2; from PIL import Image
I = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32); H, W = I.shape[:2]; X = 145; P = 250; rng = np.random.default_rng(6)
A = np.concatenate([I[:, -P:], I[:, :600]], 1); w = A.shape[1]; C = P + X; yy, xx = np.mgrid[0:H, 0:w].astype(np.float32); O = A.copy()
def wob(q, amp, seed): n = cv2.GaussianBlur(np.random.default_rng(seed).normal(0, 1, (H + 800, 1)).astype(np.float32), (1, 0 or 2 * int(q * 3) + 1), 0, None, q)[400:400 + H, 0]; return amp * n / n.std()
def at(a, x): return cv2.remap(a, x.astype(np.float32), yy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
y = np.arange(H, dtype=np.float32); K = .46
# where its left side is, from its top down; its right side is that, narrower
left = np.interp(y, [510, 548, 592, 640, 690, 760], [C - 1, 352, 344, 322, 305, 290]); side = C - 6 + K * np.maximum(C - 6 - left, -4) - 1.5 + wob(14, 1.6, 3) * np.clip((y - 520) / 30, 0, 1)
cut = C + wob(34, 9., 5) + wob(9, 2.4, 8); e = np.interp(y, [694, 760, 830], [1, .35, 0]); e = e * e * (3 - 2 * e); edge = np.where(y < 694, side, side[694] * e + cut * (1 - e)); edge = np.where(y < 513, C - 5, edge)
E = edge[:, None]; M = C - 6; turn = np.where(xx > M, M - (xx - M) / np.interp(y, [690, 830], [K, 1.])[:, None], xx); L = at(A, turn); f = np.clip((xx - C) / 40, 0, 1); L = np.where((xx > M)[..., None], L * (1 - .30 * f)[..., None], L)
Rr = at(A, np.where(xx < C + 1, 2 * C + 2 - xx, xx)); on = np.clip(E - xx + .5, 0, 1) * (yy > 512); zone = (np.abs(xx - C) < 75) & (yy > 505)
sky = np.where((xx < C + 1)[..., None], A, A); N = L * on[..., None] + np.where((yy > 660)[..., None], Rr, sky) * (1 - on)[..., None]; N = np.where(((yy < 660) & (xx > E) & (np.abs(xx - C) < 9))[..., None], at(A, np.maximum(xx, C + 9)), N); O = np.where(zone[..., None], N, O)
line = np.clip(1.7 + .5 * np.sin(yy / 23) - np.abs(xx - E), 0, 1) * (yy > 513) * np.interp(yy, [513, 700, 900, H], [.95, .9, .75, .7]); O = O * (1 - line[..., None]) + np.array((22, 14, 16.)) * line[..., None]
# the line in the smoke
s = P + 375; a, b = s - 26, s + 24; u = np.clip((xx - a) / (b - a), 0, 1); u = u * u * (3 - 2 * u); blur = cv2.GaussianBlur(O, (0, 0), 5); lo, hi = blur[:, a:a + 1], blur[:, b:b + 1]; m = np.clip((345 - yy) / 40, 0, 1) * np.clip(np.minimum(xx - a, b - xx) / 10, 0, 1); O = O * (1 - m[..., None]) + (lo * (1 - u[..., None]) + hi * u[..., None]) * m[..., None]
J = I.copy(); J[:, -P:] = O[:, :P]; J[:, :600] = O[:, P:]; new = Image.fromarray(np.clip(J, 0, 255).round().astype(np.uint8)); want = len(open(sys.argv[1], 'rb').read()); best = None
for q in range(60, 97): b_ = io.BytesIO(); new.save(b_, 'WEBP', quality=q, method=6); best = min(best or (9e9,), (abs(len(b_.getvalue()) - want), q, b_.getvalue()))
open(sys.argv[2], 'wb').write(best[2]); print('quality', best[1], len(best[2]), 'was', want)
