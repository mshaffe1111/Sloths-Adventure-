"""THE COURT CROSSED FROM ABOVE, CARVED (ENG-W6MUD, 12-24): the squares of 7-3's two carvings (src/game/pictures/crossArt.ts draws them, crossPaint.ts lays these in). $0. PARTS=<dir> python3 cross.py
A square is 50 (saved 100 px); on a phone it is about 41 px, so: big shapes, one idea each, a dark line round it, each kind its own tone (the lead, 12-24: told apart at arm's length). A part's (0, 0) is the
middle of its square; a row's part begins at the row's left end. ART-W6's maker (../w7-paint/sculpt.py, friends.py on t-art-w6); the water is the channel's own (w10-water.webp in 7-2's greens)."""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + '/../w7-paint', H + '/../w7-court']
import friends as FR
from friends import *
F.FN.clear(); part = F.part
BANK, LANE, WALLD, GOLD, PALE2 = (164, 154, 132), (112, 103, 90), (74, 69, 66), (255, 222, 130), (198, 188, 164)
RAMP = np.array([(0, 14, 48, 42), (.3, 24, 76, 64), (.62, 52, 120, 94), (.82, 112, 176, 128), (1, 220, 242, 200)], np.float32)
def lum(q): return (q[..., 0] * .3 + q[..., 1] * .59 + q[..., 2] * .11) / 255
def green(l): return np.dstack([np.interp(l, RAMP[:, 0], RAMP[:, k]) for k in (1, 2, 3)])
def asset(p): return np.asarray(Image.open(f'{ROOT}/src/assets/{p}').convert('RGBA')).astype(np.float32)
def lay(o, q, x, y, w, h, k=1.):
    q = cv2.resize(np.dstack([q[..., :3] * q[..., 3:] / 255, q[..., 3:]]), (int(w * S), int(h * S)), interpolation=cv2.INTER_AREA if q.shape[1] > w * S else cv2.INTER_CUBIC); X, Y = int((x - o.x) * S), int((y - o.y) * S); a = np.zeros_like(o.a); c = np.zeros_like(o.rgb); hh, ww = min(q.shape[0], o.H - Y), min(q.shape[1], o.W - X)
    al = np.clip(q[:hh, :ww, 3] / 255, 0, 1); a[Y:Y + hh, X:X + ww] = al; c[Y:Y + hh, X:X + ww] = np.where(al[..., None] > .004, q[:hh, :ww, :3] / np.maximum(al, .004)[..., None], 0); o.over(np.clip(c, 0, 255), a * k)
def cut(o, d, col, seed, tall=5, wide=6, cuts=(), line=1.5, grain=.8, wob=.35, edge=2.6, planes=.3): m = o.mask(d, wob) if not isinstance(d, np.ndarray) else d; carve(o, m, dome(o, m, tall, wide, .9), col, seed, cuts=cuts, planes=planes, line=line, grain=grain, edge=edge, soft=.7, **WARM); return m
def rr(x, y, w, h, c=4): return f'M{x + c} {y} L{x + w - c} {y} Q{x + w} {y} {x + w} {y + c} L{x + w} {y + h - c} Q{x + w} {y + h} {x + w - c} {y + h} L{x + c} {y + h} Q{x} {y + h} {x} {y + h - c} L{x} {y + c} Q{x} {y} {x + c} {y} Z'
def ov(x, y, a, b, n=26): return [[(x + math.cos(t) * a, y + math.sin(t) * b) for t in np.linspace(0, TAU, n, False)]]
def full(o): return np.ones_like(o.a)
# ---- the floor (a row: 9 squares)
def bank(o, seed, xs):
    paint(o, full(o), (112, 103, 88)); E = [0, *xs, 450]
    for i, (a, b) in enumerate(zip(E, E[1:])): cut(o, rr(a + (1 if a else -6), 1.2, b - a - (2 if a and b < 450 else -5), 47.6, 3), tuple(v * (1 + .035 * ((i * 7 + seed) % 3 - 1)) for v in BANK), seed * 10 + i, 2., 5, line=.35, grain=.7, edge=1.6, planes=.35)
@part('bank0', 0, 0, 450, 50)
def _(o): bank(o, 401, (92, 214, 300, 396))
@part('bank1', 0, 0, 450, 50)
def _(o): bank(o, 417, (58, 150, 262, 372))
@part('lane', 0, 0, 450, 50)
def _(o):
    # (sunk below the banks, worn dark by the feet; which way they walk is cut into it, one mark a square)
    cuts = [(o.groove(f'M{x * 50 + 19} 14 L{x * 50 + 31} 25 L{x * 50 + 19} 36', 4.2, .25, False), 5.) for x in range(9)]; m = o.mask('M-8 -8 L458 -8 L458 58 L-8 58 Z'); carve(o, m, dome(o, m, 1, 4, 1.), LANE, 431, cuts=cuts, planes=.55, line=0, grain=1.1, edge=0, soft=.8, **WARM)
    o.rgb *= (1 - .55 * smooth(11, 0, o.gy))[..., None]; paint(o, smooth(46.6, 48.4, o.gy), (214, 202, 172), .5); paint(o, smooth(2.2, .8, o.gy), (36, 31, 28), .9)
@part('stream', 0, 0, 200, 50)
def _(o):
    # (the channel's own water seen from above; it meets itself left to right)
    A = asset('props/w10-water.webp')[250:378]; q = A[:, :512].copy(); u = smooth(0, 90, np.arange(90))[None, :, None]; q[:, :90] = A[:, 512:602] * (1 - u) + q[:, :90] * u; q = np.concatenate([q, q, q], 1); l = np.clip((lum(q) - .18) / .22, 0, 1); l = l * .55 + .16; e = cv2.resize(green(l), (600 * S, 50 * S), interpolation=cv2.INTER_AREA if 0 else cv2.INTER_CUBIC); o.rgb[:] = np.clip(e[:, 200 * S:400 * S], 0, 255); o.a[:] = 1
@part('crest', -32, -9, 64, 18)
def _(o):
    # (a little torn wave that leans the way the row runs, to the right)
    m = o.mask('M-30 5 C-20 5 -12 -1 -4 -5 C4 -8 14 -8 20 -3 C24 1 22 5 16 4 C17 1 13 -2 8 -1 C-2 0 -10 7 -30 5 Z', .3); g = cv2.GaussianBlur(m, (0, 0), 1.2 * S); paint(o, np.clip(g * 1.5, 0, 1), (12, 44, 38), .55); o.over(np.zeros_like(o.rgb) + np.array((206, 236, 194)) * (1 - .22 * smooth(-4, 5, o.gy))[..., None], m); u = o.mask('M-26 6 C-14 5 -6 3 2 1 C8 0 12 3 10 6 C2 8 -12 9 -26 6 Z', .3); paint(o, u * (1 - m), (92, 160, 118), .7)
@part('ring', -27, -15, 54, 30)
def _(o): q = asset('props/w6-calm-water.webp')[96:144, 4:224]; lay(o, np.dstack([np.zeros_like(q[..., :3]) + (214, 240, 206), np.clip(q[..., 3] * 1.5, 0, 255)]), -26, -14, 52, 28)
# ---- the last row: chairs, and wall between them
@part('wall', -25, -25, 50, 50)
def _(o): paint(o, full(o), (30, 27, 26)); cut(o, rr(-24, -24, 48, 20, 3), WALLD, 441, 3, 5, line=.9); cut(o, rr(-24, -2.5, 27, 26, 3), tuple(v * .94 for v in WALLD), 443, 3, 5, line=.9); cut(o, rr(5, -2.5, 19, 26, 3), WALLD, 445, 3, 5, line=.9)
def chair(o, col, seed, glow):
    paint(o, full(o), (34, 30, 28)); cut(o, 'M-21 24 L-21 -11 C-20 -20 -12 -23.5 0 -23.5 C12 -23.5 20 -20 21 -11 L21 24 Z', col, seed, 5, 6, line=1.5)
    i = o.mask('M-13 9 L-13 -8 C-12 -14 -8 -16.5 0 -16.5 C8 -16.5 12 -14 13 -8 L13 9 Z', .2); paint(o, i, tuple(v * .52 for v in col)); 
    if glow: paint(o, np.clip(o.bump(0, -2, 19, 18) * 1.5, 0, 1) * i, (255, 214, 112), .96); paint(o, np.clip(o.bump(0, 0, 10, 10) * 1.3, 0, 1) * i, (255, 248, 214), .95)
    paint(o, np.clip(cv2.GaussianBlur(i, (0, 0), 1. * S) - i, 0, 1) * 0 + np.clip(i - nd.shift(i, (2.2 * S, 1.2 * S), order=1), 0, 1), (26, 22, 21), .65)
    cut(o, rr(-15, 5, 30, 13, 3), tuple(min(255, v * 1.12) for v in col), seed + 1, 4, 5, line=1.2); [cut(o, rr(x, 0, 9.5, 24, 3), col, seed + 2 + k, 4, 4, line=1.2) for k, x in enumerate((-22.5, 13))]
    if glow: paint(o, o.bump(0, 5, 17, 7) * (o.a > .5), (255, 232, 158), .6)
@part('chairEmpty', -25, -25, 50, 50)
def _(o): chair(o, PALE2, 451, True)
@part('chairTaken', -25, -25, 50, 50)
def _(o): chair(o, tuple(v * .9 for v in PALE2), 451, False)
@part('chairShut', -25, -25, 50, 50)
def _(o):
    # (its back to him: one dark slab, no seat, no arms, a ring cut deep in it)
    paint(o, full(o), (30, 27, 26)); cut(o, 'M-21 24 L-21 -11 C-20 -20 -12 -23.5 0 -23.5 C12 -23.5 20 -20 21 -11 L21 24 Z', (92, 92, 98), 461, 6, 7, line=1.7, cuts=[(o.groove('M' + ' L'.join(f'{math.cos(a) * 10.4:.2f} {1 + math.sin(a) * 10.4:.2f}' for a in np.linspace(0, TAU, 40)), 3.6, .1, False), 6.)]); hang(o, [(-18, -16), (-8, -21.5), (4, -22.4)], 463, .4, .6, 1.)
@part('plain', -25, -25, 50, 50)
def _(o):
    shadow(o, o.mask(rr(-17, -20, 34, 42)), 1.5, 2., 2., .55); cut(o, rr(-16.5, -22, 33, 24, 4), PALE2, 471, 5, 6, line=1.5); cut(o, rr(-18, 1, 36, 12, 3), tuple(min(255, v * 1.1) for v in PALE2), 473, 4, 5, line=1.4); cut(o, rr(-15.5, 12, 31, 10, 3), tuple(v * .72 for v in PALE2), 475, 3, 4, line=1.3)
# ---- the giants: a foot each, and the leg over it, gone before it is as high as a second square
SKIN = {'crocodile': (104, 126, 84), 'panther': (84, 86, 102), 'owl': (168, 132, 84), 'oldest': (156, 142, 124)}
def leg(o, who, w, cuts=()):
    c = SKIN[who]; m = o.mask(f'M{-w} 6 L{-w * 1.14} -76 L{w * 1.14} -76 L{w} 6 Z', .4); carve(o, m, dome(o, m, 9, w * .9, 1.), c, 480 + len(who), cuts=cuts, planes=.5, line=1.4, grain=1., edge=2., soft=.8, **WARM); a = 1 - smooth(-14, -72, o.gy); o.a = o.a * a
@part('leg_crocodile', -22, -80, 44, 90)
def _(o): leg(o, 'crocodile', 13, [(o.groove(f'M-13 {y} Q0 {y + 6} 13 {y}', 1.8, .3), 2.6) for y in (-52, -40, -28, -16, -5)])
@part('leg_panther', -22, -80, 44, 90)
def _(o): leg(o, 'panther', 12.5, [(o.groove(f'M{x} {y} q1 6 0 10', 1.5, .2), 1.8) for x, y in ((-6, -46), (5, -38), (-3, -26), (6, -20), (-7, -12))])
@part('leg_owl', -22, -80, 44, 90)
def _(o): leg(o, 'owl', 13.5, [(o.groove(f'M{x - 5} {y} Q{x} {y + 8} {x + 5} {y}', 1.6, .15), 2.4) for y, s in ((-50, 0), (-38, 5), (-26, 0), (-14, 5)) for x in (-10 + s, s, 10 + s) if abs(x) < 12])
@part('leg_oldest', -22, -80, 44, 90)
def _(o): leg(o, 'oldest', 14, [(o.groove(f'M-13 {y} Q-2 {y - 4} 13 {y + 2}', 1.7, .4), 2.2) for y in (-44, -26, -10)])
@part('foot_crocodile', -29, -18, 58, 42)
def _(o):
    c = SKIN['crocodile']; shadow(o, o.mask(ov(0, 15, 25, 6)), 0, 1.5, 2., .6)
    for k, (d, s) in enumerate((('M-9 -4 C-18 2 -25 8 -26 17 C-22 18 -14 14 -6 8 Z', 1), ('M9 -4 C18 2 25 8 26 17 C22 18 14 14 6 8 Z', 1))): cut(o, d, c, 501 + k, 6, 6, line=1.6)
    cut(o, 'M-13 -14 L13 -14 C14 -4 11 6 8 12 C6 18 3 20 0 20 C-3 20 -6 18 -8 12 C-11 6 -14 -4 -13 -14 Z', c, 505, 8, 9, line=1.6, cuts=[(o.groove('M-9 -6 Q0 -1 9 -6', 1.8, .2), 2.6), (o.groove('M-7 2 Q0 6 7 2', 1.8, .2), 2.4)])
    for k, (x, y, r) in enumerate(((-24.5, 16, 24), (0, 19, 0), (24.5, 16, -24))): q = math.radians(r); P = [(x + math.cos(q) * a - math.sin(q) * b, y + math.sin(q) * a + math.cos(q) * b) for a, b in ((-3.6, -2.6), (3.6, -2.6), (0, 4.6))]; cut(o, [P], (238, 228, 198), 511 + k, 2, 3, line=1.1, grain=.2, wob=0, planes=0)
@part('foot_panther', -29, -18, 58, 42)
def _(o):
    c = SKIN['panther']; shadow(o, o.mask(ov(0, 15, 24, 6)), 0, 1.5, 2., .6); cut(o, 'M-12.5 -14 L12.5 -14 C15 -6 23 0 23 9 C23 17 14 19 0 19 C-14 19 -23 17 -23 9 C-23 0 -15 -6 -12.5 -14 Z', c, 521, 9, 11, line=1.6)
    for k, x in enumerate((-16.5, -5.6, 5.6, 16.5)): cut(o, ov(x, 13 + (abs(x) < 9) * 1.5, 6.1, 6.6), tuple(v * 1.14 for v in c), 523 + k, 5, 5, line=1.4)
@part('foot_owl', -29, -18, 58, 42)
def _(o):
    c = (196, 152, 78); shadow(o, o.mask(ov(0, 15, 24, 5)), 0, 1.5, 2., .5)
    for k, d in enumerate(('M-3 -6 C-12 -2 -20 6 -25 15 L-19 19 C-13 12 -6 6 1 4 Z', 'M3 -6 C12 -2 20 6 25 15 L19 19 C13 12 6 6 -1 4 Z', 'M-5 -6 L5 -6 L5.4 17 L-5.4 17 Z')): cut(o, d, c, 531 + k, 5, 4, line=1.6, cuts=[(o.groove('M-5 6 L5 6', 1.4, .1), 1.8)] if k == 2 else ())
    for k, (x, y, s) in enumerate(((-22.5, 18, -1), (0, 19, 0), (22.5, 18, 1))): cut(o, f'M{x - 4} {y - 3} L{x + 4} {y - 3} Q{x + 3 + s * 2} {y + 2} {x + s * 3.4} {y + 5} Q{x - 3 + s * 2} {y + 2} {x - 4} {y - 3} Z', (52, 44, 44), 535 + k, 2, 3, line=1., grain=.2, wob=0, planes=0)
    cut(o, 'M-14 -16 L14 -16 C15 -9 12 -5 9 -1 L5 -5 L1 1 L-4 -4 L-9 0 C-12 -5 -15 -9 -14 -16 Z', SKIN['owl'], 539, 5, 6, line=1.5)
@part('foot_oldest', -29, -18, 58, 42)
def _(o):
    c = SKIN['oldest']; shadow(o, o.mask(ov(0, 15, 24, 6)), 0, 1.5, 2., .6); cut(o, 'M-14 -14 L14 -14 C15 -4 22 2 23 10 C23 17 18 19 10 19 L-13 19 C-20 19 -22 14 -21 8 C-20 0 -15 -6 -14 -14 Z', c, 541, 8, 10, line=1.6, cuts=[(o.groove('M-12 -5 Q0 -9 12 -4', 1.6, .3), 2.2)])
    for k, (x, r) in enumerate(((-13.5, 7.4), (-1.5, 6.), (8.6, 5.2), (17.2, 4.4))): cut(o, ov(x, 15.5, r, r * .92), tuple(v * 1.1 for v in c), 543 + k, 4, 4, line=1.3); cut(o, ov(x, 17.6, r * .55, r * .42), (236, 226, 200), 549 + k, 1.5, 2, line=.8, grain=.1, wob=0, planes=0)
    hang(o, [(-14, -10), (-4, -11), (6, -10)], 551, .4, .7, 1.)
@part('stick', -14, -80, 28, 104)
def _(o):
    m = o.mask('M-4.4 16 L-5 -76 L5 -76 L4.4 16 Z', .8); carve(o, m, dome(o, m, 5, 5, .8), (146, 104, 62), 553, planes=.3, line=1.4, grain=1., edge=1.6, soft=.6, cuts=[(o.groove('M-2 -40 q2 14 0 28', 1.3, .2), 1.8)], **WARM); o.a = o.a * (1 - smooth(-14, -72, o.gy)); cut(o, ov(0, 16, 8, 5.6), (120, 84, 50), 555, 4, 4, line=1.5)
@part('shade', -26, -14, 52, 28)
def _(o): paint(o, np.clip(o.bump(0, 0, 25, 13) * 1.35, 0, 1), (22, 16, 16), .95)
# ---- over the water: slabs that go, a turtle, ground that ends
@part('raft', 0, -25, 200, 50)
def _(o):
    shadow(o, o.mask(rr(3, -12, 194, 34, 4)), 0, 2., 2.4, .55); cut(o, rr(2.5, -6, 195, 27, 3), (72, 66, 60), 561, 2, 4, line=1.5, cuts=[(o.groove(f'M{x} 8 L{x} 24', 3., .1, False), 4.) for x in (50, 100, 150)])
    for i in range(4): cut(o, rr(i * 50 + 3.2, -19, 43.6, 28, 4), tuple(v * (1.0, 1.05, .97, 1.03)[i] for v in (186, 178, 156)), 563 + i, 4, 6, line=1.5, planes=.5)
def turtle(o, k, seed):
    m = cut(o, ov(0, 0, 19.5, 16), (84, 122, 74), seed, 9, 13, line=1.6, cuts=[(o.groove(d, 2.2, .15, False), 3.4) for d in ('M-7 -7 L7 -7 L11 1 L6 8 L-6 8 L-11 1 Z', 'M-7 -7 L-11 -13', 'M7 -7 L11 -13', 'M11 1 L19 2', 'M-11 1 L-19 2', 'M6 8 L9 14', 'M-6 8 L-9 14')]); return m
@part('turtle', -27, -22, 60, 46)
def _(o):
    skin = (156, 172, 96); shadow(o, o.mask(ov(0, 4, 23, 17)), 0, 2., 2.4, .5)
    for k, d in enumerate(('M8 -10 C14 -20 20 -20 21 -16 C21 -11 15 -7 11 -5 Z', 'M8 11 C14 21 20 21 21 17 C21 12 15 8 11 6 Z', 'M-9 -10 C-14 -18 -20 -18 -21 -14 C-21 -10 -16 -7 -12 -5 Z', 'M-9 11 C-14 19 -20 19 -21 15 C-21 11 -16 8 -12 6 Z')): cut(o, d, skin, 571 + k, 3, 4, line=1.4)
    cut(o, 'M14 -7 C22 -10 31 -8 31 0 C31 7 22 9 14 7 Z', skin, 575, 6, 6, line=1.5); [paint(o, o.mask(ov(24.6, y, 2.3, 2.3)), (24, 22, 20)) for y in (-4.4, 3.8)]; turtle(o, 1, 577)
@part('turtleIn', -27, -22, 60, 46)
def _(o): shadow(o, o.mask(ov(0, 4, 21, 16)), 0, 2., 2.4, .5); turtle(o, 1, 577); paint(o, o.mask(ov(17.4, 0, 3.4, 5.4)), (24, 28, 22), .9)
@part('turtleUnder', -27, -22, 60, 46)
def _(o): turtle(o, 1, 577); o.rgb = lerp(o.rgb, np.array((16, 58, 50), np.float32), .72); o.a = cv2.GaussianBlur(o.a, (0, 0), 1.6 * S) * .62
@part('landing', 0, -25, 214, 52)
def _(o):
    # (one stone, no seam, level with the banks; where it ends its cut side shows, two courses thick, and moss hangs over it into the water)
    shadow(o, o.mask(rr(150, -24, 58, 48, 3)), 3., 1.5, 3., .6)
    for k, (y, h) in enumerate(((-24, 23), (-1, 25))): cut(o, rr(186, y, 21, h, 2.5), (92, 84, 74), 591 + k, 3, 4, line=1.5)
    cut(o, rr(-6, -24, 203, 48.4, 3), tuple(v * 1.03 for v in BANK), 595, 2.4, 5, line=1.2, grain=.7, edge=1.8, planes=.35); hang(o, [(188, -23), (194, -24), (206, -22)], 597, .5, 1.1, 1.); hang(o, [(189, 8), (198, 8), (207, 9)], 599, .4, .8, 1.)
@part('way', -22, -8, 44, 16)
def _(o): paint(o, np.clip(o.bump(0, 2, 20, 8) * 1.4, 0, 1), (255, 226, 146), .9); paint(o, np.clip(o.bump(0, 4, 13, 5) * 1.3, 0, 1), (255, 249, 222), .95)
@part('body', -10, -10, 20, 20)
def _(o): cut(o, ov(0, 0, 7.8, 7.8), (122, 98, 76), 601, 4, 5, line=1.5, grain=.5); paint(o, np.clip(o.bump(0, 1.4, 5, 5) * 1.3, 0, 1) * o.mask(ov(0, 1.4, 4.6, 4.8)), (214, 194, 160), .85)
# ---- himself: the game's own painted Pokey (hero-standard.webp: `recover`, `run_0`), a dark line round him as round everybody small here
def him(o, x, y, w, h, tall, foot):
    q = asset('hero/hero-standard.webp')[y:y + h, x:x + w]; k = tall / h; t = Sheet(o.x, o.y, o.w, o.h, 1); lay(t, q, -w * k / 2, foot - tall, w * k, tall); g = np.clip(nd.gaussian_filter(nd.grey_dilation(t.a, size=(int(2.6 * S), int(2.6 * S))), .3 * S), 0, 1); paint(o, g, (34, 22, 18), .95); o.over(np.clip(t.rgb * 1.06, 0, 255), t.a)
@part('him', -25, -33, 50, 58)
def _(o): him(o, 1289, 1322, 120, 163, 50, 22)
@part('himHop', -27, -35, 54, 60)
def _(o): him(o, 1187, 1119, 148, 196, 53, 22)
# ---- its frame on the wall (the picture inside is 216 wide, 0..216)
@part('frame', -20, -20, 256, 256)
def _(o):
    hole = o.mask('M0 0 L216 0 L216 216 L0 216 Z'); shadow(o, o.mask(rr(-15, -15, 246, 246, 5)), 1.5, 3., 3., .6)
    B = [(-16, -16, 82, 17), (66, -16, 88, 17), (154, -16, 78, 17), (-16, 215, 70, 17), (54, 215, 96, 17), (150, 215, 82, 17)] + [(-16, y, 17, h) for y, h in ((1, 66), (67, 78), (145, 70))] + [(215, y, 17, h) for y, h in ((1, 80), (81, 64), (145, 70))]
    for k, (x, y, w, h) in enumerate(B): cut(o, rr(x, y, w, h, 3), tuple(v * (1 + .04 * (k % 3 - 1)) for v in (140, 132, 114)), 611 + k, 5, 6, line=1.3)
    hang(o, [(-14, -15), (10, -16), (40, -16)], 631, .5, .9, 2.); hang(o, [(188, -16), (212, -16), (230, -14)], 633, .5, 1., 2.); o.a = o.a * (1 - hole)
@part('lit', -20, -20, 256, 256)
def _(o):
    # (the light that runs up in its frame while his paw is on it, and stays when it is done)
    d = 'M-7.5 223.5 L-7.5 -7.5 L223.5 -7.5 L223.5 223.5 Z'; g = np.zeros_like(o.a); P = np.array([(-7.5, 223.5), (-7.5, -7.5), (223.5, -7.5), (223.5, 223.5), (-7.5, 223.5)]); c = np.zeros((o.H, o.W), np.uint8); cv2.polylines(c, [np.round((P - (o.x, o.y)) * S).astype(np.int32)], False, 255, int(3.4 * S), cv2.LINE_AA); g = c / 255.
    paint(o, np.clip(cv2.GaussianBlur(g.astype(np.float32), (0, 0), 2.4 * S) * 1.5, 0, 1), (255, 190, 84), .85); paint(o, g, (255, 246, 206), 1.)
if __name__ == '__main__': F.run()
