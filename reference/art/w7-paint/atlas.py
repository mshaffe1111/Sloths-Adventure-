"""parts/*.png -> one webp and where each part lies in it: python3 atlas.py <parts dir> <name> [part ...]   (name.webp, name.json: {part: [x, y, w, h in the picture, its box in the game's px x, y, w, h]})"""
import sys, json, os
from PIL import Image
import numpy as np
D, NAME, *ONLY = sys.argv[1:]; B = json.load(open(D + '/boxes.json')); W = 1024
def trim(n):
    """(asked for by name: its empty margin is cut off, in whole px of the game)"""
    i = Image.open(f'{D}/{n}.png')
    if not ONLY: return n, i
    a = np.asarray(i)[..., 3] > 3; ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]; x0, y0, x1, y1 = xs[0] // 2, ys[0] // 2, xs[-1] // 2 + 1, ys[-1] // 2 + 1; x, y, _, _ = B[n]; B[n] = [x + int(x0), y + int(y0), int(x1 - x0), int(y1 - y0)]; return n, i.crop((x0 * 2, y0 * 2, x1 * 2, y1 * 2))
I = sorted((trim(n) for n in (ONLY or B)), key=lambda q: -q[1].height); W = max(W, I[0][1].width, *[i.width for _, i in I]); x = y = h = 0; at = {}
for n, i in I:
    if x + i.width > W: x, y, h = 0, y + h + 4, 0
    at[n] = [x, y, i.width, i.height, *B[n]]; x += i.width + 4; h = max(h, i.height)
A = Image.new('RGBA', (W, y + h))
for n, i in I: A.paste(i, tuple(at[n][:2]))
A.save(NAME + '.webp', quality=86, method=6, alpha_quality=95); json.dump(at, open(NAME + '.json', 'w'), separators=(',', ':')); print(A.size, os.path.getsize(NAME + '.webp') // 1024, 'KB')
