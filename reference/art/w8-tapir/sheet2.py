"""The sleeper, the ball and the one eye on 8-2's own ledge at night, at phone size (sheet.py's way). python3 sheet2.py <poses.py's out dir> <first-picture.jpg> <out.webp>"""
import sys
import numpy as np, cv2
from PIL import Image
d, fp, out = sys.argv[1:4]; F = np.asarray(Image.open(fp).convert('RGB')).copy(); L = Image.LANCZOS; K = 1.06 / 4.2
O = F.astype(np.float32); y0, y1, x0, x1 = 768, 910, 930, 1209; top = cv2.GaussianBlur(O[756:764, x0:x1].mean(0)[None], (0, 0), 6); g = np.linspace(0, 1, y1 - y0)[:, None, None]; N = O.copy(); N[y0:y1, x0:x1] = top * (1 - .55 * g) + np.array((20, 74, 104)) * .55 * g
w = np.zeros(F.shape[:2], np.float32); w[y0:y1, x0:x1] = np.clip((np.arange(x0, x1) - x0) / 40, 0, 1); F = (O + (N - O) * w[..., None]).round().astype(np.uint8); bare = Image.fromarray(F); G = 916
def night(i): a = np.asarray(i).astype(np.float32); a[..., :3] *= (.80, .82, .92); return Image.fromarray(a.round().astype(np.uint8))
def cell(n, x, flip=False):
    p = bare.copy(); i = Image.open(f'{d}/{n}.png').convert('RGBA'); i = i.transpose(Image.FLIP_LEFT_RIGHT) if flip else i; i = night(i.resize((round(i.width * K), round(i.height * K)), L)); p.paste(i, (round(x), G - i.height + 2), i); return p.crop((880, 680, 1280, 960)).resize((800, 560), L)
cells = [cell('asleep', 914), cell('one-eye', 914), cell('curling', 940), cell('ball', 985), cell('_ball-130', 985), cell('_ball-250', 985), cell('curling', 975, True), cell('asleep', 908, True)]
S = Image.new('RGB', (1610, 4 * 570), (14, 14, 24))
for k, c in enumerate(cells): S.paste(c, (k % 2 * 810, k // 2 * 570))
S.save(out, quality=90)
