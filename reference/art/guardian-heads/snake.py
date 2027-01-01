"""The Snake King's neck (src/assets/enemies/venom-body.webp, a tile that runs on): in the paint of his own coil and head, so that all of him is one snake (ART-W6, 12-30).
Colours, plates, line and markings are those of the straight stretch of his coil (venom2-atlas.webp, coil_slump, x 1190 to 1500). python3 reference/art/guardian-heads/snake.py"""
from pathlib import Path
import numpy as np, cv2
from PIL import Image
R = Path(__file__).resolve().parents[3]; W, H, Z = 1280, 280, 3
a = np.asarray(Image.open(Path(__file__).parent / 'src/venom2-before.webp').convert('RGBA')).astype(np.float32)
pick = lambda x0, x1, y0, y1: np.median(a[y0:y1, x0:x1, :3].reshape(-1, 3), 0)
INK = np.array([24, 12, 12.]); green, deep, cream, tan = pick(1280, 1330, 872, 890), pick(1280, 1330, 922, 934), pick(1290, 1312, 943, 952), pick(1290, 1312, 960, 966); mark = pick(1322, 1336, 854, 864)
print('green', green, 'deep', deep, 'cream', cream, 'tan', tan, 'mark', mark)
yy, xx = np.mgrid[:H * Z, :W * Z].astype(np.float32) / Z; im = np.zeros((H * Z, W * Z, 3), np.float32)
def lay(m, c): im[:] = im * (1 - m[..., None]) + np.array(c, np.float32) * m[..., None]
soft = lambda d, w=1.0: np.clip(d / w + .5, 0, 1)
def poly(pts):
    m = np.zeros((H * Z, W * Z), np.uint8)
    for s in (-W, 0, W): cv2.fillPoly(m, [np.int32([((x + s) * Z * 8, y * Z * 8) for x, y in pts])], 255, cv2.LINE_AA, 3)
    return m.astype(np.float32) / 255
lay(np.ones_like(yy), green); tau = 2 * np.pi / W
lay(soft(yy - (158 + 5 * np.sin(xx * tau * 2) + 3 * np.sin(xx * tau * 3 + 1)), 5), deep)
# his pale markings, as they hang from his back on the coil (their own outlines, read off it)
M = [[(105, 45), (228, 90), (185, 145), (60, 168), (50, 150), (100, 115)], [(285, 70), (356, 95), (322, 190), (240, 220), (205, 285), (198, 270), (208, 210), (270, 185), (290, 150)], [(408, 100), (508, 110), (470, 285), (400, 310), (346, 340), (355, 298), (395, 258), (412, 205)], [(938, 180), (1034, 180), (985, 300), (1016, 336), (995, 332), (972, 312), (968, 290)], [(1384, 170), (1520, 160), (1440, 290), (1412, 296)]]
def hang(k, x, s=.62, flip=False):
    p = np.array(M[k], float); p -= [p[:, 0].mean(), p[:, 1].min()]; p[:, 0] *= -1 if flip else 1; lay(poly([(x + u * s, 4 + v * s) for u, v in p]), mark)
for k, x, s, f in ((2, 70, .60, 0), (1, 210, .56, 0), (3, 365, .62, 0), (0, 520, .62, 1), (2, 655, .55, 1), (4, 800, .6, 0), (1, 945, .60, 1), (3, 1080, .55, 1), (0, 1195, .55, 0)): hang(k, x, s, bool(f))
# his belly: plates, each a little round at its edge, a line between
n = 8; u = (xx / W * n) % 1; edge = 211 - 5.5 * np.sin(np.pi * u) ** 1.0; bel = soft(yy - edge); lay(bel, cream); lay(soft(yy - (247 - 2 * np.sin(np.pi * u)), 2.5) , tan)
v = np.clip((yy - 211) / 66, 0, 1); lean = xx - 34 * v ** 1.4 * 1.0 - 4; d = np.abs(((lean / W * n + .5) % 1) - .5) * W / n; lay(soft(1.9 - d, 1.6) * bel, INK); lay(soft(2.5 - np.abs(yy - edge), 1.6), INK)
lay(np.maximum(soft(12.5 - yy, 2), soft(yy - (H - 13.5), 2)), INK)
im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA); Image.fromarray(im.clip(0, 255).round().astype(np.uint8)).save(R / 'src/assets/enemies/venom-body.webp', quality=92, method=6)

# ── THE JOINS, on his sheet: no size, no place and no number of it changes
import json, re
F = json.loads(re.search(r'VENOM2_FRAMES[^=]*= (\{.*\});', (R / 'src/game/venom2AtlasData.ts').read_text()).group(1)); s = a.copy(); Q = 2 / float(re.search(r'\bS: ([0-9.]+)', (R / 'src/game/venomFang.ts').read_text()).group(1)); TH = 56 * Q  # (sheet px to one of the game's; how thick the neck is there)
# 1. lying, the end of his coil hung 19 units under the place where his neck begins (nx, ny): it rises to it now, and is as thick as the neck there
f = F['coil_slump']; x0, x1 = f['x'] + 1130, f['x'] + f['w']; box = s[f['y']:f['y'] + f['h'], f['x']:x1].copy(); hh, ww = box.shape[:2]; Y, X = np.mgrid[:hh, :ww].astype(np.float32); t = np.clip((X - 1130) / (1470 - 1130), 0, 1); t = t * t * (3 - 2 * t)
top0, bot0 = 238., 368.; mid0, mid1 = (top0 + bot0) / 2, f['ny'] + 1; k = 1 + ((TH + 1) / (bot0 - top0) - 1) * t; mid = mid0 + (mid1 - mid0) * t; box[..., :3] *= box[..., 3:] / 255
src = np.minimum(X, 1395 + (X - 1395).clip(0) * .0 + np.minimum(X - 1395, 0).clip(0)); X2 = np.where(X > 1395, 1395 - (X - 1395) * .25, X)  # (its soft torn end is painted on: what is before it goes on)
w = cv2.remap(box, X2.astype(np.float32), ((Y - mid) / k + mid0).astype(np.float32), cv2.INTER_CUBIC); w = w.clip(0, 255); w *= np.clip((f['w'] - 20 - X) / 14, 0, 1)[..., None]; w[..., :3] = np.where(w[..., 3:] > 1, w[..., :3] / np.maximum(w[..., 3:] / 255, 1e-3), 0); m = X >= 1130; s[f['y']:f['y'] + f['h'], f['x']:x1][m] = w[m]
# 2. under every head a piece of his own neck, from the head's own width to the neck's: painted along the way it comes in, soft at its end
tile = im.copy()
def under(n, bend=None):
    """bend: points of the neck's middle, from far to the head (units from the joint); unset: straight, the way the neck comes in"""
    f = F['head_' + n]; hd = s[f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']].copy(); hh, ww = hd.shape[:2]; d = np.array([f['dx'], f['dy']]); d /= np.hypot(*d); nrm = np.array([-d[1], d[0]])  # (to his belly)
    Y, X = np.mgrid[:hh * 2, :ww * 2].astype(np.float32) / 2; px, py = (X - f['ax']) / Q, (Y - f['ay']) / Q
    # how wide the head's own neck is where it is cut: its first and last clear dot across
    al = hd[..., 3]; v = np.arange(-140, 140); at = lambda b: np.array([f['ax'], f['ay']]) + d * b + v[:, None] * nrm; row = lambda b: v[al[at(b)[:, 1].clip(0, hh - 1).astype(int), at(b)[:, 0].clip(0, ww - 1).astype(int)] > 200]; on = row(-22); b0, lo, hi = -22 / Q, on[0] / Q, on[-1] / Q; print(n, 'from', round(lo, 1), 'to', round(hi, 1))
    pts = np.array(bend, float) if bend is not None else np.array([d * u for u in np.linspace(-34, 14, 60)]); T = np.gradient(pts, axis=0); T /= np.hypot(*T.T)[:, None]; L = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]; g_ = np.stack([px, py], -1).reshape(-1, 2); i = ((g_[:, None] - pts[None]) ** 2).sum(-1).argmin(1); v = g_ - pts[i]; tt = T[i]; across = (tt[:, 0] * v[:, 1] - tt[:, 1] * v[:, 0]); along = L[i] + (tt * v).sum(1); fromhead = along - L[np.argmin((pts ** 2).sum(1))]
    u = np.clip((fromhead + 30) / (b0 + 30), 0, 1); u = u * u * (3 - 2 * u); a0, a1 = -28 + (lo + 28) * u, 28 + (hi - 28) * u; r = (across - a0) / (a1 - a0); tx = (640 + along * 5) % W
    c = cv2.remap(np.pad(tile, ((0, 0), (0, 1), (0, 0)), mode='wrap'), tx.reshape(X.shape).astype(np.float32), (r * H).reshape(X.shape).astype(np.float32), cv2.INTER_LINEAR); al2 = (np.clip(.5 + (across - a0) * 2, 0, 1) * np.clip(.5 + (a1 - across) * 2, 0, 1) * np.clip((along + .5) / 5, 0, 1) * np.clip((b0 + 9 - fromhead) / 5, 0, 1)).reshape(X.shape) * np.clip((hh - 2 - Y) / 16, 0, 1) * np.clip((X - 1) / 10, 0, 1)
    nk = cv2.resize(np.dstack([c * al2[..., None], al2 * 255]).astype(np.float32), (ww, hh), interpolation=cv2.INTER_AREA); ha = hd[..., 3:] / 255; o = np.dstack([hd[..., :3] * ha, hd[..., 3]]) + nk * (1 - ha); o[..., :3] = np.where(o[..., 3:] > 1, o[..., :3] / np.maximum(o[..., 3:] / 255, 1e-3), 0); s[f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']] = o
# (lying: a brown torn shadow hung behind his head)
f = F['head_defeated']; h = s[f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']]; Y, X = np.mgrid[:h.shape[0], :h.shape[1]]; brown = (h[..., 0] > h[..., 1] - 12) & (h[..., :3].max(-1) < 125) & (X < 62) & (Y > 90) & (Y < 215); h[..., 3][cv2.dilate(brown.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 0
for n in ('calm', 'hiss', 'snap', 'hurt', 'angry', 'defeated'): under(n)
Image.fromarray(s.clip(0, 255).round().astype(np.uint8)).save(R / 'src/assets/enemies/venom2-atlas.webp', quality=92, method=6, alpha_quality=100)
