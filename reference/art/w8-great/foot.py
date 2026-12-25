"""8-6: THE FOOT OF THE WOOD (ART-W6, 12-24): the great tree from below, a root cave with a path out of it (World 1's Cypress Knee Cavern, M-11-a), deep in the night, a last breath of the hollow's warm light in the
cave; and a far trunk with its roots (the ceiba M-09-a) for the dark behind. Nothing bought.     python3 foot.py <game tree> <out dir>  -> foot.webp, foot.json, look-foot.jpg"""
import json, sys
import cv2, numpy as np
import scipy.ndimage as nd
from PIL import Image
root, out = sys.argv[1], sys.argv[2]; D = root + '/src/assets/w1-1109/'; W3 = np.array((.3, .59, .11), np.float32)
R = lambda v, c: np.stack([np.interp(np.clip(v, 0, 1), np.linspace(0, 1, len(c)), np.array(c, float)[:, i]) for i in range(3)], -1)
def fit(p, k): q = np.dstack([p[..., :3] * p[..., 3:] / 255, p[..., 3]]).astype(np.float32); q = cv2.resize(q, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC); q[..., :3] /= np.maximum(q[..., 3:] / 255, 1e-3); return np.clip(q, 0, 255).round().astype(np.uint8)
def flat(l, on, s): b = nd.gaussian_filter(l * on, s) / np.maximum(nd.gaussian_filter(on.astype(np.float32), s), 1e-3); t = l / np.maximum(b, 6); lo, hi = np.percentile(t[on], [4, 98]); return np.clip((t - lo) / (hi - lo), 0, 1)
A = np.asarray(Image.open(D + 'M-11-a.png').convert('RGBA').crop((0, 0, 1005, 690))).astype(np.float32); H, W = A.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); on = A[..., 3] > 128
l, n = nd.label(on); on = l == 1 + int(np.argmax(nd.sum(on, l, range(1, n + 1)))); A[..., 3] *= nd.binary_dilation(on, iterations=2)
lum = A[..., :3] @ W3; t = flat(lum, on, 55); raw = np.clip(lum / 150, 0, 1); leaf = nd.gaussian_filter(((A[..., 1] > A[..., 0] * 1.03) & on & (lum > 34)).astype(np.float32), 1.)[..., None]
high = np.clip(1 - yy / 660, 0, 1); body = np.clip(1 - np.abs((xx - 505) / 520) ** 2, 0, 1); v = (.11 + .52 * t * (.4 + .6 * np.sqrt(raw))) * (.72 + .4 * body) + .09 * high * t
col = R(v, [(5, 8, 16), (18, 27, 42), (44, 60, 84), (84, 106, 134), (150, 174, 196)]) * (1 - leaf) + R(v * 1.08, [(5, 11, 17), (14, 34, 44), (34, 70, 82), (80, 122, 130), (150, 190, 186)]) * leaf
# the cave: black at its end, a breath of warm light from far up inside, on its floor and its lips
r = np.hypot((xx - 520) / 118, (yy - 470) / 165); inn = np.clip((1.12 - r) * 3, 0, 1); glow = np.exp(-(np.hypot((xx - 512) / 62, (yy - 455) / 84)) ** 2) * .50 + np.exp(-(((xx - 548) / 100) ** 2 + ((yy - 596) / 34) ** 2)) * .34
col = col + (glow * (.42 + .9 * raw))[..., None] * np.array((214, 126, 58)) * np.clip(inn + .35, 0, 1)[..., None]
A[..., :3] = np.clip(col, 0, 255); fade = np.clip((yy - 4 + 26 * (t - .5)) / 60, 0, 1); fade = fade * fade * (3 - 2 * fade); A[..., 3] *= fade; cave = fit(A, 1.)
T = np.asarray(Image.open(D + 'M-09-a.png').convert('RGBA').crop((150, 640, 1010, 1750))).astype(np.float32); on = T[..., 3] > 128; h, w = on.shape; y_, x_ = np.mgrid[0:h, 0:w].astype(np.float32); t = flat(T[..., :3] @ W3, on, 40); v = .24 + .34 * t + .16 * np.clip(1 - np.abs(x_ - 427) / 150, 0, 1); T[..., :3] = R(v, [(8, 14, 26), (13, 22, 38), (20, 34, 54), (30, 48, 72), (44, 66, 92)]); stem = fit(T, .55)
# the floor: the moss root strip with its leaf litter (hf-list1 HF1-P-03-b), its end run into its beginning, going out downward into the dark
G = np.asarray(Image.open(root + '/src/assets/w1-1111c/HF1-P-03-b.png').convert('RGBA')).astype(np.float32)[:800]; G = np.dstack([G[..., :3] * G[..., 3:] / 255, G[..., 3]]); ov = 260; f = np.linspace(0, 1, ov)[None, :, None]; f = f * f * (3 - 2 * f); T2 = G[:, :-ov].copy(); T2[:, :ov] = G[:, :ov] * f + G[:, -ov:] * (1 - f); T2[..., :3] /= np.maximum(T2[..., 3:] / 255, 1e-3)
gh, gw = T2.shape[:2]; gy = np.mgrid[0:gh, 0:gw][0]; l = T2[..., :3] @ W3; warm_ = nd.gaussian_filter(((T2[..., 0] > T2[..., 1] * 1.12) & (gy < 380)).astype(np.float32), 2.)[..., None]; v = np.clip(l / 190, 0, 1) ** .9 * (.94 - .55 * np.clip((gy - 230) / 420, 0, 1))
T2[..., :3] = R(v, [(5, 10, 16), (14, 30, 42), (34, 62, 78), (74, 112, 126), (140, 178, 182)]) * (1 - warm_ * .6) + R(v, [(8, 9, 16), (34, 32, 42), (74, 68, 78), (124, 116, 120), (180, 170, 164)]) * warm_ * .6; T2[..., 3] *= np.clip((760 - gy) / 330, 0, 1); floor = fit(T2, .42)
I = Image.new('RGBA', (cave.shape[1] + 4 + stem.shape[1], cave.shape[0] + 4 + floor.shape[0])); I.paste(Image.fromarray(cave), (0, 0)); I.paste(Image.fromarray(stem), (cave.shape[1] + 4, 0)); I.paste(Image.fromarray(floor), (0, cave.shape[0] + 4)); I.save(out + '/foot.webp', quality=86, method=6)
json.dump({'parts': {'cave': [0, 0, cave.shape[1], cave.shape[0]], 'stem': [cave.shape[1] + 4, 0, stem.shape[1], stem.shape[0]], 'floor': [0, cave.shape[0] + 4, floor.shape[1], floor.shape[0]]}, 'floorHi': 1.45, 'floorTop': round(52 * .42), 'door': [522, 628], 'trunk': [390, 236], 'stemMid': round((577 - 150) * .55), 'stemWide': 112}, open(out + '/foot.json', 'w'))
Z = Image.new('RGB', I.size, (22, 40, 66)); Z.paste(I, (0, 0), I); Z.save(out + '/look-foot.jpg', quality=92); print(I.size)
