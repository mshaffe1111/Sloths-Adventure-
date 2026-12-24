"""The ending's card "He talks the slowest at the council now. The others wait.": OUR Golem of 7-10 in the middle of the council (ART-W6, 12-24), where a green mossy one sat with his back to us. python3 card.py <golem-small.webp out of figure.py> <stone-golem.webp as it was> <out.webp>"""
import sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
fig, src, out = sys.argv[1:4]; a = np.asarray(Image.open(src).convert('RGB')).astype(np.float32); H, W = a.shape[:2]; C = lambda q: np.array([(560 + x / 1.5, 230 + y / 1.5) for x, y in q], np.int32)
OLD = [(424, 690), (436, 640), (470, 610), (500, 560), (540, 520), (580, 490), (610, 468), (650, 466), (690, 490), (728, 516), (748, 570), (742, 640), (786, 690), (792, 740), (776, 800), (752, 832), (740, 850), (752, 880), (744, 908), (690, 916), (628, 912), (560, 896), (548, 830), (554, 760), (548, 700), (520, 668), (490, 680), (470, 760), (440, 758)]
m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [C(OLD)], 255); cv2.fillPoly(m, [C([(722, 436), (764, 440), (760, 497), (722, 499)])], 255); m = cv2.dilate(m, np.ones((9, 9), np.uint8))
# what lay behind him: the trodden ground, taken from its open part in the middle of the ring
yy, xx = np.mgrid[0:H, 0:W]; f = cv2.inpaint(np.clip(a, 0, 255).astype('uint8'), m, 9, cv2.INPAINT_TELEA).astype(np.float32); px, py = C([(800, 640)])[0]; qx, qy = C([(905, 760)])[0]; patch = a[py:qy, px:qx]; ph, pw = patch.shape[:2]; tx = np.abs((xx - px) % (2 * pw) - pw).clip(0, pw - 1); ty = np.abs((yy - py) % (2 * ph) - ph).clip(0, ph - 1); tex = patch[ty, tx]; tex = tex - cv2.GaussianBlur(tex, (0, 0), 14)
k = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 1.6)[..., None]; a = a * (1 - k) + (cv2.GaussianBlur(f, (0, 0), 5) + tex * .8) * k
# he: seated, his feet where the other's were, a hand's breadth higher than they who wait
g = Image.open(fig).convert('RGBA').crop((439, 0, 870, 600)); h = round(545 / 1.5); w = round(h * 431 / 600); cx, foot = C([(612, 908)])[0]; g = np.asarray(g.resize((w, h), Image.LANCZOS)).astype(np.float32); x0, y0 = cx - w // 2, foot - round(h * 588.3 / 600)
L = g[..., :3]; u = np.mgrid[0:h, 0:w][0] / h; v = np.mgrid[0:h, 0:w][1] / w; warm = np.array((1.06, 1.07, .95)); L = L * warm * 1.14 + np.array((9, 12, 6)); L *= (1.14 - .36 * u + .22 * (v - .5))[..., None]; L = cv2.GaussianBlur(L, (0, 0), .55); al = cv2.GaussianBlur(g[..., 3], (0, 0), .5)[..., None] / 255
sh = np.exp(-(((xx - cx + 14) / (w * .58)) ** 2 + ((yy - foot + 4) / 17.) ** 2) ** 1.4)[..., None]; a *= 1 - .55 * sh; keep = a.copy(); p = np.s_[y0:y0 + h, x0:x0 + w]; a[p] = a[p] * (1 - al) + L * al
# (the black cat lies before him)
cat = np.zeros((H, W), np.uint8); cv2.fillPoly(cat, [C([(622, 960), (640, 926), (680, 908), (740, 906), (790, 925), (820, 960), (820, 1080), (640, 1080)])], 255); b = np.asarray(Image.open(src).convert('RGB')).astype(np.float32); cat = (cat > 0) & (b.max(-1) < 92) & (b[..., 1] < b[..., 2] + 12); cat = cv2.GaussianBlur(nd.binary_opening(cat, iterations=1).astype(np.float32), (0, 0), .8)[..., None]; a = a * (1 - cat) + b * cat
Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(out, quality=88, method=6)
