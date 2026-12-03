# ENG-PERCH-b step 2 (ruling a): measure the stump's flat top of a perch frame by alpha.
# For each row near the inventory walk_y, print the solid (alpha >= 128) runs. The stump top is the first row (from the top) whose
# leftmost solid run is at least MINW wide and holds for 6 rows below it with its ends moving no more than 6 px: the flat top.
import sys
from PIL import Image
src, fx, fy, fw, fh = sys.argv[1], *map(int, sys.argv[2:6])
im = Image.open(src).convert('RGBA').crop((fx, fy, fx + fw, fy + fh))
a = im.split()[3]
W, H = im.size
px = a.load()
def runs(y, th=128):
    out, s = [], None
    for x in range(W):
        on = px[x, y] >= th
        if on and s is None: s = x
        if not on and s is not None: out.append((s, x - 1)); s = None
    if s is not None: out.append((s, W - 1))
    return out
for y in range(0, min(H, int(sys.argv[6]) if len(sys.argv) > 6 else H), 2):
    r = [q for q in runs(y) if q[1] - q[0] >= 6]
    print(y, r)
