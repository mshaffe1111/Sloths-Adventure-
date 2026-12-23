#!/usr/bin/env python3
"""ART-W6: the style page: our own pictures every new one of World 6 must sit beside. python3 stylesheet.py <out.jpg>   (repo root)"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, 'reference/art/w6'); A = 'src/assets/'; R = 'reference/art/w6/'
P = [(A + 'hero/hero-story.webp', (665, 0, 125, 209), 178), (R + 'day/refs/dot-perch.png', None, 100), (R + 'day/refs/turtle.png', None, 220), (R + 'day/refs/otter-watch.png', None, 220), (A + 'props/dressnew-w2.webp', (181, 0, 322, 471), 300),
     (A + 'w6/ledges.webp', (0, 0, 600, 200), 180), (A + 'props/gates/w6.webp', (0, 2, 498, 638), 340), (A + 'w6to10/props-made/w6c.webp', (1068, 0, 428, 257), 170), (R + 'free/root-shelf.webp', None, 250), (R + 'free/claw-root.webp', None, 76), (A + 'props/dressnew-w6.webp', (0, 934, 239, 317), 250)]
W = 1500; im = Image.new('RGB', (W, 1500), (120, 140, 130)); d = ImageDraw.Draw(im); F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
d.text((16, 12), 'WORLD 6: every new picture must look as if the same hand painted it on the same day as these', font=F(21), fill='white'); x, y, rh = 16, 60, 0; col = []
for f, r, h in P:
    a = Image.open(f).convert('RGBA'); a = a.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])) if r else a; a = a.crop(a.getbbox()); a = a.resize((round(a.width * h / a.height), h), 1)
    if x + a.width > W - 16: x, y, rh = 16, y + rh + 24, 0
    im.paste(a, (x, y), a); x += a.width + 26; rh = max(rh, h)
y += rh + 26; b = Image.open(R + 'sheets/skies-sideways.jpg'); b = b.crop((604, 330, 1192, 594)); 
SW = [('line', '#1f1815'), ('bark, shade', '#3a2a20'), ('bark', '#6b5238'), ('way on: pale root', '#d8c194'), ('moss', '#7f9a4a'), ('old moss', '#4d6138'), ('gray hide', '#8a938f'), ('stone', '#6f7672'), ('clear water', '#6fdccb'), ('gray water', '#66706b'), ('lamp', '#ffc55e'), ('danger: pale steel', '#cfd6d6')]
for i, (n, c) in enumerate(SW): u, v = 16 + (i % 6) * 246, y + (i // 6) * 66; d.rectangle((u, v, u + 236, v + 36), fill=c); d.text((u, v + 40), f'{n} {c}', font=F(13), fill='white')
y += 146
for t in ['One light, soft, from the upper left. The hour is laid on afterwards by the game: paint everything in plain noon.', 'A clean dark brown line, about 1.5 game px at his size, the same all round. Not black, not missing, not sketchy.',
          'Painted shading inside: two or three soft tones and one wet highlight. No flat fills, no airbrush, no photo detail.', 'Exact side view. What he stands on is level on top and lighter there. Its ends taper or break: never cut straight.',
          'Animals are round, slow and kind: small eyes, no teeth, no eyebrows of anger. A danger is pale and pointed, and nothing safe is.', 'Pokey is 89 px. Beside him: turtle 110, otter 105, heron 200, manatee 176 tall and 336 long, the leaf 460 wide.']: d.text((16, y), '·  ' + t, font=F(17), fill='white'); y += 30
im.crop((0, 0, W, y + 12)).save(sys.argv[1], quality=88)
