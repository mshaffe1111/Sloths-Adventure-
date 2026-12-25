"""(ENG-W6HERD's lids.py; here its last picture of the pup is without a cap: pup-bare.png)
8-7's little ones, tried with pictures we own ($0, nothing generated): the walking frames of 2-3's duckling, otter and capybara (w2-props) and 3-9's pangolin pup,
their eyes painted shut and each with a cap or a small blanket of its own color. A trial for one still, not art for the game.
  python3 lids.py <out folder> [--no-rim]      (from the repo's root)"""
import sys, math
from PIL import Image, ImageDraw, ImageFilter
K = 4
OUT, RIM = sys.argv[1], '--no-rim' not in sys.argv
sheet = Image.open('src/assets/props/w2-props.webp').convert('RGBA')
cut = lambda x, y, w, h: sheet.crop((x, y, x + w, y + h))
INK = (58, 28, 20, 255)
# box; eyes (x, y, half width, half height); top of the head (x, y, slope in degrees), its width; the neck's back and front, how far down the blanket hangs
KIND = {
  'duckA': ((0, 2343, 168, 249), [(113, 52, 11, 12)], (90, 14, 6, 80), ((50, 104), (122, 104), 84)),
  'duckB': ((172, 2337, 168, 255), [(112, 53, 11, 12)], (90, 14, 6, 80), ((50, 106), (122, 106), 84)),
  'otterA': ((344, 2330, 211, 262), [(149, 46, 10, 10), (185, 40, 6, 8)], (138, 10, 4, 100), ((94, 98), (172, 98), 92)),
  'otterB': ((559, 2326, 206, 266), [(149, 46, 10, 10), (185, 41, 6, 8)], (138, 10, 4, 100), ((94, 98), (172, 98), 92)),
  'capyA': ((769, 2338, 165, 254), [(82, 40, 14, 14)], (82, 14, 4, 90), ((30, 112), (128, 112), 92)),
  'capyB': ((938, 2335, 157, 257), [(78, 40, 14, 14)], (80, 14, 4, 90), ((28, 112), (124, 112), 92)),
}
PAD = 60

def lid(im, x, y, a, b):
    """the eye goes under its own fur, and a lid lies on it: one curve, hanging, three lashes"""
    px = im.load(); ring = []
    for t in range(0, 360, 12):
        q = px[int(x + math.cos(math.radians(t)) * (a + 4)), int(y + math.sin(math.radians(t)) * (b + 4))]
        if q[3] > 200 and sum(q[:3]) > 150: ring.append(q)
    ring.sort(key=lambda q: sum(q[:3])); fur = ring[len(ring) // 2] if ring else (150, 110, 80, 255)
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse((x - a - 1.5, y - b - 1.5, x + a + 1.5, y + b + 1.5), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(1.1)); im.paste(Image.new('RGBA', im.size, fur), (0, 0), m)
    big = Image.new('RGBA', (im.width * K, im.height * K)); d = ImageDraw.Draw(big)
    d.arc(((x - a) * K, (y - b * 0.9) * K, (x + a) * K, (y + b * 0.7) * K), 18, 162, fill=INK, width=int(3.4 * K))
    for t in (150, 118, 86) if a > 8 else (90,):
        u, v = math.cos(math.radians(t)), math.sin(math.radians(t)); X, Y = x + a * u, y - b * 0.1 + b * 0.8 * v
        d.line((X * K, Y * K, (X + u * 4) * K, (Y + 4) * K), fill=INK, width=int(1.8 * K))
    im.alpha_composite(big.resize(im.size, Image.LANCZOS))

def moon(im, wide=9):
    """a thin rim of moonlight round it: brown fur goes under in the dark trunk without one"""
    a = im.getchannel('A').filter(ImageFilter.MaxFilter(wide)).filter(ImageFilter.GaussianBlur(1.2)); rim = Image.new('RGBA', im.size, (196, 220, 255, 255)); rim.putalpha(a.point(lambda v: int(v * .9))); rim.alpha_composite(im); return rim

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

WHO = [ # (who, kind, cap or blanket, its color, its light)
  ('duck-1', 'duck', 'cap', (92, 84, 214), (206, 204, 255)), ('duck-2', 'duck', 'blanket', (214, 66, 92), (255, 208, 206)),
  ('otter-1', 'otter', 'cap', (240, 120, 60), (255, 226, 178)), ('otter-2', 'otter', 'blanket', (64, 186, 190), (208, 250, 240)),
  ('capy-1', 'capy', 'cap', (74, 176, 96), (222, 250, 196)), ('capy-2', 'capy', 'blanket', (112, 160, 246), (222, 236, 255)),
]
for name, kind, wear, col, light in WHO:
    for f in 'AB':
        box, eyes, top, neck = KIND[kind + f]; im = Image.new('RGBA', (box[2] + 2 * PAD, box[3] + 2 * PAD)); im.alpha_composite(cut(*box), (PAD, PAD))
        for x, y, a, b in eyes: lid(im, x + PAD, y + PAD, a, b)
        (cap if wear == 'cap' else blanket)(im, top if wear == 'cap' else neck, col + (255,), light + (255,)); (moon(im) if RIM else im).save(f'{OUT}/{name}-{f}.png')
pup = Image.open('src/assets/w3-39/pup-stand.webp').convert('RGBA'); pup = pup.resize((pup.width * 2, pup.height * 2), Image.LANCZOS)
im = Image.new('RGBA', (pup.width + 2 * PAD, pup.height + 2 * PAD)); im.alpha_composite(pup, (PAD, PAD)); lid(im, 168 + PAD, 52 + PAD, 12, 13)
im = moon(im) if RIM else im; im.save(f'{OUT}/pup-bare.png'); im.save(f'{OUT}/pup-B.png')

# --- on the pegs: the pictures of them paddling (w2-props), stretched out with their arms ahead: turned nose up, they climb
# box; eyes; the cap; the blanket over the back (neck, rump, rump's side, breast)
CLIMB = {
  'duck': ((1345, 2170, 293, 154), [(232, 57, 12, 15)], (208, 18, 8, 84), ((172, 72), (92, 72), (96, 120), (186, 118))),
  'otter': ((1345, 2328, 295, 186), [(234, 43, 11, 11), (266, 33, 5, 8)], (214, 8, 4, 98), ((174, 78), (92, 94), (104, 140), (192, 128))),
  'capy': ((1644, 2170, 267, 152), [(198, 37, 13, 13)], (202, 14, 4, 84), ((152, 48), (58, 62), (58, 116), (168, 110))),
}
def climber(kind, wear, col, light):
    box, eyes, top, (n, r, d, b) = CLIMB[kind]; own = cut(*box); im = Image.new('RGBA', (box[2] + 2 * PAD, box[3] + 2 * PAD))
    if kind == 'duck': # (out of the water: its ripple and the last of its wash go)
        px = own.load()
        for x in range(own.width):
            for y in range(own.height):
                q = px[x, y]
                if (y > 141 and max(q[:3]) - min(q[:3]) < 60) or y > 148 or (x < 38 and y > 121) or (x < 110 and y > 140): px[x, y] = (0, 0, 0, 0)
    im.alpha_composite(own, (PAD, PAD))
    for x, y, a, q in eyes: lid(im, x + PAD, y + PAD, a, q)
    if wear == 'cap': cap(im, top, col, light); return im
    n, r, d, b = [(x + PAD, y + PAD) for x, y in (n, r, d, b)]; mid = lambda u, v, dy: ((u[0] + v[0]) / 2, (u[1] + v[1]) / 2 + dy)
    shape(im, bez(n, mid(n, r, -6), mid(n, r, -4), r) + bez(r, (r[0] - 10, r[1] + 14), (d[0] - 8, d[1] - 12), d) + bez(d, mid(d, b, 14), mid(d, b, 6), b) + bez(b, (b[0] + 6, b[1] - 14), (n[0] + 14, n[1] + 20), n), col, stripe=(light, [bez((r[0] + 9, r[1] - 12), (r[0] + 1, r[1] + 14), (d[0] + 4, d[1] - 10), (d[0] + 13, d[1] + 14))], 8)); return im
for name, kind, wear, col, light in WHO:
    im = climber(kind, wear, col + (255,), light + (255,)); im = moon(im) if RIM else im
    for f, turn in (('C', 74), ('D', 84)): im.rotate(turn, resample=Image.BICUBIC, expand=True).save(f'{OUT}/{name}-{f}.png')
# the pup goes up the way it walks, nose first
for f, turn in (('C', 78), ('D', 86)): Image.open(f'{OUT}/pup-bare.png').rotate(turn, resample=Image.BICUBIC, expand=True).save(f'{OUT}/pup-{f}.png')
# Dot asleep on her feet: her perched picture and one eyelid
dot = Image.open('src/assets/characters/dot-perch-atlas.webp').convert('RGBA').crop((264, 206, 528, 412)); im = Image.new('RGBA', (dot.width + 2 * PAD, dot.height + 2 * PAD)); im.alpha_composite(dot, (PAD, PAD))
lid(im, 383 - 264 + PAD, 248 - 206 + PAD, 11, 11); (moon(im) if RIM else im).save(f'{OUT}/dot.png')
# sitting asleep: 2-8's little ones who sit in the reeds and wait, their eyes shut
SIT = {
  'duck': ((450, 1811, 158, 210), [(79, 67, 14, 15), (130, 67, 13, 15)], (100, 8, 0, 88), ((34, 108), (118, 122), 62)),
  'otter': ((1839, 1552, 201, 220), [(116, 58, 13, 13), (171, 54, 12, 12)], (142, 8, 2, 100), ((86, 104), (176, 112), 74)),
  'capy': ((1656, 1552, 179, 220), [(100, 45, 14, 14)], (86, 10, 6, 84), ((40, 100), (136, 116), 78)),
}
for name, kind, wear, col, light in WHO:
    box, eyes, top, neck = SIT[kind]; im = Image.new('RGBA', (box[2] + 2 * PAD, box[3] + 2 * PAD)); im.alpha_composite(cut(*box), (PAD, PAD))
    for x, y, a, b in eyes: lid(im, x + PAD, y + PAD, a, b)
    (cap if wear == 'cap' else blanket)(im, top if wear == 'cap' else neck, col + (255,), light + (255,)); (moon(im) if RIM else im).save(f'{OUT}/{name}-S.png')
