"""ART-33 (3-3's giant ground sloth): the paste-up start for Qwen-Image-Edit-2511 img2img, built from the game's OWN art:
Pokey's head (src/assets/hero/hero-standard.webp, a walk cell; eye painted shut: the giant is blind) and World 3's moss and fern
(reference/art/hfnext/starts2/ref-w3.png). Side view, facing right, on the flat grey the earlier W3 jobs used.
Writes reference/art/hf33/starts/giant.png (1536x1024) and giant-layers.json (each part's box: the cut's first guess).
    python3 -I tools/art/hf33/starts.py
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops

R = Path(__file__).resolve().parents[3]
OUT = R / 'reference/art/hf33/starts'
OUT.mkdir(parents=True, exist_ok=True)
W, H = 1536, 1024
GREY = (128, 128, 128)
FUR, FUR_D, FUR_FAR = (128, 98, 70), (92, 70, 52), (78, 62, 50)
BELLY, CLAW, MOSS, MOSS_D = (176, 150, 118), (226, 214, 188), (86, 116, 62), (58, 84, 46)
GROUND = 892


def layer():
    return Image.new('RGBA', (W, H), (0, 0, 0, 0))


def claws(d, pts, col=CLAW):
    for x, y, dx in pts:  # a curved claw: a thick arc from (x, y) bending down and back
        d.line([(x, y), (x + dx * 0.6, y + 18), (x + dx, y + 30)], fill=col, width=12, joint='curve')


parts = {}


def bigclaws(d, x, y, n, length, col=CLAW, back=False):
    """n big curved claws turned IN (the side-of-the-foot walk): thick crescents from the toe at (x, y), curling down and back."""
    for i in range(n):
        cx, cy = x - i * 18, y + i * 8
        box = (cx - length, cy - length * 0.55, cx + length * 0.35, cy + length * 0.55) if not back else (cx - length * 0.35, cy - length * 0.55, cx + length, cy + length * 0.55)
        d.arc(box, 300, 80, fill=(60, 48, 36), width=20)
        d.arc(box, 300, 80, fill=col, width=14)


# far legs (behind the body, darker): long thick pillars
far = layer(); d = ImageDraw.Draw(far)
d.rounded_rectangle((372, 540, 482, GROUND - 10), 44, fill=FUR_FAR)
d.ellipse((350, GROUND - 46, 520, GROUND + 4), fill=FUR_FAR)
d.rounded_rectangle((930, 500, 1028, GROUND - 16), 40, fill=FUR_FAR)
d.ellipse((910, GROUND - 58, 1060, GROUND + 2), fill=FUR_FAR)
bigclaws(d, 1062, GROUND - 52, 3, 46, (150, 140, 122))
parts['legFarHind'] = (350, 540, 520, GROUND + 4); parts['legFarFront'] = (910, 500, 1110, GROUND + 2)
# tail: thick, from the hips down to rest on the ground
tail = layer(); d = ImageDraw.Draw(tail)
d.polygon([(400, 360), (300, 430), (240, 600), (150, 800), (110, 890), (230, 896), (330, 780), (420, 640), (470, 520)], fill=FUR_D)
parts['tail'] = (110, 360, 470, 896)
# body: the big hips, the back sloping down to the shoulders; belly HIGH (Pokey walks between the legs under it: ~1.6 of him)
body = layer(); d = ImageDraw.Draw(body)
d.ellipse((290, 196, 760, 650), fill=FUR)          # hips (highest point of the back)
d.ellipse((410, 250, 1110, 676), fill=FUR)         # barrel
d.ellipse((540, 520, 1040, 690), fill=BELLY)       # belly
rnd0 = __import__('random').Random(3)
for i in range(46):                                # long shaggy fur hanging under the belly and flanks
    x = 400 + i * 15 + rnd0.uniform(-5, 5); y = 600 + 70 * (1 - ((x - 760) / 380) ** 2) * 0.9
    d.polygon([(x - 13, y - 30), (x + 13, y - 30), (x + rnd0.uniform(-6, 6), y + rnd0.uniform(36, 70))], fill=FUR_D)
parts['body'] = (290, 196, 1110, 740)
# neck: forward and DOWN from the shoulders, so the head hangs low and long
neck = layer(); d = ImageDraw.Draw(neck)
d.polygon([(990, 330), (1120, 360), (1250, 470), (1250, 620), (1120, 640), (1030, 560)], fill=FUR)
# head: Pokey's own head (the gentle face family), older (greyer), eye shut, with a longer muzzle drawn on
hero = Image.open(R / 'src/assets/hero/hero-standard.webp').convert('RGBA').crop((15, 695, 118, 780))
hd = ImageDraw.Draw(hero)
hd.ellipse((61, 33, 81, 51), fill=(78, 52, 36, 255))               # paint the shiny eye out with the eye-stripe brown
hd.arc((62, 36, 80, 48), 20, 160, fill=(40, 28, 20, 255), width=2)  # a closed eye line: it is blind
head = hero.resize((260, 214), Image.LANCZOS)
g = head.convert('LA').convert('RGBA'); head = Image.blend(head, Image.merge('RGBA', (*g.split()[:3], head.split()[3])), 0.35)
headL = layer(); dh = ImageDraw.Draw(headL)
dh.polygon([(1330, 520), (1450, 540), (1500, 580), (1490, 625), (1420, 640), (1330, 630)], fill=(196, 176, 146))  # the long muzzle
dh.ellipse((1462, 552, 1506, 590), fill=(52, 36, 28))                                                              # its nose
headL.alpha_composite(head, (1150, 430))
parts['head'] = (1150, 430, 1510, 644)
# near legs (in front of the body): long pillar legs; hind foot on its side, front hand on its knuckles, big claws turned in
near = layer(); d = ImageDraw.Draw(near)
d.ellipse((380, 400, 700, 720), fill=FUR)
d.rounded_rectangle((458, 620, 622, GROUND - 6), 56, fill=FUR)
d.ellipse((420, GROUND - 52, 660, GROUND + 6), fill=FUR_D)
bigclaws(d, 668, GROUND - 46, 3, 54)
d.ellipse((880, 420, 1090, 700), fill=FUR)
d.rounded_rectangle((924, 620, 1060, GROUND - 24), 52, fill=FUR)
d.ellipse((900, GROUND - 82, 1100, GROUND + 2), fill=FUR_D)
bigclaws(d, 1110, GROUND - 74, 3, 66)
parts['legNearHind'] = (380, 400, 730, GROUND + 6); parts['legNearFront'] = (880, 420, 1180, GROUND + 2)
# moss over the back: the hill of moss, with World 3's own fern on it
moss = layer(); d = ImageDraw.Draw(moss)
import random
rnd = random.Random(7)
for i in range(140):  # clumps of moss over the top of the back, thicker on the hips
    x = rnd.uniform(320, 1090); top = 208 + ((x - 520) / 600) ** 2 * 170 if x > 520 else 208 + ((520 - x) / 220) ** 2 * 90
    y = top + rnd.uniform(-10, 90); r = rnd.uniform(14, 34)
    d.ellipse((x - r, y - r * 0.8, x + r, y + r * 0.8), fill=MOSS if rnd.random() < 0.6 else MOSS_D)
for i in range(26):  # a few hanging strands of moss down the flank
    x = rnd.uniform(400, 1050); y = 280 + rnd.uniform(0, 80)
    d.line([(x, y), (x + rnd.uniform(-8, 8), y + rnd.uniform(40, 110))], fill=MOSS_D, width=int(rnd.uniform(6, 12)))
bodymask = body.split()[3]
moss.putalpha(ImageChops.multiply(moss.split()[3], bodymask.filter(ImageFilter.MaxFilter(25))))
fern = None
ani = layer()
for L in (far, tail, body, neck, headL, moss):
    ani.alpha_composite(L)
na = near.split()[3]
near.paste((52, 38, 28, 255), (0, 0), ImageChops.subtract(na, na.filter(ImageFilter.MinFilter(5))))
ani.alpha_composite(near)
# shade: light from above, darker under the belly line; a thin dark outline round the whole animal
a = ani.split()[3]
grad = Image.linear_gradient('L').resize((W, H)).point(lambda v: int(255 - v * 0.35))
rgb = ImageChops.multiply(ani.convert('RGB'), Image.merge('RGB', (grad, grad, grad)))
edge = ImageChops.subtract(a, a.filter(ImageFilter.MinFilter(5)))
canvas = Image.new('RGB', (W, H), GREY)
canvas.paste(rgb, (0, 0), a)
canvas.paste((40, 30, 24), (0, 0), edge)
canvas.save(OUT / 'giant.png')
json.dump({'size': [W, H], 'ground': GROUND, 'parts': parts}, open(OUT / 'giant-layers.json', 'w'), indent=1)
print('wrote', OUT / 'giant.png')
