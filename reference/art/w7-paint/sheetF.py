"""one sheet for the lead: python3 sheetF.py <parts dir> <out.jpg>   (three chairs in every state and the little sleeper on World 7's wall, big, and below at a phone's true size)"""
import json, sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFont
import friends as FR
D, OUT = sys.argv[1:3]; B = json.load(open(D + '/boxes.json')); R = FR.ROOT + '/'; I = {n: Image.open(f'{D}/{n}.png').convert('RGBA') for n in B}; EY = FR.EYES
wall = Image.open(R + 'src/assets/w7/temple-walls.webp').convert('RGB'); POK = Image.open(R + 'reference/art/w7-heads/pokey.png').convert('RGBA'); FT = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
class Page:
    def __init__(s, w, h, z, dim): s.z = z; k = z / 2; q = wall.resize((round(wall.width * k), round(wall.height * k)), Image.LANCZOS); s.im = Image.new('RGB', (w, h)); [s.im.paste(q, (x, y)) for x in range(0, w, q.width) for y in range(0, h, q.height)]; s.im = Image.fromarray((np.asarray(s.im) * dim).astype(np.uint8))
    def put(s, n, x, y, k=1., rot=0., sx=1., sy=1.):
        i = I[n]; b = B[n]; kx, ky = k * sx * s.z / 2, k * sy * s.z / 2; c, q = math.cos(rot), math.sin(rot); r = int(max(b[2], b[3]) * abs(k) * s.z * 1.5) + 8; X, Y = int(x * s.z) - r, int(y * s.z) - r; ox, oy = x * s.z - X, y * s.z - Y
        j = i.transform((2 * r, 2 * r), Image.AFFINE, (c / kx, q / kx, (-c * ox - q * oy) / kx - b[0] * 2, -q / ky, c / ky, (q * ox - c * oy) / ky - b[1] * 2), Image.BICUBIC); s.im.paste(j, (X, Y), j)
    def head(s, n, x, y, op=0, look=(0, 0), rot=0.):
        s.put('head_' + n, x, y, rot=rot)
        for i, (a, b, r) in enumerate(EY[n]):
            if op > i: c, q = math.cos(rot), math.sin(rot); X, Y = x + a * c - b * q, y + a * q + b * c; s.put('eye_' + n, X, Y); s.put('pupil', X + look[0] * r * .36, Y + look[1] * r * .36, k=r * .5 / 6)
    def seat(s, n, x, y, op=0, look=(0, 0), up=False, side=1, legs=1):
        [s.put('column', x, y + 10 + 60 * q) for q in range(legs)]; s.put('chairBack', x, y)
        if up: hx, hy = x + side * (44 if n != 'crocodile' else 50), y - 52; s.put('bust_' + n, x + 6 * side, y, sx=side); s.head(n, hx, hy, 2, look, .16 * side if n != 'crocodile' else -.12); s.put('chairSeat', x, y); [s.put('paw_' + n, x + side * q, y - 3, sx=side) for q in (21, 38)]
        else: s.head(n, x, y - 32, op, look); s.put('chairSeat', x, y)
    def baby(s, x, y, kind, turn=0., sq=1.):
        s.put('ball', x, y, rot=turn); s.put('ballLight', x, y)
        for d in (-1, 1):
            X, Y = x + 11 * d, y - 3.5; e = kind == 'eye' and d < 0; s.put('babyBrow', X, Y - (13 if e else 11.5), sx=-d)
            if e: s.put('babyEye', X, Y); s.put('pupil', X - 1.6, Y - 2.2, k=3.9 / 6)
            else: s.put({'laugh': 'babyLaugh', 'home': 'babyHome'}.get(kind, 'babyLid'), X, Y, sx=d if kind == 'home' else 1)
        s.put('babyCheeks', x, y); s.put({'laugh': 'babyLaughs', 'home': 'babySmile'}.get(kind, 'babyMouth'), x, y + (11 if kind != 'laugh' else 8.5))
    def pokey(s, x, y): h = 89 * s.z; p = POK.resize((round(POK.width * h / POK.height), round(h)), Image.LANCZOS); s.im.paste(p, (round(x * s.z - p.width / 2), round(y * s.z - h)), p)
    def say(s, t, x, y, size=24): ImageDraw.Draw(s.im).text((x, y), t, font=FT(size), fill=(255, 246, 214), stroke_width=4, stroke_fill=(20, 20, 20))
if __name__ == '__main__':
    P = Page(1900, 1500, 4, .55); N = ('crocodile', 'hare', 'owl')
    for k, n in enumerate(N):
        y = 90 + k * 92; P.put(f'wallStone{k}', 34, y - 34); P.put('sleep_' + n, 34, y - 34); P.seat(n, 118, y, 0); P.seat(n, 212, y, 1, (.3, -1)); P.seat(n, 306, y, up=True, look=(-.7, -.7)); P.put('flat_' + n, 432, y - 36)
    for t, x in (('IN THE WALL', 44), ('ASLEEP', 415), ('ONE EYE', 785), ('SITS UP, LOOKS AT HIM', 1090), ('IN THE CARVING', 1610)): P.say(t, x, 14)
    P.say('THE LITTLE SLEEPER', 40, 1165)
    for j, (t, m, r) in enumerate((('asleep', 'sleep', 0), ('one eye', 'eye', 0), ('laughing', 'laugh', .5), ('home', 'home', 0), ('rolling', 'sleep', 2.2))): P.baby(50 + j * 82, 336, m, r); P.say(t, 150 + j * 328, 1452, 22)
    Q = Page(1900, 560, 2, .55); Q.say('AS BIG AS ON A PHONE, Pokey beside them', 40, 12, 22)
    for k, n in enumerate(N): Q.seat(n, 80 + k * 100, 230 - k * 50, k, (.6, -.3), legs=3)
    Q.seat('owl', 420, 200, up=True, look=(-.8, -.4), legs=2); Q.pokey(420, 200); Q.seat('crocodile', 560, 200, up=True, look=(-.8, -.4), legs=2); Q.pokey(560, 200); Q.pokey(700, 240); Q.baby(752, 214, 'eye'); Q.baby(850, 214, 'laugh'); Q.baby(912, 214, 'home', 1.)
    for k, n in enumerate(N): Q.put('flat_' + n, 660 + k * 46, 70)
    WAS = {(0, 1): 'owl', (2, 1): 'hare', (1, 0): 'crocodile'}
    for r in (0, 1):
        for c in range(3): Q.put(f'wallStone{(c + 2 * r) % 3}', 806 + 49 * c, 50 + 79 * r, sx=1 if (c + r) % 2 else -1); (c, r) in WAS and Q.put('sleep_' + WAS[c, r], 806 + 49 * c, 50 + 79 * r)
    Q.say('asleep in their wall', 1590, 336, 20)
    A = Image.new('RGB', (1900, 2060)); A.paste(P.im, (0, 0)); A.paste(Q.im, (0, 1500)); A.save(OUT, quality=90)
