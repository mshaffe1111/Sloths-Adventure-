"""4-10 anew (ENG-W5G): the Sky Sovereign as a puppet, cut out of her own four frames of 4-6 (src/assets/w4-46/dive-*.webp), $0. All pieces face RIGHT.
python3 tools/art/w4-410/puppet.py            -> src/assets/w4-410/her.webp + src/game/whosHigherSheet.ts (pieces and their pivots)
What lay under a wing or the head is painted in here with her own colours: her back, her neck, the top of her head."""
import os
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..')); A = R + '/src/assets/w4-46/'
K = 2   # the pieces are kept at twice the frames' size, sharpened: enlarged by the phone they went soft
SS = 4  # masks and strokes are drawn so much larger
INK = (14, 16, 24, 255)
def frame(n):
    m = Image.open(A + n + '.webp').convert('RGBA'); m = m.resize((m.width * K, m.height * K), Image.LANCZOS); rgb = m.convert('RGB').filter(ImageFilter.UnsharpMask(2.2, 90, 2)); rgb.putalpha(m.getchannel('A')); return rgb
def mask(size, poly, soft=0.8):
    m = Image.new('L', (size[0] * SS // K, size[1] * SS // K), 0); ImageDraw.Draw(m).polygon([(x * SS, y * SS) for x, y in poly], fill=255); return m.resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(soft))
def cut(im, poly): o = im.copy(); o.putalpha(ImageChops.multiply(im.getchannel('A'), mask(im.size, poly))); return o
def without(im, poly): o = im.copy(); o.putalpha(ImageChops.multiply(im.getchannel('A'), ImageChops.invert(mask(im.size, poly)))); return o
def whole(im, least=40):
    """only what hangs together: a cut leaves hairs along its edge"""
    a = im.getchannel('A').point(lambda v: 0 if v < least else 255); w, h = a.size; px = a.load(); seen = bytearray(w * h); best = []
    for sy in range(0, h, 6):
        for sx in range(0, w, 6):
            if not px[sx, sy] or seen[sy * w + sx]: continue
            seen[sy * w + sx] = 1; todo = [(sx, sy)]; got = []
            while todo:
                x, y = todo.pop(); got.append((x, y))
                for u, v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= u < w and 0 <= v < h and px[u, v] and not seen[v * w + u]: seen[v * w + u] = 1; todo.append((u, v))
            if len(got) > len(best): best = got
    m = Image.new('L', (w, h), 0); q = m.load()
    for x, y in best: q[x, y] = 255
    o = im.copy(); o.putalpha(ImageChops.multiply(im.getchannel('A'), m.filter(ImageFilter.MaxFilter(3)))); return o
def smooth(p, n=60):
    out = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        for j in range(n): t = j / n; out.append(tuple(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return out + [p[-1]]
def layer(size, f): m = Image.new('RGBA', (size[0] * SS // K, size[1] * SS // K), (0, 0, 0, 0)); f(ImageDraw.Draw(m)); return m.resize(size, Image.LANCZOS)
def fill(size, poly, col): return layer(size, lambda d: d.polygon([(x * SS, y * SS) for x, y in poly], fill=col))
def stroke(size, p, w, col=INK):
    q = smooth(p)
    def f(d):
        for i, (x, y) in enumerate(q): u = i / (len(q) - 1); r = w * SS / 2 * (0.55 + 0.45 * min(1, 4 * u, 4 * (1 - u))); d.ellipse([x * SS - r, y * SS - r, x * SS + r, y * SS + r], fill=col)
    return layer(size, f)
def flip(im): return im.transpose(Image.FLIP_LEFT_RIGHT)

T, P = frame('dive-tuck'), frame('dive-pullup'); W = T.width / K
WING = [(143, 250), (139, 226), (150, 212), (159, 188), (168, 158), (173, 138), (178, 118), (199, 92), (222, 70), (290, -2), (364, -2), (364, 72), (325, 95), (306, 130), (290, 180), (270, 208), (257, 224), (250, 228), (236, 231), (205, 231), (192, 234), (172, 242), (160, 246), (152, 247)]
wing = whole(cut(T, WING))
# (at the shoulder it runs into her: no edge there)
fade = Image.new('L', wing.size, 255); ImageDraw.Draw(fade).polygon([(x * K, y * K) for x, y in [(130, 214), (146, 214), (153, 226), (160, 249), (156, 262), (130, 262)]], fill=0); wing.putalpha(ImageChops.multiply(wing.getchannel('A'), fade.filter(ImageFilter.GaussianBlur(9))))
# her body: without wings and head, and her back painted in, flat enough to stand on
FAR = [(0, 0), (185, 0), (185, 140), (175, 218), (150, 221), (141, 221), (128, 222), (116, 228), (112, 238), (104, 238), (99, 215), (0, 215)]
HEAD = [(30, 330), (30, 215), (105, 215), (121, 232), (121, 246), (127, 262), (130, 272), (124, 283), (128, 296), (100, 312)]
soft = T.copy(); soft.putalpha(ImageChops.multiply(T.getchannel('A'), ImageChops.invert(mask(T.size, [(x - 3, y) for x, y in WING], 5)))); body = whole(without(without(soft, FAR), HEAD)); s = body.size
back = [(106, 250), (111, 236), (126, 224), (144, 217), (168, 217), (196, 221), (224, 225), (250, 229)]
under = Image.new('RGBA', s, (0, 0, 0, 0))
under.alpha_composite(fill(s, smooth(back) + [(250, 240), (200, 246), (150, 262), (140, 297), (126, 294), (116, 284), (109, 268), (106, 250)], (58, 63, 74, 255)))
under.alpha_composite(fill(s, smooth([(140, 224), (165, 221), (196, 225), (226, 230), (248, 234)]) + [(225, 246), (190, 244), (165, 252), (146, 254)], (96, 102, 114, 255)))
under.alpha_composite(fill(s, smooth([(146, 221), (170, 220), (198, 224), (226, 229)]) + [(200, 230), (170, 227), (150, 228)], (122, 129, 141, 255)))
for p in ([(150, 233), (158, 238), (168, 238)], [(176, 232), (186, 236), (196, 235)], [(204, 233), (212, 237), (222, 236)]): under.alpha_composite(stroke(s, p, 1.1))
under.alpha_composite(body); body = under; body.alpha_composite(stroke(s, back, 2.6)); body.alpha_composite(stroke(s, [(106, 250), (109, 268), (116, 284), (126, 294), (140, 297.5)], 2.2))
# THE COLLAR: the General's one iron, the same for all who wear it (tools/art/iron/band.py, ART-W6): a closed grey band round her neck, round studs, no spike; it ends where she ends. Its stone is drawn in the game: it goes out, and it comes back. The band is on her in the paint: it never falls
import sys; sys.path.insert(0, R + '/tools/art/iron')
import numpy as np
from band import band
from scipy import ndimage as nd
# (her throat before it, feathers as her head has them: it was one dark lump)
throat = [(141, 219), (126, 226), (113, 238), (108, 252), (111, 268), (118, 283), (127, 291.5), (138, 295.5)]
body.alpha_composite(fill(s, smooth(throat), (150, 155, 166, 255))); body.alpha_composite(fill(s, smooth([(111, 262), (117, 280), (128, 291), (146, 296)]) + [(146, 284), (130, 280), (120, 268)], (112, 118, 131, 255)))
for p in ([(119, 262), (123, 268), (124, 275)], [(127, 272), (130, 279), (130, 286)], [(116, 246), (119, 252), (119, 258)], [(126, 254), (129, 260), (129, 267)]): body.alpha_composite(stroke(s, p, 1.3, (70, 76, 90, 255)))
body.alpha_composite(stroke(s, throat, 2.4))
a_ = np.asarray(body).astype(np.float32); skin = nd.distance_transform_edt(np.pad(a_[..., 3] > 128, 1))[1:-1, 1:-1]; b_, FRONT = band(a_, [(141, 208), (134.5, 226), (132.5, 246), (135, 268), (141.5, 287), (149, 304)], 14.5, K, within=np.clip(skin - 2.2, 0, 1)); body = Image.fromarray(b_.round().astype(np.uint8), 'RGBA')
print('the front middle of the band, where the stone sits (frame px):', [round(v, 1) for v in FRONT])
# her head, off the pull-up; its crest apart from it, so that it can lie down
CREST = [(200, 160), (268, 160), (263, 207), (254, 208), (246, 210), (236, 210), (229, 212), (221, 216), (205, 216)]
HD = [(216, 172), (262, 172), (263, 202), (310, 215), (310, 262), (262, 250), (246, 252), (234, 252), (229, 243), (229, 232), (224, 222), (229, 218), (220, 205)]
hd = whole(without(cut(P, HD), CREST)); hs = hd.size; head = Image.new('RGBA', hs, (0, 0, 0, 0))
head.alpha_composite(fill(hs, smooth([(222, 214), (228, 206), (240, 203), (252, 203), (264, 207)]) + [(262, 222), (228, 222)], (200, 204, 212, 255))); head.alpha_composite(hd); head.alpha_composite(stroke(hs, [(222, 214), (228, 206), (240, 202.5), (252, 202.5), (266, 208)], 2.2))
crest = Image.new('RGBA', hs, (0, 0, 0, 0))
for x, y, u, v, b in [(231, 214, 203, 194, 5.4), (235, 210, 208, 180, 6), (241, 207, 221, 170, 6), (248, 206, 237, 174, 5)]:
    n = ((u - x) ** 2 + (v - y) ** 2) ** 0.5; nx, ny = -(v - y) / n, (u - x) / n; p = lambda t, k: (x + (u - x) * t + nx * b * k + (0 if t in (0, 1) else 2 * t), y + (v - y) * t + ny * b * k)
    L, Q = [p(0, .55), p(.45, 1), p(.8, .55), p(1, 0)], [p(1, 0), p(.8, -.55), p(.45, -1), p(0, -.55)]
    crest.alpha_composite(fill(hs, smooth(L) + smooth(Q), (74, 80, 92, 255))); crest.alpha_composite(fill(hs, smooth(Q) + [p(0, 0), p(.5, -.1)][::1], (104, 111, 124, 255))); crest.alpha_composite(stroke(hs, L, 1.9)); crest.alpha_composite(stroke(hs, Q, 1.9))
# (her beak shut: for the time she says nothing at all)
shut = without(head, [(258, 238), (268, 238.5), (280, 239), (290, 243), (293, 262), (270, 262), (262, 249)])
shut.alpha_composite(fill(hs, [(256, 238), (262, 238), (278, 238.5), (288, 239), (286, 244), (276, 249), (262, 250), (252, 251)], (166, 170, 180, 255)).filter(ImageFilter.GaussianBlur(3))); shut.alpha_composite(fill(hs, [(262, 239), (278, 239), (287, 240), (284, 244), (275, 247.5), (262, 249), (255, 249.8), (249, 243), (254, 237)], (166, 170, 180, 255))); shut = without(shut, [(240, 254), (250, 251), (264, 250.5), (277, 248.5), (288, 243.5), (300, 262), (240, 270)]); shut.alpha_composite(fill(hs, [(262, 238), (289, 239), (286, 242.5), (276, 243), (266, 241)], (214, 170, 44, 255))); shut.alpha_composite(stroke(hs, [(263, 237.5), (272, 239.5), (282, 239), (291, 240)], 1.9)); shut.alpha_composite(stroke(hs, [(246, 251.5), (254, 250.6), (264, 250), (277, 248), (288, 243)], 2.2))
# (the far wing: the same one, in her own shade)
far = wing.copy(); a = far.getchannel('A'); far = ImageChops.multiply(far.convert('RGB'), Image.new('RGB', far.size, (172, 178, 200))); far.putalpha(a)
# THE EGG, painted here (4 px to a world px): light from the left above, its dark side right below, spots that go round it; the lower half of its shell; and in it the smaller eaglet of 4-8's spire (w4-48/spire-far.webp), whose nest this is too
import math, random
def egg_shape(cx, cy, rx, ry, n=90): return [(cx + math.cos(a) * rx * (1 - 0.13 * -math.sin(a) * (1 if math.sin(a) < 0 else 0.35)), cy + math.sin(a) * ry) for a in [i * 2 * math.pi / n for i in range(n)]]
def make_egg():
    z = (192, 236); E = egg_shape(48, 59, 42, 54); inside = Image.new('L', (z[0] * 2, z[1] * 2), 0); ImageDraw.Draw(inside).polygon([(x * 4, y * 4) for x, y in E], fill=255); inside = inside.resize(z, Image.LANCZOS)
    o = Image.new('RGBA', z, (238, 226, 200, 255)); soft = lambda box, col, b: o.alpha_composite((lambda m: (ImageDraw.Draw(m).ellipse(box, fill=col), m.filter(ImageFilter.GaussianBlur(b)))[1])(Image.new('RGBA', z, col[:3] + (0,))))
    dark = Image.new('RGBA', z, (150, 118, 104, 0)); m = Image.new('L', z, 165); ImageDraw.Draw(m).ellipse((-30, -34, 150, 186), fill=0); dark.putalpha(m.filter(ImageFilter.GaussianBlur(14))); o.alpha_composite(dark)
    soft((28, 24, 96, 104), (255, 250, 234, 200), 14); rnd = random.Random(5)
    for _ in range(34):
        a, r = rnd.random() * 2 * math.pi, rnd.random() ** 0.5; x, y = 96 + math.cos(a) * 78 * r, 120 + math.sin(a) * 100 * r; w = (3 + rnd.random() * 6) * (1 - 0.45 * r); t = layer(z, lambda d: d.ellipse([(x - w) * 2, (y - w * 1.25) * 2, (x + w) * 2, (y + w * 1.25) * 2], fill=(128, 92, 74, 190))); o.alpha_composite(t)
    soft((44, 36, 68, 70), (255, 255, 250, 220), 5); o.putalpha(inside); o.alpha_composite(stroke(z, E + [E[0]], 3)); return o
egg = make_egg(); ZIG = [(0, 62), (12, 50), (22, 64), (33, 49), (44, 65), (56, 50), (67, 64), (79, 48), (96, 62)]
shell = without(egg, [(-4, -4), (100, -4)] + ZIG[::-1]); shell.alpha_composite(ImageChops.multiply(stroke(egg.size, ZIG, 2.4), Image.merge('RGBA', [Image.new('L', egg.size, 255)] * 3 + [mask(egg.size, egg_shape(48, 59, 44, 56))])))
cap = without(egg, ZIG + [(100, 124), (-4, 124)]); cap.alpha_composite(ImageChops.multiply(stroke(egg.size, ZIG, 2.4), Image.merge('RGBA', [Image.new('L', egg.size, 255)] * 3 + [mask(egg.size, egg_shape(48, 59, 44, 56))])))
F = Image.open(R + '/src/assets/w4-48/spire-far.webp').convert('RGBA'); TOP = 255 / 194
def px(im, poly): m = Image.new('L', (im.width * 4, im.height * 4), 0); ImageDraw.Draw(m).polygon([(x * 4, y * 4) for x, y in poly], fill=255); o = im.copy(); o.putalpha(ImageChops.multiply(im.getchannel('A'), m.resize(im.size, Image.LANCZOS))); return o
F = F.crop((0, 0, 500, 340)); F.putalpha(F.getchannel('A').point(lambda v: min(255, int(v * TOP))))  # (far away it is painted thin, for the haze: here it is near. One saw through the eaglet, ART-W6 12-30)
CH = [(128, 100), (150, 95), (180, 80), (215, 84), (240, 96), (249, 112), (253, 124), (257, 142), (261, 158), (259, 178), (255, 190), (252, 200), (244, 206), (238, 212), (228, 214), (216, 220), (204, 214), (190, 219), (178, 206), (165, 200), (155, 188), (146, 184), (138, 170), (138, 145), (144, 132), (130, 124)]
chick = whole(px(F, CH)); edge = Image.new('RGBA', F.size, (0, 0, 0, 0)); ImageDraw.Draw(edge).line([(249, 112), (254, 126), (258, 142), (261, 158), (259, 178), (254, 192)], fill=INK, width=3, joint='curve'); chick.alpha_composite(edge)
RIM = [(82, 205), (84, 190), (90, 205), (108, 216), (140, 229), (166, 236), (200, 236), (240, 231), (280, 228), (310, 218), (340, 206), (362, 186), (366, 178), (372, 200), (378, 166), (386, 152), (395, 162)]
front = whole(px(F, [(0, 130), (30, 130), (60, 172), (70, 182), (84, 188)] + RIM + [(418, 110), (424, 145), (460, 165), (460, 235), (400, 262), (388, 270), (372, 288), (346, 303), (318, 312), (290, 320), (240, 324), (190, 323), (150, 320), (118, 311), (98, 299), (76, 284), (58, 270), (30, 284), (0, 268)]))
# (the far rim is the near one's own twigs: turned over, lower, and in its shade. Short strokes of code beside a painted nest looked like what they were, ART-W6 12-30)
back_ = px(F, [(60, 178), (76, 166), (92, 157), (108, 151), (134, 149), (134, 184), (112, 205), (118, 217), (84, 205)]); fade = Image.new('L', (F.width, 1)); [fade.putpixel((x, 0), max(0, min(255, int((134 - x) * 255 / 22)))) for x in range(F.width)]; back_.putalpha(ImageChops.multiply(back_.getchannel('A'), fade.resize(F.size))); hollow = Image.new('RGBA', F.size, (0, 0, 0, 0)); d = ImageDraw.Draw(hollow); d.ellipse((86, 160, 390, 262), fill=(64, 48, 42, 255))
for i in range(26): u = i / 25; x = 92 + 292 * u; y = 209 - 40 * math.sin(math.pi * u) ** 0.5; d.line([(x, y + 5), (x + 26 * (0.5 - u) + 9, y + 26)], fill=(80, 61, 50, 255), width=3)
twigs = px(front, [(76, 180), (392, 160), (392, 262), (372, 288), (346, 303), (318, 312), (290, 320), (240, 326), (190, 325), (150, 322), (118, 313), (98, 301), (80, 286)]); tb = twigs.getbbox(); arch = ImageOps.flip(twigs.crop(tb)); arch = arch.resize((300, int(arch.height * 0.42)), Image.LANCZOS); al = arch.getchannel('A'); arch = ImageEnhance.Brightness(arch.convert('RGB')).enhance(0.66).convert('RGBA'); arch.putalpha(al)
hollow.alpha_composite(arch, (86, 146)); hollow.alpha_composite(back_); nest = hollow
# name, picture, its pivot (frame px, before it is turned to the right), turned
PIECES = [('wing', wing, (152, 236), True, W), ('far', far, (152, 236), False, 0), ('body', body, (150, 219), True, W), ('head', head, (232, 232), False, 0), ('shut', shut, (232, 232), False, 0), ('crest', crest, (234, 208), False, 0), ('egg', egg, (48, 59), False, 0), ('shell', shell, (48, 59), False, 0), ('cap', cap, (48, 59), False, 0), ('chick', chick, (101, 105), False, 0), ('nest', nest, (118, 106), False, 0), ('rim', front, (118, 106), False, 0)]
def pack(pieces, width=1024):
    items = []
    for n, im, (px, py), turned, w in pieces:
        b = im.getbbox(); m = im.crop(b); ax, ay = px * K - b[0], py * K - b[1]
        if turned: m = flip(m); ax = m.width - ax
        items.append((n, m, ax, ay))
    x = y = row = 0; at = {}
    for n, m, ax, ay in sorted(items, key=lambda i: -i[1].height):
        if x + m.width > width: x, y, row = 0, y + row + 4, 0
        at[n] = (x, y, m, ax, ay); x += m.width + 4; row = max(row, m.height)
    o = Image.new('RGBA', (width, y + row), (0, 0, 0, 0))
    for x, y, m, _, _ in at.values(): o.paste(m, (x, y))
    return o, at
if __name__ == '__main__':
    o, at = pack(PIECES); os.makedirs(R + '/src/assets/w4-410', exist_ok=True); o.save(R + '/src/assets/w4-410/her.webp', quality=92, method=6)
    print(o.size, os.path.getsize(R + '/src/assets/w4-410/her.webp')); rows = ',\n'.join(f"  {n}: {{ x: {x}, y: {y}, w: {m.width}, h: {m.height}, ax: {ax:g}, ay: {ay:g} }}" for n, (x, y, m, ax, ay) in at.items())
    open(R + '/src/game/whosHigherSheet.ts', 'w').write(f"/** made by tools/art/w4-410/puppet.py: her pieces, all facing right, each with the place it turns about ({K} px of picture to one of 4-6's frames) */\nexport const HER = {{\n{rows},\n}} as const;\n")
