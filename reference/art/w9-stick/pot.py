"""9-3's last fire (ART-W6, 12-27; w9-3-paint.md, D), $0, nothing generated: he holds the pot up. Pokey is his own story sheet's pose (arms up, looks up), both arms turned in so that his fists have the pot between them; the pot is 9-1's teapot, its lid off, and the lid is on his head (the lead, 12-27).
   python3 pot.py <repo> <w9-pepper.webp of 9-1> <out>   -> hold-look.png, hold-shut.png (two dots a px: 89 px high), pot.png, lid.png (three dots a px), pot.json, _pot.png"""
import sys, json, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
repo, pepper, out = sys.argv[1:4]; S = 6
H = np.asarray(Image.open(repo + '/src/assets/hero/hero-story.webp').convert('RGBA').crop((0, 632, 164, 832))).astype(np.float32)
lb, n = nd.label(H[..., 3] > 40); s = np.bincount(lb.ravel()); s[0] = 0; H[..., 3] *= nd.binary_dilation(lb == s.argmax(), iterations=2)
H[..., :3] *= H[..., 3:] / 255; B = cv2.resize(H, None, fx=S, fy=S, interpolation=cv2.INTER_CUBIC); h, w = B.shape[:2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32) / S
pol = lambda p, soft=.5: nd.gaussian_filter(cv2.fillPoly(np.zeros((h, w), np.uint8), [np.int32(np.array(p, float) * S * 16)], 255, cv2.LINE_AA, 4) / 255., soft * S)
over = lambda a, b: a + b * (1 - a[..., 3:] / 255)
# (each arm: what is taken from him, what turns: the same and a little more, into the shoulder; its shoulder; how far, degrees)
ARMS = (([(-2, -2), (42, -2), (42, 53), (49, 59), (54, 66), (51, 85), (45, 94), (-2, 94)], [(-2, -2), (42, -2), (42, 53), (49, 59), (56, 65), (66, 72), (62, 82), (52, 85), (45, 94), (-2, 94)], (57, 77), 32), ([(166, -2), (120, -2), (120, 50), (115, 57), (110, 64), (111, 84), (119, 94), (166, 94)], [(166, -2), (120, -2), (120, 50), (115, 57), (110, 64), (107, 76), (108, 82), (112, 85), (119, 94), (166, 94)], (108, 76), -32))
T = 40 * S; U = lambda a: np.pad(a, ((T, 0), (0, 0), (0, 0))); base = B.copy(); arms = np.zeros((h + T, w, 4), np.float32)
for p, q, (sx, sy), turn in ARMS: base *= (1 - pol(p, .3))[..., None]; M = cv2.getRotationMatrix2D((sx * S, sy * S + T), -turn, 1.); M = (np.array([[1, 0, 0], [0, 1.13, -.13 * ((sy - 4) * S + T)], [0, 0, 1]]) @ np.vstack([M, [0, 0, 1]]))[:2]; arms = over(cv2.warpAffine(U(B * pol(q, .3)[..., None]), M, (w, h + T), flags=cv2.INTER_CUBIC), arms)
pit = np.zeros_like(arms)
for x, y in ((50, 82), (113, 81)): k = np.clip((7.5 - np.hypot((np.mgrid[0:h + T, 0:w][1] / S - x), (np.mgrid[0:h + T, 0:w][0] / S - 40 - y) * .8)) * 2, 0, 1)[..., None]; pit = over(np.concatenate([np.array((158, 98, 62.)) * k, 255 * k], -1).astype(np.float32), pit)   # (the hollow under his arm)
man = np.clip(over(over(U(base), arms), pit), 0, 255); yy, xx = np.mgrid[0:h + T, 0:w].astype(np.float32) / S; yy -= 40
def shut(m):
    m = m.copy(); A = lambda d: np.clip(d * 2.4 + .5, 0, 1)
    for ex, ey, rx, ry, turn in ((70, 32, 8.6, 9., -.1), (100.6, 31.4, 8., 8.8, .1)): e = (1 - np.hypot((xx - ex) / rx, (yy - ey) / ry)) * rx; k = A(e)[..., None]; c = np.array((86, 52, 40.)); m[..., :3] = m[..., :3] * (1 - k) + c * k; q = yy - (ey + 1.6 + 2.6 * (1 - ((xx - ex) / rx) ** 2)); ln = (np.exp(-(q / 1.05) ** 2) * A(e - .4))[..., None]; m[..., :3] = m[..., :3] * (1 - ln) + np.array((38, 22, 20.)) * ln
    return m
pep = np.asarray(Image.open(pepper).convert('RGBA').crop((664, 1368, 814, 1506))).astype(np.float32); P = cv2.resize(np.dstack([pep[..., :3] * pep[..., 3:] / 255, pep[..., 3]]), None, fx=4, fy=4, interpolation=cv2.INTER_CUBIC); Y, X = np.mgrid[0:P.shape[0], 0:P.shape[1]].astype(np.float32) / 4 * 7; el = lambda cx, cy, rx, ry: 1 - np.hypot((X - cx) / rx, (Y - cy) / ry); st = lambda d, k=20.: np.clip(d * k + .5, 0, 1)
lidm = np.where(Y < 420, (X > 344) & (X < 708), el(527, 420, 181, 38) > 0).astype(np.float32); lidm = nd.gaussian_filter(lidm, 1.2) * (Y < 462); lid = np.clip(P * lidm[..., None], 0, 255)
pot = P * (1 - ((Y < 404) & (X > 250) & (X < 760)))[..., None]; rim, hole, wat = el(527, 428, 213, 40), el(527, 430, 190, 27), el(527, 438, 176, 17)
def on(p, c, k): k = np.clip(k, 0, 1)[..., None]; q = p.copy(); q[..., :3] = p[..., :3] * (1 - k) + np.array(c, float) * k; q[..., 3:] = p[..., 3:] * (1 - k) + 255 * k; return q
pot = on(pot, (96, 72, 78), st(rim + .05) * (Y < 432)); pot = on(pot, (250, 243, 236), st(rim) * (Y < 446)); pot = on(pot, (92, 74, 88), st(hole)); pot = on(pot, (74, 142, 190), st(wat)); pot = on(pot, (190, 230, 244), st(el(490, 433, 96, 6)) * .8)
def small(a, k): a = cv2.resize(np.clip(a, 0, 255).astype(np.float32), None, fx=k, fy=k, interpolation=cv2.INTER_AREA); a[..., :3] /= np.maximum(a[..., 3:] / 255, 1e-3); return Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8), 'RGBA')
ims = {}; J = {}; k = 178 / 184 / S
for n, m in (('hold-look', man), ('hold-shut', shut(man))): i = small(m, k); b = i.getbbox(); ims[n] = i.crop(b); J[n] = ((82 * S * k - b[0]) / 2, (b[3] - b[1]) / 2)   # (his middle and his feet, px)
for n, m, ax, ay in (('pot', pot, 527, 958), ('lid', lid, 527, 450)): i = small(m, .25); b = i.getbbox(); ims[n] = i.crop(b); J[n] = ((ax / 7 - b[0]) / 3, (ay / 7 - b[1]) / 3)
[i.save(f'{out}/{n}.png') for n, i in ims.items()]; json.dump({n: [round(v, 2) for v in q] for n, q in J.items()}, open(out + '/pot.json', 'w')); print(J, {n: i.size for n, i in ims.items()})
Z = 6; C = Image.new('RGB', (1500, 900), (150, 168, 120))   # (as the game lays them: his feet at the ground, the pot's foot 96 px over it, the lid on his crown, a little askew)
def lay(n, x, y, dots, turn=0.): i = ims[n]; q = Z / dots; j = i.resize((round(i.width * q), round(i.height * q)), Image.LANCZOS); ax, ay = J[n][0] * Z, J[n][1] * Z; big = Image.new('RGBA', (1500, 1500)); big.paste(j, (round(750 - ax), round(750 - ay))); big = big.rotate(-turn, Image.BICUBIC); C.paste(big, (round(x - 750), round(y - 750)), big)
for q, (n) in enumerate(('hold-look', 'hold-shut')): x = 360 + q * 700; lay('pot', x, 860 - 93.5 * Z, 3); lay(n, x, 860, 2); lay('lid', x + 4, 860 - 84 * Z, 3, 8)
C.save(out + '/_pot.png')
