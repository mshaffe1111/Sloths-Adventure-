"""parts/*.png -> one webp and where each part lies in it: python3 atlas.py <parts dir> <name>   (name.webp, name.json: {part: [x, y, w, h in the picture, its box in the game's px x, y, w, h]})"""
import sys, json, os
from PIL import Image
D, NAME = sys.argv[1:3]; B = json.load(open(D + '/boxes.json')); W = 1024; I = sorted(((n, Image.open(f'{D}/{n}.png')) for n in B), key=lambda q: -q[1].height); x = y = h = 0; at = {}
for n, i in I:
    if x + i.width > W: x, y, h = 0, y + h + 4, 0
    at[n] = [x, y, i.width, i.height, *B[n]]; x += i.width + 4; h = max(h, i.height)
A = Image.new('RGBA', (W, y + h))
for n, i in I: A.paste(i, tuple(at[n][:2]))
A.save(NAME + '.webp', quality=86, method=6, alpha_quality=95); json.dump(at, open(NAME + '.json', 'w'), separators=(',', ':')); print(A.size, os.path.getsize(NAME + '.webp') // 1024, 'KB')
