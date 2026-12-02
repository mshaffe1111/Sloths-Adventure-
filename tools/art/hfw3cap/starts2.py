"""ART-W3CAP round 2 (R-165.636): round 1's caps came back as round domes on tall stalks (spec-w3cap, takes capS-s11/s23/s37): a dome
has no top to stand on (a 130-unit footing on it needs a ~340-unit cap). These starts are FLAT-TOPPED table caps: a broad plate, the top
line straight, the rim rounded only at its two ends, a short thick stalk; the aspect of each is the brick's footing to a 0.9 Pokey box.
python3 tools/art/hfw3cap/starts2.py -> reference/art/hfw3cap/starts/flat{S,M,W}.png"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
OUT = Path(__file__).resolve().parents[3] / 'reference/art/hfw3cap/starts'
# name: (canvas w, h, cap width px, cap thickness px, stalk width px); 1 start px ~ 0.17 units for S, scaled at the cut
CAPS = {'flatS': (1024, 512, 760, 120, 150), 'flatM': (1024, 512, 860, 110, 160), 'flatW': (1024, 512, 940, 100, 170)}
for name, (W, H, cw, th, sw) in CAPS.items():
    im = Image.new('RGB', (W, H), (128, 128, 128))
    cx, top = W // 2, 150
    glow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(glow).rounded_rectangle([cx - cw // 2 - 24, top - 24, cx + cw // 2 + 24, top + th + 24], radius=th // 2 + 24, fill=150)
    im = Image.composite(Image.new('RGB', (W, H), (120, 200, 190)), im, glow.filter(ImageFilter.GaussianBlur(22)))
    d = ImageDraw.Draw(im)
    for y in range(top + th - 10, H):
        t = (y - top) / (H - top); half = sw // 2 + int(14 * t)
        d.line([cx - half, y, cx + half, y], fill=(int(190 - 120 * t), int(225 - 130 * t), int(210 - 110 * t)))
    d.rounded_rectangle([cx - cw // 2, top + th // 2, cx + cw // 2, top + th + 12], radius=th // 2, fill=(40, 110, 110))   # gills
    d.rounded_rectangle([cx - cw // 2, top, cx + cw // 2, top + th], radius=th // 2, fill=(70, 190, 185))
    d.rectangle([cx - cw // 2 + th // 2, top, cx + cw // 2 - th // 2, top + 16], fill=(150, 240, 225))   # the lit flat top
    for k in range(-4, 5):
        x = cx + k * cw // 10; d.ellipse([x - 9, top + th // 2 - 7, x + 9, top + th // 2 + 7], fill=(200, 255, 240))
    im.save(OUT / f'{name}.png'); print(name, im.size)
