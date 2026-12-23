#!/usr/bin/env python3
"""ART-W6: the nine skies on one sheet, from the game's own screens (<shots>/w6<look>-{up,side}.png). python3 -I skysheet.py <shots> <out.jpg>"""
import sys
from PIL import Image, ImageDraw, ImageFont
D, out = sys.argv[1:3]
T = [('noon', '6-1  noon'), ('white', '6-2  hot white'), ('honey', '6-3  honey'), ('copper', '6-4  copper'), ('plum', '6-5  plum, lanterns'), ('night', '6-6  night'), ('predawn', '6-7  before dawn'), ('ink', '6-8  ink ...'), ('gold', '6-8  ... to gold'), ('roof', '6-9  the shut roof')]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
uw, uh, sw, sh, g = 236, 524, 588, 265, 8
W = 5 * (uw + g) + g; H = 2 * (uh + 34 + g)
im = Image.new('RGB', (W, H), (24, 24, 28)); d = ImageDraw.Draw(im)
for i, (n, t) in enumerate(T):
    r, c = divmod(i, 5); x, y = g + c * (uw + g), r * (uh + 34 + g); a = Image.open(f'{D}/w6{n}-up.png').convert('RGB').resize((uw, uh), 1)
    im.paste(a, (x, y + 30)); d.text((x + 2, y + 5), t, font=F, fill=(255, 255, 255))
im.save(out, quality=88)
W2 = 2 * (sw + g) + g; im = Image.new('RGB', (W2, 5 * (sh + 34)), (24, 24, 28)); d = ImageDraw.Draw(im)
for i, (n, t) in enumerate(T):
    r, c = divmod(i, 2); x, y = g + c * (sw + g), r * (sh + 34); im.paste(Image.open(f'{D}/w6{n}-side.png').convert('RGB').resize((sw, sh), 1), (x, y + 30)); d.text((x + 2, y + 5), t, font=F, fill=(255, 255, 255))
im.save(out.replace('.jpg', '-side.jpg'), quality=88)
