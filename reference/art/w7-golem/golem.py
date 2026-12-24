"""THE GOLEM's FACE (ART-W6, 12-24), for 7-10, 7-9's brow and the scenes after the fight, by DIRECT-65's sizes: PARTS=<dir> python3 golem.py [name ...] && python3 ../w7-paint/atlas.py <dir> golem
Carved, no painter, $0: the stone and the sign of his hand (hand.py), the features of his own painted lair (lair-golem-calm.webp): the plates of his brow, two heavy slabs over the eyes, the broad nose, the fitted stones at his
temples; but kind, for nobody breaks him. Everything is written in the fight's px at its scale 1, (0, 0) the middle of his face at the floor, and handed over for 1.4 (K14): a part's box in the json is in px of 1.4.
`head` with empty sockets and no mouth; `browL/R` the slabs over the eyes, up by 8 when he is surprised; `eye` the light that fills a socket, `pupil` in it, looking 16 to each side; over a socket's middle: `halfL/R` the upper lid of an eye at ease, `sleepL/R` shut asleep, `gladL/R` shut and content, `laughL/R` shut laughing; mouths, (0, 0) their middle: `straight`, `smile1`..`smile3` (88, 128, 168),
`open` (152, laughing), `doze` and `dozeOpen` his breath in his sleep; `shoulderL/R` round (0, 0) as drawShoulders has them; `body` 400 x 180, (0, 0) the middle of its foot; `hollow`, `rune` round (0, 0), `packet` what lies in it."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w7-paint'))
import hand as H
from hand import *
from friends import ov
F.FN.clear(); K14 = 1.4
def part(name, x, y, w, h): return F.part(name, math.floor(x * K14), math.floor(y * K14), math.ceil(w * K14), math.ceil(h * K14))
def Q(d, k=K14): return re.sub(r'-?(?:\d+\.?\d*|\.\d+)', lambda m: f'{float(m[0]) * k:.2f}', d)
def flip(d): i = [0]; out = re.sub(r'-?(?:\d+\.?\d*|\.\d+)', lambda m: (i.__setitem__(0, i[0] + 1), f'{-float(m[0]):.2f}' if i[0] % 2 else m[0])[1], d); return out
def stone(o, d, seed, t=1., tall=10, wide=20, cuts=(), fn=None, raw=False, wob=.6, fall=.5, **kw):
    """one stone of him on a small sheet of its own, laid over the picture; `fn(sheet)`: more height"""
    p = d if raw else Q(d); a = np.concatenate([np.array(q) for q in points(p)]); m = 16; x0, y0 = math.floor(max(o.x, a[:, 0].min() - m)), math.floor(max(o.y, a[:, 1].min() - m)); x1, y1 = math.ceil(min(o.x + o.w, a[:, 0].max() + m)), math.ceil(min(o.y + o.h, a[:, 1].max() + m))
    q = Sheet(x0, y0, x1 - x0, y1 - y0, seed); s = np.s_[(y0 - o.y) * S:(y0 - o.y) * S + q.H, (x0 - o.x) * S:(x0 - o.x) * S + q.W]; q.rgb = o.rgb[s].copy(); q.a = o.a[s].copy()
    block(q, p, seed, t, tall, wide, [(g if raw else Q(g), w, j, z) for g, w, j, z in cuts], wob, 1.35, kw.pop('chips', ()), fn(q) if fn else None, kw.pop('planes', .7), fall, edge=kw.pop('edge', 4.4), soft=kw.pop('soft', 1.1), **kw); o.rgb[s] = q.rgb; o.a[s] = q.a
def small(o, box, fn):
    """something drawn on a small sheet of its own and laid over: what works on the whole sheet is slow on a big one"""
    x, y, w, h = (int(v) for v in box); q = Sheet(x, y, w, h, 7); fn(q); a, b, c, d = max(0, (y - o.y) * S), min(o.H, (y - o.y) * S + q.H), max(0, (x - o.x) * S), min(o.W, (x - o.x) * S + q.W); e = np.s_[a - (y - o.y) * S:b - (y - o.y) * S, c - (x - o.x) * S:d - (x - o.x) * S]; p = np.s_[a:b, c:d]; A = q.a[e][..., None]; B = o.a[p][..., None]; k = A + B * (1 - A); o.rgb[p] = np.where(k > 1e-4, (q.rgb[e] * A + o.rgb[p] * B * (1 - A)) / np.maximum(k, 1e-4), o.rgb[p]); o.a[p] = k[..., 0]
def line(o, d, w, j=.1): return smooth(.34, .62, cv2.GaussianBlur(o.groove(d, w, j), (0, 0), w * .26 * S))
def dark(o, a, k, c=(18, 18, 23)): paint(o, a, c, k)
@part('head', -170, -526, 340, 386)
def _(o):
    # (the fitted stones at his temples and jaw, behind and in the shade)
    for s in (-1, 1):
        f = (lambda d: d) if s < 0 else flip
        for i, (d, t) in enumerate((('M-150 -428 C-146 -446 -128 -458 -108 -462 L-96 -360 L-154 -352 Z', .74), ('M-156 -348 L-104 -352 L-106 -262 L-150 -254 C-158 -280 -160 -320 -156 -348 Z', .66), ('M-148 -250 L-100 -258 L-74 -164 L-118 -160 C-136 -180 -146 -216 -148 -250 Z', .58))): stone(o, f(d), 3001 + i + (s > 0) * 10, t * (1 if s < 0 else .9), 12, 22, [(f('M-132 -400 L-124 -386 L-130 -372'), 1.8, .6, 3.8)] if i == 0 else [(f('M-150 -300 L-134 -306 L-122 -298'), 1.8, .6, 3.8)] if i == 1 else ())
    skull = 'M-120 -448 C-104 -474 -56 -482 0 -482 C56 -482 104 -474 120 -448 C132 -410 132 -340 126 -290 C118 -238 100 -192 70 -164 C44 -152 -44 -152 -70 -164 C-100 -192 -118 -238 -126 -290 C-132 -340 -132 -410 -120 -448 Z'
    B = lambda q, x, y, rx, ry: q.bump(x * K14, y * K14, rx * K14, ry * K14)
    lift = lambda q: 16 * (B(q, -88, -276, 34, 26) + B(q, 88, -276, 34, 26)) - 15 * (B(q, -70, -332, 50, 38) + B(q, 70, -332, 50, 38)) + 12 * B(q, 0, -206, 74, 36) + 9 * B(q, 0, -170, 44, 16) - 6 * (B(q, -46, -186, 20, 12) + B(q, 46, -186, 20, 12)) - 5 * (B(q, -112, -230, 16, 40) + B(q, 112, -230, 16, 40))
    c = [('M-30 -410 L-44 -438 L-26 -462 L-32 -484', 2.6, .8, 5.), ('M-44 -438 L-84 -446 L-122 -436', 2.3, .8, 4.6), ('M40 -408 L30 -436 L52 -458 L46 -484', 2.6, .8, 5.), ('M52 -458 L88 -450 L124 -440', 2.3, .8, 4.6), ('M-128 -306 L-112 -292 L-114 -270 L-104 -256', 2., .8, 4.), ('M129 -262 L112 -252 L108 -232', 2., .8, 4.), ('M-34 -262 C-56 -252 -72 -240 -80 -222', 2., .4, 2.6), ('M34 -262 C56 -252 72 -240 80 -222', 2., .4, 2.6), ('M22 -152 L16 -166 L24 -176', 1.8, .6, 3.6), ('M-22 -176 Q0 -170 22 -176', 1.6, .3, 1.8)]
    c += [(p, w, j, z) for p, w, j, z in [(q[0], q[1], q[2], q[3]) for q in ring(o, 2, -448, 13, 2.2, 3.8)]]
    stone(o, skull, 3021, 1., 34, 88, c, lift, planes=.85, chips=[(-122 * K14, -432 * K14, 7), (110 * K14, -210 * K14, 7)], edge=6., soft=1.4)
    # (the sockets: deep, dark, empty; the light touches the lower rim)
    for x in (-70, 70):
        e = np.hypot((o.gx - x * K14) / (44 * K14), (o.gy + 331 * K14) / (34 * K14)) + o.noise(16, 3041 + x) * .02; dark(o, smooth(1.22, .9, e), .55); paint(o, smooth(1.02, .97, e), (23, 22, 26), 1.); dark(o, smooth(1., .3, e) * smooth(-300 * K14, -340 * K14, o.gy), .6, (10, 10, 14)); r = np.abs(e - 1.09); paint(o, smooth(.06, .01, r) * smooth(-326 * K14, -306 * K14, o.gy), (206, 200, 180), .5)
    # (the nose, broad and long; its wings)
    dark(o, cv2.GaussianBlur(o.mask(Q('M-22 -372 L30 -372 L46 -252 L-26 -248 Z')), (0, 0), 6 * S) * o.a, .35)
    stone(o, 'M-15 -392 L15 -392 C17 -352 20 -318 29 -288 C39 -278 40 -258 28 -252 C20 -248 12 -254 0 -254 C-12 -254 -20 -248 -28 -252 C-40 -258 -39 -278 -29 -288 C-20 -318 -17 -352 -15 -392 Z', 3051, 1.06, 20, 24, [('M-26 -284 C-20 -276 -20 -266 -24 -258', 1.7, .3, 3.), ('M26 -284 C20 -276 20 -266 24 -258', 1.7, .3, 3.), ('M6 -350 L1 -334 L7 -322', 1.7, .6, 3.4)], planes=.5)
    for x in (-13, 13): paint(o, o.mask(ov(x * K14, -254 * K14, 8 * K14, 4.4 * K14)), (22, 21, 24), .95)
    for s in (-1, 1): f = (lambda d: d) if s > 0 else flip; shadow(o, o.mask(Q(f('M8 -404 L136 -388 L132 -366 L14 -378 Z'))) * smooth(.4, .9, o.a), 1, 8, 4, .75)
    for q, sd, k, dr in (([(-116, -452), (-96, -470), (-66, -480), (-34, -484)], 3071, 1.4, 1.1), ([(58, -482), (86, -476), (108, -464), (122, -446)], 3073, 1.3, 1.1), ([(-150, -350), (-132, -352), (-110, -352)], 3079, 1., 1.2), ([(-60, -156), (-34, -152), (-8, -151)], 3081, .8, .4)): hang(o, [(x * K14, y * K14) for x, y in q], sd, k, dr, 5.)
    small(o, (16 * K14 - 60, -482 * K14 - 62, 120, 76), lambda q: F.ferns(q, 16 * K14, -482 * K14, 1.05)); small(o, (40 * K14 - 44, -482 * K14 - 44, 88, 56), lambda q: F.ferns(q, 40 * K14, -482 * K14, .7))
for s in (-1, 1):
    @part('brow' + 'LR'[s > 0], -152 if s < 0 else 0, -440, 152, 80)
    def _(o, s=s):  # (a heavy slab over each eye, the inner end the higher: he is worried, never angry)
        f = (lambda d: d) if s > 0 else flip; stone(o, f('M9 -416 C36 -426 96 -424 128 -408 C142 -400 144 -384 133 -376 C100 -388 54 -391 17 -381 C6 -384 2 -404 9 -416 Z'), 3061 + (s > 0), 1.13, 14, 18, [(f('M84 -424 L78 -406 L86 -388'), 2.2, .6, 4.6)] if s > 0 else [(f('M52 -426 L58 -408 L50 -388'), 2.2, .6, 4.6)], planes=.5, fall=.7)
        q, sd, k, dr = ([(-128, -404), (-110, -414), (-88, -419), (-64, -420)], 3075, 1.1, .8) if s < 0 else ([(100, -418), (118, -412), (132, -404)], 3077, .9, .9); hang(o, [(x * K14, y * K14) for x, y in q], sd, k, dr, 5.)
@part('eye', -52, -42, 104, 84)
def _(o):  # (old amber light that fills the socket to a thin dark rim: he looks, and nothing in it is a hole)
    x, y = o.gx / K14, o.gy / K14; e = np.hypot(x / 40.5, y / 30.6) + o.noise(16, 3111) * .012; k = np.hypot((x + 5) / 40, (y - 4) / 31) + o.noise(7, 3113) * .025
    c = lerp(np.array((255, 236, 176.)), np.array((240, 194, 98.)), smooth(.1, .75, k)[..., None]); c = lerp(c, np.array((160, 104, 44.)), smooth(.72, 1.02, k)[..., None]); c = c * lerp(.42, 1., smooth(-31, -12, y + 3 * np.abs(x / 40) ** 2 * 6 + o.noise(9, 3115) * 1.5))[..., None] * (.9 + .1 * skin(o, 3117)); o.over(c, smooth(1.02, .985, e)); paint(o, smooth(.08, .0, np.abs(e - 1.0)), (26, 20, 17), .9)
@part('pupil', -20, -20, 40, 40)
def _(o): e = np.hypot(o.gx, o.gy) / (11.5 * K14); paint(o, smooth(1.5, .9, e), (120, 74, 30), .45); paint(o, smooth(1.05, .95, e), (24, 18, 17)); paint(o, smooth(1.15, .7, np.hypot(o.gx + 5.6, o.gy + 6) / 4.6), (255, 250, 228), .95); paint(o, smooth(1.2, .5, np.hypot(o.gx - 5, o.gy - 5.6) / 2.4), (255, 230, 170), .5)
def lid(name, bow, puff, tone):
    for s in (-1, 1):
        @part(name + 'LR'[s > 0], -54, -44, 108, 92)
        def _(o, s=s):
            f = (lambda d: d) if s > 0 else flip; sd = 3101 + len(name) * 7 + (s > 0)
            stone(o, f('M-46 -4 C-44 -28 -22 -36 0 -36 C22 -36 44 -28 46 -4 C46 18 24 34 0 34 C-24 34 -46 18 -46 -4 Z'), sd, tone, 13, 30, [], (lambda q: 9 * q.bump(0, puff[0] * K14, 44 * K14, puff[1] * K14)), wob=.4, fall=.35, planes=.35, edge=3.)
            g = line(o, Q(f(bow)), 5.6); paint(o, g, (24, 22, 23)); paint(o, np.clip(nd.shift(g, (3.2 * S, .6 * S), order=1) - g, 0, 1) * o.a, (226, 218, 194), .4)
            for q, w in ((('M-34 -20 Q0 -36 34 -20', 1.5),) if name != 'laugh' else (('M-30 24 Q0 12 30 24', 1.7), ('M42 6 L52 -2', 2.), ('M42 14 L54 14', 2.))): paint(o, o.groove(Q(f(q)), w * 1.2, .3) * smooth(.3, .8, o.a), (36, 33, 33), .75)
for s in (-1, 1):
    @part('half' + 'LR'[s > 0], -54, -44, 108, 60)
    def _(o, s=s):  # (the upper lid, a third down over an open eye: he watches, and is at ease)
        f = (lambda d: d) if s > 0 else flip; stone(o, f('M-46 -8 C-44 -28 -22 -36 0 -36 C22 -36 44 -28 46 -8 C26 -15 -26 -15 -46 -8 Z'), 3191 + s, 1.08, 9, 14, [], wob=.3, fall=.8, planes=.3, edge=3.); paint(o, o.groove(Q('M-45 -8.6 Q0 -17.4 45 -8.6'), 4., .15), (22, 20, 21)); paint(o, o.groove(Q('M-34 -23 Q0 -34 34 -23'), 1.8, .3) * smooth(.3, .8, o.a), (36, 33, 33), .75)
lid('sleep', 'M-40 6 Q0 20 40 6', (-8, 22), 1.04); lid('glad', 'M-40 -2 Q0 30 40 -2', (-6, 24), 1.08); lid('laugh', 'M-40 14 Q0 -22 40 14', (18, 20), 1.1)
def mouth(name, w, sag, up=0., thick=5.4):
    @part(name, -w / 2 - 16, -22, w + 32, 52)
    def _(o):
        a = w / 2; d = f'M{-a} {-up} C{-a * .5} {sag * 1.25 - up * .3} {a * .5} {sag * 1.25 - up * .3} {a} {-up}'; g = line(o, Q(d), thick * 1.45); paint(o, np.clip(cv2.GaussianBlur(g, (0, 0), 3 * S) * 1.4, 0, 1), (20, 19, 22), .3); paint(o, g, (24, 22, 23)); paint(o, np.clip(nd.shift(g, (3.4 * S, .6 * S), order=1) - g, 0, 1), (226, 218, 194), .42)
        for s in (-1, 1): paint(o, o.groove(Q(f'M{s * (a - 1)} {-up - 7} Q{s * (a + 6)} {-up} {s * (a + 1)} {-up + 6}'), 2.6, .2), (26, 24, 25), .85)
mouth('straight', 96, 1.); mouth('smile1', 88, 9, 3); mouth('smile2', 128, 17, 6); mouth('smile3', 168, 27, 9)
def cut(o, d, lip, deep, seed, cracks=()):
    """a mouth cut into the stone: a worn lip that catches the light below, a steep upper wall in the dark, old dark stone inside"""
    m = o.mask(Q(d), .5); grow = np.clip(cv2.GaussianBlur(m, (0, 0), lip * S) * 2.6, 0, 1); q = Sheet(o.x, o.y, o.w, o.h, seed); carve(q, smooth(.2, .5, grow), (-9 * cv2.GaussianBlur(m, (0, 0), 1.2 * S) + 5 * np.exp(-((nd.distance_transform_edt(m < .5) / S - lip * .8) / (lip * .7)) ** 2)).astype(np.float32), tuple(c * 1.06 for c in H.GRAY), seed, planes=.3, line=0, grain=1.1, edge=1.5, soft=.8, **H.K)
    o.over(q.rgb, q.a * smooth(.12, .7, grow)); inside = nd.distance_transform_edt(m > .5) / S; low = nd.shift(m, (-3.2 * S, 0), order=1); sk = skin(o, seed + 1)
    c = np.array((58, 52, 50.)) * (.55 + .45 * sk); c = c * lerp(.32, 1., smooth(0, deep, inside * .55 + np.clip((o.gy - o.gy[m > .5].min()) / K14, 0, 99) * .5))[..., None]; o.over(c, smooth(.35, .65, m)); paint(o, np.clip(m - nd.shift(m, (5.5 * S, 0), order=1), 0, 1), (14, 13, 16), .85); paint(o, np.clip(m - low, 0, 1), (150, 142, 124), .5)
    g = cv2.morphologyEx(m, cv2.MORPH_GRADIENT, np.ones((5, 5), np.uint8)); paint(o, cv2.GaussianBlur(g, (0, 0), .45 * S), (22, 20, 22), .95)
    for p, w in cracks: g = o.groove(Q(p), w, .5); paint(o, g, (24, 22, 24), .95); paint(o, np.clip(nd.shift(g, (1. * S, .7 * S), order=1) - g, 0, 1), (222, 214, 192), .4)
    return m
@part('open', -112, -40, 224, 116)
def _(o):
    m = cut(o, 'M-77 -10 C-60 -4 -30 -1 0 -1 C30 -1 60 -4 77 -10 C80 6 70 30 46 44 C26 54 -26 54 -46 44 C-70 30 -80 6 -77 -10 Z', 4.4, 26, 3141, (('M-78 -10 L-88 -16 L-93 -27 L-102 -30', 2.6), ('M-88 -16 L-97 -13', 1.8), ('M78 -10 L87 -18 L90 -29 L99 -35', 2.6), ('M-30 50 L-34 59 L-28 66', 2.)))
    # (his tongue, a worn stone lying in it)
    q = Sheet(o.x, o.y, o.w, o.h, 3151); t = q.mask(Q('M-42 36 C-34 24 -12 21 0 24 C12 21 34 24 42 36 C40 52 -40 52 -42 36 Z'), .5) * m; carve(q, t, dome(q, t, 9, 14, 1.2), tuple(c * .74 for c in H.GRAY), 3151, cuts=[(q.groove(Q('M0 24 Q-2 34 1 46'), 2., .3), 3.4)], planes=.4, line=1.1, grain=1., edge=3., soft=.9, **H.K); o.over(q.rgb, q.a)
@part('doze', -46, -20, 92, 40)
def _(o): cut(o, 'M-30 -1 C-16 -4.4 16 -4.4 30 -1 C16 5.6 -16 5.6 -30 -1 Z', 2.6, 5, 3161, (('M-30 -1 L-35 -4', 1.8), ('M30 -1 L35 -4', 1.8)))
@part('dozeOpen', -40, -28, 80, 56)
def _(o): cut(o, 'M-22 -2 C-20 -10 -10 -13.4 0 -13.4 C10 -13.4 20 -10 22 -2 C20 9 10 13 0 13 C-10 13 -20 9 -22 -2 Z', 3., 14, 3171)
for s in (-1, 1):
    @part('shoulder' + 'LR'[s > 0], -76, -78, 152, 210)
    def _(o, s=s):
        f = (lambda d: d) if s > 0 else flip; t = 1. if s < 0 else .9
        stone(o, f('M-56 40 C-30 48 24 48 64 42 L66 128 L-50 112 C-58 88 -60 60 -56 40 Z'), 3201 + s, .74 * t, 14, 30, [(f('M12 46 L6 72 L16 96 L10 122'), 2.4, .8, 4.8)]); stone(o, f('M-58 38 C-64 -4 -50 -34 -28 -46 C4 -68 38 -62 66 -52 L68 40 C24 50 -26 48 -58 38 Z'), 3211 + s, .96 * t, 22, 46, [(f('M22 -60 L16 -36 L26 -14 L20 8'), 2.3, .8, 4.8), (f('M-56 10 C-40 4 -30 14 -14 8'), 2., .6, 4.)], planes=.9)
        q = [(-44, -30), (-26, -46), (-4, -58), (22, -62), (48, -58), (64, -52)]; hang(o, [(a * s * K14, b * K14) for a, b in (q if s > 0 else q[::-1])], 3221 + s, 1.3, 1.1, 5.)
@part('body', -210, -200, 420, 212)
def _(o):
    dark(o, o.mask(Q('M-196 -160 L196 -160 L192 4 L-192 4 Z')), 1., (24, 23, 27))
    for i, (d, t) in enumerate((('M-198 -92 L-104 -96 L-100 2 L-190 2 C-198 -26 -202 -62 -198 -92 Z', .62), ('M-100 -96 L2 -98 L4 2 L-96 2 Z', .68), ('M6 -98 L104 -96 L100 2 L8 2 Z', .66), ('M108 -96 L198 -92 C202 -62 198 -26 190 2 L104 2 Z', .58), ('M-170 -182 C-190 -170 -200 -136 -199 -96 L-60 -100 L-58 -186 C-100 -190 -140 -190 -170 -182 Z', .74), ('M-55 -186 L62 -186 L60 -100 L-56 -101 Z', .8), ('M66 -186 C110 -190 146 -190 172 -182 C190 -170 200 -136 199 -96 L64 -100 Z', .7))): stone(o, d, 3301 + i, t, 14, 28, [('M-140 -90 L-132 -66 L-142 -44', 2.2, .8, 4.6)] if i == 0 else [('M150 -184 L144 -160 L152 -138', 2.2, .8, 4.6)] if i == 6 else ())
    hang(o, [(x * K14, y * K14) for x, y in ((-192, -96), (-160, -96), (-128, -97))], 3331, 1.1, 1.2, 3.); hang(o, [(x * K14, y * K14) for x, y in ((70, -98), (100, -98), (130, -97))], 3333, 1., 1., 3.)
@part('hollow', -46, -46, 92, 92)
def _(o):
    e = np.hypot(o.gx, o.gy) / (35 * K14) + o.noise(9, 3401) * .012; m = smooth(1.24, 1.21, e); q = Sheet(o.x, o.y, o.w, o.h, 3403); carve(q, m, 7 * np.exp(-((e - 1.1) / .1) ** 2) - 14 * smooth(1.05, .8, e), tuple(c * .96 for c in H.GRAY), 3403, planes=.6, line=1.3, grain=1.1, edge=3., soft=.9, **{**H.K}); o.over(q.rgb, q.a)
    paint(o, smooth(1.03, .99, e), (20, 20, 25)); c = lerp(np.array((64, 60, 58.)), np.array((24, 23, 28.)), smooth(.9, -.4, (o.gy / (35 * K14)))[..., None]); o.over(c * (.7 + .3 * skin(o, 3405)), smooth(.98, .7, e) * .9)
@part('rune', -38, -38, 76, 76)
def _(o):
    e = np.hypot(o.gx, o.gy) / (34 * K14) + o.noise(9, 3411) * .014; m = smooth(1.02, .99, e); carve(o, m, dome(o, m, 9, 16, 1.), tuple(c * 1.08 for c in H.GRAY), 3413, cuts=[(o.groove(p, w * 1.5, j, False), 4.6) for p, w, j, z in ring(o, 0, 0, 27 * K14, 2.4, 4.6)], planes=.5, line=1.4, grain=1.1, edge=3.4, soft=.9, **H.K)
@part('packet', -26, -20, 52, 48)
def _(o):
    CL = dict(dark=(92, 70, 48), lit=(1.16, 1.14, 1.08), light=(-.42, -.8, .5)); c = (214, 196, 154)
    def cloth(d, sd, t=1., cuts=()): m = o.mask(Q(d), .3); shadow(o, m, .8, 1.6, 1.4, .45); carve(o, m, dome(o, m, 7, 11, 1.), tuple(v * t for v in c), sd, cuts=[(o.groove(Q(p), w, .2), z) for p, w, z in cuts], planes=.3, line=1.2, grain=.5, edge=2.4, soft=.9, **CL)
    cloth('M-19 24 C-24 8 -16 -1 -7 -3 L7 -3 C16 -1 24 8 19 24 C8 27 -8 27 -19 24 Z', 3421, 1., [('M-8 2 C-12 10 -10 18 -12 24', 1.4, 2.), ('M5 2 C9 10 6 18 8 24', 1.4, 2.)]); cloth('M-6 -3 L-14 -14 L-5 -12 L0 -9 L5 -12 L14 -14 L6 -3 Z', 3423, 1.04, [('M0 -8 L0 -3', 1.2, 2.)])
    b = o.mask(Q('M-9 -5 C-3 -2 3 -2 9 -5 L9.6 -.4 C3 2.4 -3 2.4 -9.6 -.4 Z'), .2); paint(o, np.clip(cv2.GaussianBlur(b, (0, 0), .7 * S) * 1.8, 0, 1), (40, 26, 22), .9); o.over(np.array((164, 74, 58.)) * (.84 + .16 * skin(o, 3425)), b)
if __name__ == '__main__': F.run()
