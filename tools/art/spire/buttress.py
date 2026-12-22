# ENG-SPIREFOOT 2: a buttress of the turning spire: whole blocks of the wall's own painting (w4-49/spire-wall.webp), one a course, long and
# short in turn, paler and greyer than the wall so it reads as stone standing out of it. Seamless top to bottom, its courses on the wall's own.
#   python3 tools/art/spire/buttress.py      -> src/assets/w4-49/buttress.webp (150 x 720 at 2x: 75 x 360 world px; its shaft 140 wide)
from PIL import Image, ImageDraw, ImageEnhance
wall = Image.open('src/assets/w4-49/spire-wall.webp').convert('RGB')
STONES = [(222, 6, 394, 88), (128, 275, 329, 358), (278, 184, 457, 269), (400, 6, 590, 88), (331, 92, 519, 179), (410, 546, 630, 629), (333, 278, 519, 358), (491, 636, 687, 716)]
W, H, C = 150, 720, 90
out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(out)
d.rectangle([11, 0, W - 12, H], fill=(22, 32, 33, 255))
for i, box in enumerate(STONES):
    inset = 2 if i % 2 == 0 else 9
    w, h, y = W - 2 * inset, C - 5, i * C + 3
    s = wall.crop(box).resize((w, h), Image.LANCZOS)
    s = ImageEnhance.Contrast(ImageEnhance.Brightness(ImageEnhance.Color(s).enhance(.55)).enhance(1.22)).enhance(1.12)
    m = Image.new('L', (w * 4, h * 4)); ImageDraw.Draw(m).rounded_rectangle([0, 0, w * 4 - 1, h * 4 - 1], 44, fill=255); m = m.resize((w, h), Image.LANCZOS)
    out.paste(s.convert('RGBA'), (inset, y), m)
    # (a dark line round it, a light along its top and left)
    big = Image.new('RGBA', (w * 4, h * 4)); q = ImageDraw.Draw(big)
    q.rounded_rectangle([14, 14, w * 4 - 6, h * 4 - 6], 36, outline=(214, 232, 226, 120), width=8); q.rounded_rectangle([0, 0, w * 4 - 1, h * 4 - 1], 44, outline=(18, 26, 27, 255), width=14)
    big = big.resize((w, h), Image.LANCZOS); out.alpha_composite(big, (inset, y))
out.save('src/assets/w4-49/buttress.webp', quality=92, method=6); print(out.size)
