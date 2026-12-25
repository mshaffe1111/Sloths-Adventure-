"""Him awake on the dream's sky, and swimming in motion. python3 dream.py <poses.py's out dir> <first-picture.jpg> <sheet.webp> <moving.webp>"""
import sys
import numpy as np, cv2
from PIL import Image
d, fp, out, mov = sys.argv[1:5]; F = np.asarray(Image.open(fp).convert('RGB')); L = Image.LANCZOS; K = 1.06 / 4.2 * 2; sky = Image.fromarray(F[330:660, 10:400]).resize((780, 660), L)
def cell(n, x=110, y=130):
    p = sky.copy(); i = Image.open(f'{d}/{n}.png').convert('RGBA'); i = i.resize((round(i.width * K), round(i.height * K)), L); a = np.asarray(i).astype(np.float32); a[..., :3] += (np.array((214, 200, 240)) - a[..., :3]) * .18; i = Image.fromarray(a.round().astype(np.uint8)); p.paste(i, (x, round(y)), i); return p
C = [cell(n) for n in ('swims-1', 'swims-2', 'swims-3', 'swims-4', 'nose-up', 'eats', 'licks')]; S = Image.new('RGB', (4 * 600 - 6, 2 * 508 - 4), (14, 14, 24))
for k, c in enumerate(C): S.paste(c.resize((594, 503), L), (k % 4 * 600, k // 4 * 508))
S.save(out, quality=90); A = []
for r in range(3):
    for k, n in enumerate(('swims-1', 'swims-2', 'swims-3', 'swims-4')): A.append(cell(n, 110 + (r * 4 + k) * 4, 130 + 8 * np.sin((k + .5) * np.pi / 2)))
A[0].save(mov, save_all=True, append_images=A[1:], duration=170, loop=0, quality=80)
