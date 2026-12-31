"""THE MAGMA DRAKE'S PARTS for 9-10, all carved from his own story pictures ($0; ENG-W5F, 12-29): head and jaw, neck, the body sitting and the body bowed, each without its head. They look right, as the paintings do; the game turns them.
python3 tools/art/magmadrake/parts.py -> tools/art/magmadrake/out/*.png and pins.json (where head, neck and jaw hang, in each part's own px)"""
import json, os
from PIL import Image, ImageChops, ImageDraw, ImageFilter
S = 4; A = 'src/assets/story/drake/'; O = 'tools/art/magmadrake/out'; os.makedirs(O, exist_ok=True); INK = (17, 20, 18, 255); pins = {}
sit, bowed = (Image.open(A + n + '.webp').convert('RGBA') for n in ('drake-sit', 'drake-bowed'))
def smooth(p, n=8, shut=True):
    q, L = [], len(p); at = (lambda i: p[i % L]) if shut else (lambda i: p[max(0, min(L - 1, i))])
    for i in range(L if shut else L - 1):
        a, b, c, d = at(i - 1), at(i), at(i + 1), at(i + 2)
        for k in range(n): t = k / n; q.append(tuple(0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3) for m in (0, 1)))
    return q + ([] if shut else [p[-1]])
def mask(size, poly, soft=0):
    m = Image.new('L', (size[0] * S, size[1] * S), 0); ImageDraw.Draw(m).polygon([(x * S, y * S) for x, y in poly], fill=255); m = m.resize(size, Image.LANCZOS); return m.filter(ImageFilter.GaussianBlur(soft)) if soft else m
def keep(g, m): o = g.copy(); o.putalpha(ImageChops.multiply(g.split()[3], m)); return o
def line(g, p, w, shut=False, col=INK):
    l = Image.new('RGBA', (g.width * S, g.height * S), (0, 0, 0, 0)); ImageDraw.Draw(l).line([(x * S, y * S) for x, y in smooth(p, shut=shut)], fill=col, width=int(w * S), joint='curve'); g.alpha_composite(l.resize(g.size, Image.LANCZOS)); return g
def save(name, g, box, **pin): g.crop(box).save(f'{O}/{name}.png'); pins[name] = {k: [v[0] - box[0], v[1] - box[1]] for k, v in pin.items()}; pins[name]['size'] = [box[2] - box[0], box[3] - box[1]]
# HIS HEAD. The mouth is the line that is painted; under it the jaw is a piece of its own, and hangs where the line begins
MOUTH = [(486, 98), (500, 89), (511, 84), (526, 86), (545, 81), (562, 78), (582, 76), (602, 74), (616, 69), (631, 64)]
CHEEK = [(486, 98), (474, 106)]
BACK = [(478, 6), (468, 22), (462, 40), (461, 58), (464, 70), (463, 84), (468, 100), (478, 113)]
head = mask(sit.size, [(478, 0), (640, 0), (640, 64)] + smooth(MOUTH, shut=False)[::-1] + [(478, 113)] + smooth(BACK, shut=False)[::-1])
# (its back edge is soft: there it lies on the neck, which is the same skin)
soft = mask(sit.size, [(490, -20), (660, -20), (660, 140), (478, 140), (478, 116), (466, 101), (460, 84), (461, 70), (472, 60), (476, 40), (480, 22)], 4)
hard = mask(sit.size, [(430, 64), (660, 64), (660, 140), (430, 140)], 3)
top = keep(sit, ImageChops.multiply(head, ImageChops.lighter(soft, hard)))
# (his painted eye goes, brow and all: he is no angry one. The game draws his eyes, for they look at somebody)
m = Image.new('L', sit.size, 0); ImageDraw.Draw(m).ellipse((497, 20, 560, 62), fill=255); m = m.filter(ImageFilter.GaussianBlur(5)); lid = Image.new('RGBA', sit.size, (108, 122, 109, 255)); lid.putalpha(ImageChops.multiply(m, top.split()[3])); face = top.copy(); face.alpha_composite(lid); line(face, MOUTH, 3.2)
save('head', face, (452, 0, 636, 124), neck=(478, 66), jaw=(492, 96), eye=(528, 37), far=(556, 33), nose=(622, 46))
JAW = smooth(MOUTH, shut=False) + [(640, 64), (640, 130), (478, 130), (478, 113), (482, 104)]
jaw = keep(sit, mask(sit.size, JAW)); jaw = keep(jaw, mask(sit.size, [(478, 90), (640, 50), (640, 90), (575, 102), (537, 115), (522, 121), (506, 122.5), (490, 119.5), (479, 113.5), (472, 105)])); line(jaw, MOUTH, 3)
save('jaw', jaw, (452, 0, 636, 128), pin=(492, 96))
# HIS NECK: from under his cheek to his shoulders, spikes and all; the game makes it longer or shorter
neck = keep(sit, mask(sit.size, [(380, 40), (432, 28), (444, 24), (462, 22), (470, 40), (466, 70), (466, 92), (474, 112), (490, 121), (506, 124), (545, 122), (545, 216), (470, 216), (452, 216), (424, 184), (402, 156), (393, 140), (360, 140), (360, 60)], 1.2))
# (its foot fades: there it lies on his shoulders, which are the same skin; and no spike at the very end of it)
fade = Image.new('L', sit.size, 255); fd = ImageDraw.Draw(fade); fd.rectangle((0, 212, 640, 640), fill=0); neck = keep(neck, fade.filter(ImageFilter.GaussianBlur(2))); save('neck', neck, (360, 0, 545, 216), head=(478, 66), foot=(470, 184))
# HIS BODY, SITTING, without neck and head
body = keep(sit, mask(sit.size, [(0, 150), (330, 170), (352, 206), (384, 186), (420, 180), (470, 182), (510, 188), (545, 206), (640, 200), (640, 640), (0, 640)], 2.5)); save('body', body, (0, 160, 636, 626), neck=(470, 206))
# HIS BODY, BOWED: his head goes, and what is behind it is his own neck
low = keep(bowed, mask(bowed.size, [(0, 0), (520, -10), (560, 58), (572, 84), (566, 108), (556, 132), (552, 156), (556, 190), (580, 206), (640, 300), (720, 300), (720, 470), (0, 470)], 2.5)); save('low', low, (0, 0, 706, 465), neck=(536, 122))
# HIS TWO HANDS ROUND THE CUP, from the picture that is the last one of World 9
cup = Image.open(A + 'drake-cup.webp').convert('RGBA')
hold = keep(cup, mask(cup.size, [(430, 322), (440, 306), (460, 299), (500, 297), (526, 294), (536, 280), (548, 266), (562, 263), (572, 266), (570, 250), (612, 248), (657, 250), (660, 300), (644, 328), (600, 332), (566, 334), (545, 345), (520, 360), (503, 348), (470, 363), (440, 364), (424, 352)], 0.8)); save('hold', hold, (420, 246, 657, 368), cup=(613, 288))
# ALL OF IT IN ONE SHEET
n = ['head', 'jaw', 'neck', 'body', 'low', 'hold']; at, x, y, h, W = {}, 2, 2, 0, 1400
for k in n:
    w, t = pins[k]['size']
    if x + w > W: x, y, h = 2, y + h + 4, 0
    at[k] = (x, y); x += w + 4; h = max(h, t)
A2 = Image.new('RGBA', (W, y + h + 2), (0, 0, 0, 0)); J = {}
for k in n: A2.alpha_composite(Image.open(f'{O}/{k}.png'), at[k]); J[k] = {'x': at[k][0], 'y': at[k][1], 'w': pins[k]['size'][0], 'h': pins[k]['size'][1], **{q: v for q, v in pins[k].items() if q != 'size'}}
A2.save('src/assets/w6to10/bosses/drake-parts.webp', quality=88, method=6); json.dump(J, open('src/assets/w6to10/bosses/drake-parts.json', 'w')); print(A2.size, os.path.getsize('src/assets/w6to10/bosses/drake-parts.webp'), J)
