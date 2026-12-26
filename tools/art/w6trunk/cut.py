"""World 6's climbing trunk: World 5's painted great trunk (assets/props/w5-props.webp, trunkTall, 220 x 460), its flat top broken off jagged and its bark
toned to the gray wood of World 6's kit (each stage's hour of day is laid on it in the game), its roots going on into the earth. One picture, game px x 1.  python3 tools/art/w6trunk/cut.py   (writes src/assets/w6/trunk.webp)"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageChops
R = os.path.join(os.path.dirname(__file__), '..', '..', '..')
im = Image.open(os.path.join(R, 'src/assets/props/w5-props.webp')).convert('RGBA').crop((244, 0, 464, 460))
r, g, b, a = im.split()
# the tone: less orange, a little darker, cooler; the moss (greener than it is red) keeps its green
px = im.load()
for y in range(im.height):
    for x in range(im.width):
        p = px[x, y]
        if not p[3]: continue
        l = 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]
        if p[1] > p[0] * 1.02 and p[1] > p[2] * 1.15: px[x, y] = (int(p[0] * 0.62), int(p[1] * 0.68), int(p[2] * 0.6), p[3]); continue
        k = 0.84
        c = [l * k + v * (1 - k) for v in p[:3]]
        px[x, y] = (int(c[0] * 0.84), int(c[1] * 0.83), int(c[2] * 0.83), p[3])
# the top, broken: splinters of their own heights, the pale wood inside showing along the break
Z = 4
edge = [(40, 44), (50, 30), (55, 37), (62, 9), (69, 31), (75, 25), (82, 46), (90, 33), (97, 40), (106, 16), (113, 35), (121, 29), (127, 47), (136, 22), (143, 38), (150, 4), (157, 27), (163, 34), (170, 46)]
big = lambda pts: [(x * Z, y * Z) for x, y in pts]
gone = Image.new('L', (220 * Z, 460 * Z), 0); d = ImageDraw.Draw(gone)
d.polygon(big([(44, -5)] + [(44, 44)] + edge[1:-1] + [(168, 46), (168, -5)]), fill=255)
gone = gone.resize((220, 460), Image.LANCZOS)
im.putalpha(ImageChops.subtract(im.split()[3], gone))
over = Image.new('RGBA', (220 * Z, 460 * Z), (0, 0, 0, 0)); d = ImageDraw.Draw(over)
inner = [(x, y + 1) for x, y in edge[1:-1]]
d.polygon(big(inner + [(x, y + 9 + (x * 7) % 5) for x, y in reversed(inner)]), fill=(196, 178, 142, 255))
for x, y in inner[1:-1:2]: d.line(big([(x, y + 6), (x + 1, y + 26 + (x * 3) % 14)]), fill=(52, 42, 34, 200), width=int(1.4 * Z))
d.line(big(edge[1:-1]), fill=(28, 21, 17, 255), width=int(2.4 * Z), joint='curve')
over = over.resize((220, 460), Image.LANCZOS)
body = Image.open(os.path.join(R, 'src/assets/props/w5-props.webp')).convert('RGBA').crop((244, 0, 464, 460)).split()[3]
over.putalpha(ImageChops.multiply(over.split()[3], body.filter(ImageFilter.MaxFilter(3))))
im.alpha_composite(over)
# roots that go on down into the earth it stands on, thinning to nothing (the foot had only sat on it)
D = 64
full = Image.new('RGBA', (220, 460 + D), (0, 0, 0, 0))
low = Image.new('RGBA', (220 * Z, (460 + D) * Z), (0, 0, 0, 0)); d = ImageDraw.Draw(low)
def root(p0, p1, p2, w0, tone):
    L, Rr, M = [], [], []
    for i in range(25):
        u = i / 24; q = 1 - u
        x, y = [q * q * p0[k] + 2 * q * u * p1[k] + u * u * p2[k] for k in (0, 1)]
        dx, dy = [2 * q * (p1[k] - p0[k]) + 2 * u * (p2[k] - p1[k]) for k in (0, 1)]
        n = (dx * dx + dy * dy) ** 0.5 or 1; w = w0 * q ** 0.8 / 2 + 0.5
        L.append((x - dy / n * w, y + dx / n * w)); Rr.append((x + dy / n * w, y - dx / n * w)); M.append((x, y))
    d.line(big(L + Rr[::-1] + L[:1]), fill=(38, 26, 18, 255), width=int(3 * Z), joint='curve')
    d.polygon(big(L + Rr[::-1]), fill=tone)
    d.line(big([((a[0] + 2 * b[0]) / 3, (a[1] + 2 * b[1]) / 3) for a, b in zip(L, Rr)][3:15]), fill=tuple(min(255, c + 26) for c in tone[:3]) + (170,), width=int(1.6 * Z), joint='curve')
A, B = (82, 69, 59, 255), (73, 61, 52, 255)
# (the thin ones first, the thick over them: each leaves the flare it grows from and bends away, none straight down like a claw)
for r_ in [((66, 456), (40, 478), (18, 474), 9, B), ((160, 456), (184, 484), (206, 478), 9, B), ((100, 460), (112, 492), (88, 512), 10, B), ((136, 474), (166, 488), (172, 510), 8, B),
           ((58, 444), (62, 482), (34, 500), 17, A), ((128, 440), (124, 488), (146, 520), 20, A), ((178, 440), (172, 480), (198, 502), 15, A), ((92, 444), (86, 480), (66, 520), 15, A)]: root(*r_)
low = low.resize((220, 460 + D), Image.LANCZOS)
fade = Image.new('L', low.size, 255); f = ImageDraw.Draw(fade)
for y in range(474, 460 + D): f.line([(0, y), (220, y)], fill=int(255 * max(0, 1 - (y - 474) / (460 + D - 474)) ** 0.8))
low.putalpha(ImageChops.multiply(low.split()[3], fade))
full.alpha_composite(low); full.alpha_composite(im); im = full
im.save(os.path.join(R, 'src/assets/w6/trunk.webp'), quality=90, method=6)
print(im.size, os.path.getsize(os.path.join(R, 'src/assets/w6/trunk.webp')))
