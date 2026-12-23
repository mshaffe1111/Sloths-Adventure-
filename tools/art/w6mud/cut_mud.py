"""Soft mud's pictures (ENG-W6MUD), all from Matt's own puddle (reference/prop-sheets/w6/kit.jpg, row 2 cell 3): the puddle itself, and
round wet lumps with his mud's paint on them, and a tile of the paint for a body of it. A little warmer than he painted it: gray, it read as stones. STAND-INS for the painted frames of the same names (mudArt.ts MUD_FRAMES).
  python3 tools/art/w6mud/cut_mud.py   ->  src/assets/w6/mud.webp: 5 lumps (cells of 144, each with a short tail to its right), the puddle (cell 480 x 144), the paint (cell 144)"""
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
WARM = np.array([1.0, 0.80, 0.64])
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
for i in range(5):
    n = CELL * SS
    c = n / 2
    R = n * 0.45
    ph = [rnd.uniform(0, 6.28) for _ in range(3)]
    TAIL = lambda t: 0.30 * max(0.0, math.cos(t)) ** 7
    rad = lambda t: 0.80 * R * (1 + TAIL(t) + 0.035 * math.sin(2 * t + ph[0]) + 0.05 * math.sin(3 * t + ph[1]) + 0.012 * math.sin(5 * t + ph[2]))
    pts = [(c + rad(t) * math.cos(t), c + 0.94 * rad(t) * math.sin(t)) for t in [j / 90 * 2 * math.pi for j in range(90)]]
    mask = Image.new('L', (n, n), 0)
    ImageDraw.Draw(mask).polygon(pts, fill=255)
    tex = paint.resize((int(n * 1.5), int(n * 1.5)), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2)).rotate(rnd.choice([0, 180]) + rnd.uniform(-14, 14))
    ox, oy = rnd.randint(int(n * .12), int(n * .36)), rnd.randint(int(n * .12), int(n * .36))
    t = np.asarray(tex.crop((ox, oy, ox + n, oy + n))).astype(float)
    y, x = np.mgrid[0:n, 0:n]
    nx, ny = (x - c) / R, (y - c) / (R * .94)
    d = np.sqrt(nx ** 2 + ny ** 2)
    light = np.clip(0.98 - 0.34 * (ny * 0.85 + nx * 0.35) - 0.20 * np.clip(d - 0.55, 0, 1) * 2, 0.42, 1.28)
    mean = t.mean(axis=(0, 1))
    t = (mean + (t - mean) * 0.75) * light[..., None]
    ball = Image.fromarray(np.clip(t, 0, 255).astype('uint8'))
    pic = Image.new('RGBA', (n, n))
    pic.paste(ball, (0, 0), mask)
    dr = ImageDraw.Draw(pic)
    # wet: a long bright lick along the top left, a dot after it; a soft light under the belly
    wet = Image.new('RGBA', (n, n)); w = ImageDraw.Draw(wet)
    q = R * 0.56
    a0 = 196 + rnd.uniform(-8, 14)
    w.arc((c - q, c - q * .92, c + q, c + q * .92), a0, a0 + 50, fill=(236, 224, 208, 200), width=int(n * 0.05))
    w.ellipse((c + q * math.cos(math.radians(a0 + 80)) - n * .02, c + q * .92 * math.sin(math.radians(a0 + 80)) - n * .017, c + q * math.cos(math.radians(a0 + 80)) + n * .02, c + q * .92 * math.sin(math.radians(a0 + 80)) + n * .017), fill=(236, 224, 208, 190))
    w.arc((c - R * .66, c - R * .62, c + R * .66, c + R * .62), 40, 100, fill=(214, 216, 208, 90), width=int(n * 0.022))
    pic.alpha_composite(wet.filter(ImageFilter.GaussianBlur(5)))
    dr.line(pts + pts[:2], fill=(46, 33, 25, 255), width=int(n * 0.030), joint='curve')
    out.alpha_composite(pic.resize((CELL, CELL), Image.LANCZOS), (i * CELL, 0))
s = min(472 / W, 138 / H)
p = cut.resize((round(W * s), round(H * s)), Image.LANCZOS)
out.alpha_composite(p, (CELL * 5 + (480 - p.width) // 2, CELL - 3 - p.height))
tile = paint.resize((CELL, CELL), Image.LANCZOS)
out.paste(tile, (CELL * 5 + 480, 0))
out.save('src/assets/w6/mud.webp', quality=90, method=6)
print(out.size, 'puddle', p.size)
