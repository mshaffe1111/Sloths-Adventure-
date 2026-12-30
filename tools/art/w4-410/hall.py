"""4-10 anew (ENG-W5G): the top of her spire, out of what World 4 owns, $0: the far stacks and the cloud sea of the old lair (cooled down: he is orange, she is dark), 4-9's stones, 4-6's wind, the bamboo chimes.
python3 tools/art/w4-410/hall.py   -> src/assets/w4-410/hall.webp + src/game/whosHigherHall.ts"""
import os
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..')); A = R + '/src/assets/'
load = lambda n: Image.open(A + n + '.webp').convert('RGBA')
# the sky: no wood, no bridge, and not her other nest: that spire stays out of the picture on the right
p = Image.open(R + '/reference/art/w4-eagle/src/lair-sov-calm.webp').convert('RGB').crop((560, 0, 1330, 628)); p = p.resize((1000, 816), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.1))
cool = ImageOps.colorize(ImageEnhance.Contrast(p.convert('L')).enhance(1.08), (72, 78, 128), (244, 240, 246), (156, 162, 204), 0, 235, 120); sky = Image.blend(cool, p, 0.2)
haze = Image.new('L', (1, 816)); [haze.putpixel((0, y), int(150 * max(0, (y - 420) / 396) ** 1.3)) for y in range(816)]; sky.paste(Image.new('RGB', sky.size, (214, 216, 234)), (0, 0), haze.resize(sky.size)); sky = sky.convert('RGBA')
def fades(m, x, top=0, foot=0):
    w, h = m.size; a = Image.new('L', (w, 1)); [a.putpixel((i, 0), int(255 * min(1, i / (w * x), (w - 1 - i) / (w * x)) ** 1.5)) for i in range(w)]; o = m.copy(); g = a.resize(m.size)
    if top: b = Image.new('L', (1, h)); [b.putpixel((0, i), int(255 * min(1, i / (h * top)) ** 1.5)) for i in range(h)]; g = ImageChops.multiply(g, b.resize(m.size))
    if foot: b = Image.new('L', (1, h)); [b.putpixel((0, i), int(255 * min(1, (h - 1 - i) / (h * foot)) ** 1.3)) for i in range(h)]; g = ImageChops.multiply(g, b.resize(m.size))
    o.putalpha(ImageChops.multiply(m.getchannel('A'), g)); return o
def clean(m):
    """4-6's tile has a gray smear along its foot: at the seam it showed, again and again"""
    m = m.copy(); q = m.load()
    for y in range(m.height):
        if 90 < y < 660: continue
        for x in range(m.width):
            r, g, b, a = q[x, y]
            if a and max(r, g, b) < 216 and g - r < 26: q[x, y] = (200, 236, 228, 0 if max(r, g, b) < 178 else a // 2)
    return m
wall = load('w4-49/spire-wall').resize((359, 720), Image.LANCZOS); shade = Image.new('RGB', wall.size, (150, 158, 196)); dark = ImageChops.multiply(wall.convert('RGB'), shade).convert('RGBA')
PROPS = load('props/w4-props'); LEDGE = load('w4-49/her-ledge')
def slab():
    """her ledge's last two stones, with the first one's own round end and a line about it (cut at the joint it had a bare straight edge, ART-W6 12-30)"""
    m = LEDGE.crop((704, 130, 1077, 390)); e = [(47, 72), (39, 73), (31, 75.5), (23, 80), (14, 86), (8.5, 91), (6.5, 95), (6.5, 128), (8, 132), (12, 135), (21, 137), (40, 139.5)]; k = Image.new('L', (m.width * 4, m.height * 4), 0); ImageDraw.Draw(k).polygon([(x * 4, y * 4) for x, y in e + [(60, 260), (373, 260), (373, 0), (60, 0), (60, 72)]], fill=255); m.putalpha(ImageChops.multiply(m.getchannel('A'), k.resize(m.size, Image.LANCZOS)))
    k = Image.new('RGBA', (m.width * 4, m.height * 4), (34, 24, 26, 0)); ImageDraw.Draw(k).line([(x * 4, y * 4) for x, y in e], fill=(34, 24, 26, 255), width=9, joint='curve'); m.alpha_composite(k.resize(m.size, Image.LANCZOS)); return tidy(m)
def tidy(m): b = m.getbbox(); return m.crop(b)
PIECES = [('sky', sky), ('wall', dark), ('lip', load('w4-49/ledge-lip-mid')), ('slab', slab()), ('wake', fades(clean(load('w4-46/wake-tile')), 0.2)), ('crown', fades(load('w4-46/wake-crown'), 0.2, 0.5, 0.3)), ('still', tidy(PROPS.crop((1285, 0, 1429, 206)))), ('swing', tidy(PROPS.crop((1433, 0, 1578, 204))))]
if __name__ == '__main__':
    W = 1412; x = y = row = 0; at = {}
    for n, m in PIECES:
        if x + m.width > W: x, y, row = 0, y + row + 4, 0
        at[n] = (x, y, m); x += m.width + 4; row = max(row, m.height)
    o = Image.new('RGBA', (W, y + row), (0, 0, 0, 0)); [o.paste(m, (x, y)) for x, y, m in at.values()]; f = A + 'w4-410/hall.webp'; o.save(f, quality=86, method=6); print(o.size, os.path.getsize(f))
    rows = ',\n'.join(f"  {n}: {{ x: {x}, y: {y}, w: {m.width}, h: {m.height} }}" for n, (x, y, m) in at.items())
    open(R + '/src/game/whosHigherHall.ts', 'w').write(f"/** made by tools/art/w4-410/hall.py: the top of her spire, piece by piece (px of the sheet) */\nexport const HALL = {{\n{rows},\n}} as const;\n");
