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
# far legs (behind the body, darker)
far = layer(); d = ImageDraw.Draw(far)
d.rounded_rectangle((388, 600, 478, GROUND), 36, fill=FUR_FAR)
d.ellipse((360, GROUND - 34, 520, GROUND + 6), fill=FUR_FAR)
d.rounded_rectangle((948, 560, 1030, GROUND - 10), 34, fill=FUR_FAR)
d.ellipse((930, GROUND - 46, 1060, GROUND + 4), fill=FUR_FAR)
claws(d, [(1040, GROUND - 40, 26), (1050, GROUND - 26, 24)], (170, 160, 140))
parts['legFarHind'] = (360, 600, 520, GROUND + 6); parts['legFarFront'] = (930, 560, 1080, GROUND + 4)
# tail
tail = layer(); d = ImageDraw.Draw(tail)
d.polygon([(380, 520), (330, 620), (250, 760), (150, 880), (200, 890), (330, 800), (420, 720)], fill=FUR_D)
parts['tail'] = (150, 520, 420, 890)
# body: the big hips, the back sloping down to the shoulders
body = layer(); d = ImageDraw.Draw(body)
d.ellipse((300, 250, 760, 740), fill=FUR)          # hips (highest point of the back)
d.ellipse((420, 300, 1130, 780), fill=FUR)         # barrel
d.ellipse((520, 560, 1060, 800), fill=BELLY)       # belly
d.ellipse((420, 300, 1130, 780), outline=None)
parts['body'] = (300, 250, 1130, 800)
# neck
neck = layer(); d = ImageDraw.Draw(neck)
d.polygon([(1010, 420), (1150, 400), (1230, 520), (1200, 640), (1060, 680)], fill=FUR)
# head: Pokey's own head, scaled, older (greyer), eye shut
hero = Image.open(R / 'src/assets/hero/hero-standard.webp').convert('RGBA').crop((15, 695, 118, 780))
hd = ImageDraw.Draw(hero)
hd.ellipse((61, 33, 81, 51), fill=(78, 52, 36, 255))               # paint the shiny eye out with the eye-stripe brown
hd.arc((62, 36, 80, 48), 20, 160, fill=(40, 28, 20, 255), width=2)  # a closed, sleepy eye line
head = hero.resize((300, 248), Image.LANCZOS)
g = head.convert('LA').convert('RGBA'); head = Image.blend(head, Image.merge('RGBA', (*g.split()[:3], head.split()[3])), 0.35)
headL = layer(); headL.alpha_composite(head, (1120, 360))
parts['head'] = (1120, 360, 1420, 608)
# near legs (in front of the body): massive thigh + flat foot; arm with the hand curled on its knuckles, 3 long gentle claws
near = layer(); d = ImageDraw.Draw(near)
d.ellipse((380, 450, 690, 790), fill=FUR)
d.rounded_rectangle((462, 640, 610, GROUND - 6), 50, fill=FUR)
d.ellipse((430, GROUND - 46, 650, GROUND + 6), fill=FUR_D)
claws(d, [(632, GROUND - 40, 30), (612, GROUND - 30, 30), (592, GROUND - 22, 28)])
d.ellipse((900, 470, 1090, 740), fill=FUR)
d.rounded_rectangle((938, 640, 1062, GROUND - 22), 46, fill=FUR)
d.ellipse((918, GROUND - 74, 1098, GROUND + 2), fill=FUR_D)
claws(d, [(1070, GROUND - 66, 52), (1086, GROUND - 46, 48), (1092, GROUND - 24, 40)])
parts['legNearHind'] = (380, 450, 690, GROUND + 6); parts['legNearFront'] = (900, 470, 1150, GROUND + 2)
# moss over the back: the hill of moss, with World 3's own fern on it
moss = layer(); d = ImageDraw.Draw(moss)
import random
rnd = random.Random(7)
for i in range(140):  # clumps of moss over the top of the back, thicker on the hips
    x = rnd.uniform(330, 1100); top = 262 + ((x - 520) / 600) ** 2 * 150 if x > 520 else 262 + ((520 - x) / 220) ** 2 * 90
    y = top + rnd.uniform(-10, 90); r = rnd.uniform(14, 34)
    d.ellipse((x - r, y - r * 0.8, x + r, y + r * 0.8), fill=MOSS if rnd.random() < 0.6 else MOSS_D)
for i in range(26):  # a few hanging strands of moss down the flank
    x = rnd.uniform(400, 1050); y = 330 + rnd.uniform(0, 80)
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
