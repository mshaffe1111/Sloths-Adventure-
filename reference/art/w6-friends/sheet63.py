"""6-3's sheet with the painted friends in it: python3 sheet63.py <the old neighbours.webp> <neighboursAtlasData.ts> <dir of pictures> <out.webp>. Same names, same rects: the sheet alone is swapped"""
import re, sys, os, numpy as np
from PIL import Image, ImageDraw
old, data, D, out = sys.argv[1:]; A = Image.open(old).convert('RGBA'); n = []
R = {m[0]: tuple(map(int, m[1:])) for m in re.findall(r"'([\w-]+)': \{x: (\d+), y: (\d+), w: (\d+), h: (\d+)", open(data).read())}
H = Image.open(os.path.dirname(os.path.abspath(__file__)) + '/../../../src/assets/props/w2-props.webp').convert('RGBA').crop((1099, 2170, 1341, 2592))
def heron():
    """his body on two legs that go on down into the water; no neck (neighboursArt.ts bends it)"""
    k = 4; W, HH = 104 * k, 200 * k; im = Image.new('RGBA', (W, HH)); d = ImageDraw.Draw(im); s = .66 * k; P = lambda x, y: ((x - 70) * s, (y - 128) * s)
    for dx, dim in ((17, .8), (0, 1.)):
        q = [P(151 + dx, 250), P(160 + dx, 305), P(148 + dx, 372), P(144 + dx, 440)]
        for col, w in (((30, 25, 22, 255), 7.6), (tuple(int(c * dim) for c in (206, 178, 110)) + (255,), 4.2)):
            d.line(q, fill=col, width=round(w * s), joint='curve'); r = (w * .5 + 2.4) * s; x, y = q[1]; d.ellipse((x - r * .95, y - r * 1.35, x + r * .95, y + r * 1.35), fill=col)
        d.line([(x - .9 * s, y) for x, y in q[1:]], fill=tuple(int(c * dim) for c in (232, 208, 146)) + (255,), width=round(1.1 * s))
    m = Image.new('L', (242 * 4, 422 * 4)); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in [(78, 158), (92, 140), (112, 138), (132, 138), (240, 200), (240, 300), (190, 300), (164, 261), (150, 264), (120, 262), (92, 226)]], fill=255); b = H.resize((242 * 4, 422 * 4), Image.LANCZOS); b.putalpha(Image.fromarray((np.asarray(b.split()[3]).astype(int) * np.asarray(m) // 255).astype(np.uint8)))
    z = .66; b = b.resize((round(242 * s), round(422 * s)), Image.LANCZOS); im.alpha_composite(b.crop((round(70 * s), round(128 * s), b.width, b.height)).crop((0, 0, min(W, b.width - round(70 * s)), min(HH, b.height - round(128 * s)))), (0, 0)); return im.resize((208, 400), Image.LANCZOS)
heron().save(f'{D}/heron-body.png')
for k, (x, y, w, h) in R.items():
    f = f'{D}/{k}.png'
    if not os.path.exists(f): continue
    i = Image.open(f).convert('RGBA'); assert i.size == (w, h), (k, i.size, (w, h)); A.paste(i, (x, y)); n.append(k)
i = Image.open(f'{D}/heron-neck.png'); assert not np.asarray(A.crop((1732, 0, 2044, 76)))[..., 3].any(); A.paste(i, (1736, 0)); n.append('heron-neck at 1736, 0, 304 x 72 (new)')
A.save(out, quality=90, method=6, alpha_quality=95); print(len(n), 'swapped:', *n, os.path.getsize(old) // 1024, '->', os.path.getsize(out) // 1024, 'KB')
