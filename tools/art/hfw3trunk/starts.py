"""ART-W3CAP-c (R-165.663): paste-up starts for the 3-1 TRUNK TOP (a trunk rising a little out of the floor, clearly continuing DOWN).
    python3 -I tools/art/hfw3trunk/starts.py <kits/w3.webp> <out dir>
The bark is World 3's own kit trunk (src/assets/kits/w3.webp, the twisted mossy trunk at 731-944 x 0-420), so the take matches the climb
trunk the engine draws. Each start: flat grey ground (cut.py's key), a dark floor slab across the lower third, the trunk passing THROUGH it
(its lower part drawn below the slab's top in a darker tone, as if seen in the floor's cut face) and standing ~0.6 Pokey above it with a
different top: a broken jagged top (A), a hollow open top with roots gripping the floor lip (B), a mossy split top with a dark hole (C)."""
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
kit, out = sys.argv[1], sys.argv[2]
G = (128, 128, 128)
bark = Image.open(kit).convert('RGBA').crop((731, 40, 944, 420))
W, H = 768, 1024
def base():
    im = Image.new('RGBA', (W, H), G + (255,))
    return im
def trunk(im, x0, top, bot, jag):
    t = bark.resize((260, bot - top))
    m = Image.new('L', t.size, 0); d = ImageDraw.Draw(m)
    pts = [(0, 40)] + [(int(260 * i / len(jag)), jag[i]) for i in range(len(jag))] + [(260, 40), (260, t.height), (0, t.height)]
    d.polygon(pts, fill=255)
    from PIL import ImageChops
    m = ImageChops.multiply(m, t.getchannel('A'))
    im.paste(t, (x0, top), m)
for name, jag, extra in [
    ('topA', [60, 10, 45, 0, 30, 55, 15, 40], 'broken'),
    ('topB', [30, 26, 22, 20, 22, 26, 30, 34], 'hollow'),
    ('topC', [50, 20, 40, 70, 70, 35, 10, 30], 'split')]:
    im = base(); d = ImageDraw.Draw(im)
    floor = 640
    trunk(im, 254, 300, 1024, jag)
    # the floor slab: mossy dark stone across, the trunk shows below it darker (it goes on down)
    d.rectangle((0, floor, W, H), fill=(52, 62, 58, 255)); d.rectangle((0, floor, W, floor + 26), fill=(70, 96, 58, 255))
    low = bark.resize((260, H - floor - 26)); low = ImageEnhance.Brightness(low).enhance(0.45)
    im.paste(low, (254, floor + 26), low)
    # a dark open hole in the floor round the trunk (the trunk goes down through it)
    d.ellipse((214, floor - 10, 554, floor + 34), outline=(20, 24, 26, 255), width=10)
    if extra == 'hollow':
        d.ellipse((290, 300, 478, 360), fill=(18, 20, 22, 255))      # the dark open hollow
        for rx in (220, 250, 520, 548):                                # roots gripping the floor lip and going down
            d.line([(rx + (30 if rx < 400 else -30), floor - 60), (rx, floor + 6), (rx - (10 if rx < 400 else -10), floor + 120)], fill=(92, 64, 40, 255), width=16)
    if extra == 'split':
        d.polygon([(330, 340), (384, 300), (440, 345), (384, 420)], fill=(16, 18, 20, 255))
    if extra == 'broken':
        d.polygon([(300, 330), (360, 312), (420, 320), (470, 340), (384, 372)], fill=(30, 26, 22, 255))
    im.convert('RGB').save(f'{out}/{name}.png'); print(name)
