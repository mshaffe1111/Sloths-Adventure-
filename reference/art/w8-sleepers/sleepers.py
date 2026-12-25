"""8-7's LITTLE ONES AND THEIR TREE, made of pictures we own ($0, nothing generated; ENG-W6HERD): one atlas, src/assets/w8/sleepers.webp, and its table beside it.
  the little ones   2-3's duckling, otter and capybara (walking; paddling, turned nose up on the steps; sitting in the reeds of 2-8) and 3-9's pangolin pup: their eyes and mouths
                    painted shut, one of a kind with a cap, the other with a small blanket, the pup alone in the striped cap, each with a thin rim of moonlight
  Dot               perched, one eyelid
  Pokey             as the hammock: body, arm, five heads, cut from three of his own sheets
  the tree          the World 8 kit's bough (its bark and its leaves apart), the trunk and its two rims, the shelf fungus in three shapes, the hole of the hollow tree with its lip, the nest
  python3 reference/art/w8-sleepers/sleepers.py [--sheet <picture to look at>]      (from the repo's root; needs numpy and Pillow)"""
import json, math, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
K, PAD, INK = 4, 60, (58, 28, 20, 255)
# px of the atlas for one px of the world: the little ones, the wood
SHARP, WOOD = 3, 2.5
def moon(im, wide=9):
    """a thin rim of moonlight on it, for brown fur goes under in the dark trunk without one: bright on its top, where the moon is, and hardly there at its feet (all round and alike it read as a sticker's edge: ENG-W6MUD, 12-25)"""
    a = im.getchannel('A').filter(ImageFilter.MaxFilter(wide)).filter(ImageFilter.GaussianBlur(1.2)); rim = Image.new('RGBA', im.size, (196, 220, 255, 255)); box = im.getchannel('A').getbbox(); fall = Image.new('L', (1, im.height)); fall.putdata([int(255 * (.8 - .66 * max(0, min(1, ((y - box[1]) / (box[3] - box[1]) - .12) / .6)))) for y in range(im.height)]); rim.putalpha(ImageChops.multiply(a, fall.resize(im.size))); rim.alpha_composite(im); return rim

def shape(im, pts, col, lines=(), stripe=None):
    big = Image.new('RGBA', (im.width * K, im.height * K)); d = ImageDraw.Draw(big); P = [(x * K, y * K) for x, y in pts]
    d.polygon(P, fill=col)
    if stripe:
        band = Image.new('RGBA', big.size); e = ImageDraw.Draw(band)
        for q in stripe[1]: e.line([(x * K, y * K) for x, y in q], fill=stripe[0], width=int(stripe[2] * K), joint='curve')
        mask = Image.new('L', big.size, 0); ImageDraw.Draw(mask).polygon(P, fill=255); big.paste(band, (0, 0), Image.composite(band.getchannel('A'), Image.new('L', big.size, 0), mask))
    d.line(P + [P[0], P[1]], fill=INK, width=int(3.4 * K), joint='curve')
    for q in lines: d.line([(x * K, y * K) for x, y in q], fill=INK, width=int(2.2 * K), joint='curve')
    im.alpha_composite(big.resize(im.size, Image.LANCZOS))

def bez(a, b, c, d, n=14):
    return [tuple(a[i] * (1 - t) ** 3 + 3 * b[i] * t * (1 - t) ** 2 + 3 * c[i] * t * t * (1 - t) + d[i] * t ** 3 for i in (0, 1)) for t in [k / n for k in range(n + 1)]]

def cap(im, top, col, light, long=1.0, striped=False):
    """a nightcap, its tail hanging down behind him"""
    x, y, tilt, w = top; x += PAD; y += PAD; h = w / 2; T = math.tan(math.radians(tilt))
    a, b = (x + h * 0.9, y + 12 + h * T), (x - h, y + 14 - h * T); tip = (x - w * (0.92 + 0.1 * long), y + w * 0.52 * long)
    pts = bez(a, (x + h * 0.6, y - w * 0.34), (x - h * 0.2, y - w * 0.5), (x - w * 0.55, y - w * 0.2)) + bez((x - w * 0.55, y - w * 0.2), (x - w * 0.8, y - w * 0.05), (tip[0], y + w * 0.1), tip) + bez(tip, (tip[0] + w * 0.22, y + w * 0.2), (x - h * 1.3, y + 2), b)
    bands = [bez((x + h * u, y - w * 0.6), (x + h * (u - 0.1), y - w * 0.2), (x + h * (u - 0.1), y), (x + h * (u + 0.05), y + 20)) for u in (0.45, -0.25)] + [[(x - w * 0.62, y - w * 0.4), (x - w * 0.5, y + 20)], [(tip[0] - 14, y + w * 0.12), (tip[0] + w * 0.3, y + w * 0.32)]]
    shape(im, pts, col, stripe=(light, bands, w * 0.13) if striped else None)
    shape(im, bez(a, (x + h * 0.4, y + 2), (x - h * 0.5, y + 2), b) + [(b[0] - 1, b[1] + 11)] + bez((b[0], b[1] + 11), (x - h * 0.5, y + 13), (x + h * 0.4, y + 13), (a[0] + 1, a[1] + 10)), light)
    r = w * 0.13; shape(im, [(tip[0] + math.cos(t / 9 * math.pi) * r, tip[1] + r * 0.6 + math.sin(t / 9 * math.pi) * r) for t in range(18)], (255, 240, 200, 255))

def blanket(im, neck, col, light):
    """a small blanket round its shoulders, knotted in front, open where the arms come out"""
    (x0, y0), (x1, y1), L = neck; x0 += PAD; x1 += PAD; y0 += PAD; y1 += PAD; w = x1 - x0
    pts = bez((x1, y1), (x1 - w * 0.3, y1 + 12), (x0 + w * 0.3, y0 + 8), (x0 + 4, y0 - 4)) + bez((x0 + 4, y0 - 4), (x0 - 14, y0 + L * 0.3), (x0 - 24, y0 + L * 0.7), (x0 - 24, y0 + L)) + bez((x0 - 24, y0 + L), (x0 - 4, y0 + L + 10), (x0 + w * 0.2, y0 + L + 2), (x0 + w * 0.42, y0 + L * 0.94)) + bez((x0 + w * 0.42, y0 + L * 0.94), (x0 + w * 0.5, y0 + L * 0.6), (x0 + w * 0.8, y0 + L * 0.35), (x1, y1 + 14))
    shape(im, pts, col, stripe=(light, [bez((x0 - 30, y0 + L * k), (x0, y0 + L * (k + 0.1)), (x0 + w * 0.3, y0 + L * (k + 0.05)), (x0 + w, y0 + L * (k - 0.35))) for k in (0.86,)], 9))
    shape(im, [(x1 - 2 + math.cos(t / 8 * math.pi) * 9, y1 + 8 + math.sin(t / 8 * math.pi) * 8) for t in range(16)], light)

sheet = Image.open('src/assets/props/w2-props.webp').convert('RGBA')
cut = lambda x, y, w, h: sheet.crop((x, y, x + w, y + h))
art = lambda path, x, y, w, h: Image.open(f'src/assets/{path}').convert('RGBA').crop((x, y, x + w, y + h))

def fur(im, x, y, a, b, at):
    """a spot goes under its own fur, the color of the fur at `at`"""
    c = im.getpixel(at); m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse((x - a, y - b, x + a, y + b), fill=255); m = m.filter(ImageFilter.GaussianBlur(1.3)); m = ImageChops.multiply(m, im.getchannel('A')); im.paste(Image.new('RGBA', im.size, c[:3] + (255,)), (0, 0), m)
def line(im, pts, wide=3.2):
    big = Image.new('RGBA', (im.width * K, im.height * K)); d = ImageDraw.Draw(big); P = [(x * K, y * K) for x, y in pts]; d.line(P, fill=INK, width=int(wide * K), joint='curve'); r = wide * K / 2
    for x, y in (P[0], P[-1]): d.ellipse((x - r, y - r, x + r, y + r), fill=INK)
    im.alpha_composite(big.resize(im.size, Image.LANCZOS))
def poly(im, pts, col):
    m = Image.new('L', (im.width * K, im.height * K), 0); ImageDraw.Draw(m).polygon([(x * K, y * K) for x, y in pts], fill=255); im.paste(col, (0, 0), m.resize(im.size, Image.LANCZOS))
def lid(im, x, y, a, b, at):
    """an eye shut: one soft arc hanging down, nothing else"""
    fur(im, x, y, a + 3, b + 3, at); line(im, bez((x - a * .85, y), (x - a * .5, y + b * .62), (x + a * .5, y + b * .62), (x + a * .85, y)), 3.6)
smile = lambda im, x, y, w: line(im, bez((x - w, y - 2), (x - w * .4, y + 3), (x + w * .4, y + 3), (x + w, y - 2)), 2.8)
def beak(im, u, lower, head, tip):
    """a beak shut: the lower half goes (what of it lay on the head under down, the rest into the air) and a thin lip lies under the upper one"""
    c = im.getpixel((head - 30, u[0][1] + 6)); left = [(min(x, head), y) for x, y in lower]; poly(im, lower, (0, 0, 0, 0)); poly(im, left, c)
    poly(im, u + tip, (226, 122, 48, 255)); line(im, [u[0]] + tip[::-1] + [u[-1]], 2.6)

# box in w2-props; eyes (x, y, half width, half height, where its fur is); then the cap (top of the head, slope, width); the blanket (the neck's back and front, how long)
WALK = {
  'duck': [((0, 2343, 168, 249), [(112, 52, 9, 12, (92, 48))]), ((172, 2337, 168, 255), [(112, 53, 9, 12, (92, 48))])],
  'otter': [((344, 2330, 211, 262), [(149, 46, 9, 9, (128, 44)), (184, 41, 5, 7, (171, 38))]), ((559, 2326, 206, 266), [(149, 46, 9, 9, (128, 44)), (184, 41, 5, 7, (171, 38))])],
  'capy': [((769, 2338, 165, 254), [(82, 40, 12, 13, (102, 48))]), ((938, 2335, 157, 257), [(78, 40, 12, 13, (98, 48))])],
}
WEAR = {'duck': ((90, 14, 6, 80), ((50, 104), (122, 104), 84)), 'otter': ((138, 10, 4, 100), ((94, 98), (172, 98), 92)), 'capy': ((82, 14, 4, 90), ((30, 112), (126, 112), 92))}
SIT = {
  'duck': ((450, 1811, 158, 210), [(75, 66, 13, 14, (96, 58)), (124, 67, 11, 13, (104, 58))], (100, 8, 0, 88), ((34, 108), (118, 122), 62)),
  'otter': ((1839, 1552, 201, 220), [(115, 57, 13, 13, (140, 45)), (174, 54, 11, 12, (150, 42))], (142, 8, 2, 100), ((86, 104), (176, 112), 74)),
  'capy': ((1656, 1552, 179, 220), [(99, 47, 14, 14, (122, 40))], (86, 10, 6, 84), ((40, 100), (136, 116), 78)),
}
CLIMB = {
  'duck': ((1345, 2170, 293, 154), [(232, 57, 9, 12, (212, 50))], (208, 18, 8, 84), ((172, 72), (92, 72), (96, 120), (186, 118))),
  'otter': ((1345, 2328, 295, 186), [(233, 43, 10, 10, (214, 36)), (266, 33, 4, 7, (252, 28))], (214, 8, 4, 98), ((174, 78), (92, 94), (104, 140), (192, 128))),
  'capy': ((1644, 2170, 267, 152), [(198, 37, 12, 13, (178, 48))], (202, 14, 4, 84), ((152, 48), (58, 62), (58, 116), (168, 110))),
}
WHO = [ # (its cap or its blanket, their color, their light); in this order the toy knows them: sleepArt.ts
  ('duck', 'cap', (92, 84, 214), (206, 204, 255)), ('otter', 'cap', (240, 120, 60), (255, 226, 178)), ('pup', '', 0, 0), ('capy', 'cap', (74, 176, 96), (222, 250, 196)),
  ('duck', 'blanket', (214, 66, 92), (255, 208, 206)), ('otter', 'blanket', (64, 186, 190), (208, 250, 240)), ('capy', 'blanket', (112, 160, 246), (222, 236, 255)),
]
def on(own): im = Image.new('RGBA', (own.width + 2 * PAD, own.height + 2 * PAD)); im.alpha_composite(own, (PAD, PAD)); return im
def walks(kind, f, wear, col, light):
    box, eyes = WALK[kind][f]; own = cut(*box)
    for e in eyes: lid(own, *e)
    if kind == 'duck': beak(own, [(121, 71), (135, 74), (150, 70)], [(121, 73), (135, 76), (152, 71), (159, 79), (152, 88), (136, 88), (124, 81)], 139, [(146, 77), (134, 80), (125, 77)])
    im = on(own); (cap(im, WEAR[kind][0], col, light) if wear == 'cap' else blanket(im, WEAR[kind][1], col, light)); return im
def happy(own, kind, neck):
    """its head as it walks on its shoulders as it sits (as 8-8's nest has them): in 2-8's cages, where the sitting pictures come from, they look sad in their sleep"""
    (bx, eyes), n = WALK[kind][0], WEAR[kind][1]; h = cut(*bx)
    for e in eyes: lid(h, *e)
    if kind == 'duck': beak(h, [(121, 71), (135, 74), (150, 70)], [(121, 73), (135, 76), (152, 71), (159, 79), (152, 88), (136, 88), (124, 81)], 139, [(146, 77), (134, 80), (125, 77)])
    cx, cy = [(neck[0][i] + neck[1][i]) / 2 for i in (0, 1)]; nx, ny = [(n[0][i] + n[1][i]) / 2 for i in (0, 1)]; dx, dy = round(cx - nx) + HEAD[kind][0], round(cy - ny) + HEAD[kind][1]; k = own.width + 40
    if kind == 'otter': # (gray there, brown as it walks; its bib stays pale)
        tint = Image.merge('RGBA', (*(c.point(lambda v, q=q: min(255, round(v * q))) for c, q in zip(own.split()[:3], (1.2, .97, .86))), own.getchannel('A'))); own = Image.composite(tint, own, own.convert('L').point(lambda v: round(255 * max(0, min(1, (165 - v) / 50)))))
    # (its shoulders fall away from the neck, with a line of ink along them)
    yl, half, fall = HEAD[kind][2:]; x0 = cx + HEAD[kind][0]; curve = [(x, yl + fall * (max(0, abs(x - x0) - half * .6) / half) ** 1.5) for x in range(-20, own.width + 21, 2)]
    was = own.getchannel('A'); a = was.copy(); ImageDraw.Draw(a).polygon([(-20, -20), *curve, (own.width + 20, -20)], fill=0); own.putalpha(a); ink = own.copy(); line(ink, [(x, y + 1.5) for x, y in curve if abs(x - x0) > half * .95] if kind == 'duck' else [(x, y + 1.5) for x, y in curve], 3.4); ink.putalpha(ImageChops.multiply(ink.getchannel('A'), was.point(lambda v: 255 if v > 200 else 0))); own = ink
    m = Image.new('L', h.size, 0); g = ImageDraw.Draw(m); low = yl - dy + 12; g.rectangle((0, 0, h.width, low), fill=255); m = m.filter(ImageFilter.GaussianBlur(5)); g = ImageDraw.Draw(m); g.rectangle((0, 0, h.width, low - 14), fill=255); h.putalpha(ImageChops.multiply(m, h.getchannel('A')))
    return own, h, (dx, dy)
# (how far the walking head is moved from neck on neck; the row of the sitting picture where its own head ends; half its neck; how steep its shoulders fall)
HEAD = {'duck': (4, 0, 108, 34, 20), 'otter': (0, 0, 98, 40, 26)}
def sits(kind, wear, col, light):
    box, eyes, top, neck = SIT[kind]; own = cut(*box)
    if kind in HEAD:
        own, h, (dx, dy) = happy(own, kind, neck); t = WEAR[kind][0]; im = on(own); im.alpha_composite(h, (PAD + dx, PAD + dy)); (cap(im, (t[0] + dx, t[1] + dy, *t[2:]), col, light) if wear == 'cap' else blanket(im, neck, col, light)); return im
    if kind == 'duck': fur(own, 77, 48, 12, 9, (96, 44)); fur(own, 118, 47, 10, 8, (100, 40)); fur(own, 64, 62, 9, 12, (58, 84)); fur(own, 70, 78, 12, 6, (60, 88))
    if kind == 'otter': fur(own, 113, 38, 12, 9, (136, 36)); fur(own, 171, 35, 10, 9, (150, 34)); fur(own, 151, 92, 16, 8, (134, 100)); smile(own, 151, 90, 9)
    if kind == 'capy': fur(own, 100, 34, 14, 7, (124, 34)); fur(own, 155, 101, 13, 7, (141, 96)); smile(own, 154, 99, 8)
    for e in eyes: lid(own, *e)
    im = on(own); (cap(im, top, col, light) if wear == 'cap' else blanket(im, neck, col, light)); return im
def climbs(kind, wear, col, light):
    box, eyes, top, (n, r, d, b) = CLIMB[kind]; own = cut(*box)
    if kind == 'duck': # (out of the water: its ripple goes)
        px = own.load()
        for x in range(own.width):
            for y in range(own.height):
                q = px[x, y]
                if (y > 141 and max(q[:3]) - min(q[:3]) < 60) or y > 148 or (x < 38 and y > 121) or (x < 110 and y > 140): px[x, y] = (0, 0, 0, 0)
    for e in eyes: lid(own, *e)
    if kind == 'duck': beak(own, [(242, 77), (255, 81), (270, 79)], [(242, 79), (255, 83), (271, 79), (280, 87), (272, 95), (256, 94), (245, 88)], 259, [(266, 85), (254, 87), (246, 83)])
    im = on(own)
    if wear == 'cap': cap(im, top, col, light); return im
    n, r, d, b = [(x + PAD, y + PAD) for x, y in (n, r, d, b)]; mid = lambda u, v, dy: ((u[0] + v[0]) / 2, (u[1] + v[1]) / 2 + dy)
    shape(im, bez(n, mid(n, r, -6), mid(n, r, -4), r) + bez(r, (r[0] - 10, r[1] + 14), (d[0] - 8, d[1] - 12), d) + bez(d, mid(d, b, 14), mid(d, b, 6), b) + bez(b, (b[0] + 6, b[1] - 14), (n[0] + 14, n[1] + 20), n), col, stripe=(light, [bez((r[0] + 9, r[1] - 12), (r[0] + 1, r[1] + 14), (d[0] + 4, d[1] - 10), (d[0] + 13, d[1] + 14))], 8)); return im

OUT = {} # name: (picture, its box in the world from its foot's middle: x, y, w, h)
def put(name, im, k, fx, fy):
    """`k`: px of the world for one of the picture; (fx, fy) its own (0, 0)"""
    b = im.getbbox(); im = im.crop(b); OUT[name] = (im, ((b[0] - fx) * k, (b[1] - fy) * k, im.width * k, im.height * k))
TALL = {'duck': 45 / 249, 'otter': 46 / 262, 'capy': 46 / 254}
for i, (kind, wear, col, light) in enumerate(WHO):
    if kind == 'pup': continue
    c, l = col + (255,), light + (255,); k = TALL[kind]
    for f in (0, 1): im = walks(kind, f, wear, c, l); w, h = WALK[kind][f][0][2:]; put(f'{i}{"ab"[f]}', moon(im), k, PAD + w / 2, PAD + h)
    im = sits(kind, wear, c, l); w, h = SIT[kind][0][2:]; put(f'{i}s', moon(im), k, PAD + w / 2, PAD + h)
    im = moon(climbs(kind, wear, c, l)).rotate(79, resample=Image.BICUBIC, expand=True); put(f'{i}c', im, k, im.width / 2, im.height / 2)
pup = Image.open('src/assets/w3-39/pup-stand.webp').convert('RGBA'); pup = pup.resize((pup.width * 2, pup.height * 2), Image.LANCZOS); lid(pup, 168, 50, 11, 12, (150, 44))
im = on(pup); cap(im, (146, 22, 20, 84), (58, 84, 190, 255), (240, 244, 255, 255), 1.5, True); im = moon(im); put('2a', im, 47 / 210, PAD + 105, PAD + 114); im = im.rotate(82, resample=Image.BICUBIC, expand=True); put('2c', im, 47 / 210, im.width / 2, im.height / 2)
dot = Image.open('src/assets/characters/dot-perch-atlas.webp').convert('RGBA').crop((264, 206, 528, 412)); lid(dot, 119, 42, 9, 10, (104, 30)); put('dot', moon(on(dot)), 36 / 206, PAD + 132, PAD + 200)

# --- the tree
NIGHT = lambda im, a: Image.composite(im, im, im.getchannel('A')) if not a else Image.merge('RGBA', (*Image.blend(im.convert('RGB'), Image.new('RGB', im.size, (10, 16, 48)), a).split(), im.getchannel('A')))
bough = art('kits/w8.webp', 851, 617, 578, 198); bark = bough.crop((0, 53, 578, 148)); B = .3
put('bark', bark, B, 0, 2)
for n, (x, y, w, h) in enumerate([(52, 0, 62, 52), (328, 20, 82, 32), (460, 0, 94, 52), (54, 149, 92, 49), (403, 148, 62, 44)]): put(f'leaf{n}', bough.crop((x, y, x + w, y + h)), B, w / 2, h - 1 if n < 3 else 1)
trunk = art('kits/w8.webp', 1742, 0, 218, 292); 
# (woven, not stretched: strips of it at their own sharpness side by side, each moved up or down and every other one turned round, running out into its neighbour, so no line stops and nothing
#  is its own mirror; over it the one great strip, faint, for the light and dark of the whole. Its lower half is the upper one turned over: it runs on without end)
BW, BH, Z = 680, 365, 1.25
def up(im, d): return ImageChops.offset(im, 0, d)
strip = trunk.convert('RGB').resize((round(218 * Z), BH), Image.LANCZOS); weave = Image.new('RGB', (BW, 2 * BH)); tall = Image.new('RGB', (strip.width, 2 * BH)); tall.paste(strip, (0, 0)); tall.paste(strip.transpose(Image.FLIP_TOP_BOTTOM), (0, BH))
join = 90; x = -40
for n, (d, turn) in enumerate([(0, False), (230, True), (470, False), (610, True)]):
    q = up(tall, d); q = q.transpose(Image.FLIP_LEFT_RIGHT) if turn else q; m = Image.new('L', q.size, 255)
    if n: m.paste(Image.linear_gradient('L').rotate(90).resize((join, q.height)), (0, 0))
    weave.paste(q, (x, 0), m); x += q.width - join
great = Image.new('RGB', (218, 584)); great.paste(trunk.convert('RGB'), (0, 0)); great.paste(trunk.convert('RGB').transpose(Image.FLIP_TOP_BOTTOM), (0, 292)); great = great.resize((BW, 2 * BH), Image.BICUBIC).filter(ImageFilter.GaussianBlur(14))
weave = Image.blend(weave, great, .42); moonlit = Image.blend(weave, Image.new('RGB', weave.size, (124, 130, 170)), .4); 
dark = Image.new('L', (BW, 1)); at = [(0, .8), (.1, .62), (.3, .12), (.5, 0), (.7, .12), (.9, .62), (1, .8)] # (the moon lies on its middle, so whoever climbs there stands against something lighter; dark at both sides)
for x in range(BW): u = x / (BW - 1); k = next(n for n in range(6) if u <= at[n + 1][0]); (a0, v0), (a1, v1) = at[k], at[k + 1]; dark.putpixel((x, 0), round(255 * (v0 + (v1 - v0) * (u - a0) / (a1 - a0))))
moonlit.paste((9, 15, 46), (0, 0), dark.resize(moonlit.size)); put('trunk', moonlit.convert('RGBA'), 566 / BW, 0, 0)
side = art('kits/w8.webp', 196, 5, 268, 330) # (its first rows are the edge it was cut at)
for lit in (1, 0):
    for n, x in (('l', 0), ('r', 192)): put(f'rim{n}{lit}', NIGHT(side.crop((x, 0, x + 76, 330)), 0 if lit else .6), .5, 0, 0)
nest = art('w6to10/props-made/w8c.webp', 962, 196, 312, 181); put('nest', nest, .4, 156, 181)
# three shelves of the fungus: the plain one; a smaller one, turned round; the one with moss on it (its two little caps glow). The step is at y 0
f = Image.open('src/assets/w6to10/props-made/w8fungus.webp').convert('RGBA'); plain, moss = f.crop((0, 0, 300, 119)), f.crop((304, 0, 604, 164))
put('step0', plain, .09, 150, 8); put('step1', plain.transpose(Image.FLIP_LEFT_RIGHT).resize((250, 128), Image.LANCZOS), .085, 125, 8); put('step2', moss, .092, 150, 44)
# their door: a knothole. Its lip is the trunk's own bark, with a hard edge, lit from the left as the trunk is
hollow = art('w6to10/props-made/w8c.webp', 0, 484, 395, 481); cx, cy = 243, 217; ring = [(cx + math.cos(t / 48 * 2 * math.pi) * (74 + 4 * math.sin(t * 1.7)), cy + math.sin(t / 48 * 2 * math.pi) * (107 + 5 * math.sin(t * 2.3 + 1)) - 4) for t in range(48)]
m = Image.new('L', (395 * K, 481 * K), 0); ImageDraw.Draw(m).polygon([(x * K, y * K) for x, y in ring], fill=255); m = m.resize((395, 481), Image.LANCZOS); knot = NIGHT(hollow, .34); knot.putalpha(ImageChops.multiply(m, knot.getchannel('A')))
big = Image.new('RGBA', (395 * K, 481 * K)); d = ImageDraw.Draw(big); P = [(x * K, y * K) for x, y in ring]; lit = [(x + 5 * K, y + 1 * K) for x, y in P if x < cx * K and y < (cy + 60) * K]; d.line(lit, fill=(128, 176, 224, 190), width=5 * K, joint='curve'); d.line(P + P[:2], fill=(16, 14, 34, 255), width=int(4.5 * K), joint='curve'); knot.alpha_composite(big.resize((395, 481), Image.LANCZOS)); put('knot', knot, .42, cx, cy + 104)

# --- the ground: the stump they go round, the post one walks against, the leaf that catches them (laid flat), leaves enough to hide behind
whole = Image.open('src/assets/kits/w8.webp').convert('RGBA')
def island(im, x, y):
    """the one piece of a sheet that (x, y) lies on"""
    a = im.getchannel('A').point(lambda v: 255 if v > 40 else 0); ImageDraw.floodfill(a, (x, y), 128); m = a.point(lambda v: 255 if v == 128 else 0); b = m.getbbox(); return im.crop(b)
stump, post = island(whole, 495, 980), island(whole, 1290, 250); put('stump', stump, 74 / stump.width, stump.width / 2, stump.height); put('post', post, 42 / post.width, post.width / 2, post.height)
leaf = art('w6to10/props-made/w8c.webp', 698, 0, 260, 322).rotate(-62, resample=Image.BICUBIC, expand=True); leaf = leaf.crop(leaf.getbbox()); leaf = leaf.resize((leaf.width, round(leaf.height * .42)), Image.LANCZOS); put('float', leaf, 54 / leaf.width, leaf.width / 2, leaf.height * .5)
tree = island(whole, 300, 300); tree = tree.crop((0, 5, tree.width, tree.height)); put('tree', tree, .52, tree.width / 2, tree.height) # (the last one: its flared foot; above it the bark runs on, sleepArt.ts)
# (the bush: World 1's berry bush, w1-1109/M-12-i, turned to night leaf by leaf and lit by the moon from above as one round clump: 8-6's own way with its crowns, ART-W6's reference/art/w8-treetops/crowns.py
#  on t-art-w6: crown('bush', 'M-12-i.png', (0, 0, 615, 498), [(0, 470), (615, 470)], 128, [(.42, .30, .30), (.17, .62, .22), (.76, .52, .25), (.5, .84, .24)], wood=False, leaf=62, gain=1.12), HI 2.6.
#  Its lowest leaves hang over the edge of its plank)
bush = Image.open('reference/art/w8-sleepers/bush-night.png').convert('RGBA'); deep = bush.convert('L').point(lambda v: round(max(0, 1 - v / 120) * 58)) # (night, but not black: its lowest leaves are seen too)
bush = Image.merge('RGBA', (*Image.composite(Image.new('RGB', bush.size, (58, 74, 140)), bush.convert('RGB'), deep).split(), bush.getchannel('A'))); put('bush', bush, 132 / bush.width, bush.width / 2, bush.height - 34)

# --- POKEY AS THE HAMMOCK, all of it his own paint: his body as he hangs between two vines (hero-climb2), laid on its back: feet to the left, belly up, bag down; one arm as he hangs on a rope (hero-rope);
# his heads from the story's faces, looking left along himself. The game lays the body along his belly's line in slices (sleepArt.ts)
def only(im, pts):
    """what lies inside the line `pts` (soft by a pixel)"""
    m = Image.new('L', (im.width * K, im.height * K), 0); ImageDraw.Draw(m).polygon([(x * K, y * K) for x, y in pts], fill=255); im = im.copy(); im.putalpha(ImageChops.multiply(im.getchannel('A'), m.resize(im.size, Image.LANCZOS))); return im
def brown(im):
    """its black strokes in the brown of his other pictures"""
    import numpy as np
    a = np.asarray(im).astype(float).copy(); v = a[..., :3].max(-1); t = np.clip((95 - v) / 70, 0, 1)[..., None]; a[..., :3] = a[..., :3] * (1 - t) + np.array([92, 50, 30]) * t; return Image.fromarray(a.astype('uint8'), 'RGBA')
hang = brown(Image.open('src/assets/hero/hero-climb2.webp').convert('RGBA').crop((1310, 0, 1637, 385)))
body = only(hang, [(96, 205), (112, 196), (113, 178), (126, 158), (146, 143), (204, 138), (212, 168), (218, 205), (220, 250), (212, 300), (204, 340), (206, 384), (100, 384), (96, 300)]).transpose(Image.TRANSVERSE); put('ham', body, .32, 0, 0)
rope = Image.open('src/assets/hero/hero-rope.webp').convert('RGBA').crop((0, 0, 89, 224)); arm = only(rope, [(63, 0), (89, 0), (89, 62), (82, 82), (74, 98), (67, 92), (70, 72), (72, 60), (72, 52), (68, 44), (66, 30), (64, 18)]).transpose(Image.TRANSVERSE); put('hama', arm, .46, 0, 0)
story = Image.open('src/assets/hero/hero-story.webp').convert('RGBA')
# (with nobody on him: awake as in 'look', and the mouth of 'smile'. The two faces are one drawing but for eyes and mouth, so it lies there to the pixel)
FACES = {n: story.crop((x, y, x + 188, y + 188)) for n, (x, y) in {'look': (578, 634), 'oh': (770, 634), 'gasp': (384, 834), 'smile': (192, 834)}.items()}
at = Image.new('L', (188, 188), 0); ImageDraw.Draw(at).polygon([(84, 109), (94, 106), (102, 108), (134, 108), (138, 105), (146, 108), (146, 129), (84, 129)], fill=255)
FACES['soft'] = Image.composite(FACES['smile'], FACES['look'], at.filter(ImageFilter.GaussianBlur(.8)))
for n, face in FACES.items():
    head = only(face, [(0, 0), (188, 0), (188, 100), (163, 108), (157, 128), (147, 142), (132, 152), (110, 158), (88, 158), (68, 153), (50, 144), (37, 131), (28, 115), (20, 100), (0, 90)])
    d = ImageDraw.Draw(head); d.line([(33, 123), (41, 135), (51, 143), (68, 152), (88, 157), (110, 157), (131, 151), (146, 141), (155, 128)], fill=(108, 60, 36, 255), width=3, joint='curve'); put(f'ham{n}', head.transpose(Image.FLIP_LEFT_RIGHT), .29, 188 - 94, 90)
# (curled up asleep, for the rim of their bed and to roll with one in his arms; and the great yawn before it, out of his own standing clip)
curl = story.crop((822, 1218, 968, 1353)); put('curl', curl, .434, 73, 131)
clip = Image.open('src/assets/hero/clips/idle-yawn.webp').convert('RGBA')
for n, f in enumerate((19, 23, 27, 34, 44)): put(f'yawn{n}', clip.crop((f % 8 * 214, f // 8 * 210, f % 8 * 214 + 214, f // 8 * 210 + 210)), 89 / 200, 107, 205)

# --- packed in rows, each part no sharper than it is drawn
W, x, y, row, AT, place = 1536, 0, 0, 0, {}, []
for n, (im, box) in sorted(OUT.items(), key=lambda q: -q[1][1][3] * (SHARP if q[0][0].isdigit() or q[0] in ('dot', 'nest', 'knot') else WOOD)):
    s = min(1, (SHARP if n[0].isdigit() or n in ('dot', 'nest', 'knot') or n.startswith('step') else WOOD) * box[2] / im.width); im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    if x + im.width + 2 > W: x, y, row = 0, y + row + 2, 0
    place.append((im, x, y)); AT[n] = [x, y, im.width, im.height, *[round(v, 2) for v in box]]; x += im.width + 2; row = max(row, im.height)
atlas = Image.new('RGBA', (W, y + row)); [atlas.alpha_composite(im, (a, b)) for im, a, b in place]
atlas.save('src/assets/w8/sleepers.webp', quality=88, alpha_quality=92, method=6); open('src/assets/w8/sleepers.json', 'w').write('{\n' + ',\n'.join(f'"{n}":{json.dumps(v, separators=(",", ":"))}' for n, v in sorted(AT.items())) + '\n}\n'); print(atlas.size, len(AT), 'parts')
if '--sheet' in sys.argv:
    b = Image.new('RGBA', atlas.size, (20, 28, 68, 255)); b.alpha_composite(atlas); b.convert('RGB').save(sys.argv[sys.argv.index('--sheet') + 1], quality=90)
