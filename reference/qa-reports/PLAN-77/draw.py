"""rooms.png: the rooms of rooms.py, drawn from the same rows the solver plays (python3 draw.py)"""
from PIL import Image, ImageDraw, ImageFont
import glob
from rooms import *
def font(sz, bold=False):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''),):
        try: return ImageFont.truetype(p, sz)
        except OSError: pass
    return ImageFont.load_default()
W, H = 2000, 1790; im = Image.new('RGB', (W, H), '#ede6da'); d = ImageDraw.Draw(im); INK = '#3b302a'; C = 68
f1, f2, f3, f4 = font(34, True), font(18), font(20, True), font(16)
d.text((40, 24), '7-7 HEAVY SLEEPER: he shoves, runs ahead, and is there', font=f1, fill=INK)
d.text((40, 70), 'Drawn from the rows the solver plays. Orange: the little one. Brown: the big ones, asleep too. Yellow floor: the worn hollow. Sloth: where he must stand to catch, and the number of the shove.', font=f2, fill='#75685c')
def face(x, y, r, col, ball=True):
    (d.ellipse if ball else lambda b, **k: d.rounded_rectangle(b, 9, **k))((x - r, y - 2 * r, x + r, y), fill=col, outline=INK, width=3)
    for s in (-1, 1): d.arc((x + s * r * .42 - 6, y - r - 6, x + s * r * .42 + 6, y - r + 5), 20, 160, fill=INK, width=2)
def sloth(x, y, n=None, up=False):
    d.ellipse((x - 9, y - 32, x + 9, y), fill='#b3763f', outline=INK, width=2); d.ellipse((x - 11, y - 52, x + 11, y - 30), fill='#b3763f', outline=INK, width=2); d.ellipse((x - 7, y - 48, x + 7, y - 33), fill='#f3e2bf')
    if n: d.text((x - 6, y - 78), str(n), font=f3, fill='#b0341f')
def arrow(x0, x1, y, n):
    d.line((x0, y, x1, y), fill='#b0341f', width=4); s = 1 if x1 > x0 else -1; d.polygon([(x1 + s * 9, y), (x1 - s * 5, y - 7), (x1 - s * 5, y + 7)], fill='#b0341f'); d.text(((x0 + x1) / 2 - 6, y - 24), str(n), font=f3, fill='#b0341f')
def ghost(x, y, w):
    for i in range(0, 4):
        for t in range(0, 60, 12):
            f = t / 60 * w; g = min(w, f + 6); L, T = x - w / 2, y - w
            d.line({0: (L + f, T, L + g, T), 1: (L + f, y - 2, L + g, y - 2), 2: (L, T + f, L, T + g), 3: (L + w, T + f, L + w, T + g)}[i], fill='#7a5637', width=3)
def room(X, Y, n, q, words):
    r = solve(q); h = q['h']; base = Y + 5.0 * C; top = lambda c, y: base - y * C
    d.text((X, Y - 26), n, font=f3, fill=INK); d.rectangle((X - 5, Y + 4, X + len(h) * C + 5, base + 30), outline='#1f6fb2', width=3)
    for c, y in enumerate(h): d.rectangle((X + c * C, top(c, y), X + (c + 1) * C, base + 27), fill='#8b8376'); d.line((X + c * C, top(c, y), X + (c + 1) * C, top(c, y)), fill='#f0c95a' if c == q['go'] else '#d7cfc0', width=9 if c == q['go'] else 5)
    st = start(q); last = r['path'][-1][5]
    for c, b, k in last:
        if k == 'S': ghost(X + (c + .5) * C, top(c, b), C - 8)
    for c, b, k in st: face(X + (c + .5) * C, top(c, b), 24 if k == 'L' else 31, '#e8954a' if k == 'L' else '#a5805c', k == 'L')
    for i, (k, c, dd, x, fell, _, pp) in enumerate(r['path'], 1):
        arrow(X + (c + .5) * C, X + (x + .5) * C, Y + 36 + (i - 1) * 32, i)
        if '.' not in k: sloth(X + (pp + .5) * C, top(pp, [bb for cc, bb, kk in _ if cc == x and kk == k[0]][0]), i)
    d.multiline_text((X, base + 40), words, font=f4, fill=INK, spacing=5)
W1 = ['One shove, one breath, and he goes by\nhimself. A wall stops him. Nothing to do yet\nbut run beside him.', 'The hollow does not hold him. The first one\nhe must catch. If he isn\'t there: into the hole,\nand the first laugh.', 'He falls down two steps and rolls on.\nPokey has to be at the bottom first.\nThe fall is quicker than he thinks.',
      'The gap is wider than the little one. A big one\nshoved back into it is a floor.\nWhich side do I start from?', 'THE TURN. The hollow is on the brink, and\nthere is no floor to stand on. So he stands\non the back of a big one.', 'THE HARD ONE. Each one he catches is where\nhe stands to catch the next. Far one first.']
for i, ((n, q, _), w) in enumerate(zip(LEVEL, W1)): room(60 + (i % 3) * 650, 150 + (i // 3) * 520, n, q, w)
# 7 and the end, long
Y = 1400; X = 60; k = 58; d.text((X, Y - 122), '7 TWO AT ONCE: he is already on his way. Fill the hole before he gets there, then run on and catch him.', font=f3, fill=INK)
d.rectangle((X, Y, X + 11 * k, Y + 60), fill='#8b8376'); d.rectangle((X + 7 * k, Y - 1, X + 8 * k, Y + 40), fill='#ede6da'); d.line((X, Y, X + 7 * k, Y), fill='#d7cfc0', width=5); d.line((X + 8 * k, Y, X + 11 * k, Y), fill='#d7cfc0', width=5); d.line((X + 9 * k, Y, X + 10 * k, Y), fill='#f0c95a', width=8)
face(X + .5 * k, Y, 14, '#e8954a'); face(X + 6.5 * k, Y, 25, '#a5805c', False); arrow(X + 50, X + 5 * k, Y - 50, 1); arrow(X + 6.6 * k, X + 7.8 * k, Y - 72, 2); sloth(X + 10.5 * k, Y, 1)
d.rectangle((X + 3 * k, Y - 100, X + 11 * k, Y + 62), outline='#1f6fb5', width=3)
d.multiline_text((X, Y + 70), '1 goes at 110 px a second. He hops over it, runs ahead, shoves 2 (a breath, then it drops) and is still there in time:\na child has 1.8 s before the hole and 1.7 s at the catch. Blue: what an upright phone shows while he shoves.', font=f4, fill=INK, spacing=5)
Y = 1650; X = 60; d.text((X, Y - 122), '8 THE ARMS: he runs ahead, as always. And there is no room for him.', font=f3, fill=INK)
d.rectangle((X, Y, X + 780, Y + 60), fill='#8b8376'); d.line((X, Y, X + 780, Y), fill='#d7cfc0', width=5); face(X + 40, Y, 14, '#e8954a'); arrow(X + 70, X + 420, Y - 48, 1); sloth(X + 470, Y)
d.rounded_rectangle((X + 600, Y - 92, X + 770, Y), 30, fill='#9a917f', outline=INK, width=3); d.arc((X + 520, Y - 74, X + 690, Y + 18), 60, 250, fill=INK, width=16); d.arc((X + 520, Y - 74, X + 690, Y + 18), 62, 248, fill='#b5ab97', width=10); d.ellipse((X + 556, Y - 36, X + 590, Y - 2), outline='#e8954a', width=3)
d.multiline_text((X + 830, Y - 60), 'The hollow in the arms is worn to exactly his shape. Pokey steps aside.\nA breath. The arms close. NOT.', font=f4, fill=INK, spacing=5)
im.save('rooms.png')
