"""The tapir on 8-2's own grounds, at phone size: DIRECT-65's first-picture.jpg (upright, two dots a px), its drawn stand-in taken out and mine in its place, foot on foot. python3 sheet.py <tapir.py's out dir> <first-picture.jpg> <out.webp>"""
import sys
import numpy as np, cv2
from PIL import Image
d, fp, out = sys.argv[1:4]; F = np.asarray(Image.open(fp).convert('RGB')).copy(); L = Image.LANCZOS
m = np.zeros(F.shape[:2], np.uint8)
for x0, y0, x1, y1 in ((34, 818, 262, 996), (258, 900, 296, 940), (964, 776, 1212, 906)): m[y0:y1, x0:x1] = 255
p = Image.fromarray(cv2.inpaint(F, m, 9, cv2.INPAINT_TELEA)); K = 1.06 / 4.2
def put(n, x, y, k=K, pale=0., night=False):
    i = Image.open(f'{d}/{n}.png'); i = i.resize((round(i.width * k), round(i.height * k)), L)
    if pale: a = np.asarray(i).astype(np.float32); a[..., :3] = a[..., :3] + (np.array((214, 200, 240)) - a[..., :3]) * pale; i = Image.fromarray(a.round().astype(np.uint8))
    if night: a = np.asarray(i).astype(np.float32); a[..., :3] *= (.80, .82, .92); i = Image.fromarray(a.round().astype(np.uint8))
    p.paste(i, (round(x), round(y - i.height)), i)
put('swims-1', 14, 1002, K, .22); put('asleep', 911, 918, night=True)
S = Image.new('RGB', (1590, 1700 + 720), (14, 14, 24)); S.paste(p, (0, 0)); S.paste(p.crop((0, 700, 400, 1060)).resize((790, 711), L), (0, 1700)); S.paste(p.crop((880, 620, 1280, 980)).resize((790, 711), L), (798, 1700)); S.save(out, quality=90)
