"""THORNBARK'S PARTS for S-1, all carved from his own unused painting ($0; W8-PITCH-2, 12-29): his arm by itself, straight; his paw, open; his head bowed and awake. Into tools/art/thornbark/out. A try, for ART-W6 to finish"""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
S = 4; g = Image.open('src/assets/bosses/thornbark-free.webp').convert('RGBA'); O = 'tools/art/thornbark/out'; os.makedirs(O, exist_ok=True); INK = (18, 15, 17, 255)
def smooth(p, n=8):
    q = []
    for i in range(len(p)):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        for k in range(n):
            t = k / n; q.append(tuple(0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3) for m in (0, 1)))
    return q
def cut(poly, line=4.0, open_to=None):
    P = smooth(poly); m = Image.new('L', (g.width * S, g.height * S), 0); ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in P], fill=255); m = m.resize(g.size, Image.LANCZOS); o = g.copy(); o.putalpha(ImageChops.multiply(g.split()[3], m))
    l = Image.new('RGBA', (g.width * S, g.height * S), (0, 0, 0, 0)); ImageDraw.Draw(l).line([(x * S, y * S) for x, y in P + P[:1]], fill=INK, width=int(line * S), joint='curve'); l = l.resize(g.size, Image.LANCZOS)
    if line: o.alpha_composite(l)
    return o
arm = cut([(163, 196), (178, 166), (202, 150), (236, 156), (262, 188), (276, 226), (296, 264), (320, 306), (343, 356), (357, 408), (364, 446), (358, 478), (338, 498), (306, 503), (282, 492), (268, 478), (290, 470), (303, 452), (296, 428), (276, 398), (246, 366), (220, 342), (203, 300), (186, 258), (170, 226)])
straight = arm.rotate(66, resample=Image.BICUBIC, expand=True); straight = straight.crop(straight.getbbox()); straight.save(f'{O}/arm.png'); print('arm', straight.size)
# HIS HEAD, bowed and awake: the lid of the painting becomes an eye; the mouth no longer pulled down
def over(o, draw, k=S):
    l = Image.new('RGBA', (o.width * k, o.height * k), (0, 0, 0, 0)); draw(ImageDraw.Draw(l), k); o.alpha_composite(l.resize(o.size, Image.LANCZOS)); return o
def oval(d, k, x, y, a, b, turn, fill):
    p = [(x + math.cos(t) * a * math.cos(turn) - math.sin(t) * b * math.sin(turn), y + math.cos(t) * a * math.sin(turn) + math.sin(t) * b * math.cos(turn)) for t in [i * math.pi / 24 for i in range(48)]]; d.polygon([(u * k, v * k) for u, v in p], fill=fill)
IRIS = os.environ.get('IRIS', '1') == '1' # (0: for the game, which draws it itself, looking at Pokey)
def iris(d, k, x, y): oval(d, k, x + 3.0, y + 2.6, 9.2, 9, 0, (52, 40, 26, 255)); oval(d, k, x + 3.2, y + 3.2, 7.6, 7.4, 0, (118, 98, 54, 255)); oval(d, k, x + 3.4, y + 5.4, 5.6, 4.2, 0, (150, 134, 78, 255)); oval(d, k, x + 3.6, y + 3, 4.9, 5.3, 0, (16, 13, 14, 255)); oval(d, k, x + 1.2, y + 0.6, 2.2, 2.0, 0, (255, 253, 244, 255)); oval(d, k, x + 6.6, y + 6, 1.1, 1.0, 0, (232, 238, 210, 220))
def eye(d, k):
    x, y = 350, 66
    oval(d, k, x, y, 15, 13, -0.15, (24, 17, 18, 255)); oval(d, k, x + 0.5, y + 1.2, 12, 9.6, -0.15, (222, 210, 186, 255)); IRIS and iris(d, k, x, y)
    # (the lid over it, heavy and old, and a line under it)
    d.polygon([(u * k, v * k) for u, v in smooth([(332, 67), (338, 55), (351, 50), (363, 55), (368, 66), (359, 63.5), (349, 62.5), (340, 64.5)])], fill=(66, 46, 46, 255)); d.line([(u * k, v * k) for u, v in smooth([(333, 67), (340, 64), (350, 62.4), (359, 63.6), (367, 67), (359, 63.8), (350, 62.6), (340, 64.2)])], fill=(20, 14, 15, 255), width=int(1.8 * k)); d.line([(u * k, v * k) for u, v in ((340, 79), (350, 81.5), (360, 79))], fill=(92, 66, 62, 200), width=int(1.2 * k))
def lips(line):
    # (his painted mouth goes down at the corner: its back half goes under the cream of his cheek, and a new line is drawn)
    def f(o):
        l = Image.new('RGBA', o.size, (226, 203, 170, 0)); ImageDraw.Draw(l).polygon([(357, 91), (363, 85), (374, 81), (388, 77), (396, 77), (396, 86), (384, 92), (370, 97), (361, 98)], fill=(226, 203, 170, 255)); o.alpha_composite(l.filter(ImageFilter.GaussianBlur(1.6)))
        return over(o, lambda d, k: d.line([(u * k, v * k) for u, v in curve(line)], fill=INK, width=int(3.6 * k), joint='curve'))
    return f
def curve(p, n=8):
    q = [p[0]] + list(p) + [p[-1]]; o = []
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1:i + 3]
        for t in [k / n for k in range(n + 1)]: o.append(tuple(0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3) for m in (0, 1)))
    return o
calm = lips([(398, 80), (390, 85), (380, 88), (370, 89), (361, 87)]); smile = lips([(398, 80), (391, 87), (381, 92), (370, 92), (361, 88.5), (356, 83)])
awake = calm(over(g.copy(), eye))
NECK = [(250, 84), (262, 104), (276, 128), (292, 152), (312, 176), (340, 200)]
def split(src):
    m = Image.new('L', (src.width * S, src.height * S), 0); ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in NECK + [(520, 200), (520, -10), (250, -10)]], fill=255); m = m.resize(src.size, Image.LANCZOS)
    soft = m.filter(ImageFilter.GaussianBlur(7)); h = src.copy(); h.putalpha(ImageChops.multiply(src.split()[3], soft)); b = src.copy(); hard = ImageChops.invert(m.filter(ImageFilter.MinFilter(9))); b.putalpha(ImageChops.multiply(src.split()[3], hard)); return h, b
def bowed(src, turn, dx=0, dy=0):
    h, b = split(src); P = Image.new('RGBA', (620, 620), (0, 0, 0, 0)); q = P.copy(); q.alpha_composite(b, (40, 80)); 
    # (his neck stretches: the back of the head's own fur, turned a little less each time, lies under it)
    e = Image.new('L', P.size, 0); ImageDraw.Draw(e).rectangle((0, 0, 40 + 318, 620), fill=255); e = e.filter(ImageFilter.GaussianBlur(6))
    full = P.copy(); full.alpha_composite(src, (40, 80)); m2 = Image.new('L', P.size, 0); ImageDraw.Draw(m2).polygon([(40 + x, 80 + y) for x, y in ((205, 92), (262, 40), (330, 40), (330, 210), (276, 150), (240, 128))], fill=255); back = full.copy(); back.putalpha(ImageChops.multiply(full.split()[3], m2.filter(ImageFilter.GaussianBlur(3))))
    for u in range(0, int(turn), 3): z = back.rotate(-u, resample=Image.BICUBIC, center=(40 + 262, 80 + 150)); z.putalpha(ImageChops.multiply(z.split()[3], e)); q.alpha_composite(z)
    r = P.copy(); r.alpha_composite(h, (40, 80)); r = r.rotate(-turn, resample=Image.BICUBIC, center=(40 + 288, 80 + 132)); r = ImageChops.offset(r, dx, dy); q.alpha_composite(r)
    v = q.split()[3]; top = Image.new('L', q.size, 0); ImageDraw.Draw(top).rectangle((0, 0, 620, 170), fill=255); q.putalpha(Image.composite(v.point(lambda u: max(0, min(255, (u - 110) * 3))), v, top))
    # (the line of his nape: what the stretching left above it goes, and tufts of ink stand on it)
    if turn > 20:
        N = [(268, 152), (284, 146), (300, 140), (318, 134), (336, 129), (354, 126), (374, 124)]; c = Image.new('L', (620 * S, 620 * S), 255); ImageDraw.Draw(c).polygon([(x * S, y * S) for x, y in N] + [(374 * S, 60 * S), (268 * S, 60 * S)], fill=0); q.putalpha(ImageChops.multiply(q.split()[3], c.resize((620, 620), Image.LANCZOS)))
        def nape(d, k):
            d.line([(x * k, y * k) for x, y in N], fill=INK, width=int(4 * k), joint='curve')
            for i, (x, y) in enumerate(N[1:-1]): d.polygon([(u * k, v * k) for u, v in ((x - 9, y + 4), (x - 13 - i % 2 * 3, y - 4 - i % 3), (x + 5, y + 1))], fill=INK)
        over(q, nape)
    return q
def armless(o):
    """him without the far arm: the arm that comes through the hedge is that one, a picture of its own, drawn behind him"""
    m = Image.new('L', (620 * S, 620 * S), 255); P = [(366, 292), (356, 318), (345, 345), (356, 372), (372, 402), (387, 436), (397, 470), (403, 505), (404, 526), (401, 545), (397, 562), (390, 580), (386, 600), (440, 600), (440, 292)]; ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in P], fill=0); o = o.copy(); o.putalpha(ImageChops.multiply(o.split()[3], m.resize((620, 620), Image.LANCZOS)))
    return over(o, lambda d, k: d.line([(x * k, y * k) for x, y in P[:12]], fill=INK, width=int(4 * k), joint='curve'))
for n, src, t in (('asleep', g, 14), ('awake', awake, 30), ('content', smile(g.copy()), 34)): b = bowed(src, t, -4, 6); b.save(f'{O}/{n}.png'); armless(b).save(f'{O}/{n}-armless.png')
# HIS PAW, OPEN: the same arm turned over, a palm of soft dark skin in it, and longer claws
def claws(o, at, long, up):
    for i in range(3):
        x, y = at[i]
        def d(dr, k, x=x, y=y): p = smooth([(x, y - 7), (x + long * 0.5, y - 9 - up * 0.35), (x + long, y - up), (x + long * 0.55, y + 2 - up * 0.2), (x, y + 7)]); dr.polygon([(u * k, v * k) for u, v in p], fill=(222, 204, 170, 255)); dr.line([(u * k, v * k) for u, v in p + p[:1]], fill=INK, width=int(3 * k)); dr.line([(u * k, v * k) for u, v in ((x + 4, y - 3), (x + long * 0.5, y - 5 - up * 0.3))], fill=(246, 234, 208, 255), width=int(2 * k))
        over(o, d)
    return o
W = Image.new('RGBA', (470, 170), (0, 0, 0, 0)); W.alpha_composite(straight, (0, 20)); claws(W, [(356, 52), (364, 76), (356, 100)], 82, -16).save(f'{O}/arm-claws.png')
U = Image.new('RGBA', (470, 190), (0, 0, 0, 0)); U.alpha_composite(straight.transpose(Image.FLIP_TOP_BOTTOM), (0, 40)); over(U, lambda d, k: (oval(d, k, 322, 84, 46, 15, 0.12, (30, 22, 23, 255)), oval(d, k, 322, 83, 41, 11.5, 0.12, (96, 74, 70, 255)), oval(d, k, 312, 80, 20, 5, 0.12, (124, 98, 90, 255)))); (claws(U, [(362, 74), (372, 92), (366, 112)], 58, 34) if IRIS else U).save(f'{O}/paw.png')
print('done')
