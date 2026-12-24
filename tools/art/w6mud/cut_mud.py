"""Soft mud's pictures (ENG-W6MUD), all from Matt's own puddle (reference/prop-sheets/w6/kit.jpg, row 2 cell 3): the puddle itself, and
ragged wet clods with his mud's paint on them, and a tile of the paint for a body of it. Browner than he painted it: gray, it read as stone. STAND-INS for the painted frames of the same names (mudArt.ts MUD_FRAMES).
  python3 tools/art/w6mud/cut_mud.py   ->  src/assets/w6/mud.webp: 5 clods (cells of 144), the puddle (cell 480 x 144), the paint (cell 144)"""
import math, random
from PIL import Image, ImageChops, ImageDraw, ImageFilter
import numpy as np
im = Image.open('reference/prop-sheets/w6/kit.jpg').convert('RGB').crop((516, 260, 764, 508)).resize((992, 992), Image.LANCZOS)
a = np.asarray(im).astype(float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
pink = np.minimum(r, b) - g
alpha = np.clip((70 - pink) / 50, 0, 1)
# (the sheet's pink out of the edge: the outline is dark)
k = np.clip(pink, 0, None)[..., None] * np.array([1, 0, 1])
rgb = np.clip(a - k, 0, 255)
WARM = np.array([0.74, 0.55, 0.41])
rgb = np.clip(rgb * WARM, 0, 255)
cut = Image.fromarray(np.dstack([rgb, alpha * 255]).astype('uint8'), 'RGBA')
box = cut.getchannel('A').point(lambda v: 255 if v > 90 else 0).getbbox()
cut = cut.crop(box)
CELL = 144
out = Image.new('RGBA', (CELL * 6 + 480, CELL))
# the paint inside the puddle, away from its holes and stones
W, H = cut.size
paint = cut.crop((int(W * 0.30), int(H * 0.05), int(W * 0.62), int(H * 0.62))).convert('RGB')
rnd = random.Random(6)
SS = 3
# ragged wet clods, no two alike: torn edges, a wet glint or two, dark underneath
for i in range(5):
    n = CELL * SS
    c, R = n / 2, n * 0.40
    m = 26
    rad = [R * (1 + rnd.uniform(-0.30, 0.13) + 0.10 * math.sin(2 * k / m * 2 * math.pi + i)) for k in range(m)]
    pts = []
    for k in range(m * 6):
        u = k / 6; a, b = int(u) % m, (int(u) + 1) % m; f = u - int(u); f = f * f * (3 - 2 * f)
        r = rad[a] * (1 - f) + rad[b] * f; t = u / m * 2 * math.pi
        pts.append((c + r * math.cos(t), c + 0.82 * r * math.sin(t)))
    mask = Image.new('L', (n, n), 0)
    ImageDraw.Draw(mask).polygon(pts, fill=255)
    tex = np.asarray(paint.resize((int(n * 1.4), int(n * 1.4)), Image.LANCZOS).crop((40, 40, 40 + n, 40 + n))).astype(float)
    y, x = np.mgrid[0:n, 0:n]
    tex = tex * np.clip(1.12 - 0.62 * (y - c) / R, 0.45, 1.5)[..., None]
    pic = Image.new('RGBA', (n, n))
    pic.paste(Image.fromarray(np.clip(tex, 0, 255).astype('uint8')), (0, 0), mask)
    wet = Image.new('RGBA', (n, n)); w = ImageDraw.Draw(wet)
    for _ in range(3):
        a = rnd.uniform(3.5, 5.6); q = R * rnd.uniform(0.35, 0.66); wx, wy = c + q * math.cos(a), c + .8 * q * math.sin(a); L = n * rnd.uniform(.03, .08)
        w.line((wx - L, wy + L * .35, wx + L, wy - L * .2), fill=(232, 222, 204, 205), width=int(n * .024))
    pic.alpha_composite(wet.filter(ImageFilter.GaussianBlur(4)))
    ImageDraw.Draw(pic).line(pts + pts[:2], fill=(35, 25, 19, 255), width=int(n * 0.034), joint='curve')
    out.alpha_composite(pic.resize((CELL, CELL), Image.LANCZOS), (i * CELL, 0))
s = min(472 / W, 138 / H)
p = cut.resize((round(W * s), round(H * s)), Image.LANCZOS)
out.alpha_composite(p, (CELL * 5 + (480 - p.width) // 2, CELL - 3 - p.height))
tile = paint.resize((CELL, CELL), Image.LANCZOS)
out.paste(tile, (CELL * 5 + 480, 0))
out.save('src/assets/w6/mud.webp', quality=90, method=6)
print(out.size, 'puddle', p.size)
