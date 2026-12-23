# ENG-SPIREFOOT 2: each ring of the spire a face of its own (the lead, 12-22: "from second 14 to second 65 the wall is the same brick"). Three
# things a ring, set in the wall over his head, all from what the catalog has, no new painting: put together here, graded toward the tower's
# stone so they stay behind whatever he can touch, each with its shadow on the wall. 2x: a px here is half a world px.
#   python3 tools/art/spire/faces.py      -> src/assets/w4-49/faces.webp and src/game/spire/spireFacesData.ts (each one's place in it)
import json, re, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
A = 'src/assets/'; op = lambda f: Image.open(f).convert('RGBA')
P = json.load(open(A + 'w6to10/props/props.json'))['_atlas']['frames']; TS = open('src/game/dressNewData.ts').read()
def prop(k): f = P[k]; return op(A + 'w6to10/props/props.webp').crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))
def dress(k, w):
    x, y, a, b = map(int, re.search(r'"%s": \{\s*"x": (\d+),\s*"y": (\d+),\s*"w": (\d+),\s*"h": (\d+)' % k, TS).groups()); return op(f'{A}props/dressnew-w{w}.webp').crop((x, y, x + a, y + b))
def cut(f, x, y, w, h): return op(A + f).crop((x, y, x + w, y + h))
def fit(im, w=None, h=None):
    s = w / im.width if w else h / im.height; return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
def unwhite(im):                                                     # (the white left between a chain's links and a grate's bars)
    a = np.asarray(im).astype(float); white = a[..., :3].min(2) > 176; a[..., 3] *= ~np.asarray(Image.fromarray(white).filter(ImageFilter.MaxFilter(3))); return Image.fromarray(a.astype('uint8'), 'RGBA')
def grade(im, tint=(0.84, 0.95, 0.94), sat=0.8, lift=1.0):
    a = np.asarray(im).astype(float); g = a[..., :3].mean(2, keepdims=True); a[..., :3] = (g + (a[..., :3] - g) * sat) * np.array(tint) * lift; return Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
def new(w, h): return Image.new('RGBA', (w, h))
def poly(size, pts, soft=0):
    m = Image.new('L', (size[0] * 4, size[1] * 4)); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in pts], fill=255); m = m.resize(size, Image.LANCZOS); return m.filter(ImageFilter.GaussianBlur(soft)) if soft else m
def ink(im, pts, w=5, col=(18, 26, 28, 255), closed=True):
    b = Image.new('RGBA', (im.width * 4, im.height * 4)); ImageDraw.Draw(b).line([(x * 4, y * 4) for x, y in (pts + pts[:1] if closed else pts)], fill=col, width=w * 4, joint='curve'); im.alpha_composite(b.resize(im.size, Image.LANCZOS))
SKY = op(A + 'lairs/lair-sov-calm.webp').convert('RGB')
WALL = op('reference/art/spire49/spire-wall-8-courses.webp')
FEATHER = op(A + 'w4-42/feather.webp')
def rough(pts, seed, step=16, by=3.2):
    """a broken stone's edge: the outline with a point every `step` px, each a little off the line"""
    rnd = random.Random(seed); out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        n = max(1, round(np.hypot(x1 - x0, y1 - y0) / step)); out += [(x0 + (x1 - x0) * i / n + rnd.uniform(-by, by), y0 + (y1 - y0) * i / n + rnd.uniform(-by, by)) for i in range(n)]
    return out
def hole(w, h, pts, inside, thick=16, seed=1):
    """a hole broken in the wall: what is seen through it, the wall's own thickness at its left and its foot, its rough edge"""
    pts = rough(pts, seed); o = new(w, h); m = poly((w, h), pts); back = [(x + thick, y - thick * 0.8) for x, y in pts]; b = ImageChops.multiply(poly((w, h), back), m)
    st = grade(WALL.crop((250, 560, 250 + w, 560 + 80)).resize((w, h), Image.LANCZOS), (0.66, 0.74, 0.74), 0.6); o.paste(st, (0, 0), m); o.paste(inside, (0, 0), b)
    e = np.asarray(b).astype(int); line = Image.fromarray((np.asarray(b.filter(ImageFilter.MaxFilter(5))).astype(int) - np.asarray(b.filter(ImageFilter.MinFilter(3))).astype(int)).clip(0, 255).astype('uint8'))
    o.paste((16, 24, 28, 255), (0, 0), ImageChops.multiply(line, m)); ink(o, pts, 6); return o
def dark(w, h):
    y = np.linspace(0, 1, h)[:, None, None]; x = np.abs(np.linspace(-1, 1, w))[None, :, None]; c = np.array([16, 24, 28]) * (1 - y) + np.array([34, 50, 54]) * y; return Image.fromarray(np.broadcast_to(c * (1 - 0.25 * x), (h, w, 3)).astype('uint8'))
def sky(w, h, x, y, s): return SKY.crop((x, y, x + round(w * s), y + round(h * s))).resize((w, h), Image.LANCZOS)
_d = op(A + 'w4-49/door-dead.webp'); _m = Image.new('L', (_d.width * 4, _d.height * 4)); _q = ImageDraw.Draw(_m)
for s in (((82, 198), (90, 181), (104, 173), (116, 178), (114, 192), (97, 205)), ((64, 229), (67, 215), (85, 204), (111, 197), (123, 205), (116, 222), (95, 233), (72, 239)), ((42, 202), (60, 203), (76, 214), (64, 233), (52, 226)), ((37, 234), (47, 226), (63, 232), (56, 241), (40, 241)), ((87, 239), (100, 227), (122, 226), (126, 237), (111, 248), (92, 247))): _q.polygon([(x * 4, y * 4) for x, y in s], fill=255)
_d.putalpha(ImageChops.multiply(_d.getchannel('A'), _m.resize(_d.size, Image.LANCZOS))); RUBBLE = _d.crop(_d.getbbox())
KNUCKLE = op(A + 'w3-35/moss-curtain.webp').crop((0, 0, 134, 74)); _k = np.asarray(KNUCKLE).copy().astype(float); _k[..., 3] *= np.clip((74 - np.arange(74)[:, None]) / 16, 0, 1); KNUCKLE = Image.fromarray(_k.astype('uint8'), 'RGBA')
def hung(o, spots):                                                    # (a hanging thing grows out of a mossy stone in the wall, never out of nothing)
    c = new(o.width, o.height + 26); c.alpha_composite(o, (0, 26))
    for x, w in spots: k = fit(KNUCKLE, w=w); c.alpha_composite(k, (max(0, min(c.width - k.width, x - w // 2)), 0))
    return c
F = {}
BEAM5, BEAM17 = prop('w7-beam-5').crop((6, 21, 414, 92)), prop('w7-beam-17').crop((6, 20, 414, 90))   # (a carved band without its mossy top: that read as a ledge)
def band(o, im, x, y): o.alpha_composite(im, (x, y)); ink(o, [(x + 1, y + 1), (x + im.width - 2, y + 1), (x + im.width - 2, y + im.height - 2), (x + 1, y + im.height - 2)], 5); return o
# 0 THE JUNGLE HAS HOLD OF IT
F['mossCurtain'] = grade(fit(cut('props/w3-props.webp', 640, 0, 471, 440), w=270), (0.92, 1.0, 0.9), 0.95)
o = new(250, 270); r = fit(op(A + 'w1-1111c/HF1-P-10-d.png'), h=262); o.alpha_composite(r, ((250 - r.width) // 2, 4)); F['rootCurtain'] = grade(o, (0.74, 0.86, 0.72), 0.75, 1.15)
o = new(260, 270); m = fit(op(A + 'w3-35/moss-curtain.webp'), h=262); o.alpha_composite(m, (20, 4)); o.alpha_composite(fit(m, h=200), (142, 10)); f = fit(cut('props/w3-props.webp', 0, 1749, 380, 235), w=190); o.alpha_composite(f, (52, 0)); F['fernFall'] = grade(o, (0.95, 1.0, 0.8), 0.9)
# 1 WHAT FLOWERS ON IT
o = new(230, 276); b = dress('w4BellHang', 4)
for x, h in ((0, 230), (68, 272), (146, 200)): o.alpha_composite(fit(b, h=h), (x, 0))
F['bellFlowers'] = grade(hung(o, ((40, 84), (112, 96), (180, 78))), (0.95, 0.98, 0.95), 0.9)
o = new(230, 272); l = dress('w4LeafHang', 4); o.alpha_composite(fit(l, h=268), (0, 0)); o.alpha_composite(fit(l, h=200).transpose(Image.FLIP_LEFT_RIGHT), (126, 0)); F['bigLeaves'] = grade(hung(o, ((62, 104), (170, 88))), (0.9, 0.98, 0.86), 0.85)
o = new(300, 230); f = cut('props/w3-props.webp', 0, 1749, 380, 235)
for x, y, w, fl in ((0, 70, 170, 0), (130, 60, 170, 1), (52, 0, 200, 0)): i = fit(f, w=w); o.alpha_composite(i.transpose(Image.FLIP_LEFT_RIGHT) if fl else i, (x, y))
b1 = fit(dress('w4BellOne', 4), h=150); o.alpha_composite(b1, (112, 78)); F['fernBank'] = grade(o, (0.95, 1.0, 0.84), 0.92)
# 2 IT IS COMING DOWN
W, H = 300, 250; pts = [(22, 96), (60, 88), (64, 30), (150, 14), (226, 26), (230, 78), (284, 88), (280, 168), (236, 176), (240, 226), (120, 238), (62, 228), (58, 170), (16, 160)]
o = hole(W, H, pts, dark(W, H), 18); o.alpha_composite(fit(RUBBLE, w=166), (74, 104)); F['gapDark'] = grade(o)
W, H = 250, 260; pts = [(30, 40), (112, 16), (206, 34), (212, 104), (236, 112), (230, 186), (176, 196), (170, 240), (76, 246), (70, 190), (18, 182), (24, 108)]
F['gapSky'] = hole(W, H, pts, sky(W, H, 1180, 60, 1.3), 20, 5); F['gapSky'].alpha_composite(fit(RUBBLE, w=104), (74, 178))
o = new(320, 200); b = new(300, 60); band(b, fit(BEAM5, w=300).crop((0, 0, 300, 52)), 0, 4); l, r = b.crop((0, 0, 168, b.height)), b.crop((168, 0, 300, b.height)); o.alpha_composite(l.rotate(-5, expand=True, resample=Image.BICUBIC), (4, 18)); o.alpha_composite(r.rotate(-24, expand=True, resample=Image.BICUBIC), (176, 60)); F['friezeFallen'] = grade(o, (0.9, 0.98, 0.95), 0.9, 1.12)
# 3 SOMEBODY CARVED IT, FOR SOMEBODY LIKE HIM
t = dress('w7Tablet', 7); m = Image.new('L', t.size); ImageDraw.Draw(m).polygon([(t.width * x, t.height * y) for x, y in ((0.40, 0), (0.78, 0), (0.93, 0.14), (0.80, 0.86), (0.72, 0.96), (0.24, 0.96), (0.28, 0.6))], fill=255); t.putalpha(ImageChops.multiply(t.getchannel('A'), m)); t = t.crop(t.getbbox())
F['slothStone'] = grade(fit(t, h=268), (0.9, 0.98, 0.96), 0.8)
o = new(310, 200); i5 = fit(BEAM5, w=300); band(o, i5.resize((300, 78)), 5, 6); band(o, fit(BEAM17, w=300).resize((300, 78)), 5, 100); F['frieze'] = grade(o, (0.88, 0.99, 0.95), 0.9, 1.15)
g = op(A + 'w7slide/chute-wall-glyph.webp'); o = new(300, 250)
for i, sx in enumerate((311, 823, 311)):
    c = fit(g.crop((sx, 296, sx + 200, 634)), w=94); c = c.transpose(Image.FLIP_TOP_BOTTOM) if i == 2 else c; x = 2 + i * 101; y = 10 + 14 * (i % 2); o.alpha_composite(grade(c, (0.92, 1.12, 1.08), 0.75, 1.08), (x, y)); ink(o, [(x + 1, y + 1), (x + 92, y + 1), (x + 92, y + c.height - 2), (x + 1, y + c.height - 2)], 5)
F['glyphs'] = o
# 4 THE WIND HAS IT
b = dress('w7Banner', 7).crop((0, 62, 239, 412)); F['bannerPale'] = grade(fit(b, h=270), (0.86, 0.9, 0.86), 0.85)
b = cut('w6to10/props-made/w10alt.webp', 0, 0, 207, 429); a = np.asarray(b).astype(float); g2 = a[..., :3].max(2, keepdims=True); red = np.clip((a[..., :1] - a[..., 1:2]) / 60, 0, 1); a[..., :3] = a[..., :3] * (1 - red) + g2 * np.array([0.62, 0.62, 0.95]) * red
o = new(210, 276); b = fit(Image.fromarray(a.astype('uint8'), 'RGBA'), h=276); o.alpha_composite(b.rotate(7, expand=False, resample=Image.BICUBIC), ((210 - b.width) // 2, 0)); F['bannerTorn'] = grade(o, (0.95, 0.97, 1.0), 0.85, 1.1)
F['bells'] = grade(hung(fit(dress('w7BellVine', 7).crop((0, 24, 229, 504)), h=258), ((92, 110),)), (0.9, 0.96, 0.92), 0.85)
# 5 HER KEEP: barred, chained, the light behind
def window(w, inside, bars):
    s = w / 160; q = fit(cut('w4-49/door-open.webp', 0, 34, 160, 164), w=w); o = new(w, q.height + round(30 * s)); m = Image.new('L', q.size); d = ImageDraw.Draw(m); i = round(33 * s); r = w // 2 - i; cy = round(32 * s) + r
    d.ellipse([i, cy - r, w - i, cy + r], fill=255); d.rectangle([i, cy, w - i, q.height], fill=255); q.paste(inside.resize(q.size), (0, 0), m); o.alpha_composite(q)
    if bars:
        g = unwhite(prop('w10-grate-5')).crop((14, 14, 406, 120)); g = fit(g, h=round(84 * s)).crop((0, 0, w - 2 * i, round(84 * s))); z = new(*q.size)
        for k in range(3): z.alpha_composite(g, (i, max(0, round(20 * s)) + k * g.height)) if round(20 * s) + (k + 1) * g.height <= q.height else z.alpha_composite(g.crop((0, 0, g.width, max(1, q.height - round(20 * s) - k * g.height))), (i, round(20 * s) + k * g.height)) if round(20 * s) + k * g.height < q.height else None
        z.putalpha(ImageChops.multiply(z.getchannel('A'), m)); o.alpha_composite(z)
    b = Image.new('RGBA', (w * 4, o.height * 4)); ImageDraw.Draw(b).arc([(i - 2) * 4, (cy - r - 2) * 4, (w - i + 2) * 4, (cy + r + 2) * 4], 180, 360, fill=(16, 24, 28, 255), width=14); ImageDraw.Draw(b).line([((i - 1) * 4, cy * 4), ((i - 1) * 4, q.height * 4)], fill=(16, 24, 28, 255), width=14); ImageDraw.Draw(b).line([((w - i + 1) * 4, cy * 4), ((w - i + 1) * 4, q.height * 4)], fill=(16, 24, 28, 255), width=14); o.alpha_composite(b.resize(o.size, Image.LANCZOS))
    band(o, BEAM17.resize((w, round(28 * s)), Image.LANCZOS), 0, q.height - round(4 * s)); return o
F['windowBarred'] = grade(window(206, sky(160, 176, 900, 180, 1.0), True), (0.95, 0.98, 0.95), 0.95)
o = new(262, 190); a1 = window(124, sky(160, 176, 1500, 120, 1.2), False); o.alpha_composite(a1, (2, 14)); o.alpha_composite(a1.transpose(Image.FLIP_LEFT_RIGHT), (134, 14)); F['windowTwin'] = grade(o, (0.95, 0.98, 0.95), 0.95)
o = new(150, 276); c = fit(unwhite(prop('w10-chain-17')), h=262); o.alpha_composite(c, (20, 14)); q = Image.new('RGBA', (600, 1104)); d = ImageDraw.Draw(q); x = 20 + c.width // 2; d.rounded_rectangle([(x - 34) * 4, 8, (x + 34) * 4, 44 * 4], 30, fill=(46, 50, 56, 255), outline=(12, 16, 20, 255), width=18)
for bx in (-24, 24): d.ellipse([(x + bx - 5) * 4, 16 * 4, (x + bx + 5) * 4, 26 * 4], fill=(108, 114, 120, 255), outline=(12, 16, 20, 255), width=8)
o.alpha_composite(q.resize(o.size, Image.LANCZOS)); F['chainRing'] = grade(o, (0.9, 1.0, 1.05), 0.6, 1.5)
# 6 HERS
o = new(300, 260); d = Image.new('RGBA', (1200, 1040)); q = ImageDraw.Draw(d)
for i, (x, y0, y1) in enumerate(((60, 40, 200), (118, 12, 236), (178, 8, 246), (236, 34, 206))):
    L = [(x + 26 - 40 * t + 8 * np.sin(t * 5 + i), y0 + (y1 - y0) * t) for t in np.linspace(0, 1, 14)]; wd = [12 * np.sin(np.pi * min(1, t * 1.02)) ** 0.6 + 1 for t in np.linspace(0, 1, 14)]
    for k, col in ((1.55, (150, 180, 176, 235)), (1.0, (20, 30, 34, 255))):
        l = [(px - w * k * 0.62 + (3 if k == 1 else 0), py) for (px, py), w in zip(L, wd)]; r = [(px + w * k * 0.62 + (3 if k == 1 else 0), py) for (px, py), w in zip(L, wd)]; q.polygon([(a * 4, b * 4) for a, b in l + r[::-1]], fill=col)
o.alpha_composite(d.resize((300, 260), Image.LANCZOS)); F['claws'] = o
W, H = 300, 250; pts = [(30, 120), (52, 50), (120, 18), (196, 20), (256, 60), (276, 128), (262, 196), (200, 226), (96, 228), (44, 190)]
o = hole(W, H, pts, dark(W, H), 14, 9); nest = op('reference/art/spire49/her-ledge-as-painted.webp').crop((28, 44, 312, 222)); mk = Image.new('L', nest.size); ImageDraw.Draw(mk).polygon([(8, 92), (40, 66), (84, 74), (96, 30), (132, 8), (160, 34), (196, 40), (236, 0), (246, 4), (236, 66), (284, 76), (284, 150), (230, 172), (60, 174), (8, 150)], fill=255); nest.putalpha(ImageChops.multiply(nest.getchannel('A'), mk)); nest = fit(nest, w=232); o.alpha_composite(nest, (36, 62)); o.alpha_composite(fit(cut('props/w3-props.webp', 628, 2182, 220, 95), w=110), (150, 186)); F['nestHole'] = grade(o, (0.95, 0.98, 0.95), 0.95)
o = new(290, 270)
for ang, h, (x, y) in ((68, 230, (12, 20)), (100, 262, (84, 0)), (128, 220, (120, 34)), (84, 190, (62, 60))):
    f = fit(FEATHER, w=h).rotate(ang, expand=True, resample=Image.BICUBIC); o.alpha_composite(f, (x, min(y, 270 - f.height) if f.height <= 270 else 0))
o.alpha_composite(fit(cut('props/w3-props.webp', 628, 2182, 220, 95), w=130), (72, 212)); F['featherFan'] = grade(o, (0.95, 0.97, 1.0), 0.95)
# the sheet: each with its shadow on the wall (to the right and down: the light is from the upper left), packed in rows
PAD = 14; fr = {}; X = Y = row = 0; items = []
for k, im in F.items():
    im = im.crop(im.getbbox()); c = new(im.width + PAD, im.height + PAD); sh = new(*c.size); sh.paste((6, 12, 16, 150), (8, 9), im.getchannel('A')); c.alpha_composite(sh.filter(ImageFilter.GaussianBlur(4))); c.alpha_composite(im); items.append((k, c))
SW = 1500
for k, c in items:
    if X + c.width > SW: X = 0; Y += row + 4; row = 0
    fr[k] = [X, Y, c.width, c.height]; X += c.width + 4; row = max(row, c.height)
sheet = new(SW, Y + row)
for k, c in items: sheet.alpha_composite(c, tuple(fr[k][:2]))
sheet.save(A + 'w4-49/faces.webp', quality=88, method=6); print(sheet.size, len(fr))
open('src/game/spire/spireFacesData.ts', 'w').write('/** generated by tools/art/spire/faces.py: each thing in the wall, its place in w4-49/faces.webp (x, y, w, h: px, 2 a world px); never hand-edit */\nexport const FACES = {\n' + ''.join(f'  {k}: [{", ".join(map(str, v))}],\n' for k, v in fr.items()) + '} as const satisfies Record<string, readonly [number, number, number, number]>;\n')
