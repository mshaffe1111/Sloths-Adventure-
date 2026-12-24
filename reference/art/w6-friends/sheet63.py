"""6-3's sheet with the painted friends in it: python3 sheet63.py <the old neighbours.webp> <neighboursAtlasData.ts> <dir of pictures> <out.webp>. Same names, same rects: the sheet alone is swapped"""
import re, sys, os, numpy as np
from PIL import Image, ImageDraw
old, data, D, out = sys.argv[1:]; A = Image.open(old).convert('RGBA'); n = []
R = {m[0]: tuple(map(int, m[1:])) for m in re.findall(r"'([\w-]+)': \{x: (\d+), y: (\d+), w: (\d+), h: (\d+)", open(data).read())}
H = Image.open(os.path.dirname(os.path.abspath(__file__)) + '/../../../src/assets/props/w2-props.webp').convert('RGBA').crop((1099, 2170, 1341, 2592))
def heron():
    """his body on two legs that go on down into the water; no neck (neighboursArt.ts bends it)"""
    k = 4; W, HH = 104 * k, 200 * k; im = Image.new('RGBA', (W, HH)); d = ImageDraw.Draw(im); s = .66 * k; P = lambda x, y: ((x - 70) * s, (y - 128) * s)
    im = Image.open(f'{D}/heron-legs.png').convert('RGBA').resize((W, HH), Image.LANCZOS)  # (heronroot.py: down to his toes)
    m = Image.new('L', (242 * 4, 422 * 4)); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in [(78, 158), (92, 140), (112, 138), (132, 138), (240, 200), (240, 300), (190, 300), (164, 261), (150, 264), (120, 262), (92, 226)]], fill=255); b = H.resize((242 * 4, 422 * 4), Image.LANCZOS); b.putalpha(Image.fromarray((np.asarray(b.split()[3]).astype(int) * np.asarray(m) // 255).astype(np.uint8)))
    z = .66; b = b.resize((round(242 * s), round(422 * s)), Image.LANCZOS); im.alpha_composite(b.crop((round(70 * s), round(128 * s), b.width, b.height)).crop((0, 0, min(W, b.width - round(70 * s)), min(HH, b.height - round(128 * s)))), (0, 0)); return im.resize((208, 400), Image.LANCZOS)
heron().save(f'{D}/heron-body.png')
for k, (x, y, w, h) in R.items():
    f = f'{D}/{k}.png'
    if not os.path.exists(f): continue
    i = Image.open(f).convert('RGBA'); assert i.size == (w, h), (k, i.size, (w, h)); A.paste(i, (x, y)); n.append(k)
i = Image.open(f'{D}/heron-neck.png'); A.paste(i, (1736, 0)); n.append('heron-neck at 1736, 0, 304 x 72 (new)')
i = Image.open(f'{D}/heron-root.png').convert('RGBA'); assert i.size == (240, 360); A.paste(Image.new('RGBA', i.size), (1736, 84)); A.paste(i, (1736, 84)); n.append('heron-root at 1736, 84, 240 x 360 (new)')
A.save(out, quality=90, method=6, alpha_quality=95); print(len(n), 'swapped:', *n, os.path.getsize(old) // 1024, '->', os.path.getsize(out) // 1024, 'KB')
