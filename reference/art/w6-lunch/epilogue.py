"""epilogue.py (ART-W6, 12-31): the Marsh Reaver's epilogue card with himself in it: same place, same lunch, the painting else untouched. $0, no painter.
python3 epilogue.py <pictures of him.py> <the card as it was: git show a639c8f6f9:src/assets/story/cards/marsh-reaver.webp> <out.webp>"""
import sys, math, os, numpy as np, cv2
from PIL import Image
D, SRC, OUT = sys.argv[1:4]; O = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32); X0, Y0 = 440, 380; im = O.copy(); H, W = im.shape[:2]
def poly(p, soft=3): m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.array([(x + X0, y + Y0) for x, y in p], np.int32)], 255, cv2.LINE_AA); return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), soft)
old = [(330, 100), (400, 84), (470, 104), (484, 128), (494, 152), (494, 182), (474, 212), (446, 226), (446, 262), (484, 250), (500, 232), (552, 240), (552, 276), (496, 322), (440, 346), (420, 350), (416, 400), (436, 440), (440, 480), (478, 508), (474, 536), (424, 534), (330, 500), (322, 540), (250, 552), (236, 530), (250, 486), (196, 526), (60, 526), (76, 494), (180, 418), (246, 398), (244, 300), (262, 230), (300, 176), (326, 140)]
def lay(dst, dx, dy, flip=None, soft=5):
    """painting taken from (dx, dy) away (or from the other side of the line x = flip), laid softly into dst"""
    global im; m = poly(dst, soft)[..., None]; gy, gx = np.mgrid[0:H, 0:W].astype(np.float32); sx = 2 * (flip + X0) - gx if flip is not None else gx + dx; s = cv2.remap(O, sx, gy + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); im = im * (1 - m) + s * m
hole = poly(old, .8) > .3; f = 4; sm = cv2.inpaint(cv2.resize(O.astype(np.uint8), None, fx=1 / f, fy=1 / f, interpolation=cv2.INTER_AREA), cv2.dilate(cv2.resize(hole.astype(np.uint8), None, fx=1 / f, fy=1 / f, interpolation=cv2.INTER_AREA), np.ones((3, 3))), 6, cv2.INPAINT_TELEA); big = cv2.resize(sm, (W, H), interpolation=cv2.INTER_CUBIC).astype(np.float32); m = poly(old, 3)[..., None]; m = np.maximum(m, cv2.GaussianBlur(hole.astype(np.float32), (0, 0), 2)[..., None]); im = im * (1 - m) + big * m
# what shows beside him: by his old arm the bank and its grass from a step to the right; where his tail lay, the water from the left of it
lay([(436, 304), (566, 304), (560, 356), (430, 392), (424, 352)], 128, 0, None, 7)
lay([(56, 470), (200, 452), (210, 530), (52, 536)], 0, 0, 56, 7); lay([(150, 478), (300, 452), (300, 532), (150, 530)], 500, 108, None, 16)
lay([(232, 130), (300, 130), (300, 262), (232, 262)], -52, 0, None, 5); lay([(226, 250), (300, 250), (300, 400), (226, 392)], -62, -46, None, 5); lay([(160, 392), (300, 372), (300, 462), (150, 470), (136, 446)], -84, -62, None, 5)  # (the leaves, and his log going on behind him)
lay([(462, 112), (503, 118), (500, 146), (505, 176), (494, 194), (466, 198)], 0, -96, None, 3.5); lay([(462, 236), (500, 226), (546, 232), (552, 276), (516, 300), (462, 304)], 130, 0, None, 5)  # (his whiskers had stood before the haze)
# he himself, turned over: his tail to the left as it was; his head looks at his lunch
k, cx, foot = .84, 356, 540; q = 2; L = np.zeros((H * q, W * q, 4), np.float32)
AT = {'body-noon': (-130, 10), 'arm-low': (-140, 66), 'napkin': (-80, 38), 'head-watch': (-122, -84)}
cy = foot - 526 * k
def put(n, turn):
    global L; i = Image.open(f'{D}/{n}.png').convert('RGBA'); u, v = AT[n]; w = i.width / 2
    if turn: i = i.transpose(Image.FLIP_LEFT_RIGHT); u = -u - w
    i = i.convert('RGBa').resize((round(i.width / 2 * k * q), round(i.height / 2 * k * q)), Image.LANCZOS); a = np.asarray(i).astype(np.float32); x, y = round((cx + u * k + X0) * q), round((cy + v * k + Y0) * q); s = np.s_[y:y + a.shape[0], x:x + a.shape[1]]; L[s] = a + L[s] * (1 - a[..., 3:] / 255)
for n, t in (('body-noon', 1), ('arm-low', 1), ('napkin', 0), ('head-watch', 0)): put(n, t)
L = cv2.resize(L, (W, H), interpolation=cv2.INTER_AREA); a = L[..., 3] / 255; c = L[..., :3] / np.maximum(a, 1e-3)[..., None]; gy, gx = np.mgrid[0:H, 0:W].astype(np.float32); gx -= X0; gy -= Y0
c = c * .93 + np.array((6, 13, 15.)); c = cv2.GaussianBlur(c, (0, 0), .55)  # (the light of that marsh: gray and cool)
line = 512 + 5 * np.sin(gx * .03) + 2 * np.sin(gx * .11); wet = np.clip((gy - line) / 5, 0, 1); shade = im * .62; c = c * (1 - wet[..., None] * .55) + shade * wet[..., None] * .55; a = a * (1 - wet * np.clip((gy - line) / 46, 0, 1))
sh = np.exp(-(((gx - cx + 6) / 128) ** 2 + ((gy - 526) / 17) ** 2) * 1.5) * .45; im = im * (1 - sh[..., None]) + np.array((28, 42, 48.)) * sh[..., None]; im = im * (1 - a[..., None]) + c * a[..., None]
for ox, rx, ry, al in ((-46, 58, 10, .85), (44, 58, 10, .85), (-148, 44, 7, .7), (0, 142, 25, .4)): r = np.hypot((gx - cx - ox) / rx, (gy - (516 if ox > -100 else 500)) / ry); d = np.abs(r - 1) * ry * 1.6; g = np.clip(1.5 - d, 0, 1) * al * (gy > (513 if ox > -100 else 498)) * (.6 + .4 * np.sin(gx * .13 + ox)); im = im * (1 - g[..., None]) + np.array((196, 216, 222.)) * g[..., None]
# all that was not his place is the painting itself, dot for dot
keep = cv2.GaussianBlur(cv2.dilate(np.maximum(np.maximum(hole.astype(np.float32), a), poly([(180, 480), (520, 480), (520, 556), (180, 556)], 6)), np.ones((31, 31))), (0, 0), 5)[..., None]; im = O * (1 - keep) + im * keep
o = Image.fromarray(im.round().clip(0, 255).astype(np.uint8)); o.save(OUT, quality=88, method=6); print(os.path.getsize(OUT)); o.crop((440, 380, 1400, 1080)).save(D + '/ep.png'); o.resize((960, 540)).save(D + '/ep2.png')
