# The before and after sheets. python3 sheets.py <folder with b/ and a/ (game stills before, after)>   from the repo's root
import sys, os
from PIL import Image, ImageDraw, ImageFont
S = sys.argv[1] + '/'; D = 'reference/art/w7-covers/'; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
def sheet(items, h, per, out):
    ims = []
    for f, t in items:
        p = [Image.open(S + q + f + '.png').convert('RGB') for q in ('b/', 'a/')]; p = [i.resize((round(i.width * h / i.height), h), Image.LANCZOS) for i in p]; o = Image.new('RGB', (p[0].width * 2 + 6, h + 34), (255, 255, 255)); o.paste(p[0], (0, 34)); o.paste(p[1], (p[0].width + 6, 34)); d = ImageDraw.Draw(o); d.text((4, 4), t + ': live now', font=F, fill=0); d.text((p[0].width + 10, 4), 'covered', font=F, fill=0); ims.append(o)
    W = (ims[0].width + 20) * per; n = -(-len(ims) // per); s = Image.new('RGB', (W, n * (h + 48)), (255, 255, 255))
    for i, o in enumerate(ims): s.paste(o, ((i % per) * (o.width + 20), (i // per) * (h + 48)))
    s.save(out, quality=88)
sheet([('7-4-up-1262', '7-4'), ('7-1-up-7973', '7-1'), ('7-7-up-4807', '7-7'), ('7-2-up-2631', '7-2')], 1000, 2, D + 'before-after-upright.jpg')
sheet([('7-4-side-1892', '7-4'), ('7-1-side-9302', '7-1'), ('7-1-side-31892', '7-1'), ('7-7-side-9614', '7-7'), ('7-7-side-18027', '7-7'), ('7-2-side-877', '7-2')], 520, 1, D + 'before-after-sideways.jpg')
items = [('w7-near', (1980, 880, 3180, 1420)), ('w7-far', (560, 20, 1080, 1000)), ('w7dawn-far', (640, 60, 1080, 800)), ('w7dawn-mid', (0, 800, 360, 1180)), ('w7dusk-mid', (90, 560, 460, 1060)), ('w7dusk-mid', (740, 500, 990, 720)), ('w7court-mid', (780, 940, 1000, 1200)), ('w7court-mid', (1420, 1000, 1680, 1200)), ('w7-mid', (160, 820, 380, 1020)), ('w7-mid', (660, 580, 840, 760))]
x = y = 0; s = Image.new('RGB', (1900, 2600), (255, 255, 255))
for n, b in items:
    r = []
    for p in ('src/assets/backdrops/', D + 'strips/'):
        i = Image.open(p + n + '.webp').convert('RGBA').crop(b); g = Image.new('RGBA', i.size, (150, 150, 170, 255)); g.alpha_composite(i); r.append(g.convert('RGB').resize((round(i.width * 400 / i.height), 400), Image.LANCZOS))
    o = Image.new('RGB', (r[0].width * 2 + 4, 430), (255, 255, 255)); o.paste(r[0], (0, 30)); o.paste(r[1], (r[0].width + 4, 30)); ImageDraw.Draw(o).text((2, 2), n, font=F, fill=0)
    if x + o.width > 1900: x = 0; y += 440
    s.paste(o, (x, y)); x += o.width + 14
s.crop((0, 0, 1900, y + 440)).save(D + 'before-after-paint.jpg', quality=88)
