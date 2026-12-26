"""8-2 "Night Blooms": the tree with its flower, painted from what we own (DIRECT-65, 12-25), awake and asleep, upright and sideways. $0, nothing made.
  python3 still.py <repo> <row.json: level82Layout's row> <folder with ART-W6's asleep.webp and swims-1.webp: dd09d9a39, reference/art/w8-tapir/cut> <out dir>"""
import json, math, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps
repo, rowf, him, out = sys.argv[1:5]; A = repo + '/src/assets/'; R = json.load(open(rowf)); K = 1.2
op = lambda p: Image.open(p if p[0] == '/' else A + p).convert('RGBA')
kit = op('kits/w8.webp'); u = kit.width / 1000; cut = lambda *b: kit.crop([int(v * u) for v in b])
LOG, MOSS, WOOD = cut(414, 298, 698, 398), cut(0, 303, 273, 422), op('ground/w8.webp').crop((0, 0, 2048, 2048))
TREE = cut(97, 0, 226, 205) # the straight part of World 8's great trunk, with its painted sides
def seam(a, b, y, o, n=110):
    """b laid under a at y, the joint melted over n px"""
    m = Image.new('L', (1, b.height), 255); [m.putpixel((0, q), int(255 * q / n)) for q in range(min(n, b.height)) if o]; c = b.copy(); c.putalpha(ImageChops.multiply(b.getchannel('A'), m.resize(b.size))); lay(a, c, 0, y)
def column(w, h, off):
    """the great trunk, w wide, as high as you like: turned upside down every other time, so that it meets itself"""
    t = TREE.resize((w, int(TREE.height * w / TREE.width)), Image.LANCZOS); o = Image.new('RGBA', (w, h)); st = t.height - 70; n = off // st; y = -(off % st)
    while y < h: seam(o, ImageOps.flip(t) if n % 2 else t, y, y > -(off % st), 70); y += st; n += 1
    return o
def wall(w, h, off):
    """the wood of an old giant: four pieces of it, their joints melted both ways"""
    q = [WOOD.crop((a, b, a + 1024, b + 1024)).resize((620, 620), Image.LANCZOS) for a, b in ((0, 0), (1024, 0), (0, 1024), (1024, 1024))]; o = Image.new('RGBA', (w, h)); st = 510; n = off // st; y = -(off % st); y0 = y
    while y < h:
        row = Image.new('RGBA', (w, 620)); x = 0; k = n
        while x < w: row.paste(q[k % 4], (x, 0)); x += 620; k += 3
        seam(o, row, y, y > y0); y += st; n += 1
    return o
FL = op('w5moon/moonflower.webp'); OPEN, BUD = FL.crop((0, 0, 870, 760)), FL.crop((880, 0, 1200, 952)); [OPEN.paste((0, 0, 0, 0), q) for q in ((0, 686, 408, 760), (490, 686, 870, 760))] # (without its two leaves)
J = op('hero/journal-poses.webp'); cell = lambda n, foot=200: J.crop((n % 3 * 200, n // 3 * 200, n % 3 * 200 + 200, n // 3 * 200 + foot))
def lum(im, f): r, g, b, a = im.split(); return Image.merge('RGBA', (*[c.point(lambda q, m=m: max(0, min(255, int(q * m)))) for c, m in zip((r, g, b), f)], a))
def ramp(im, dark, light, lo=0, hi=255):
    """its light and shade in two colours: the same wood, another hour"""
    g = im.convert('L').point(lambda q: max(0, min(255, int((q - lo) * 255 / (hi - lo))))); o = ImageOps.colorize(g, dark, light).convert('RGBA'); o.putalpha(im.getchannel('A')); return o
def fade(im, k): im = im.copy(); im.putalpha(im.getchannel('A').point(lambda q: int(q * k))); return im
def lay(im, s, x, y):
    x, y = int(x), int(y); b = (max(0, -x), max(0, -y), min(s.width, im.width - x), min(s.height, im.height - y))
    if b[2] > b[0] and b[3] > b[1]: im.alpha_composite(s.crop(b), (max(0, x), max(0, y)))
def glow(im, x, y, r, col, a):
    g = Image.new('L', (int(4 * r),) * 2); ImageDraw.Draw(g).ellipse([r, r, 3 * r, 3 * r], fill=a); g = g.filter(ImageFilter.GaussianBlur(r * .55)); s = Image.new('RGBA', g.size, col + (0,)); s.putalpha(g); lay(im, s, x - 2 * r, y - 2 * r)
# World 8's own bank of cloud (backdrops/w8-sky), cut along its painted outline; it runs on from its right end to its left
TOP = [(0, 252), (20, 228), (45, 208), (90, 196), (130, 200), (158, 220), (170, 196), (190, 180), (212, 172), (232, 176), (300, 165), (340, 162), (365, 178), (400, 170), (440, 152), (462, 150), (487, 176), (560, 180), (620, 180), (700, 165), (780, 155), (812, 160), (830, 135), (870, 118), (920, 118), (960, 135), (985, 165), (996, 213), (1030, 214), (1065, 235), (1095, 280), (1112, 310), (1160, 325), (1230, 344), (1259, 310), (1304, 295), (1354, 312), (1384, 290), (1399, 240), (1439, 205), (1484, 200), (1529, 212), (1564, 240), (1609, 280), (1634, 315), (1699, 330), (1759, 350), (1839, 352), (1899, 350), (1950, 335), (1990, 320), (2012, 290), (2030, 240), (2054, 170), (2088, 122), (2124, 130), (2147, 165), (2152, 205), (2189, 195), (2224, 210), (2254, 245), (2269, 288), (2319, 300), (2364, 340), (2419, 350), (2484, 366), (2519, 345), (2569, 312), (2609, 302), (2624, 265), (2639, 252)]
sky = op('backdrops/w8-sky.webp').crop((0, 140, 2639, 490)); mask = Image.new('L', (sky.width * 2, sky.height * 2)); pts = []
for n in range(len(TOP) - 1): # (a soft line through the points)
    a, b, c, d = TOP[max(0, n - 1)], TOP[n], TOP[n + 1], TOP[min(len(TOP) - 1, n + 2)]
    for t in (0, .25, .5, .75): pts.append(tuple(2 * .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
ImageDraw.Draw(mask).polygon([(0, 2 * sky.height)] + pts + [(2 * sky.width, 504), (2 * sky.width, 2 * sky.height)], fill=255); CLOUD = sky.copy(); CLOUD.putalpha(mask.resize(sky.size, Image.LANCZOS))
def clouds(im, y, k, far, near, x0, flip=False):
    """one bank of it, k times its size, from its own x0 on: `near` where its light falls, `far` in its folds; its painted outline stays"""
    c = ramp(CLOUD, tuple(int(v * .72) for v in far), near, 20, 104); body = Image.new('RGBA', CLOUD.size, near + (0,)); m = Image.new('L', (1, CLOUD.height)); [m.putpixel((0, q), int(150 * min(1, q / 210))) for q in range(CLOUD.height)]
    body.putalpha(ImageChops.multiply(m.resize(CLOUD.size), CLOUD.getchannel('A'))); c = Image.alpha_composite(c, body); c = ImageOps.mirror(c) if flip else c; c = c.resize((int(c.width * k), int(c.height * k)), Image.LANCZOS); x = -int(x0 * k) % c.width - c.width
    while x < im.width: lay(im, c, x, y); x += c.width - 1
    e = im.getpixel((im.width // 3, min(im.height - 1, int(y + c.height - 8)))); b = Image.new('RGBA', (im.width, max(1, int(im.height - y - c.height + 60)))); d = ImageDraw.Draw(b); [d.line([(0, q), (b.width, q)], fill=near + (min(255, int(q * 5)),)) for q in range(b.height)]; lay(im, b, 0, y + c.height - 60)
def star(im, x, y, r, a):
    s = Image.new('L', (int(24 * r),) * 2); d = ImageDraw.Draw(s); c = 4 * r; R3 = 3 * r
    d.polygon([(3 * c + math.cos(k * math.pi / 4) * (R3 * 2.6 if k % 2 == 0 else R3 * .52), 3 * c + math.sin(k * math.pi / 4) * (R3 * 2.6 if k % 2 == 0 else R3 * .52)) for k in range(8)], fill=a); s = s.resize((int(8 * r),) * 2, Image.LANCZOS); s = ImageChops.lighter(s, s.filter(ImageFilter.GaussianBlur(r * .7)).point(lambda q: int(q * .8))); o = Image.new('RGBA', s.size, (255, 246, 222, 0)); o.putalpha(s); lay(im, o, x - c, y - c)
def still(W, H, x0, y0, world, F):
    dream = world == 'dream'; im = Image.new('RGBA', (W, H), (10, 14, 34, 255)); P = lambda x, y: ((x - x0) * K, (y - y0) * K); d = ImageDraw.Draw(im); wide = W > H
    if dream:
        for y in range(H): q = y / H; d.line([(0, y), (W, y)], fill=tuple(int(a + (b - a) * q) for a, b in zip((92, 74, 160), (176, 142, 214))))
        for n in range(9 if wide else 7): star(im, (n * 397 + 160) % W, 60 + (n * 211 + n * n * 37) % int(H * .56), 9 + 5 * (n % 3), 250 - 25 * (n % 3))
    else:
        far = op('backdrops/w8night-far.webp'); k = max(H * 1.02 / far.height, W / far.width); far = far.resize((int(far.width * k), int(far.height * k))); lay(im, far, -far.width * (.318 if not wide else .1), 0)
        mid = op('backdrops/w8night-mid.webp'); k = H * (.5 if not wide else .95) / mid.height; mid = mid.resize((int(mid.width * k), int(mid.height * k))); lay(im, lum(mid, (.8, .85, .95)), -340 if wide else -300, H - mid.height)
    if dream: clouds(im, H * (.55 if not wide else .40), 1.0, (120, 96, 186), (176, 152, 226), 2000); clouds(im, H * (.68 if not wide else .56), 1.25, (146, 122, 206), (208, 190, 244), 850)
    # THE TRUNK, behind: dark and quiet, round (its sides darker), so that every bough stands off it
    for tx, _, tw, _ in R['trunks']:
        X, _ = P(tx, 0); w = int(tw * K); o = column(w, H, int(y0 * K))
        o = ramp(o, (84, 66, 150), (184, 162, 228), 10, 120) if dream else ramp(o, (5, 10, 28), (46, 76, 124), 8, 130)
        sh = Image.new('L', (w, 1)); [sh.putpixel((q, 0), int(110 * abs(2 * q / w - 1) ** 2.4)) for q in range(w)]; s = Image.new('RGBA', (w, H), (54, 40, 110, 0) if dream else (3, 6, 20, 0)); s.putalpha(ImageChops.multiply(sh.resize((w, H)), o.getchannel('A'))); o = Image.alpha_composite(o, s); lay(im, o, X, 0)
    if dream: clouds(im, H * (.79 if not wide else .58), 1.5, (250, 214, 255), (250, 236, 255), 2010 if not wide else 900, True) # (the trunk goes down into it: in a dream nothing stands on anything)
    def bough(q):
        X, Y = P(q[0], q[1]); w = int(q[2] * K) + 18; h = int(62 * K); 
        if Y > H + 80 or Y < -90 or X > W or X + w < 0: return
        s = LOG.resize((int(LOG.width * h / LOG.height), h), Image.LANCZOS); e = int(s.width * .24); o = Image.new('RGBA', (w, h)); o.paste(s.crop((0, 0, e, h)), (0, 0)); o.paste(s.crop((e, 0, s.width - e, h)).resize((w - 2 * e, h)), (e, 0)); o.paste(s.crop((s.width - e, 0, s.width, h)), (w - e, 0))
        o = ramp(o, (96, 78, 160), (255, 250, 255), 20, 170) if dream else lum(o, (1.28, 1.22, 1.16))
        # its shadow on the trunk under it, soft
        b = Image.new('RGBA', (w + 80, int(90 * K)), (60, 44, 120, 0) if dream else (2, 5, 18, 0)); m = Image.new('L', b.size); ImageDraw.Draw(m).ellipse([40, 6, w + 40, 60 * K], fill=90 if dream else 170); b.putalpha(m.filter(ImageFilter.GaussianBlur(14)))
        for tx, _, tw, _ in R['trunks']: a, z = max(X - 40, P(tx, 0)[0]), min(X + w + 40, P(tx + tw, 0)[0]); z > a and lay(im, b.crop((int(a - X + 40), 0, int(z - X + 40), b.height)), a, Y + 8 * K)
        lay(im, o, X - 9, Y - 29 / 100 * h)
    def rock(q):
        X, Y = P(q[0], q[1]); w = int(q[2] * K); h = min(int(q[3] * K), int(H - max(0, Y)) + int(max(0, -Y)))
        if X > W or Y > H or Y + q[3] * K < 0: return
        w2, h2 = min(w, int(W - X) + 4), min(int(q[3] * K), int(H - Y) + 4); o = wall(w2, h2, 300); o = lum(o, (.74, .82, 1.0)); n = min(w2, 190); e = TREE.crop((0, 0, int(TREE.width * .55), TREE.height)) # another giant beside it: its own painted side, lit by the moon, and round into the dark
        e = column(int(n / .55), h2, 0).crop((0, 0, n, h2)); m = Image.new('L', (n, 1)); [m.putpixel((v, 0), int(255 * min(1, (n - v) / (n * .55)))) for v in range(n)]; e.putalpha(ImageChops.multiply(e.getchannel('A'), m.resize(e.size))); o.paste(Image.new('RGBA', (22, h2)), (0, 0)); o.alpha_composite(lum(e, (.72, .78, .9) if q[0] > min(z[0] for z in R[world] if len(z) > 3) else (.86, .92, 1.02)))
        g = Image.new('L', (w2, 1)); [g.putpixel((v, 0), int(225 * min(1, max(0, v - 60) / 520) ** .8)) for v in range(w2)]; s = Image.new('RGBA', o.size, (5, 9, 26, 0)); s.putalpha(ImageChops.multiply(g.resize(o.size), o.getchannel('A'))); o = Image.alpha_composite(o, s); lay(im, o, X - 4, Y)
        if Y > -60: m = MOSS.crop((0, 0, MOSS.width, int(MOSS.height * .4))); mh = int(44 * K); m = m.resize((int(m.width * mh / m.height), mh)); [lay(im, m.crop((0, 0, min(m.width, w - a), mh)), X + a, Y - mh * .42) for a in range(0, w, m.width)]
    # the stems, behind the boughs, out of the dark above: they fade, they do not begin
    for b in R['blooms']:
        X, Y = P(b['x'], b['y'])
        if not (-60 < X < W + 60 and -80 < Y < H + 420): continue
        L = 330 * K; t = Image.new('RGBA', (160, 2 * int(L))); dd = ImageDraw.Draw(t); pts = [(2 * (40 + 9 * math.sin(q * 3.1 / L * 1.3) - 9 * math.sin(3.1 * 1.3)), 2 * q) for q in range(0, int(L), 4)]; dd.line(pts, fill=(36, 58, 44, 255), width=20, joint='curve'); dd.line(pts, fill=(118, 158, 100, 255), width=11, joint='curve'); t = t.resize((80, int(L)), Image.LANCZOS)
        m = Image.new('L', (1, t.height)); [m.putpixel((0, q), min(255, int(q / L * 420))) for q in range(t.height)]; t.putalpha(ImageChops.multiply(t.getchannel('A'), m.resize(t.size))); lay(im, t, X - 40, Y - L - 14 * K)
    for q in R[world]: rock(q) if len(q) > 3 else bough(q)
    def dots(q):
        X, Y = P(q[0], q[1]); w, h = q[2] * K, 28 * K; d = ImageDraw.Draw(im); n = 12
        for a, b, c, e in ((X, Y, X + w, Y), (X, Y + h, X + w, Y + h), (X, Y, X, Y + h), (X + w, Y, X + w, Y + h)):
            m = max(1, int(math.hypot(c - a, e - b) / n)); [d.ellipse([a + (c - a) * i / m - 2.2, b + (e - b) * i / m - 2.2, a + (c - a) * i / m + 2.2, b + (e - b) * i / m + 2.2], fill=(70, 50, 120, 190) if dream else (222, 214, 255, 190)) for i in range(m + 1)]
    other = 'awake' if dream else 'dream'; under = sorted([q for q in R[other] if len(q) < 4 and q[0] - 30 < F['x'] < q[0] + q[2] + 30 and q[1] > F['y'] + 40], key=lambda q: q[1])[:1]; [dots(q) for q in under]
    def flower(b, his):
        X, Y = P(b['x'], b['y']); 
        if not (-120 < X < W + 120 and -150 < Y < H + 220): return
        glow(im, X, Y + 14 * K, 92 if his else 46, (255, 214, 236), 150 if his else 95); s = (OPEN if his else BUD); s = s.crop(s.getbbox()); hh = int((171 if his else 74) * K); s = s if his else s.crop((0, 0, s.width, int(s.height * .92))); s = s.resize((int(s.width * hh / s.height), hh), Image.LANCZOS).rotate(180); s = lum(s, (1.04, .86, .97)); lay(im, s, X - s.width / 2, Y - (45 if his else 26) * K)
    for b in R['blooms']: b is not F and flower(b, False)
    return im, P, flower
def put(im, s, x, foot, h, flip=False, deg=0):
    s = s.crop(s.getbbox()); s = s.resize((int(s.width * h / s.height), int(h)), Image.LANCZOS); s = ImageOps.mirror(s) if flip else s; s = s.rotate(deg, Image.BICUBIC, expand=True) if deg else s; lay(im, s, x - s.width / 2, foot - s.height)
F = R['blooms'][12]; LIE = min([q for q in R['awake'] if q[2] == 290 and q[1] > F['y'] + 200], key=lambda q: q[1]); D1 = min([q for q in R['dream'] if q[0] - 30 < F['x'] < q[0] + q[2] + 30 and q[1] > F['y'] + 40], key=lambda q: q[1])
Z, S = op(him + '/asleep.webp'), op(him + '/swims-1.webp')
def shadow(im, x, y, w): m = Image.new('L', (int(w * 1.4), 40)); ImageDraw.Draw(m).ellipse([w * .2, 12, w * 1.2, 28], fill=120); s = Image.new('RGBA', m.size, (6, 8, 26, 0)); s.putalpha(m.filter(ImageFilter.GaussianBlur(5))); lay(im, s, x - w * .7, y - 20)
for name, W, H, x0, y0 in (('upright', 780, 1688, F['x'] - 505, F['y'] - 640), ('sideways', 1688, 780, F['x'] - 800, F['y'] - 78)):
    a, P, fl = still(W, H, x0, y0, 'awake', F); h = 114 * K; lx, ly = P(LIE[0] + 88, LIE[1]); shadow(a, lx + 20, ly, 230 * K); s = Z.crop(Z.getbbox()); s = lum(s, (.80, .82, .92)); s = s.resize((int(s.width * h / s.height), int(h)), Image.LANCZOS); lay(a, s, lx - 89 * K, ly - h + 5)
    X, Y = P(F['x'], F['y']); fl(F, True); put(a, cell(7), X + 2, Y + 104 * K, 84 * K)
    b, P, fl = still(W, H, x0, y0, 'dream', F); fl(F, False); X, Y = P(F['x'] - 30, D1[1]); shadow(b, X, Y, 60 * K); put(b, cell(0, 162), X, Y + 4, 72 * K, True); tx, ty = P(F['x'] - 232, D1[1] + 26); glow(b, tx, ty - 50, 110, (255, 255, 255), 70); s = S.crop(S.getbbox()); v = Image.new('RGBA', s.size, (214, 200, 240, 255)); v.putalpha(s.getchannel('A')); s = Image.blend(s, v, .2); hh = s.height / 4.2 * K; s = s.resize((int(s.width * hh / s.height), int(hh)), Image.LANCZOS); lay(b, s, tx - s.width / 2, ty - hh * .8)
    for n, q in (('awake', a), ('asleep', b)): q.convert('RGB').save(f'{out}/{name}-{n}.jpg', quality=88)
