"""The frond bridge painting's opaque pixels, column by column (ENG-43FIX): for each column of its frame on the World 4 props sheet
(w4PropsData.ts frondBridge), the runs of rows whose alpha is over 128, as [top, bottom] pairs (frame px). fix43.test.ts reads them to
judge where the painting is under his feet as drawn; nothing in the game reads this file.
  python3 -I tools/art/frond/opaque.py   (writes src/game/frondBridgeOpaque.json)"""
import json, re, sys
from PIL import Image
root = __file__.rsplit('/tools/', 1)[0]
data = open(root + '/src/game/w4PropsData.ts').read()
m = re.search(r"frondBridge: \{ x: (\d+), y: (\d+), w: (\d+), h: (\d+) \}", data)
x0, y0, w, h = map(int, m.groups())
im = Image.open(root + '/src/assets/props/w4-props.webp').convert('RGBA').crop((x0, y0, x0 + w, y0 + h))
px = im.load()
cols = []
for x in range(w):
    runs, start = [], None
    for y in range(h + 1):
        on = y < h and px[x, y][3] > 128
        if on and start is None: start = y
        if not on and start is not None: runs.append([start, y - 1]); start = None
    cols.append(runs)
json.dump({'frame': {'x': x0, 'y': y0, 'w': w, 'h': h}, 'alphaOver': 128, 'cols': cols}, open(root + '/src/game/frondBridgeOpaque.json', 'w'), separators=(',', ':'))
print('columns', len(cols))
