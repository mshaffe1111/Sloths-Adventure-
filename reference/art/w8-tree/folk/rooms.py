"""python3 rooms.py <pieces.json of cut8.py> <out folder>: 8-8's rooms as one sheet, tree-rooms.webp + tree-rooms.json (name: x y w h). The far wood is World 8's own picture and stays where it is"""
import base64, io, json, os, sys
from PIL import Image
P = {k: Image.open(io.BytesIO(base64.b64decode(v.split(',')[1]))).convert('RGBA') for k, v in json.load(open(sys.argv[1])).items() if k != 'far'}; OUT = sys.argv[2]
P['near'] = P['near'].crop((60, 0, 2520, 606)).resize((1640, 404), Image.LANCZOS); P['fill'] = P['fill'].resize((512, 512), Image.LANCZOS); P['hollow'] = P['hollow'].crop((135, 73, 345, 363)); P['liana'] = P['liana'].crop((0, 90, 71, 340)); P['lip'] = P['lip'].resize((512, 80), Image.LANCZOS); P['roots'] = P['roots']
order = sorted(P, key=lambda n: -P[n].height); W = 1644; x = y = row = 0; at = {}
for n in order:
    im = P[n]
    if x + im.width + 2 > W: x = 0; y += row + 2; row = 0
    at[n] = (x, y); x += im.width + 2; row = max(row, im.height)
S = Image.new('RGBA', (W, y + row)); [S.paste(P[n], at[n]) for n in order]; S.save(OUT + '/tree-rooms.webp', quality=88, method=6, alpha_quality=92); json.dump({n: [*at[n], P[n].width, P[n].height] for n in sorted(P)}, open(OUT + '/tree-rooms.json', 'w'), separators=(',', ':')); print(S.size, os.path.getsize(OUT + '/tree-rooms.webp') // 1024, 'KB', {n: P[n].size for n in P})
