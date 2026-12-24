"""Pokey holds a wall and looks down over his shoulder (ART-W6, 12-23, for ENG-W7DIG): out of Matt's own two clips, nothing painted: his body of `move-climb` (frame 10), his head of `look-around`
turned over to the other side. python3 look.py <hero/clips dir> <out dir>   -> wall-look-down.webp: two cells of 157 x 271 (move-climb's 145 and 12 more on the left, so its ax 64 is 76 here; ay 265.3 as there: same feet, same hands): 0 half way, 1 looking down."""
import numpy as np, cv2, sys
from PIL import Image
A, OUT = sys.argv[1:3]; K = 4; CW, CH = 145, 271
C, L = (Image.open(f'{A}/{n}.webp').convert('RGBA') for n in ('move-climb', 'look-around')); cell = lambda I, n, w, h: I.crop((n % 8 * w, n // 8 * h, n % 8 * w + w, n // 8 * h + h))
def big(i): a = np.asarray(i).astype(np.float32) / 255; a = np.dstack([a[..., :3] * a[..., 3:], a[..., 3]]); return cv2.resize(a, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC).clip(0, 1)
def mask(shape, p, soft=1.2): m = np.zeros(shape[:2], np.uint8); cv2.fillPoly(m, [np.round(np.array(p) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), soft)[..., None]
def over(a, b): return b + a * (1 - b[..., 3:])
def head(n, chin):
    """his head alone, cut along the fur under his chin"""
    a = big(cell(L, n, 149, 206).transpose(Image.FLIP_LEFT_RIGHT)); return a * mask(a.shape, [(0, 0), (596, 0), (596, chin[-1][1])] + chin[::-1] + [(0, chin[0][1])])
def turned(h, deg, frm, to, k): M = cv2.getRotationMatrix2D(frm, deg, k); M[:, 2] += np.array(to) - np.array(frm) + (PAD * K, 0); return cv2.warpAffine(h, M, ((CW + PAD) * K, CH * K), flags=cv2.INTER_CUBIC).clip(0, 1)
PAD = 12; body = big(cell(C, 10, CW, CH)); H = CH * K; W = (CW + PAD) * K
# his old head goes: what lay under it is his far arm, his near shoulder and his back
old = mask(body.shape, [(20, 230), (150, 235), (262, 262), (300, 262), (345, 290), (352, 330), (356, 385), (352, 440), (325, 480), (262, 532), (190, 566), (120, 566), (60, 520), (24, 430)], 1.5); bare = body * (1 - old)
arm = np.zeros_like(body); P = [(262, 256), (373, 256), (362, 300), (352, 340), (356, 420), (358, 470), (240, 540), (200, 470), (236, 320)]; m = mask(body.shape, P, 1.); FUR, DARK, INK = (np.array(c) / 255 for c in ((150, 94, 56), (112, 66, 40), (62, 30, 24)))
g = np.clip((np.mgrid[0:body.shape[0], 0:body.shape[1]][0] - 260) / 200, 0, 1)[..., None]; arm[..., :3] = (FUR * (1 - g) + DARK * g) * m; arm[..., 3:] = m
under = over(arm, bare)
back = np.zeros_like(body); m = mask(body.shape, [(112, 590), (120, 520), (200, 470), (300, 470), (330, 500), (300, 560), (200, 600)], 3.); back[..., :3] = np.array((176, 114, 62)) / 255 * m; back[..., 3:] = m; under = over(under, back * old)
under = np.pad(under, ((0, 0), (PAD * K, 0), (0, 0)))
CH0 = [(92, 262), (112, 296), (150, 318), (200, 332), (262, 340), (330, 330), (384, 306), (420, 268), (440, 230)]
out = []
for n, deg, to, k, chin in ((4, 12, (202, 404), .98, [(x + 2, y + 2) for x, y in CH0]), (2, 36, (198, 414), .98, CH0)):
    h = turned(head(n, chin), deg, (262, 182), to, k); sh = cv2.GaussianBlur(np.roll(h[..., 3], (12, 6), (0, 1)), (0, 0), 9)[..., None] * .42; shade = np.zeros_like(h); shade[..., 3:] = sh * under[..., 3:]; shade[..., :3] = np.array((58, 26, 18)) / 255 * shade[..., 3:]; out.append(over(over(under, shade), h))
sheet = np.zeros((H, W * 2, 4), np.float32); sheet[:, :W], sheet[:, W:] = out; s = cv2.resize(sheet, ((CW + PAD) * 2, CH), interpolation=cv2.INTER_AREA); a = s[..., 3:]; im = Image.fromarray((np.dstack([np.where(a > .004, s[..., :3] / np.maximum(a, .004), 0), a]) * 255).clip(0, 255).round().astype(np.uint8), 'RGBA'); im.save(f'{OUT}/wall-look-down.webp', quality=92, method=6, alpha_quality=96); im.save(f'{OUT}/look.png')
