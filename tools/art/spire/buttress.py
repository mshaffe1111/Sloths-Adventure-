# ENG-SPIREFOOT 2: a buttress of the turning spire: what stops him, so it must stand out of the tower at a glance (the lead, 12-22): squared blocks
# of her ledge's own pale stone (reference/art/spire49/her-ledge-as-painted.webp), not the tower's, lower than its courses, a lit left edge, a
# capstone and a foot. One sheet at 2x: the SHAFT 0..150 x 720 (seamless top to bottom), the CAP at (160, 0) 196 x 60, the FOOT at (160, 70) 180 x 48.
#   python3 tools/art/spire/buttress.py      -> src/assets/w4-49/buttress.webp
from PIL import Image, ImageDraw, ImageEnhance
her = Image.open('reference/art/spire49/her-ledge-as-painted.webp').convert('RGB')
FACES = [(372, 226, 520, 262), (560, 228, 690, 246), (740, 238, 850, 262), (230, 232, 318, 260)]
def block(w, h, src, flip=False, top=0, lit=True, r=9):
    s = her.crop(FACES[src]).resize((w, h), Image.LANCZOS)
    if flip: s = s.transpose(Image.FLIP_LEFT_RIGHT)
    s = ImageEnhance.Contrast(ImageEnhance.Brightness(s).enhance(1.2)).enhance(1.06).convert('RGBA')
    big = Image.new('RGBA', (w * 4, h * 4)); q = ImageDraw.Draw(big)
    if top: q.rectangle([0, 0, w * 4, top * 4], fill=(232, 222, 208, 235)); q.line([(0, top * 4), (w * 4, top * 4)], fill=(120, 112, 112, 255), width=6)
    q.rectangle([0, 0, w * 4, 20], fill=(238, 232, 222, 150))                       # light along its top
    if lit: q.rectangle([0, 0, 44, h * 4], fill=(244, 238, 228, 165))              # and down its left
    q.rectangle([w * 4 - 72, 0, w * 4, h * 4], fill=(40, 38, 48, 70)); q.rectangle([0, h * 4 - 26, w * 4, h * 4], fill=(40, 38, 48, 80))
    q.rounded_rectangle([5, 5, w * 4 - 6, h * 4 - 6], r * 4, outline=(30, 28, 34, 255), width=13)
    s.alpha_composite(big.resize((w, h), Image.LANCZOS))
    m = Image.new('L', (w * 4, h * 4)); ImageDraw.Draw(m).rounded_rectangle([0, 0, w * 4 - 1, h * 4 - 1], r * 4, fill=255)
    out = Image.new('RGBA', (w, h)); out.paste(s, (0, 0), m.resize((w, h), Image.LANCZOS)); return out
sheet = Image.new('RGBA', (440, 720)); d = ImageDraw.Draw(sheet)
d.rectangle([9, 0, 140, 720], fill=(38, 36, 42, 255))
H = 72                                                                             # (the tower's courses are 90: never the same height)
for i in range(720 // H):
    y = i * H + 1
    if i % 2 == 0: sheet.alpha_composite(block(148, H - 2, [0, 3, 1, 0, 3][i // 2], flip=i % 4 > 1), (1, y))
    else:                                                                          # (every second course is two stones, the joint left, then right)
        w = 62 if i % 4 == 1 else 84
        sheet.alpha_composite(block(w, H - 2, [3, 0][i % 4 == 1]), (3, y)); sheet.alpha_composite(block(144 - w - 1, H - 2, [0, 3][i % 4 == 1], flip=True, lit=False), (3 + w + 1, y))
sheet.alpha_composite(block(196, 60, 1, top=16, r=12), (160, 0)); sheet.alpha_composite(block(180, 48, 0, top=9, r=8), (160, 70))
# its SIDE, as it is seen at the tower's edge: the same courses 35 px deep (70 at 2x) at (364, 0), the cap in profile at (160, 130) 78 x 60, the foot
# at (160, 200) 78 x 48, all in shade
shade = lambda b: Image.merge('RGBA', (*ImageEnhance.Brightness(b.convert('RGB')).enhance(0.6).split(), b.getchannel('A')))
d.rectangle([366, 0, 431, 720], fill=(26, 25, 30, 255))
for i in range(720 // H):
    y = i * H + 1
    if i % 2 == 0: sheet.alpha_composite(shade(block(70, H - 2, [3, 0, 3, 1, 0][i // 2], flip=i % 4 < 2, lit=False)), (364, y))
    else:
        w = 40 if i % 4 == 1 else 26
        sheet.alpha_composite(shade(block(w, H - 2, 3, lit=False)), (365, y)); sheet.alpha_composite(shade(block(67 - w, H - 2, 0, lit=False)), (366 + w, y))
sheet.alpha_composite(shade(block(78, 60, 3, top=16, r=12, lit=False)), (160, 130)); sheet.alpha_composite(shade(block(78, 48, 0, top=9, r=8, lit=False)), (160, 200))
sheet.save('src/assets/w4-49/buttress.webp', quality=93, method=6); print(sheet.size)
