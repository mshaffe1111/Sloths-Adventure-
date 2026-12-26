# ENG-SPIREFOOT 2: her ledge without the wall it was painted against. The painting (reference/art/spire49/her-ledge-as-painted.webp) is a scene
# cut square at its left: half an arch, a wall and a corbel, sawn off in a straight line; round the tower that line and the grey slab showed.
# Here the nest is lifted off the arch, the shelf's left end is its own right end stone turned round, and the little corbel under that end stands
# under this one too. 1077 x 390, its walking line on row 202.
#   python3 tools/art/spire/her-ledge.py      -> src/assets/w4-49/her-ledge.webp
from PIL import Image, ImageDraw
import numpy as np
im = Image.open('reference/art/spire49/her-ledge-as-painted.webp').convert('RGBA'); W, H = im.size
a = np.array(im).astype(float)
def poly(pts):
    m = Image.new('L', (W * 4, H * 4)); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in pts], fill=255)
    return np.array(m.resize((W, H), Image.LANCZOS)) / 255
JOINT = 146                                                       # the shelf's first joint: the new end stone runs to it
# the nest: its body, and each twig that stands out over the arch, the shelf's end or the corbel, by hand (a stroke along it, so wide)
body = poly([(51, 123), (56, 117), (67, 117), (73, 122), (88, 120), (106, 116), (300, 100), (300, 206), (200, 214), (140, 219), (90, 212), (50, 205), (36, 192), (32, 178), (28, 160), (29, 146), (41, 148), (40, 138), (53, 134)])
TWIGS = [(8, (48, 101), (76, 119)), (7, (86, 94), (77, 117)), (9, (126, 91), (105, 117)), (7, (30, 119), (52, 130)), (5, (29, 137), (42, 135)), (5, (18, 149), (38, 141)),
         (7, (11, 168), (32, 161)), (7, (14, 184), (33, 167)), (8, (6, 198), (50, 194)), (7, (18, 221), (60, 208), (110, 208)), (12, (58, 231), (120, 209)), (8, (81, 247), (124, 215)),
         (6, (116, 266), (124, 236), (139, 220)), (10, (145, 235), (170, 218)), (8, (177, 263), (182, 288), (190, 312), (200, 325), (211, 318), (221, 297)), (7, (183, 283), (200, 294), (222, 296), (242, 287), (257, 268))]
strokes = Image.new('L', (W * 4, H * 4)); d = ImageDraw.Draw(strokes)
for w, *pts in TWIGS:
    d.line([(x * 4, y * 4) for x, y in pts], fill=255, width=w * 4, joint='curve')
    for x, y in (pts[0], pts[-1]): d.ellipse([(x - w / 2) * 4, (y - w / 2) * 4, (x + w / 2) * 4, (y + w / 2) * 4], fill=255)
nest = np.maximum(np.array(strokes.resize((W, H), Image.LANCZOS)) / 255, body)
# what stays of the painting: all of it right of the joint, but not the big corbel or the arch
stay = np.ones((H, W)); stay[:205, :108] = 0; stay[205:, :JOINT] = 0; stay[268:, :212] = 0
layer = lambda m: Image.fromarray(np.dstack([a[..., :3], a[..., 3] * np.clip(m, 0, 1)]).astype('uint8'), 'RGBA')
out = Image.new('RGBA', (W, H))
# the right end stone turned round, to the joint; its little corbel with it
END = 722
stone = im.crop((END, 196, W, H)).transpose(Image.FLIP_LEFT_RIGHT)
stone = stone.resize((JOINT + 2, stone.height), Image.LANCZOS); out.alpha_composite(stone, (0, 196))
out.alpha_composite(layer(stay)); out.alpha_composite(layer(nest))
# (one more of its stones, the one at 356..533, set in at the joint after it, so the shelf is long enough to stand under the ladder that leads
#  up to it, nothing stretched. Cut along the painted joint, up its slant; where the bone lies on that stone, the next stone's own top corner)
D = 177; o = np.array(out).astype(float)
copy = o.copy(); by = np.arange(W)
seam = np.clip((394 - by) / 8, 0, 1)[None, :, None]; ys = slice(150, 216); src = np.roll(o, -D, axis=1)
copy[ys] = src[ys] * seam + o[ys] * (1 - seam)
long = np.zeros((H, W + D, 4)); long[:, D:] = copy
line = np.interp(np.arange(H), [207, 223], [553, 534.5])            # the joint's right side at each row
for y in range(H): x = int(round(line[y])); long[y, :x] = o[y, :x]
out = Image.fromarray(long.clip(0, 255).astype('uint8'), 'RGBA')
out.save('src/assets/w4-49/her-ledge.webp', quality=94, method=6); print(out.size)
