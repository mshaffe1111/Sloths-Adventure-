"""7-7's STONES THAT WAIT AND THE ONE WHO SITS (ART-W6, 12-24): what was still gray in "Heavy Sleeper". PARTS=<dir> python3 heavy.py [name ...] && python3 ../w7-paint/atlas.py <dir> heavy
`hollow` the little one's place in a floor, 104 x 40, (0, 0) its middle at the floor; `rim` its near half, over the stone that lies in it. `socket` a hole 80 x 80 that a square one fills, (0, 0) its upper left, a stone's lining
round it. `hand` THE GREAT HAND he starts on, 400 x 160, (0, 0) its upper left: flat on top, its fingers over the edge to the right. The arms (stoneArms.ts), (0, 0) the hollow's middle at the floor: `giant` body, bowed head and
right arm; `upper`, `fore` the left arm's two halves, hung from (0, 0) straight down, 139 and 67 long; `palm`, `fingers` the left hand, from (0, 0) to the right, 46 and 47 long; `lies` that hand open on the floor; `points` with `index` when it points, to the left; `fist` the
right hand, 36 x 70, (0, 0) its upper left; `eye`, `pupil` what looks out of that shadow; `stele` the standing stone behind him that bears the word. `ivy` the whole creeper before it, 660 wide, a stretch of 390 that runs on into itself; `ends` its foot, 660 x 176, the same strands on to their ends."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w7-paint'))
import hand as H
from hand import *
from friends import ov
F.FN.clear(); part = F.part
WARMK = dict(dark=(52, 46, 42), lit=(1.3, 1.27, 1.18), light=(-.42, -.76, .55))
def slab(o, d, seed, t=1., tall=6, wide=9, cuts=(), chips=(), **kw): return block(o, d, seed, t, tall, wide, cuts, .35, 1.15, chips, **{**dict(planes=.5, fall=0, grain=1.2), **WARMK, **kw})
def top(o, m, x0, x1, y=0., tall=3.6): tread(o, m, x0, x1, y, tall)
# ---------------- the little one's hollow
ARC = 29.; CY = -14.
def dish(o): return smooth(ARC + .4, ARC - .4, np.hypot(o.gx, o.gy - CY)) * (o.gy > -1)
def bowl(o, near):
    m0 = o.mask('M-46 .4 L47 0 C51 .6 52.6 4 52 9 C51 17 52.6 26 51 33 C49.6 38.6 45 39.8 38 39 L-37 39.8 C-45 40 -50.6 38 -51.4 32 C-52.6 24 -50.8 15 -52 8 C-52.4 3 -50 .6 -46 .4 Z', .5, [(-52, 27, 4), (51, 21, 3), (22, 40, 3)]); d = dish(o)
    if not near:  # (inside: worn smooth by all who slept there; its back in the shade, its floor pale)
        deep = smooth(ARC - 6.5, ARC - 1.5, np.hypot(o.gx, o.gy - CY) + o.noise(7, 905) * .4); o.over(lerp(np.array((70, 63, 56.)), np.array((150, 144, 127.)), deep[..., None]) * (.8 + .2 * skin(o, 903)), d * m0)
    m = m0 * (1 - d); m = m * smooth(6.4, 7.4, o.gy) if near else m
    lids = [(f'M{x - 5} {y} Q{x} {y + 4.6} {x + 5} {y}', 1.7, .1, 3.) for x, y in ((-37, 17), (37, 17))]
    t = np.zeros_like(o.a); q = Sheet(o.x, o.y, o.w, o.h, 7); q.r = np.random.default_rng(901)
    carve(q, m0, dome(q, m0, 6, 9, 1.) - 5 * cv2.GaussianBlur(d, (0, 0), 1.2 * S), (104, 102, 93), 901, cuts=[(q.groove(p, w, j), z) for p, w, j, z in lids], planes=.5, line=1.2, grain=1.2, edge=3., soft=.8, **WARMK); top(q, m0, -51, 51); q.rgb *= 1 - .3 * smooth(5, 3.4, o.gy)[..., None]
    edge = np.abs(np.hypot(o.gx, o.gy - CY) - ARC); paint(q, smooth(1.3, .5, edge) * (o.gy > 1.5) * m0, (30, 26, 24), .9); paint(q, smooth(3.4, 1.4, np.abs(np.hypot(o.gx, o.gy - CY) - ARC - 2.6)) * m0 * smooth(3, 8, o.gy), (168, 163, 146), .45); paint(q, smooth(26, 41, o.gy + o.noise(9, 911) * 5) * m0, (52, 48, 42), .5)
    o.over(q.rgb, q.a * m if near else q.a * (1 - d * .995))
    if not near: hang(o, [(-51, 3), (-46, 1), (-37, 1.4), (-31, 1)], 907, .5, .8, 1.); hang(o, [(33, 1), (41, 1), (47, 1.4), (51.6, 4)], 909, .5, .75, 1.); hang(o, [(38, 34), (45, 35), (51, 32)], 913, .35, .6, .9)
part('hollow', -58, -6, 116, 54)(lambda o: bowl(o, False)); part('rim', -58, -6, 116, 54)(lambda o: bowl(o, True))
@part('socket', -38, -8, 156, 122)
def _(o):
    paint(o, o.mask('M-4 2 L84 2 L84 84 L-4 84 Z'), (24, 21, 21))
    for i, (x0, y0, x1, y1) in enumerate(((0, 1, 45, 27), (46, 1, 80, 27), (0, 28, 27, 54), (28, 28, 80, 54), (0, 55, 50, 82), (51, 55, 80, 82))): slab(o, rr(x0 + .6, y0, x1 - .4, y1, 4), 921 + i, .56, 4, 7)
    paint(o, smooth(60, -4, o.gy) * o.mask('M0 0 L80 0 L80 80 L0 80 Z'), (16, 15, 20), .55); paint(o, smooth(16, 0, o.gx) * smooth(0, 1, o.gx) * (o.gy < 80) * (o.gy > 1), (16, 15, 20), .5); paint(o, smooth(66, 80, o.gx) * (o.gx < 80) * (o.gy < 80) * (o.gy > 1), (16, 15, 20), .3)
    for k, x in enumerate((-13, 79)):
        for i, (a, b) in enumerate(((25, 55), (54, 84)) if k else ((29, 60), (59, 84))): slab(o, rr(x, a, x + 14, b, 3), 931 + 5 * k + i, .92 - .1 * i, 4, 6)
        m = slab(o, rr(x - 3, 0, x + 17, 31 - 4 * k, 3.4), 941 + k, 1.08, 5, 7, [(f'M{x + 3} 12 L{x + 11} 12 L{x + 11} 20 L{x + 6} 20', 1.3, .1, 2.6)]); top(o, m, x - 3, x + 17)
    m = slab(o, rr(-32, 80, 112, 106, 4), 951, 1.02, 6, 9, [('M20 104 L23 95 L18 89', 1.4, .5, 3.2), ('M66 81 L64 92 L69 104', 1.7, .3, 3.6)]); top(o, m, 0, 80, 80)
    hang(o, [(-15, 26), (-8, 28), (0, 27)], 953, .42, .9, 1.); hang(o, [(92, 105), (101, 105), (110, 103)], 955, .45, .7, 1.)
# ---------------- the great hand
def nail(o, d, seed): m = o.mask(d, .3); shadow(o, m, .6, 1.4, 1.2, .4); carve(o, m, dome(o, m, 4, 9, 1.), (176, 170, 150), seed, planes=.2, line=1.1, grain=.7, edge=2., soft=.8, **WARMK)
@part('hand', -14, -10, 428, 184)
def _(o):
    b = lambda d, seed, t, tall=13, wide=24, cuts=(), **kw: block(o, d, seed, t, tall, wide, cuts, .6, 1.35, kw.pop('chips', ()), planes=kw.pop('planes', .6), fall=kw.pop('fall', .5), edge=4.2, soft=1., **kw)
    gap(o, 'M4 8 L390 10 L372 156 L6 158 Z')
    # (the finger behind, low and in the shade; then the near one, flat along its top)
    for i, (x0, x1) in enumerate(((168, 288), (284, 386))):
        d = rr(x0, 86, x1, 158, 9, 10, 10, 9) if not i else 'M288 86 L352 86 C374 87 387 101 387 121 C387 143 374 157 352 158 L290 158 C286 150 285 96 288 86 Z'; b(d, 961 + i, .66, 11, 24, [(f'M{x1 - 78} 94 Q{x1 - 85} 121 {x1 - 78} 150', 2.2, .3, 3.6), (f'M{x1 - 69} 98 Q{x1 - 75} 121 {x1 - 69} 146', 1.6, .3, 2.6)] if i else [])
    paint(o, smooth(112, 84, o.gy) * smooth(150, 180, o.gx) * o.a, (12, 13, 16), .5)
    b('M170 0 L282 0 C286 8 287 60 282 79 C250 84 200 84 172 80 C166 60 166 16 170 0 Z', 971, 1., cuts=[('M206 2 L212 20 L205 33 L213 46', 1.9, .8, 4.)])
    b('M284 0 L381 0 C395 2 400 16 400 38 C400 63 388 80 364 82 L288 80 C283 60 282 16 284 0 Z', 973, 1.06, 13, 26, [('M300 6 Q291 40 300 76', 2.4, .3, 3.8), ('M311 9 Q303 40 311 73', 1.7, .3, 2.8)]); worn(o, 380, 34, 38, 40, .8); nail(o, 'M352 6 C368 3 386 6 393 16 C397 26 394 34 386 36 C374 38 360 36 351 31 C346 24 346 12 352 6 Z', 985)
    # (the back of it, two stones; the heel; the wrist goes into the hill)
    b('M88 0 L166 0 C170 20 171 62 167 82 C140 87 112 86 92 82 C86 58 85 20 88 0 Z', 975, .98, cuts=[('M120 84 L126 66 L118 52', 1.8, .6, 3.8)]); b('M2 0 L84 0 C88 24 89 60 86 84 C58 90 26 89 0 86 C-5 60 -4 22 2 0 Z', 977, 1.02, cuts=[('M-2 38 C18 34 30 46 52 40', 2., .6, 4.)])
    b('M-2 88 C30 86 60 87 92 85 C128 88 150 92 166 100 C178 118 176 140 164 158 L2 158 C-5 140 -6 108 -2 88 Z', 979, .8, 15, 30, [('M84 88 C78 110 88 134 82 158', 2.6, .6, 4.8), ('M-3 126 C22 130 50 120 81 126', 2.2, .5, 4.2)])
    for p in ring(o, 40, 107, 8.6, 1.9, 3.): paint(o, o.groove(p[0], p[1], .08), (25, 22, 21), .9)
    # (the thumb before it)
    b('M108 92 C126 80 160 82 178 94 C188 106 184 126 166 134 C146 139 122 136 108 126 C98 114 100 100 108 92 Z', 981, 1.05, 12, 20); b('M170 104 C192 96 226 98 244 106 C256 114 256 130 244 138 C224 145 190 142 172 134 C164 124 164 112 170 104 Z', 983, 1.12, 11, 17, [('M190 101 Q183 119 190 139', 2., .3, 3.2)]); nail(o, 'M222 103 C234 101 247 106 251 114 C252 122 246 126 238 126 C230 126 222 124 218 119 C216 112 217 106 222 103 Z', 987)
    o.rgb = o.rgb * np.array((.97, .93, .86)) * .97
    m = o.mask('M0 0 L392 0 L397 7 L0 7 Z') * smooth(.4, .9, o.a); tread(o, m, 1, 398, 0, 4.4)
    for x in (86, 168, 283): paint(o, o.groove(f'M{x} 0 L{x} 9', 2., .1, False) * o.a, (30, 30, 34), .85)
    for q, sd, k, dr in (([(-4, 84), (14, 87), (34, 88), (56, 87)], 991, .8, 1.2), ([(120, 84), (140, 86), (160, 84)], 993, .7, .9), ([(214, 80), (236, 82), (258, 81)], 995, .7, 1.2), ([(12, 1), (34, 0), (58, 1)], 997, .7, .9), ([(330, 158), (350, 158), (368, 154)], 999, .7, .5), ([(186, 157), (212, 158), (240, 158)], 1001, .7, .6)): hang(o, q, sd, k, dr, 3. if sd == 997 else 1.)
# ---------------- the one who sits
def seg(name, L, w0, w1, t, seed, band=False):
    @part(name, -34, -30, 68, L + 60)
    def _(o):
        block(o, bone((0, -22 if not band else -14), (0, L + (12 if not band else 6)), w0, w1, .9, .7, .04), seed, t, 12, 20, [(f'M{-w0 * .6} {L * .46} C-6 {L * .5} 8 {L * .42} {w0 * .6} {L * .47}', 2.2, .6, 4.4), (f'M2 {L * .48} L-3 {L * .7} L3 {L * .9}', 1.9, .6, 3.8)] if not band else [(f'M{w0 * .5} 14 L6 20 L9 30', 1.6, .5, 3.4)], .5, 1.25, fall=.55)
        if band: y = L - 16; w = w1 / 2 + 1; block(o, rr(-w, y, w, y + 17, 4), seed + 1, t * 1.22, 7, 9, [(f'M{-w} {y + 4} Q0 {y + 7} {w} {y + 4}', 1.4, .1, 2.4), (f'M{-w} {y + 13} Q0 {y + 16} {w} {y + 13}', 1.4, .1, 2.4)], .3, 1.2)
        else: hang(o, [(-w0 / 2 + 1, -8), (-w0 / 2 + 8, -16), (2, -21), (14, -18)], seed + 5, .55, .9, 3.)
seg('upper', 139, 56, 46, 1., 1011); seg('fore', 67, 46, 42, 1.04, 1021, True)
@part('giant', -92, -392, 324, 400)
def _(o):
    b = lambda d, seed, t, tall=14, wide=30, cuts=(), **kw: block(o, d, seed, t, tall, wide, cuts, .8, 1.35, kw.pop('chips', ()), planes=kw.pop('planes', .8), fall=kw.pop('fall', .5), edge=5., soft=1.2, **kw)
    # (the back and the chest: great fitted stones, the lowest first)
    gap(o, 'M-34 -4 L196 -4 L206 -210 L150 -286 L20 -286 L-52 -214 Z')
    b('M-40 -62 C-44 -90 -46 -112 -48 -128 C10 -134 60 -132 88 -129 C90 -104 88 -82 86 -58 L-36 -58 Z', 1031, .66); b('M90 -129 C130 -133 176 -132 206 -126 C206 -104 202 -80 198 -58 L89 -58 C91 -82 92 -106 90 -129 Z', 1033, .62)
    b('M-49 -130 C-58 -160 -62 -184 -61 -208 C-30 -214 0 -214 30 -211 C32 -184 32 -156 31 -132 C4 -135 -24 -134 -49 -130 Z', 1035, .72); b('M34 -132 C34 -160 34 -186 32 -211 C70 -215 100 -214 128 -211 C130 -184 130 -156 128 -132 C96 -135 64 -135 34 -132 Z', 1037, .76, cuts=ring(o, 84, -170, 17, 2.4, 4.)); b('M131 -132 C133 -160 133 -186 131 -211 C164 -214 192 -212 215 -207 C216 -180 212 -152 207 -128 C182 -133 156 -134 131 -132 Z', 1039, .7)
    b('M-61 -210 C-60 -246 -42 -272 -8 -284 C10 -290 34 -296 74 -298 L74 -213 C30 -217 -20 -216 -61 -210 Z', 1041, .84, 18, 36, [('M10 -292 L16 -268 L8 -250 L14 -214', 2.4, .7, 4.6)]); b('M77 -298 C120 -299 160 -292 186 -274 C206 -258 216 -234 215 -209 C176 -216 120 -216 77 -213 Z', 1043, .86, 18, 36, [('M150 -294 L142 -272 L150 -258', 2.1, .8, 4.2)])
    # (his legs, drawn in under him: in the shade, so that the hands before them are what is seen)
    b('M-74 -20 C-78 -48 -56 -66 -20 -70 C30 -74 70 -66 84 -46 C90 -28 86 -8 78 0 L-66 0 C-72 -4 -74 -12 -74 -20 Z', 1045, .6, 16, 30, [('M-30 -69 C-22 -48 -34 -22 -26 0', 2.4, .6, 4.4)]); b('M74 -24 C70 -50 96 -70 140 -72 C186 -72 222 -56 224 -26 C224 -12 220 -4 214 0 L84 0 C78 -4 75 -14 74 -24 Z', 1047, .64, 16, 30, [('M172 -70 C164 -46 178 -24 170 0', 2.4, .6, 4.4)])
    paint(o, smooth(-150, -40, o.gy) * o.a, (18, 17, 22), .4)
    # (the head: bowed, a heavy brow, and all under it in its shade; nobody is looked at)
    shadow(o, o.mask('M-50 -300 L90 -300 L84 -262 L-40 -262 Z'), 4, 14, 9, .7)
    b('M-49 -296 C-58 -332 -46 -364 -4 -372 C16 -376 34 -375 50 -372 C84 -366 97 -336 90 -302 C87 -278 70 -266 46 -263 L-12 -262 C-36 -264 -46 -276 -49 -296 Z', 1051, .98, 24, 42, [('M62 -370 L56 -352 L64 -338 L58 -326', 2., .8, 4.2), ('M-22 -352 Q12 -360 46 -353', 1.8, .4, 2.6), ('M-16 -341 Q12 -348 42 -342', 1.6, .4, 2.4)])
    f = o.mask('M-45 -314 L62 -314 C66 -298 62 -278 50 -268 L-14 -267 C-34 -270 -44 -288 -45 -314 Z', .5); paint(o, cv2.GaussianBlur(f, (0, 0), 2 * S) * o.a, (24, 22, 27), .52)
    for x in (-18, 32): block(o, ov(x, -299, 15, 10), 1053 + x, .74, 6, 9, (), .2, 1., fall=.5); paint(o, o.groove(f'M{x - 14} -297 Q{x} -286 {x + 14} -297', 2.4, .08), (22, 20, 21), .95)
    block(o, 'M0 -312 C4 -314 12 -314 16 -312 C18 -300 24 -290 24 -283 C22 -277 -6 -277 -8 -283 C-8 -290 -2 -300 0 -312 Z', 1057, .82, 8, 9, (), .3, 1.1, fall=.5); paint(o, o.groove('M-7 -273.5 Q9 -267 25 -273.5', 2.2, .2), (20, 18, 20), .9)
    m = b('M-54 -315 C-46 -330 -12 -335 8 -325 C28 -335 62 -330 70 -315 C73 -309 68 -303 61 -305 C44 -315 24 -316 8 -309 C-8 -316 -28 -315 -45 -305 C-52 -303 -57 -309 -54 -315 Z', 1055, 1.12, 8, 9, planes=.4, fall=.7)
    # (the right arm, down and in along the floor to its hand)
    block(o, bone((150, -252), (116, -58), 62, 50, .9, .7, .04), 1061, .98, 14, 22, [('M112 -150 C130 -144 146 -154 170 -146', 2.3, .6, 4.6), ('M138 -148 L130 -118 L136 -92', 2., .6, 4.)], .6, 1.3, fall=.6); block(o, bone((122, -56), (50, -26), 50, 44, .7, .5, .03), 1063, 1., 12, 20, [('M104 -74 L96 -58 L102 -44', 1.9, .5, 3.8)], .5, 1.3, fall=.6)
    block(o, 'M62 -56 L76 -61 C84 -46 87 -26 86 -8 L70 -6 C72 -26 70 -42 62 -56 Z', 1065, 1.24, 7, 9, [('M66 -57 Q77 -34 74 -8', 1.5, .1, 2.6)], .3, 1.2)
    for q, sd, k, dr in (([(-46, -332), (-40, -352), (-22, -366), (4, -373), (28, -375)], 1071, .9, 1.), ([(-60, -226), (-57, -240), (-50, -254), (-41, -264)], 1073, .9, 1.2), ([(124, -288), (146, -285), (168, -278), (190, -266), (206, -246)], 1075, 1., 1.2), ([(40, -212), (64, -213), (90, -212)], 1077, .7, 1.1), ([(136, -72), (160, -72), (186, -68)], 1079, .8, .9), ([(-58, -58), (-40, -66), (-16, -70)], 1081, .7, .9)): hang(o, q, sd, k, dr, 3.)
    F_ferns(o, 58, -368, .8)
@part('stele', 126, -424, 124, 432)
def _(o):  # (what the word stands on: an old standing stone behind him, his shoulder's moss on it)
    y = [-424, -330, -226, -112, 2]
    for i, (a, b) in enumerate(zip(y, y[1:])): slab(o, rr(146 - 3 * i, a, 232 + 3 * i, b, 5), 1141 + i, (.86, .8, .72, .62)[i], 10, 20, [('M150 -270 C176 -264 200 -278 236 -270', 2., .6, 4.)] if i == 1 else [(f'M200 {a} L193 {a + 26} L201 {a + 44}', 1.9, .6, 3.8)] if i == 2 else ())
    slab(o, rr(130, -4, 248, 7, 3), 1147, .8, 5, 7); hang(o, [(148, -328), (166, -328), (186, -329)], 1149, .7, 1., 1.); hang(o, [(198, -110), (220, -110), (238, -111)], 1151, .8, .9, 1.)
import faces as _f
F_ferns = _f.ferns
FRONT = dict(light=(-.2, -.42, .88))  # (it turns as it closes: lit from before, so that no side of it is ever wrongly dark)
@part('palm', -16, -20, 78, 40)
def _(o): block(o, 'M-9 -13 C6 -14.6 34 -14.6 48 -13 C54 -8 54 8 48 13 C34 14.6 6 14.6 -9 13 C-15 8 -15 -8 -9 -13 Z', 1091, .98, 8, 12, [('M14 -14 C10 -5 18 4 13 14', 1.7, .4, 3.4), ('M30 -13 L33 -4 L28 3', 1.4, .4, 2.8)], .35, 1.25, fall=0, planes=.4, **FRONT)
@part('fingers', -14, -22, 78, 44)
def _(o):
    for i, (y, L, t) in enumerate(((-9.9, 47, .94), (9.9, 45, .86), (3.4, 52, .98), (-3.3, 51, 1.))): block(o, bone((-6, y), (L + 3, y), 7.6, 7., .4, .95, .03), 1101 + i, t, 5, 5, [(f'M{L * .5} {y - 2.6} Q{L * .5 + 1.6} {y} {L * .5} {y + 2.6}', 1.1, .1, 2.)], .2, 1., fall=.35, planes=.2, **FRONT)
@part('index', -66, -14, 84, 28)
def _(o):  # (it points to the left: two stout joints and a worn tip, as thick as the fingers of the great hand are for theirs)
    block(o, bone((8, 0), (-24, .4), 18, 17.4, .5, .5, .04), 1111, 1., 9, 10, (), .3, 1.25, fall=.4, planes=.4); block(o, bone((-20, .4), (-58, 0), 17.8, 16, .4, .95, .03), 1112, 1.08, 9, 10, [('M-29 -7 Q-32 0 -29 7', 1.7, .1, 3.), ('M-34 -6 Q-37 0 -34 6', 1.3, .1, 2.2)], .3, 1.25, fall=.4, planes=.3); worn(o, -50, -2, 12, 9, .7)
@part('points', -62, -26, 92, 56)
def _(o):  # (the hand behind that finger, from the wrist at (0, 0) to the knuckle at (-40, 0): the others folded under, the thumb over them)
    for i, x in enumerate((-20, -31, -42)): block(o, rr(x - 7, 3, x + 6, 22 - i, 6, 6, 5.5, 5.5), 1113 + i, (.74, .8, .88)[i], 6, 8, [(f'M{x - 5} 13 Q{x} 15 {x + 4} 13', 1.2, .1, 2.2)], .3, 1.15, fall=.4, planes=.3)
    block(o, 'M12 -15 C-4 -18 -26 -18 -40 -14 C-47 -10 -48 -2 -46 5 C-36 11 -12 13 10 14 C18 10 19 -10 12 -15 Z', 1117, .98, 11, 16, [('M-18 -17 C-14 -8 -22 0 -17 9', 1.8, .4, 3.6)], .4, 1.3, fall=.5, planes=.6); block(o, 'M-2 6 C-12 3 -26 4 -31 9 C-33 14 -28 18 -21 17 C-12 17 -4 17 1 15 C5 12 3 8 -2 6 Z', 1119, 1.06, 6, 8, [('M-17 5 Q-14 11 -17 17', 1.3, .1, 2.4)], .3, 1.2, fall=.5); hang(o, [(-36, -14), (-28, -16), (-20, -17)], 1120, .4, .8, 2.)
@part('lies', -148, -30, 118, 40)
def _(o):  # (open on the floor, his palm up: heavy, his own stone; its top is where Pokey walks, 14 over the floor; (0, 0) the hollow's middle at the floor)
    shadow(o, o.mask('M-142 -6 L-38 -6 L-38 1 L-142 1 Z'), 0, 1.6, 2.4, .6)
    block(o, 'M-136 -9 C-140 -13 -134 -17.6 -126 -17 L-96 -15 L-96 -4 L-130 -4 Z', 1161, .66, 5, 7, [('M-112 -17 Q-114 -10 -112 -4', 1.3, .1, 2.4)], .3, 1.1, fall=0); block(o, 'M-62 -13 C-70 -22 -80 -26 -86 -24 C-90 -21 -86 -16 -80 -11 Z', 1163, .84, 5, 7, [('M-76 -24 Q-73 -18 -77 -14', 1.2, .1, 2.2)], .3, 1.15, fall=.3)
    for i, (x0, x1, t) in enumerate(((-141, -115, .98), (-117, -91, .92))): block(o, bone((x0 + 1, -6.6), (x1, -6.6), 13.4, 13.8, .95 if not i else .35, .35, .03), 1165 + i, t, 7, 8, [(f'M{x1 - 6} -12 Q{x1 - 8} -6 {x1 - 6} -1', 1.3, .1, 2.4)], .3, 1.2, fall=.35, planes=.4)
    block(o, 'M-92 -14 L-64 -14.4 L-66 .4 L-90 .2 C-94 -3 -95 -10 -92 -14 Z', 1169, .94, 7, 9, [('M-80 -14 L-83 -7 L-79 -2', 1.3, .4, 2.8)], .35, 1.2, fall=.4); block(o, 'M-65 -14.4 L-42 -14 C-37 -11 -37 -3 -42 .4 L-66 .4 C-68 -4 -68 -10 -65 -14.4 Z', 1171, .9, 7, 9, (), .35, 1.2, fall=.4)
    m = smooth(.4, .9, o.a) * smooth(-140, -134, o.gx) * smooth(-38, -42, o.gx) * smooth(-10.4, -12.4, o.gy) * smooth(-16.4, -14.6, o.gy); o.over(np.array((196, 188, 164.)) * (.76 + .24 * skin(o, 1173)), m * .75); worn(o, -134, -8, 9, 7, .55); hang(o, [(-60, -13), (-52, -14), (-44, -13)], 1175, .34, .7, 1.)
@part('fist', -8, -8, 54, 84)
def _(o):
    block(o, rr(10, 5, 35.6, 69.6, 9, 11, 8, 6), 1121, .86, 9, 14, [('M35 40 L29 45 L31 54', 1.4, .4, 3.)], .35, 1.25, fall=0)
    for i, (y, x1) in enumerate(((53.4, 24), (37.4, 26), (21.4, 26.6), (5.4, 25))): block(o, rr(.8, y, x1, y + 16, 7, 6, 6, 7), 1123 + i, 1.02 + .04 * (i % 2), 6, 8, [(f'M{x1 - 8} {y + 3} Q{x1 - 6} {y + 8} {x1 - 8} {y + 13}', 1.2, .1, 2.2)], .25, 1.15, fall=.45, planes=.3)
    block(o, 'M8 1 C16 -1 28 0 33 4 C37 9 34 16 28 18 C20 19 12 18 7 15 C2 11 3 4 8 1 Z', 1131, 1.14, 7, 9, [('M18 1 Q21 9 18 18', 1.2, .1, 2.2)], .25, 1.15, fall=.5); hang(o, [(18, 3), (25, 2.4), (32, 4)], 1133, .36, .8, 1.)
part('eye', -18, -16, 36, 32)(lambda o: eyeball(o, 0, 0, 12, 9.4, 2.6)); part('pupil', -8, -8, 16, 16)(lambda o: (paint(o, smooth(1.12, .9, np.hypot(o.gx, o.gy) / 5.2), (24, 19, 18)), paint(o, smooth(1.2, .6, np.hypot(o.gx + 1.8, o.gy + 2) / 1.5), (240, 232, 208), .9)))
# ---------------- the creeper: pointed leaves on hanging stems, three deep; it runs on into itself on every side
GREENS = (((44, 54, 42), (60, 74, 48), (30, 38, 32)), ((66, 80, 46), (100, 116, 60), (42, 52, 34)), ((92, 104, 54), (140, 148, 80), (56, 64, 38)))
def leaf(k, L, turn, seed):
    """one leaf, `L` long, its stalk at the middle of a small sheet, hanging down turned by `turn`"""
    r = L + 5; o = Sheet(-r, -r, 2 * r, 2 * r, seed); c, s = math.cos(turn), math.sin(turn); T = lambda x, y: (x * c - y * s, x * s + y * c); w = L * .36; g, hi, lo = (np.array(v, float) for v in GREENS[k])
    P = [T(0, 0)] + [T(w * f, L * u) for u, f in ((.12, .62), (.28, 1.), (.46, .92), (.68, .55), (.86, .2))] + [T(0, L)] + [T(-w * f, L * u) for u, f in ((.86, .2), (.68, .55), (.46, .92), (.28, 1.), (.12, .62))]; m = o.mask([P]); m = cv2.GaussianBlur(m, (0, 0), .5 * S); m = smooth(.35, .65, m)
    ink = np.clip(cv2.GaussianBlur(m, (0, 0), .55 * S) * 2.6, 0, 1); paint(o, ink, (22, 26, 20), .95); side = o.gx * c + o.gy * s; v = np.clip(.5 + side / (2.2 * w) * (-1 if c > 0 else 1) + .22 * (-o.gy / L), 0, 1)
    col = lerp(lo, g, smooth(0, .45, v)[..., None]); col = lerp(col, hi, smooth(.5, .95, v)[..., None]); o.over(col * (.94 + .06 * skin(o, seed)), m); a, b = T(0, L * .06), T(0, L * .88); paint(o, o.groove(f'M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f}', .9, .1), lo * .8, .8); return o
_L = {}
def leaves(k):
    if k not in _L: r = np.random.default_rng(1200 + k); _L[k] = [leaf(k, r.uniform(*((15, 19), (16, 21), (17, 23))[k]), r.uniform(-.95, .95), 1200 + 40 * k + i) for i in range(14)]
    return _L[k]
def stamp(o, q, x, y, wrapx=0, wrapy=0):
    X, Y = int(round((x + q.x - o.x) * S)), int(round((y + q.y - o.y) * S))
    for dx in ((0, wrapx, -wrapx) if wrapx else (0,)):
        for dy in ((0, wrapy, -wrapy) if wrapy else (0,)):
            a, b = X + int(dx * S), Y + int(dy * S); x0, y0, x1, y1 = max(0, a), max(0, b), min(o.W, a + q.W), min(o.H, b + q.H)
            if x1 <= x0 or y1 <= y0: continue
            p = np.s_[y0:y1, x0:x1]; e = np.s_[y0 - b:y1 - b, x0 - a:x1 - a]; A = q.a[e][..., None]; B = o.a[p][..., None]; K_ = A + B * (1 - A); o.rgb[p] = np.where(K_ > 1e-4, (q.rgb[e] * A + o.rgb[p] * B * (1 - A)) / np.maximum(K_, 1e-4), o.rgb[p]); o.a[p] = K_[..., 0]
def stem(o, x, y0, y1, lean, k, w=2.4):
    d = f'M{x} {y0} Q{x + lean} {(y0 + y1) / 2} {x} {y1}'; paint(o, np.clip(cv2.GaussianBlur(o.groove(d, w + 1.4, .4, False), (0, 0), .4 * S) * 1.4, 0, 1), (24, 22, 18)); paint(o, o.groove(d, w, .4, False), np.array((92, 74, 48)) * (.62 + .19 * k))
def row(o, r, k, x, y0, y1, step, wrapx=0, wrapy=0, thin=1.):
    q = leaves(k); y = y0
    while y < y1: d = r.choice((-1, 1)); stamp(o, q[r.integers(len(q))], x + d * r.uniform(1, 6.5) * thin, y + r.uniform(-3, 3), wrapx, wrapy); y += step * r.uniform(.75, 1.2)
IW, IH, EH = 660, 390, 176
def vines():
    """every strand of the curtain, the far ones first: (deep, its middle, its sway, how thick, where it ends in `ends`, its leaves). Ropes that have grown strong with thin ones between them, no two alike; toward either side fewer and shorter"""
    r = np.random.default_rng(1311); out = []
    for k, step in ((0, 17), (1, 25), (2, 58)):
        x = 14. if k else 40.
        while x < IW - 12:
            u = min(x, IW - x); thin = u < 88
            if thin and r.random() < (.75, .42, .5)[k]: x += step * r.uniform(.7, 1.3); continue
            big = k == 2 and not thin and r.random() < .55; w = (1.9, r.uniform(1.8, 2.8), 4.4 if big else 2.8)[k]; sway = r.uniform(-1, 1) * (5, 9, 13)[k]; ph = r.uniform(0, TAU); e = EH - 10 - r.uniform(0, 1) ** .8 * (78 if not thin else 120) - (22, 8, 0)[k]; e = min(e, EH - 12)
            lv = []; y = r.uniform(0, 8); gap = r.uniform(0, IH); bare = r.uniform(20, 60) if k and r.random() < .6 else 0
            while y < IH - 4:
                if abs(y - gap) > bare / 2 or r.random() < .2: lv.append((y, r.integers(14), r.choice((-1, 1)) * r.uniform(1.5, 8) * (1.5 if big else 1), big and r.random() < .7))
                y += (12.5, 14.5, 11. if big else 16.)[k] * r.uniform(.7, 1.35)
            out.append((k, x, sway, ph, w, e, lv)); x += step * r.uniform(.55, 1.55)
    for x in (82, 90, 99, IW - 82, IW - 91, IW - 100): out.append((0, x, r.uniform(3, 7), r.uniform(0, TAU), 1.9, EH - 36 - r.uniform(0, 70), [(y + r.uniform(-3, 3), r.integers(14), r.choice((-1, 1)) * r.uniform(1, 8), False) for y in np.arange(2, IH - 4, 9.)]))
    return out
_B = {}
def bigleaves():
    if not _B: r = np.random.default_rng(1331); _B[0] = [leaf(2, r.uniform(23, 30), r.uniform(-.9, .9), 1340 + i) for i in range(14)]
    return _B[0]
def curtain(o, foot):
    """the whole of it, IW wide. Not `foot`: IH high and running on into itself from below; `foot`: the same strands on from there, each to its own end"""
    H_ = EH if foot else IH; t = np.arange(o.H) / S + o.y; q = t * TAU / IH; at = lambda v, y: v[1] + v[2] * np.sin(y * TAU / IH + v[3]); V = vines()
    a = 92 + 7 * np.sin(q + 1) + 6 * np.sin(3 * q) + 4 * np.sin(7 * q + 2); b = IW - 92 + 7 * np.sin(q + 4) - 6 * np.sin(2 * q + 1) + 4 * np.sin(6 * q); g = smooth(-2, 2, o.gx - a[:, None]) * smooth(2, -2, o.gx - b[:, None])
    if foot: x = o.gx[0]; g = g * smooth(3, -3, o.gy - (56 + 15 * np.sin(x / 31) + 11 * np.sin(x / 13 + 1) + 6 * np.sin(x / 7))[None])
    paint(o, g, (25, 31, 27))
    for k in range(3):
        for v in V:
            if v[0] != k: continue
            end = v[5] if foot else IH + 8
            if k:
                y = np.arange(-6, end - 5, 4.); d = 'M' + ' L'.join(f'{at(v, u):.1f} {u:.1f}' for u in y); paint(o, np.clip(cv2.GaussianBlur(o.groove(d, v[4] + 1.6, .2, False), (0, 0), .4 * S) * 1.4, 0, 1), (24, 22, 18)); paint(o, o.groove(d, v[4], .2, False), np.array((92, 74, 48)) * (.62 + .19 * k))
            for y, n, dx, big in v[6]:
                f = bigleaves() if big else leaves(k)
                for yy in (y, y - IH, y + IH):
                    if -34 < yy < H_ + 4 and (not foot or yy < end - 14): stamp(o, f[n], at(v, yy) + dx, yy)
            if foot: stamp(o, leaves(k)[3], at(v, end - 14), end - 16)
        if k < 2: paint(o, o.a.copy(), (20, 26, 26), (.36, .2)[k])
    fold = np.sin(o.gx / IW * TAU * 2.3 + .8 * np.sin(q)[:, None] + .6) * .5 + np.sin(o.gx / IW * TAU * 5.1 + 2 + .9 * np.sin(q + 2)[:, None]) * .3; o.rgb *= (1 + .2 * fold + .06)[..., None]
part('ivy', 0, 0, IW, IH)(lambda o: curtain(o, False)); part('ends', 0, 0, IW, EH)(lambda o: curtain(o, True))
if __name__ == '__main__': F.run()
