"""what we own for 8-8's three, pose by pose, and the nest with 8-7's own seven in it ($0). python3 sheet.py <lids.py's folder> <out.jpg>   (from the repo's root)"""
import json, re, sys
from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageFilter
sys.argv, who, out = ['paint.py', '/dev/null'], sys.argv[1], sys.argv[2]
exec(open(__file__.replace('sheet.py', 'paint.py')).read().split('P, A = {}, {}')[0])
LIFT = {'tayra': (58, 63, 100), 'ocelot': (26, 32, 56), 'harpy': (44, 50, 86)}; TS = {k: frames(f'{k}AtlasData.ts') for k in LIFT}
def pic(k, n): f = TS[k][n]; return moon(cut(f'enemies/{k}-atlas.webp', f['x'], f['y'], f['w'], f['h']), LIFT[k])
B = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
COLS = ['strolls, wide awake', 'up, and knocks on his head', 'on her back', 'asleep in bed', 'in bed: she has heard him', 'her tail along the bough']
ROWS = [('tayra', ['walk_1', 'alert_a', 'dead_back', 'dead_curl', None, None]), ('ocelot', ['walk_0', None, 'tumble', None, None, None]), ('harpy', ['walkB', 'stomp2', None, None, None, None])]
CW, CH, X0, Y0 = 268, 214, 118, 50; W = Image.new('RGB', (X0 + CW * 6 + 10, Y0 + CH * 3 + 330), (17, 24, 58)); d = ImageDraw.Draw(W)
for c, t in enumerate(COLS): d.text((X0 + CW * c + CW / 2, 26), t, font=B(15), fill=(214, 226, 255), anchor='mm')
for r, (k, fs) in enumerate(ROWS):
    d.text((14, Y0 + CH * r + CH / 2), k, font=B(20), fill=(255, 236, 190), anchor='lm')
    for c, n in enumerate(fs):
        x, y = X0 + CW * c, Y0 + CH * r; d.rounded_rectangle((x + 4, y + 4, x + CW - 4, y + CH - 4), 12, fill=(26, 36, 82) if n else (17, 24, 58), outline=(60, 78, 150) if n else (150, 96, 90), width=2)
        if n: im = pic(k, n); im.thumbnail((CW - 22, CH - 24), Image.LANCZOS); W.paste(im, (int(x + CW / 2 - im.width / 2), int(y + CH - 16 - im.height)), im)
        else: d.text((x + CW / 2, y + CH / 2), 'to make', font=B(18), fill=(226, 150, 138), anchor='mm')
# the nest: its back, the seven, its front rim over them
Y = Y0 + CH * 3 + 14; nest = cut('w6to10/props-made/w8c.webp', 962, 190, 312, 187); K = 1.5; nest = nest.resize((int(312 * K), int(187 * K)), Image.LANCZOS); N = Image.new('RGBA', (560, 420)); N.alpha_composite(nest, (46, 130))
def head(n, x, y, h, turn=0):
    im = Image.open(f'{who}/{n}.png'); im = im.crop(im.getbbox()); im = im.crop((0, 0, im.width, int(im.height * (.62 if 'pup' not in n else 1)))); k = h / im.height; im = im.resize((int(im.width * k), int(h)), Image.LANCZOS).rotate(turn, expand=True, resample=Image.BICUBIC); N.alpha_composite(im, (int(x - im.width / 2), int(y - im.height)))
for a in (('capy-1-S', 150, 232, 132, 8), ('otter-1-S', 236, 222, 134, 3), ('duck-1-S', 322, 222, 128, -4), ('capy-2-S', 408, 232, 128, -8), ('otter-2-S', 188, 262, 124, 6), ('duck-2-S', 366, 262, 118, -6), ('pup-B', 280, 268, 78, 0)): head(*a)
front = nest.copy(); m = Image.new('L', nest.size, 255); ImageDraw.Draw(m).ellipse((40, -60, nest.width - 40, 118), fill=0); front.putalpha(ImageChops.darker(front.getchannel('A'), m.filter(ImageFilter.GaussianBlur(1.5)))); N.alpha_composite(front, (46, 130))
q = N.crop(N.getbbox()); q.thumbnail((520, 300), Image.LANCZOS); W.paste(q, (X0 + 20, Y), q)
for k, t in enumerate(['The nest at the top of the tree: asleep in it, 8-7\'s own seven.', 'Painted already, eyes shut, each in its cap or blanket (ENG-W6HERD). Nothing to buy.', '', 'Our own paint, moonlight put round it; lids and caps of the seven by ENG-W6HERD\'s script.', 'Red frame: no picture of it yet. The tayra on her back has a cross for an eye: must be redone.']): d.text((X0 + 600, Y + 70 + k * 34), t, font=B(16), fill=(214, 226, 255))
W.save(out, quality=90); print(W.size)
