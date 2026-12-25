"""8-8's rooms in paint we own ($0, nothing made): cuts the pieces out of our own sheets, a little night on each, and writes them for paint8.js.
  python3 cut8.py <folder lids.py wrote (t-eng-w6herd, reference/art/w8-sleepers)> <pieces.json>   (from the repo's root)"""
import base64, io, json, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter
SEVEN, OUT = sys.argv[1:3]
def url(im): b = io.BytesIO(); im.save(b, 'WEBP', quality=92); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def cut(path, x, y, w, h): return Image.open(f'src/assets/{path}').convert('RGBA').crop((x, y, x + w, y + h))
def whole(im):
    """the leaves alone: the moths that fly by themselves over them go"""
    m = im.getchannel('A').point(lambda v: 255 if v > 40 else 0); ImageDraw.floodfill(m, (im.width // 2, im.height - 2), 128); keep = m.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(5)); q = im.copy(); q.putalpha(ImageChops.darker(im.getchannel('A'), keep))
    # (and the two that sit on them and glow: a patch of the same leaf over each. No glowing leaves in World 8)
    for (x, y), (u, v), n in (((1368, 402), (1262, 372), 40), ((244, 508), (150, 462), 44)):
        spot = Image.new('L', (2 * n, 2 * n), 0); ImageDraw.Draw(spot).ellipse((7, 7, 2 * n - 7, 2 * n - 7), fill=255); q.paste(q.crop((u - n, v - n, u + n, v + n)), (x - n, y - n), spot.filter(ImageFilter.GaussianBlur(4)))
    return q
def soft(im):
    """a tuft of moss out of the long strip: its ends round, its foot gone into the bark"""
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse((4, -50, im.width - 4, im.height - 4), fill=255); q = im.copy(); q.putalpha(ImageChops.darker(im.getchannel('A'), m.filter(ImageFilter.GaussianBlur(4)))); return q
def sawn():
    """World 2's short log, its sawn end at both ends: the half with the rings, and the same turned round"""
    q = cut('props/w2-props.webp', 158, 2035 + 25, 142, 106); m = Image.new('RGBA', (284, 106)); m.alpha_composite(q, (142, 0)); m.alpha_composite(q.transpose(Image.FLIP_LEFT_RIGHT), (0, 0))
    bark = night(m, (190, 200, 250)); ends = Image.new('L', m.size, 0); d = ImageDraw.Draw(ends); d.rectangle((0, 0, 27, 106), fill=255); d.rectangle((257, 0, 284, 106), fill=255); q = ImageChops.screen(m.convert('RGB'), Image.new('RGB', m.size, (40, 44, 60))).convert('RGBA'); q.putalpha(m.getchannel('A')); return Image.composite(q, bark, ends)
def moonlit(im, top, deep):
    """moonlight along its top edge, `deep` px down into the bark, and its underside in the shade: it stands out from the trunk behind"""
    a = im.getchannel('A'); up = Image.new('L', im.size, 0); d = ImageDraw.Draw(up)
    for y in range(top - 6, top + deep): d.line((0, y, im.width, y), fill=int(235 * (1 - max(0, y - top) / deep) ** 1.2))
    im = ImageChops.screen(im.convert('RGB'), Image.new('RGB', im.size, (34, 36, 44))).convert('RGBA'); lit = Image.composite(ImageChops.screen(im.convert('RGB'), Image.new('RGB', im.size, (176, 190, 216))), im.convert('RGB'), up); low = Image.new('L', im.size, 0); d = ImageDraw.Draw(low)
    for y in range(top + 45, top + 100): d.line((0, y, im.width, y), fill=int(120 * min(1, (y - top - 45) / 45)))
    lit = Image.composite(ImageChops.multiply(lit, Image.new('RGB', im.size, (120, 122, 176))), lit, low).convert('RGBA'); lit.putalpha(a); return lit
night = lambda im, c: (lambda m: (m.putalpha(im.getchannel('A')), m)[1])(ImageChops.multiply(im.convert('RGB'), Image.new('RGB', im.size, c)).convert('RGBA'))
def up(im): q = ImageChops.screen(im.convert('RGB'), Image.new('RGB', im.size, (58, 62, 78))).convert('RGBA'); q.putalpha(im.getchannel('A')); return q
def roots():
    """World 6's great roots (a root shelf, its mossy top left away), in the earth: blue, and quiet, and gone toward the bottom"""
    q = night(cut('w6/ledges.webp', 604, 108, 600, 269), (118, 134, 196)); m = Image.new('L', q.size, 0); d = ImageDraw.Draw(m)
    for y in range(q.height): d.line((0, y, q.width, y), fill=int(235 * min(1, (q.height - y) / 120)))
    q.putalpha(ImageChops.multiply(q.getchannel('A'), m)); return q
def half(left):
    """the log split: one half, broken where it came apart, the pale wood in the break"""
    q = sawn(); q = q.crop((0, 0, 150, 106)) if left else q.crop((134, 0, 284, 106)); pale = q.crop((4, 20, 22, 86) if left else (128, 20, 146, 86)).resize((40, 106)); inn = 112 if left else 0
    w = Image.new('RGBA', q.size); w.alpha_composite(q); w.paste(pale, (inn, 0), pale); jag = [(0, 0), (9, 10), (-7, 22), (12, 33), (0, 46), (14, 58), (-5, 70), (10, 82), (-3, 95), (6, 106)]
    def side(im, at):
        m = Image.new('L', im.size, 0); pts = [(at + (u if left else -u), v) for u, v in jag]; ImageDraw.Draw(m).polygon(([(0, 0)] + pts + [(0, 106)]) if left else ([(150, 0)] + pts + [(150, 106)]), fill=255); q = im.copy(); q.putalpha(ImageChops.darker(im.getchannel('A'), m)); return q
    r = side(w, 138 if left else 12); r.alpha_composite(side(q, 124 if left else 26)); return r
P = {'far': Image.open('src/assets/backdrops/w8night-far.webp'), 'near': whole(Image.open('src/assets/backdrops/w8night-near.webp').convert('RGBA').crop((0, 1130, 2850, 1736))), 'side': cut('kits/w8.webp', 196, 6, 268, 318), 'foot': cut('kits/w8.webp', 140, 300, 376, 305),
  'bough': moonlit(cut('kits/w8.webp', 851, 617, 578, 198), 53, 46), 'trunk': cut('kits/w8.webp', 1742, 0, 218, 292), 'fill': cut('ground/w8.webp', 0, 0, 1024, 1024), 'lip': cut('ground/w8.webp', 0, 2048, 1024, 160), 'hollow': night(cut('w6to10/props-made/w8c.webp', 0, 484, 395, 481), (150, 178, 255)),
  'log': sawn(), 'logL': half(True), 'logR': half(False), 'liana': up(cut('w6to10/props/props.webp', 1002, 0, 71, 420)), 'moss': soft(cut('kits/w8.webp', 1111, 868, 190, 84)), 'roots': roots(), 'nest': cut('w6to10/props-made/w8c.webp', 962, 190, 312, 187)}
nest = P['nest']; m = Image.new('L', nest.size, 255); ImageDraw.Draw(m).ellipse((27, -40, nest.width - 27, 79), fill=0); P['nestF'] = nest.copy(); P['nestF'].putalpha(ImageChops.darker(nest.getchannel('A'), m.filter(ImageFilter.GaussianBlur(1))))
# (their walking pictures: in the sitting ones, from 2-8's cages, they look sad in their sleep)
for n in ('capy-1-B', 'otter-1-B', 'duck-1-B', 'capy-2-B', 'otter-2-B', 'duck-2-B'):
    q = Image.open(f'{SEVEN}/{n}.png'); q = q.crop(q.getbbox()); P[n[:-2].replace('-', '')] = q.crop((0, 0, q.width, int(q.height * .56)))
q = Image.open(f'{SEVEN}/pup-bare.png'); P['pup'] = q.crop(q.getbbox())
json.dump({k: url(v) for k, v in P.items()}, open(OUT, 'w')); print(OUT, {k: v.size for k, v in P.items()})
