"""
ENG-36G round 2: the brightness step across each edge of a hollow's back wall in the wall stills (wallshoot.mjs), and the wall
against the lit floor beside it. Luma (0-255, Rec.601) means over strips 8-40 world px inside and outside each edge, over the
middle half of that edge; the floor strip is the ground's top 8-40 px under the floor line, 40-200 px outside the box (the side
with more light). Reads the shot log for each picture's camera.
  python3 -I reference/qa-reports/ENG-36G/wallmeasure.py <shot log> <stills dir>
"""
import json, re, sys
from PIL import Image

log, folder = sys.argv[1], sys.argv[2]
for line in open(log):
    m = re.match(r'shot (\S+) (HELD|NOT REACHED \(60 s\)) (\{.*\})', line.strip())
    if not m:
        continue
    path, info = m.group(1), json.loads(m.group(3))
    name = path.split('/')[-1]
    im = Image.open(f'{folder}/{name}').convert('L')
    cx, cy, vw, vh = info['cam']
    k = im.width / vw  # image px per world px
    shot = name.split('-')[-3] if False else name
    i = {'a': 0, 'b': 1, 'c': 2}[re.search(r'-([abc])-', name).group(1)]
    x0, x1, top, floor = info['hollows'][i]
    def mean(wx0, wx1, wy0, wy1):
        px0, px1 = max(0, int((wx0 - cx) * k)), min(im.width, int((wx1 - cx) * k))
        py0, py1 = max(0, int((wy0 - cy) * k)), min(im.height, int((wy1 - cy) * k))
        if px1 - px0 < 2 or py1 - py0 < 2:
            return None
        px = im.crop((px0, py0, px1, py1)).histogram()
        return sum(i * n for i, n in enumerate(px)) / max(1, sum(px))
        return sum(px) / len(px)
    h, w = floor - top, x1 - x0
    my0, my1 = top + h * 0.25, top + h * 0.75
    view0, view1 = cx, cx + vw
    out = {}
    if view0 < x0 + 40:
        out['left'] = (mean(x0 + 8, x0 + 40, my0, my1), mean(x0 - 40, x0 - 8, my0, my1))
    if view1 > x1 - 40:
        out['right'] = (mean(x1 - 40, x1 - 8, my0, my1), mean(x1 + 8, x1 + 40, my0, my1))
    vx0, vx1 = max(x0, view0) + w * 0.0, min(x1, view1)
    mx0, mx1 = vx0 + (vx1 - vx0) * 0.25, vx0 + (vx1 - vx0) * 0.75
    out['top'] = (mean(mx0, mx1, top + 8, top + 40), mean(mx0, mx1, top - 40, top - 8))
    wall = mean(max(x0, view0) + 8, min(x1, view1) - 8, top + 8, floor - 8)
    floors = [f for f in [mean(x0 - 200, x0 - 40, floor + 8, floor + 40) if view0 < x0 - 40 else None, mean(x1 + 40, x1 + 200, floor + 8, floor + 40) if view1 > x1 + 40 else None] if f is not None]
    lit_floor = max(floors) if floors else None
    under = mean(max(x0, view0) + 8, min(x1, view1) - 8, floor + 8, floor + 40)
    steps = ', '.join(f"{s} {a:.0f}/{b:.0f} step {a - b:+.0f}" for s, (a, b) in out.items() if a is not None and b is not None)
    print(f"{name}: wall mean {wall:.0f}, floor under it {under:.0f}, lit floor beside {('%.0f' % lit_floor) if lit_floor is not None else 'out of view'}; edges inside/outside: {steps}")
