"""7-7's bear in plain sight (ART-W6, 12-23, for DIRECT-62): Meeca's mended bear, cut clean out of the painting on its own card (src/assets/items/teddy.webp), its whole ink line kept, the gap in its left ear closed
where the card cuts it, late gold light on its left. No painter, nothing spent. python3 bear.py  ->  bear.webp, 2 to 1"""
import os, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
H = os.path.dirname(os.path.abspath(__file__)); I = np.asarray(Image.open(H + '/../../../src/assets/items/teddy.webp').convert('RGB')).astype(np.float32); TOP = 14
h0 = I.shape[0]; I = np.pad(I, ((TOP, TOP), (0, 0), (0, 0)), mode='edge'); K = 3; I = cv2.resize(I, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC); INK = (30, 20, 16); PAPER = np.array((244, 222, 176.))
I[:TOP * K] = PAPER; I[(TOP + h0) * K:] = PAPER
# (the one gap in his line, on top of his left ear, where the card cuts it)
L = np.zeros(I.shape[:2], np.uint8); cv2.polylines(L, [np.round(np.array([(181, .8), (196, -.8), (209, -.6), (217, .6), (223, 4)]) * K + (0, TOP * K)).astype(np.int32)], False, 255, 4 * K, cv2.LINE_AA); g = (L / 255.)[..., None]; I = I * (1 - g) + np.array(INK, float) * g
lum = cv2.GaussianBlur(I, (0, 0), 1.2).mean(2).astype(np.float32)
# (all paper that can be reached from the card's edge without crossing the line is not bear)
free = lum > 118; lab, _ = nd.label(free); edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}; out = np.isin(lab, list(edge)); bear = ~out; lab, n = nd.label(bear); size = nd.sum(bear, lab, range(1, n + 1)); bear = nd.binary_fill_holes(lab == 1 + int(np.argmax(size)))
# (one whole dark line round all of it, over whatever paper is left at the rim)
a = cv2.GaussianBlur(bear.astype(np.float32), (0, 0), 1.6); a = np.clip((a - .5) * 3 + .5, 0, 1); ins = nd.distance_transform_edt(a > .5); rim = np.clip((3.0 * K - ins) / K, 0, 1); I = I * (1 - rim[..., None]) + np.array(INK, float) * rim[..., None]
gy, gx = np.mgrid[0:I.shape[0], 0:I.shape[1]]; sun = np.clip(1 - (gx / I.shape[1] - .16) / .5, 0, 1); I = np.clip(I * np.array((1.1, 1.05, .97)) + sun[..., None] * np.array((34, 22, 2.)) * (1 - rim)[..., None], 0, 255)
ys, xs = np.where(a > .02); x0, x1, y0, y1 = xs.min() - 3, xs.max() + 4, ys.min() - 3, ys.max() + 4; I, a = I[max(0, y0):y1, x0:x1], a[max(0, y0):y1, x0:x1]
HIGH = 60; k = HIGH * 2 / I.shape[0]; W2 = round(I.shape[1] * k / 2) * 2; P = cv2.resize(np.dstack([I * a[..., None], a * 255]).astype(np.float32), (W2, HIGH * 2), interpolation=cv2.INTER_AREA); al = P[..., 3:] / 255; rgb = np.where(al > .01, P[..., :3] / np.maximum(al, .01), 0)
s = cv2.GaussianBlur(rgb, (0, 0), 1.); rgb = np.clip(rgb + (rgb - s) * .35, 0, 255); im = Image.fromarray(np.dstack([rgb, P[..., 3:]]).round().astype(np.uint8), 'RGBA'); im.save(H + '/bear.webp', quality=92, method=6); print(im.size, os.path.getsize(H + '/bear.webp'))
