"""7-6: THE CARVING HE DIGS IN, AND THE HALL THAT FALLS WHERE HE DUG (ENG-W6MUD, 12-24). $0. PARTS=<dir> python3 dig.py
The board's squares are 50 (saved 100 px), about 41 px on a phone: big shapes, a dark line round each. Its ground is the world's own earth (src/assets/ground/w7.webp), the same that lies in the hall he did not
dig: he knows it again. What he digs is pale stone, on the board and nowhere else.   The hall's parts are in px of the game, a square of it 320 x 140 (dugHall.ts BAY).
ART-W6's maker, and the dark fitted wall of the Golem's room (../w7-golem/golem-room.webp `back`): the halls and his room are one house."""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + '/../w7-paint', H + '/../w7-court', H]
import cross as X
from cross import *
from court import block
import json as _j
F.FN.clear(); part = F.part
EARTH = np.asarray(Image.open(ROOT + '/src/assets/ground/w7.webp').convert('RGB')).astype(np.float32)[4:1020, 4:1020]
def tile(o, q, k, x=0, y=0):
    """a picture that runs on into itself, `k` px of the game to one of its own"""
    h, w = q.shape[:2]; mx = np.mod((o.gx - o.x + x) / k, w).astype(np.float32); my = np.mod((o.gy - o.y + y) / k, h).astype(np.float32); return cv2.remap(q, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
# (Dot's ribbon, tied in a bow: src/game/bowArt.ts, ENG-W7DIG's shape, its loops 20 from the knot. The one blue thing in the rock, and the same picture lies in the hall: cloth, so no grain, no moss, no gray)
@part('bow', -25, -21, 50, 46)
def _(o):
    F_, B_, L_ = (108, 156, 240), (58, 98, 172), (158, 194, 255); K = dict(dark=(26, 48, 104), lit=(1.22, 1.2, 1.1), light=(-.42, -.76, .55)); R = 20
    def cloth(d, c, s, tall, wide, cuts=(), line=1.5): m = o.mask(d if isinstance(d, str) else d, .1); carve(o, m, dome(o, m, tall, wide, .8), c, s, cuts=cuts, planes=0, line=line, grain=.12, edge=2., soft=.7, bands=.3, **K)
    P = lambda v, s: ' '.join(f'{x * R * s:.2f} {y * R:.2f}' for x, y in v)
    for s in (-1, 1): cloth(f'M{P([(-.04, 0)], s)} Q{P([(.2, .34), (.26, .96)], s)} L{P([(.46, .74)], s)} L{P([(.74, .86)], s)} Q{P([(.56, .3), (.2, -.02)], s)} Z', B_, 801 + s, 4, 5, [(o.groove(f'M{P([(.16, .12)], s)} Q{P([(.36, .4), (.46, .7)], s)}', 1.2, .1), 1.6)])
    for s in (-1, 1): cloth(f'M{P([(0, -.12)], s)} C{P([(.3, -.62), (.92, -.9), (1, -.44)], s)} C{P([(1.06, .02), (.86, .38), (.6, .28)], s)} Q{P([(.26, .14), (0, .1)], s)} Z', F_, 804 + s, 7, 8, [(o.groove(f'M{P([(.2, -.1)], s)} Q{P([(.36, -.24), (.5, -.4)], s)}', 1.4, .1), 2.), (o.groove(f'M{P([(.2, .0)], s)} Q{P([(.36, .06), (.5, .14)], s)}', 1.2, .1), 1.6)]); m = o.mask([[(s * R * .70 + math.cos(t) * 2.7 * math.cos(.3 * s) - math.sin(t) * 5.6 * math.sin(.3 * s), -R * .19 + math.cos(t) * 2.7 * math.sin(.3 * s) + math.sin(t) * 5.6 * math.cos(.3 * s)) for t in np.linspace(0, TAU, 26, False)]]); paint(o, m, (34, 62, 128)); paint(o, np.clip(m - nd.shift(m, (1.6 * S, 1.2 * S), order=1), 0, 1), (18, 32, 78), .8)
    cloth(ov(0, -.2, 5.8, 6.2), L_, 809, 6, 6, line=1.3)
# ================ THE BOARD (squares of 50)
@part('ground', 0, 0, 450, 450)
def _(o):
    q = cv2.GaussianBlur(EARTH, (0, 0), 1.6); e = tile(o, q, .455, 4, 3); g = lum(e)[..., None]; e = lerp(e, np.array((112, 92, 72)) * (.42 + 1.5 * g), .52); e = lerp(np.array((74, 62, 50.)), e, .80) * .84; o.rgb[:] = np.clip(e, 0, 255); o.a[:] = 1
@part('dugStone', 0, 0, 450, 450)
def _(o):
    m = full(o); carve(o, m, dome(o, m, 1, 4, 1.), (190, 178, 152), 701, planes=.5, line=0, grain=.8, edge=0, soft=.9, cuts=[(o.groove(d, 1.2, .8), 1.4) for d in ('M40 60 L70 92 L64 130', 'M250 30 L228 74 L246 110', 'M400 150 L372 186 L388 230', 'M120 250 L150 286 L138 330', 'M300 300 L326 340 L310 392', 'M60 380 L96 404')], **WARM)
@part('hard', -25, -25, 50, 50)
def _(o): paint(o, full(o), (26, 24, 24)); cut(o, rr(-24, -24, 48, 48, 6), (78, 76, 80), 711, 7, 9, line=1.3, cuts=[(o.groove('M-12 -24 L-6 -8 L-12 4', 1.4, .3), 2.)]); paint(o, o.mask(rr(-19, -21, 38, 5, 2)), (150, 146, 142), .35)
@part('crumb0', -7, -6, 14, 12)
def _(o): cut(o, 'M-5 1 L-3 -4 L3 -4.4 L5.6 0 L3 4 L-3 4.4 Z', (104, 88, 70), 713, 3, 3, line=.9)
@part('crumb1', -7, -6, 14, 12)
def _(o): cut(o, 'M-5.4 -1 L-1 -4.4 L5 -2 L4.4 3 L-2 4.6 Z', (92, 80, 66), 715, 3, 3, line=.9)
def scratch(o, last):
    d = 'M-15 -25 L15.5 -25 L12 -5 L14.5 10 L6.5 19 L-2 13 L-10 20 L-15 2.5 Z'; m = o.mask(d, .8); paint(o, m, (44, 34, 27)); paint(o, np.clip(m - nd.shift(m, (2.4 * S, 1.2 * S), order=1), 0, 1), (20, 15, 13), .7)
    for k in (-1, 0, 1): x = k * 8.4; g = o.groove(f'M{x - 2} -21 Q{x} -10 {x + 1.4} {-7 if last else 8 + 4 * (k == 0)}', 4.4, .2); paint(o, np.clip(cv2.GaussianBlur(g, (0, 0), .5 * S) * 1.6, 0, 1), (30, 22, 18), .8); paint(o, g, (222, 206, 172))
@part('scratch0', -20, -27, 40, 52)
def _(o): scratch(o, False)
@part('scratch1', -20, -27, 40, 52)
def _(o): scratch(o, True)
@part('down', -15, -10, 30, 22)
def _(o): g = o.groove('M-10 -5 L0 6 L10 -5', 5.4, .1, False); paint(o, np.clip(cv2.GaussianBlur(g, (0, 0), .8 * S) * 1.9, 0, 1), (30, 22, 18), .95); paint(o, g, (250, 224, 150))
@part('seed', -13, -16, 26, 32)
def _(o):
    paint(o, np.clip(o.bump(0, 0, 13, 15) * 1.1, 0, 1), (255, 206, 100), .55); cut(o, 'M0 -11 C7 -7 8 5 0 11 C-8 5 -7 -7 0 -11 Z', (250, 212, 118), 721, 4, 5, line=1.5, grain=.2, planes=0, cuts=[(o.groove('M0 -8 Q2 0 0 8', 1.2, .1), 1.6)])
@part('opens', -16, -16, 32, 32)
def _(o): [cut(o, [[(math.cos(a) * 7 + math.cos(a + t) * 6.2, math.sin(a) * 7 + math.sin(a + t) * 6.2) for t in np.linspace(0, TAU, 18, False)]], (232, 218, 188), 723 + k, 3, 4, line=1.3, planes=0) for k, a in enumerate(np.linspace(-TAU / 4, TAU * .75, 5, False))]; cut(o, ov(0, 0, 4.6, 4.6), (255, 214, 112), 729, 3, 3, line=1.1, planes=0)
@part('flower', -13, -13, 26, 26)
def _(o): [cut(o, [[(math.cos(a) * 5.6 + math.cos(t) * 4.8, math.sin(a) * 5.6 + math.sin(t) * 4.8) for t in np.linspace(0, TAU, 18, False)]], (122, 110, 92), 731 + k, 2.4, 3, line=1.2, planes=0) for k, a in enumerate(np.linspace(-TAU / 4, TAU * .75, 5, False))]; cut(o, ov(0, 0, 3.4, 3.4), (96, 86, 74), 737, 2, 3, line=1., planes=0)
@part('heart', -13, -13, 26, 26)
def _(o): cut(o, 'M0 10 C-15 -1 -9 -12 0 -4.6 C9 -12 15 -1 0 10 Z', (122, 110, 92), 739, 3, 4, line=1.3, planes=0)
@part('boulder', -26, -26, 52, 54)
def _(o):
    shadow(o, o.mask(ov(1, 3, 21, 20)), .5, 2., 2., .55); cut(o, 'M-10 -20 L7 -21.5 L19 -10 L21.5 6 L13 19.5 L-7 20.5 L-20.5 13.5 L-21.5 -5 Z', (150, 142, 126), 741, 13, 14, line=1.9, grain=1., planes=1.2, cuts=[(o.groove('M1.5 -20 L-2.5 -10 L3 -4 L0 6 L4.5 14', 2.2, .3), 3.2), (o.groove('M3 -4 L10 -2.5', 1.6, .2), 2.2)])
# ---- the cats: one dark stone, two pointed ears, their eyes say how they are
CAT = (72, 70, 84)
def cat(o, how):
    y = {'sleep': 5, 'flat': 13}.get(how, 0); sq = {'sleep': .82, 'yawn': 1.1}.get(how, 1.); t = (lambda s: s)
    shadow(o, o.mask(ov(0, 15, 18, 5)), 0, 1.2, 1.8, .5)
    if how == 'flat': cut(o, 'M-23 17 C-22 9 -10 6 0 6 C10 6 22 9 23 17 Q0 21 -23 17 Z', CAT, 751, 4, 6, line=1.6); [cut(o, d, CAT, 753, 2, 3, line=1.4) for d in ('M-16 9 L-20 3 L-9 7 Z', 'M16 9 L20 3 L9 7 Z')]; [paint(o, o.groove(f'M{x - 3} 10 L{x + 3} 15 M{x + 3} 10 L{x - 3} 15', 1.6, .05, False), (240, 230, 204)) for x in (-7, 7)]; return
    for x in (-10, 10): cut(o, ov(x, 17.5, 5.4, 4.6), CAT, 755, 3, 4, line=1.4)
    m = f'M-17 {y - 4 * sq} L-15.4 {y - 22 * sq} L-5 {y - 13.4 * sq} L5 {y - 13.4 * sq} L15.4 {y - 22 * sq} L17 {y - 4 * sq} C21 {y + 6} 16 {y + 16 if how != "sleep" else 18} 0 {y + 16.4 if how != "sleep" else 18.4} C-16 {y + 16 if how != "sleep" else 18} -21 {y + 6} -17 {y - 4 * sq} Z'; cut(o, m, CAT, 757, 8, 10, line=1.8)
    for x in (-1, 1): cut(o, f'M{x * 14} {y - 17.5 * sq} L{x * 14.6} {y - 9 * sq} L{x * 8.4} {y - 13 * sq} Z', (150, 112, 112), 759, 1.6, 2, line=.6, planes=0)
    if how in ('sleep', 'yawn'): [paint(o, o.groove(f'M{x - 4.6} {y - 5} Q{x} {y - .6} {x + 4.6} {y - 5}', 2.4, .05, False), (244, 234, 206)) for x in (-7.4, 7.4)]
    if how == 'yawn': cut(o, ov(0, y + 7.4, 6.4, 6.8), (54, 24, 26), 761, 1, 2, line=1.5, planes=0); [paint(o, o.mask(f'M{x - 1.7} {y + 1.6} L{x + 1.7} {y + 1.6} L{x} {y + 6} Z'), (246, 238, 216)) for x in (-3.4, 3.4)]
    if how == 'sleep': paint(o, o.groove(f'M-2.6 {y + 4.4} Q0 {y + 6} 2.6 {y + 4.4}', 1.4, .05, False), (200, 188, 164))
    if how in ('walk', 'tired', 'up'):
        r = 5.6 if how == 'up' else 4.8; e = -6 if how == 'up' else -3.6
        for x in (-7.2, 7.2): paint(o, o.mask(ov(x, y + e, r + 1.3, r + 1.3)), (22, 20, 24)); paint(o, o.mask(ov(x, y + e, r, r)), (255, 232, 140)); paint(o, o.mask(ov(x + (0 if how == 'up' else 1.7), y + e - (2.6 if how == 'up' else -.3), 1.9, 2.5)), (22, 20, 24))
        if how == 'tired': [cut(o, f'M{x - 7} {y - 11} L{x + 7} {y - 11} L{x + 6.4} {y - 3} L{x - 6.4} {y - 3} Z', CAT, 763, 1.6, 2, line=1.2, planes=0) for x in (-7.2, 7.2)]
        for x in (-6, 0, 6): cut(o, f'M{x - 2.8} {y + 5.6} L{x + 2.8} {y + 5.6} L{x} {y + 11.4} Z', (246, 238, 216), 765, 1, 2, line=.9, grain=.1, planes=0)
for how in ('sleep', 'yawn', 'walk', 'tired', 'up', 'flat'):
    @part('cat_' + how, -26, -28, 52, 54)
    def _(o, how=how): cat(o, how)
@part('eyes', -17, -9, 34, 18)
def _(o): [(paint(o, o.mask(ov(x, 0, 6.6, 6.6)), (22, 18, 18)), paint(o, o.mask(ov(x, 0, 5., 5.)), (255, 232, 140)), paint(o, o.mask(ov(x + 1.4, 0, 2., 2.6)), (22, 18, 18))) for x in (-7.6, 7.6)]
# ---- the face in the wall that is the way on, and the band it wears
def face(o, how):
    c = (170, 160, 138) if how != 'awake' else (196, 184, 154); shadow(o, o.mask(rr(-22, -20, 44, 44, 9)), .5, 1.6, 2., .5); cut(o, 'M-15 -23 L15 -23 C21 -22 23 -18 23 -12 L22 13 C21 20 17 23.4 11 23.4 L-11 23.4 C-17 23.4 -21 20 -22 13 L-23 -12 C-23 -18 -21 -22 -15 -23 Z', c, 771, 8, 10, line=1.8, grain=.8)
    cut(o, 'M-3 -11 L3 -11 L4.6 4.6 L-4.6 4.6 Z', tuple(v * 1.05 for v in c), 773, 5, 4, line=1.1, planes=0); L = lambda d, w=2.6: (paint(o, o.groove(d, w, .08, False), (44, 36, 31)))
    if how == 'sleep': [cut(o, f'M{x - 9.5} -14.4 Q{x} -17.4 {x + 9.5} -14 L{x + 8.6} -10.6 Q{x} -13.6 {x - 8.6} -11 Z', tuple(v * 1.04 for v in c), 775, 3, 3, line=1., planes=0) for x in (-10, 10)]; [L(f'M{x - 5.4} -6 Q{x} -.6 {x + 5.4} -6') for x in (-10.5, 10.5)]; L('M-7.4 13 Q0 14.6 7.4 13')
    if how == 'cross': [cut(o, f'M{s * 19} -18 L{s * 2.6} -9.4 L{s * 3.4} -5.6 L{s * 18} -12.4 Z', tuple(v * 1.04 for v in c), 777, 3, 3, line=1.2, planes=0) for s in (-1, 1)]; [L(f'M{s * 15.6} -4.8 L{s * 6} -2') for s in (-1, 1)]; L('M-8.4 16 Q0 8.6 8.4 16', 3.)
    if how == 'awake':
        for x in (-10.5, 10.5): cut(o, f'M{x - 8} -15.4 Q{x} -20 {x + 8} -15.4 L{x + 7} -12.6 Q{x} -16.4 {x - 7} -12.6 Z', tuple(v * 1.04 for v in c), 779, 3, 3, line=1., planes=0); paint(o, o.mask(ov(x, -4, 6.2, 6.2)), (40, 32, 28)); paint(o, o.mask(ov(x, -4, 4.8, 4.8)), (255, 240, 190)); paint(o, o.mask(ov(x - 1, -3.4, 2.2, 2.6)), (40, 32, 28))
        paint(o, np.clip(o.bump(0, 14, 17, 10) * 1.2, 0, 1), (255, 214, 120), .5); m = o.mask('M-12 9 Q0 12.6 12 9 Q9 20.6 0 20.6 Q-9 20.6 -12 9 Z'); paint(o, np.clip(cv2.GaussianBlur(m, (0, 0), .9 * S) * 1.7, 0, 1), (44, 36, 31)); paint(o, m, (255, 236, 176))
for how in ('sleep', 'cross', 'awake'):
    @part('face_' + how, -26, -26, 52, 54)
    def _(o, how=how): face(o, how)
for n, w in (('band1', 34), ('band2', 48)):
    @part(n, -w / 2 - 3, -15, w + 6, 32)
    def _(o, w=w): shadow(o, o.mask(rr(-w / 2, -12, w, 25, 5)), .4, 1.4, 1.6, .5); cut(o, rr(-w / 2, -12.4, w, 25, 5), (206, 194, 164), 781, 4, 5, line=1.6); cut(o, rr(-w / 2 + 3.4, -9, w - 6.8, 18, 4), (104, 94, 80), 783, 1, 3, line=.9, planes=0)
@part('markCat', -12, -12, 24, 24)
def _(o): cut(o, 'M-8.6 1 L-7.8 -9.4 L-2.4 -4.8 L2.4 -4.8 L7.8 -9.4 L8.6 1 Q7.4 8.4 0 8.4 Q-7.4 8.4 -8.6 1 Z', CAT, 785, 3, 4, line=1.3, planes=0); [paint(o, o.mask(ov(x, .4, 2.2, 2.4)), (255, 232, 140)) for x in (-3.8, 3.8)]
@part('markHim', -12, -12, 24, 24)
def _(o): cut(o, ov(0, 0, 8.8, 8.8), (184, 116, 64), 787, 3, 4, line=1.3, planes=0); paint(o, o.mask(ov(0, 1.2, 6.2, 5.6)), (244, 224, 184)); [(paint(o, o.mask(ov(x, .2, 2.5, 2.9)), (92, 54, 30)), paint(o, o.mask(ov(x + .2, -.2, 1., 1.)), (255, 250, 232))) for x in (-3.1, 3.1)]; paint(o, o.mask(ov(0, 3.4, 1.4, 1.1)), (40, 28, 24))
@part('markGone', -12, -12, 24, 24)
def _(o): g = o.groove('M-8 1 L-7.2 -8.8 L-2.4 -4.8 L2.4 -4.8 L7.2 -8.8 L8 1 Q7 7.8 0 7.8 Q-7 7.8 -8 1', 1.6, .2, False); paint(o, g, (150, 138, 116), .9)
@part('halo', -30, -30, 60, 60)
def _(o): q = np.hypot(o.gx, o.gy); paint(o, smooth(29, 24, q) * smooth(17, 24, q), (255, 224, 140), .95); paint(o, smooth(26, 23.4, q) * smooth(21.4, 23, q), (255, 250, 226), .95)
@part('light', -26, -26, 52, 52)
def _(o): paint(o, np.clip(o.bump(0, 0, 25, 25) * 1.15, 0, 1), (255, 234, 164), .95)
@part('out', 0, -21, 22, 42)
def _(o): paint(o, smooth(21, 0, o.gx) * smooth(21, 15, np.abs(o.gy)), (255, 232, 150), .9); paint(o, o.mask(rr(-6, -17, 11, 34, 3)), (255, 249, 222))
@part('call', 0, -16, 26, 32)
def _(o): [paint(o, o.groove(f'M{x} {-h} Q{x + h * .62} 0 {x} {h}', 3.2, .1), (255, 246, 214)) for x, h in ((3, 7), (10, 12))]
@part('rift', -25, -25, 50, 50)
def _(o): g = o.groove('M-6 -21 L2 -10 L-5 0 L4 9 L-2 21 M2 -10 L13 -5 M-5 0 L-16 5 M4 9 L14 15', 3., .4); paint(o, np.clip(cv2.GaussianBlur(g, (0, 0), .7 * S) * 1.7, 0, 1), (34, 26, 22), .95)
# a floor about to go: one web of cracks from stone to stone, three squares wide and high, and it runs on into itself (150 x 150)
@part('cracks', 0, 0, 150, 150)
def _(o):
    r = np.random.default_rng(76); n = 4; W = 150.; pts = np.array([((i + .5 + r.uniform(-.36, .36)) * W / n, (j + .5 + r.uniform(-.36, .36)) * W / n) for i in range(n) for j in range(n)])
    # (each edge bent by a slow wobble that itself runs on)
    wob = lambda a, b, p, q: 3.2 * np.sin(2 * np.pi * (a * o.gx + b * o.gy) / W + p) + 1.7 * np.sin(2 * np.pi * (b * o.gx * 3 - a * o.gy * 2) / W + q)
    X_, Y_ = o.gx + wob(2, 1, .4, 2.), o.gy + wob(1, -2, 1.7, .3); d = np.sort(np.stack([np.hypot((X_ - x + W / 2) % W - W / 2, (Y_ - y + W / 2) % W - W / 2) for x, y in pts]), 0); e = (d[1] - d[0])
    thick = 1.5 + .9 * np.sin(2 * np.pi * (o.gx + 2 * o.gy) / W + 1.) ; paint(o, smooth(thick + 5., thick + 1., e), (60, 46, 36), .35); paint(o, smooth(thick + 1.2, thick - .2, e), (30, 22, 18), .96)
@part('himUp', -25, -40, 50, 66)
def _(o): him(o, 709, 254, 128, 217, 62, 22)
for n, h in (('frame', 144),):
    @part('frame', -20, -20, 256, 184)
    def _(o):
        hole = o.mask('M0 0 L216 0 L216 144 L0 144 Z'); shadow(o, o.mask(rr(-15, -15, 246, 174, 5)), 1.5, 3., 3., .6)
        for k, (x, y, w, h) in enumerate([(-16, -16, 82, 17), (66, -16, 88, 17), (154, -16, 78, 17), (-16, 143, 96, 17), (80, 143, 70, 17), (150, 143, 82, 17), (-16, 1, 17, 66), (-16, 67, 17, 76), (215, 1, 17, 80), (215, 81, 17, 62)]): cut(o, rr(x, y, w, h, 3), tuple(v * (1 + .04 * (k % 3 - 1)) for v in (140, 132, 114)), 791 + k, 5, 6, line=1.3)
        hang(o, [(-14, -15), (10, -16), (40, -16)], 631, .5, .9, 2.); hang(o, [(188, -16), (212, -16), (230, -14)], 633, .5, 1., 2.); o.a = o.a * (1 - hole)
    @part('lit', -20, -20, 256, 184)
    def _(o):
        P = np.array([(-7.5, 151.5), (-7.5, -7.5), (223.5, -7.5), (223.5, 151.5), (-7.5, 151.5)]); c = np.zeros((o.H, o.W), np.uint8); cv2.polylines(c, [np.round((P - (o.x, o.y)) * S).astype(np.int32)], False, 255, int(3.4 * S), cv2.LINE_AA); g = (c / 255.).astype(np.float32); paint(o, np.clip(cv2.GaussianBlur(g, (0, 0), 2.4 * S) * 1.5, 0, 1), (255, 190, 84), .85); paint(o, g, (255, 246, 206), 1.)
if __name__ == '__main__': F.run()
