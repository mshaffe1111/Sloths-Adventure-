"""7-1's STONES THAT ANSWER (SCOUT-W6, 12-24; faceArt.ts's, crackArt.ts's and greatDoorArt.ts's outlines, carved): PARTS=<dir> python3 asks.py [name ...]
`ask` the stone he asks by standing on it, 120 x 92, (0, 0) the middle of its top; its brow, cheeks, lids, eyes, mouths each for itself, for they move. `course` what it stands on, 120 x 46.
`gate` a standing stone, 36 x 200, (0, 0) its foot's middle; its brow, lid, eye. `tileA`, `tileB` the cracked tile, 120 x 20, (0, 0) its top's left, and `..Open` as it lets go; `bracket` what holds one at a wall.
`grooveH`, `grooveV` the line cut from the one to the other, 120 long, and `lightH`, `lightV` the light in it; `spark` its head. `puff` dust, `gritA`, `gritB`.
`door` the first door, 250 x 340, (0, 0) its foot's middle, its brow, cheek, lid, eye, jaw, toe."""
import friends as FR
from friends import *
F.FN.clear(); part = F.part
STONE, PALEST, HOLD = (143, 136, 119), (196, 186, 160), (118, 112, 99)
def top(o, m, y=6., worn=1.6, half=60, seed=1, c=(232, 224, 200.)):
    """its top: worn bright by feet, a soft dark edge under it"""
    q = y + worn * np.exp(-(o.gx / (half * .55)) ** 2) + o.noise(9, seed) * .5; t = m * smooth(q + .6, q - .4, o.gy); o.over(np.array(c) * (.74 + .26 * skin(o, seed + 1)), t * .95); paint(o, smooth(q + 2.8, q + .8, o.gy) * smooth(q - .6, q + .6, o.gy) * m, (52, 45, 40), .5)
def box(x0, y0, x1, y1, c=5.): return f'M{x0 + c} {y0} L{x1 - c} {y0} C{x1 - 1} {y0} {x1} {y0 + 1} {x1} {y0 + c} L{x1} {y1 - c} C{x1} {y1 - 1} {x1 - 1} {y1} {x1 - c} {y1} L{x0 + c} {y1} C{x0 + 1} {y1} {x0} {y1 - 1} {x0} {y1 - c} L{x0} {y0 + c} C{x0} {y0 + 1} {x0 + 1} {y0} {x0 + c} {y0} Z'
def lid(o, r, c=(152, 145, 127), low=1.):
    m = o.mask(f'M{-r * 1.14} {r * .1} C{-r} {-r * 1.06} {r} {-r * 1.06} {r * 1.14} {r * .1} C{r * .74} {r * .86 * low} {-r * .74} {r * .86 * low} {-r * 1.14} {r * .1} Z'); shadow(o, m, .5, 1.2, 1.1, .5); carve(o, m, dome(o, m, r * .5, r * .7, .8), c, 611, planes=.2, line=.9, grain=.6, edge=2., soft=.7, **WARM)
    g = o.groove(f'M{-r * 1.18} {r * .1} Q0 {r * 1.0} {r * 1.18} {r * .1}', r * .24, .05); paint(o, g, LINE)
@part('ask', -66, -6, 132, 104)
def _(o):
    m = o.mask(box(-58.8, .4, 58.8, 91.4, 6), .5, [(-59, 70, 5), (58, 30, 4), (40, 92, 5)]); carve(o, m, dome(o, m, 8, 11, 1.4), STONE, 601, planes=.8, line=1.5, grain=1.25, edge=3.2, soft=.85, **WARM)
    # (two hollows for its eyes, a nose between them, a chin)
    for d in (-1, 1): h = np.exp(-(((o.gx - d * 27) / 22) ** 2 + ((o.gy - 43) / 19) ** 2) ** 2); paint(o, h * m, (62, 55, 49), .42)
    n = o.mask('M-5.4 30 C-3 28 3 28 5.4 30 C6 42 10 52 11.6 60 C10 67 4 67.4 0 67.4 C-4 67.4 -10 67 -11.6 60 C-10 52 -6 42 -5.4 30 Z', .25); shadow(o, n, 1.6, 2.4, 2., .55); carve(o, n, dome(o, n, 8, 8, 1.), tuple(v * 1.05 for v in STONE), 603, planes=.4, line=1.1, grain=.9, edge=2.2, soft=.7, **WARM)
    top(o, m, 6.4, 1.8, 58, 605); hang(o, [(-58, 6), (-52, 1), (-40, 0), (-31, 1)], 607, .5, .9, 2.6); hang(o, [(44, 91), (52, 90), (58, 88)], 609, .4, .6, 1.5)
@part('askBrow', -56, -8, 112, 30)
def _(o):
    m = o.mask('M-47 1 C-30 -3 -14 -2 -4 3 L4 3 C14 -2 30 -3 47 1 C50 4 50 9 46 11.6 C30 9 16 9 6 13 L-6 13 C-16 9 -30 9 -46 11.6 C-50 9 -50 4 -47 1 Z', .3, [(30, -1, 2.6)]); shadow(o, m, .8, 3.2, 2., .6); carve(o, m, dome(o, m, 6, 6, 1.), (166, 158, 139), 613, planes=.45, line=1.3, grain=1., edge=2.4, soft=.7, **WARM)
@part('askCheek', -20, -16, 40, 32)
def _(o): m = o.mask(ov(0, 0, 12.4, 9.4), .3); shadow(o, m, .8, 2., 1.8, .45); carve(o, m, dome(o, m, 6, 8, 1.), (164, 144, 124), 615, planes=.25, line=.7, grain=.8, edge=2., soft=.8, **WARM)
@part('askEye', -26, -26, 52, 52)
def _(o): shadow(o, smooth(20, 18.4, np.hypot(o.gx, o.gy)), .5, 1.4, 1.2, .5); eyeball(o, 0, 0, 14.6, 14.6, 3.2)
part('askLid', -24, -22, 48, 44)(lambda o: lid(o, 16.4))
part('pupil', -9, -9, 18, 18)(lambda o: (paint(o, smooth(1.12, .9, np.hypot(o.gx, o.gy) / 6.4), (24, 19, 18)), paint(o, smooth(1.2, .6, np.hypot(o.gx + 2.1, o.gy + 2.5) / 1.8), (244, 236, 212), .9)))
part('askCalm', -22, -8, 44, 16)(lambda o: [paint(o, np.clip(nd.shift(o.groove('M-15 -.4 Q0 2.4 15 -.4', 3.), (1.1 * S, .4 * S), order=1), 0, 1), (196, 188, 166), .55), paint(o, o.groove('M-15 -.4 Q0 2.4 15 -.4', 3., .1), LINE)])
@part('askOh', -14, -12, 28, 24)
def _(o): paint(o, smooth(1.26, 1, np.hypot(o.gx / 8.6, (o.gy - 1) / 7.4)), (194, 186, 164), .6); paint(o, smooth(1.05, .92, np.hypot(o.gx / 8.4, o.gy / 7)), (20, 16, 16))
@part('course', -64, -3, 128, 52)
def _(o):
    for x0, x1, s in ((-59, -12, 621), (-12, 59, 622)): m = o.mask(box(x0 + .6, .4, x1 - .6, 45.6, 5), .4); paint(o, np.clip(cv2.GaussianBlur(m, (0, 0), .7 * S) * 1.6, 0, 1), (33, 29, 27)); carve(o, m, dome(o, m, 7, 9, 1.), tuple(v * (.94 if s == 621 else .88) for v in STONE), s, planes=.8, line=1.1, grain=1.3, edge=3., soft=.9, **WARM)
# ---------------- a gate: one tall standing stone, narrow, old lines cut round it
@part('gate', -24, -206, 48, 212)
def _(o):
    m = o.mask('M-16.6 -199.6 L16.6 -199.6 C18.2 -150 17 -90 17.8 -40 C18 -18 17.8 -8 15 -1 C8 .4 -8 .4 -15 -1 C-17.8 -8 -18 -18 -17.8 -40 C-17 -90 -18.2 -150 -16.6 -199.6 Z', .5, [(18, -118, 4), (-18, -66, 4), (17, -171, 3)])
    ring = lambda y, b=2.: (o.groove(f'M-18 {y - b} Q0 {y + b} 18 {y - b}', 1.8, .15, False), 3.2); eye = lambda y: (np.maximum(smooth(1.5, .6, np.abs(np.hypot(o.gx, o.gy - y) - 8)), smooth(3.2, 2.2, np.hypot(o.gx, o.gy - y))), 3.)  # (round marks, never a zigzag: in World 7 a crack GIVES)
    carve(o, m, dome(o, m, 12, 14, 1.2), (150, 142, 124), 631, planes=.6, line=1.5, grain=1.25, edge=3., soft=.8, cuts=[ring(-168), ring(-126), ring(-110), ring(-68), ring(-42), eye(-146), eye(-89)], **WARM)
    for d in (-1, 1): paint(o, np.exp(-(((o.gx - d * 8.6) / 7.6) ** 2 + ((o.gy + 15) / 8.6) ** 2) ** 2) * m, (62, 55, 49), .4)
    hang(o, [(-17, -128), (-8, -126), (4, -127)], 633, .36, .8, 1.5); hang(o, [(4, -43), (12, -42), (18, -43)], 635, .32, .6, 1.2)
@part('gateBrow', -20, -7, 40, 14)
def _(o): m = o.mask('M-16.4 -1 C-9 -4 -4 -2 0 1 C4 -2 9 -4 16.4 -1 C18 1.4 17 4 15 4.4 C9 2 4 3.6 0 5.4 C-4 3.6 -9 2 -15 4.4 C-17 4 -18 1.4 -16.4 -1 Z', .15); shadow(o, m, .4, 1.6, 1.1, .6); carve(o, m, dome(o, m, 3, 3, .6), (174, 166, 146), 637, planes=.2, line=.9, grain=.7, edge=1.4, soft=.55, **WARM)
part('gateEye', -11, -11, 22, 22)(lambda o: (shadow(o, smooth(8.2, 7.4, np.hypot(o.gx, o.gy)), .3, .8, .7, .5), eyeball(o, 0, 0, 5.6, 5.6, 1.7)))
part('gateLid', -11, -10, 22, 20)(lambda o: lid(o, 6.8))
# ---------------- the tile that goes: pale, thin, a crack right through it
def tile(name, seed, lines, chips):
    for state, wide in (('', 1.), ('Open', 1.9)):
        @part(name + state, -4, -4, 128, 34)
        def _(o, lines=lines, chips=chips, wide=wide, seed=seed):
            m = o.mask(box(2.6, .3, 117.4, 19.4, 3), .3, chips); gs = [o.groove(d, w * wide, .5) for d, w in lines]
            carve(o, m, dome(o, m, 5, 6, .7), PALEST, seed, planes=.35, line=1.35, grain=1., edge=2.2, soft=.7, cuts=[(g, 4.) for g in gs], **WARM); q = 4.6 + o.noise(9, seed + 3) * .4; o.over(np.array((244, 236, 212.)) * (.78 + .22 * skin(o, seed + 1)), m * smooth(q + .5, q - .4, o.gy) * .96)
            paint(o, smooth(q + 2.4, q + .7, o.gy) * smooth(q - .5, q + .5, o.gy) * m, (70, 60, 50), .45)
            for g in gs: paint(o, np.clip(nd.shift(g, (.5 * S, 1.1 * S), order=1) - g, 0, 1) * m, (250, 244, 224), .5); paint(o, g * m, LINE, .97)
tile('tileA', 641, [('M54 0 L62 7 L51 12 L59 20', 2.5), ('M23 0 L17 7 L26 13', 1.8), ('M90 0 L97 7 L88 12 L93 17', 1.9), ('M62 7 L74 10', 1.3)], [(59, 20, 3.4), (117, 17, 3.2), (23, 0, 2.)])
tile('tileB', 643, [('M66 0 L58 6 L69 12 L62 20', 2.5), ('M31 0 L38 6 L30 13 L34 18', 1.9), ('M97 0 L91 7 L100 13', 1.8), ('M38 6 L58 6', 1.2)], [(62, 20, 3.4), (3, 16, 3.2), (97, 0, 2.)])
@part('bracket', -4, -4, 44, 40)
def _(o): m = o.mask('M0 0 L33 0 C32 5 25 7 20 11 C13 17 10 24 8 31 L0 31 Z', .3); carve(o, m, dome(o, m, 6, 7, .8), HOLD, 645, planes=.5, line=1.3, grain=1.1, edge=2.4, soft=.7, **WARM)
# ---------------- the line, and its light
def calm(along): return np.sin(np.pi * np.clip(along / 120, 0, 1)) ** .7  # (still at both ends: laid one behind the other they meet)
def groove(o, along, across, seed):
    q = np.abs(across + o.noise(14, seed) * .45 * calm(along)); paint(o, smooth(6.4, 4.8, q), (40, 34, 31), .8); o.over(lerp(np.array((30, 25, 24.)), np.array((74, 66, 58.)), smooth(-3.6, 3.8, across + o.noise(9, seed + 1) * .6 * calm(along))[..., None]) * (.8 + .2 * skin(o, seed + 2)), smooth(4.6, 3.8, q)); paint(o, smooth(1.3, .4, np.abs(across - 5.3 + o.noise(12, seed + 3) * .4 * calm(along))), (214, 204, 178), .5)
def light(o, along, across, seed):
    q = np.abs(across + o.noise(14, seed) * .45 * calm(along)); paint(o, smooth(8.4, 3.2, q), (255, 206, 118), .5); o.over(lerp(np.array((255, 248, 220.)), np.array((248, 196, 98.)), smooth(1.2, 4.2, q)[..., None]), smooth(4.5, 3.7, q))
part('grooveH', 0, -9, 120, 18)(lambda o: groove(o, o.gx, o.gy, 651)); part('grooveV', -9, 0, 18, 120)(lambda o: groove(o, o.gy, o.gx, 653)); part('lightH', 0, -9, 120, 18)(lambda o: light(o, o.gx, o.gy, 651)); part('lightV', -9, 0, 18, 120)(lambda o: light(o, o.gy, o.gx, 653))
@part('spark', -18, -18, 36, 36)
def _(o): r = np.hypot(o.gx, o.gy); paint(o, smooth(17, 4, r) ** 1.6, (255, 204, 112), .75); paint(o, smooth(8.6, 5.6, r), (255, 250, 228))
@part('puff', -20, -20, 40, 40)
def _(o): r = np.minimum.reduce([np.hypot(o.gx - a, o.gy - b) + 17 - q for a, b, q in ((0, 0, 14), (-7, 4, 10), (7, 3, 11), (1, -6, 10))]) + o.noise(7) * .5; o.over(lerp(np.array((214, 200, 178.)), np.array((150, 136, 120.)), smooth(-12, 14, o.gy + o.gx * .4)[..., None]), smooth(17, 7, r) * .8)
for n, d, s in (('gritA', 'M-3.6 -1.4 L.6 -3.6 L3.8 .4 L.4 3.6 L-2.8 2.2 Z', 661), ('gritB', 'M-2.4 -2 L2 -2.4 L2.8 1.4 L-1 2.6 Z', 663)):
    part(n, -7, -7, 14, 14)(lambda o, d=d, s=s: (lambda m: carve(o, m, dome(o, m, 2, 2, .4), PALEST, s, planes=.3, line=.8, grain=.6, edge=1.2, soft=.5, **WARM))(o.mask(d)))
# ---------------- old wall, stone by stone: any wall, roof or post is laid of these (courtWall.ts)
for w, n in ((36, 3), (62, 3), (98, 3), (138, 2)):
    for k in range(n):
        @part(f'b{w}{"abc"[k]}', -3, -3, w + 6, 52)
        def _(o, w=w, k=k):
            seed = 700 + w * 3 + k; r = np.random.default_rng(seed); q = (1., .93, 1.05)[k]; m = o.mask(box(.5, .5, w - .5, 45.5, 5), .5, [(r.choice((0, w)), r.uniform(8, 40), r.uniform(2.4, 4))] if k else []); paint(o, np.clip(cv2.GaussianBlur(m, (0, 0), .8 * S) * 1.7, 0, 1), (33, 29, 27))
            carve(o, m, dome(o, m, 7, 9, 1.), (124 * q, 117 * q, 102 * q), seed, planes=.8, line=1.1, grain=1.3, edge=3.2, soft=.9, **WARM)  # (no crack in any of them: a crack gives, plain stone never moves)
@part('lipTop', 0, -7, 120, 24)
def _(o):
    q = 4.4 + o.noise(11, 731) * .6 * calm(o.gx); t = smooth(q + .7, q - .5, o.gy) * smooth(-1.2, -.2, o.gy); o.over(np.array((224, 214, 188.)) * (.76 + .24 * skin(o, 733)), t * .94); paint(o, smooth(q + 3, q + .8, o.gy) * smooth(q - .6, q + .6, o.gy), (46, 40, 36), .5); paint(o, smooth(.9, .2, np.abs(o.gy + .6)), LINE, .9)
    hang(o, [(14, 1), (24, 0), (36, 1)], 735, .42, .8, 1.6); hang(o, [(76, 1), (86, 0), (92, 1)], 737, .36, .7, 1.4)
# ---------------- the first door
DW, DH, MO = 250, 340, 150
@part('door', -136, -350, 272, 356)
def _(o):
    m = o.mask('M-116 -338 C-70 -343 70 -343 116 -338 C124 -334 126 -320 124 -300 C126 -220 123 -120 125 0 L-125 0 C-123 -120 -126 -220 -124 -300 C-126 -320 -124 -334 -116 -338 Z', .9, [(-124, -250, 8), (124, -190, 7), (70, -341, 7)])
    carve(o, m, dome(o, m, 16, 22, 2.), STONE, 671, planes=1., line=1.8, grain=1.35, edge=5., soft=1.1, **WARM)
    for d in (-1, 1): paint(o, np.exp(-(((o.gx - d * 62) / 44) ** 2 + ((o.gy + 232) / 36) ** 2) ** 2) * m, (60, 53, 47), .45)
    n = o.mask('M-11 -276 C-6 -280 6 -280 11 -276 C13 -250 20 -222 26 -200 C27 -186 16 -180 0 -180 C-16 -180 -27 -186 -26 -200 C-20 -222 -13 -250 -11 -276 Z', .5); shadow(o, n, 3, 5, 4, .55); carve(o, n, dome(o, n, 15, 16, 1.6), tuple(v * 1.05 for v in STONE), 673, planes=.7, line=1.4, grain=1.1, edge=3.4, soft=.9, **WARM)
    for d in (-1, 1): paint(o, o.mask(ov(d * 9, -186, 5, 3.2)), LINE, .85)
    # (its mouth: a dark way in, worn round at its corners, its upper lip a long stone)
    k = o.mask(f'M-109 0 L-109 {-MO + 18} C-108 {-MO + 4} -98 {-MO - 1} -84 {-MO - 1} L84 {-MO - 1} C98 {-MO - 1} 108 {-MO + 4} 109 {-MO + 18} L109 0 Z', .5); paint(o, np.clip(cv2.GaussianBlur(k, (0, 0), 1.6 * S) * 1.8, 0, 1), LINE); # (far in, the wall's own stones at a quarter of their light, and a floor that goes in to them: ART-W6, 12-24)
    fl = -26 - o.noise(18, 701) * .4; c = np.array((58, 51, 47.)) * (.62 + .38 * skin(o, 703)); rows = np.zeros_like(o.a); r = np.random.default_rng(705)
    for i, y in enumerate(range(-MO, -20, 25)):
        rows = np.maximum(rows, smooth(1.7, .5, np.abs(o.gy - y + o.noise(16, 707 + i) * .5)))
        for x in np.arange(-126 + (i % 2) * 21, 126, 42): rows = np.maximum(rows, smooth(1.6, .5, np.abs(o.gx - x - r.uniform(-7, 7))) * (o.gy > y) * (o.gy < y + 25))
    side = smooth(112, 60, np.abs(o.gx)); c = c * (1 - .55 * rows)[..., None] * ((.34 + .5 * side) * (.5 + .5 * smooth(-MO, -MO + 60, o.gy)))[..., None]
    f = np.array((104, 92, 80.)) * (.7 + .3 * skin(o, 709)) * (.3 + .7 * smooth(-27, 0, o.gy))[..., None]
    for x in range(-100, 101, 40): f = f * (1 - .4 * smooth(1.5, .5, np.abs(o.gx - x * (.74 + .26 * smooth(-27, 0, o.gy)))))[..., None]
    o.over(np.where((o.gy > fl)[..., None], f, c), k); paint(o, smooth(1.5, .4, np.abs(o.gy - fl)) * k, (16, 13, 13), .9)
    u = o.mask(f'M-114 {-MO - 15} C-60 {-MO - 22} 60 {-MO - 22} 114 {-MO - 15} C119 {-MO - 8} 118 {-MO + 2} 112 {-MO + 5} C60 {-MO + 1} -60 {-MO + 1} -112 {-MO + 5} C-118 {-MO + 2} -119 {-MO - 8} -114 {-MO - 15} Z', .5, [(40, -MO + 3, 4)]); shadow(o, u, 0, 5, 4, .7); carve(o, u, dome(o, u, 8, 9, 1.2), (156, 148, 130), 675, planes=.6, line=1.5, grain=1.1, edge=3., soft=.8, **WARM)
    top(o, o.mask('M-116 -338 C-70 -343 70 -343 116 -338 L116 -328 L-116 -328 Z', .9) * 1., -331.5, 0., 120, 677); hang(o, [(-122, -326), (-112, -337), (-84, -340), (-50, -341)], 679, .85, 1.1, 4.); hang(o, [(70, -340), (100, -338), (122, -330)], 681, .7, .9, 3.); hang(o, [(98, -MO - 12), (112, -MO - 13)], 683, .5, .8, 2.)
@part('doorBrow', -112, -14, 224, 66)
def _(o): m = o.mask('M-100 0 C-64 -9 -30 -7 -9 5 L9 5 C30 -7 64 -9 100 0 C107 6 107 17 99 23 C64 15 34 17 12 27 L-12 27 C-34 17 -64 15 -99 23 C-107 17 -107 6 -100 0 Z', .5, [(60, -4, 5)]); shadow(o, m, 1.4, 6, 4, .6); carve(o, m, dome(o, m, 11, 12, 1.4), (164, 156, 137), 685, planes=.7, line=1.6, grain=1.1, edge=3.6, soft=.9, **WARM); hang(o, [(-96, 0), (-78, -4), (-60, -5)], 687, .5, .8, 2.)
@part('doorCheek', -42, -34, 84, 68)
def _(o): m = o.mask(ov(0, 0, 29, 22), .5); shadow(o, m, 1.4, 3.4, 3., .45); carve(o, m, dome(o, m, 11, 16, 1.8), (162, 142, 122), 689, planes=.5, line=.9, grain=1., edge=3., soft=1., **WARM)
part('doorLid', -46, -42, 92, 84)(lambda o: lid(o, 33))
@part('doorEye', -48, -48, 96, 96)
def _(o): shadow(o, smooth(38, 35, np.hypot(o.gx, o.gy)), 1, 2.6, 2.4, .5); eyeball(o, 0, 0, 30.4, 30.4, 5)
part('doorPupil', -16, -16, 32, 32)(lambda o: (paint(o, smooth(1.1, .92, np.hypot(o.gx, o.gy) / 11.6), (24, 19, 18)), paint(o, smooth(1.2, .6, np.hypot(o.gx + 3.8, o.gy + 4.6) / 3.3), (244, 236, 212), .9)))
@part('doorJaw', -114, -6, 228, 158)
def _(o):
    m = o.mask('M-106 2 C-60 -1 60 -1 106 2 C109 6 108.4 20 108.4 40 L108.4 151 L-108.4 151 L-108.4 40 C-108.4 20 -109 6 -106 2 Z', .4); carve(o, m, dome(o, m, 9, 12, 1.4), (132, 125, 110), 691, planes=.9, line=1.5, grain=1.3, edge=3.4, soft=.95, cuts=[(o.groove('M-40 30 Q0 40 40 30', 2.2, .3), 3.2)], **WARM); top(o, m, 7.6, 1., 106, 693)
@part('toe', -80, -8, 160, 40)
def _(o):
    m = o.mask('M-54 1 L70 1 L74 6 L74 30 L-66 30 C-73 24 -73 12 -66 5 C-62 1.6 -58 1 -54 1 Z', .4); carve(o, m, dome(o, m, 9, 11, 1.2), (150, 142, 124), 695, planes=.5, line=1.5, grain=1.1, edge=3., soft=.8, cuts=[(o.groove('M34 1 Q38 14 34 30', 2.2, .3), 3.6)], **WARM); top(o, m, 5.6, 1.2, 60, 697)
    n = o.mask('M-70 9 C-68 3.4 -58 2 -48 2.4 C-44 6 -44 15 -48 19 C-58 20 -68 18 -70.6 14 Z', .2); shadow(o, n, .6, 1.4, 1., .5); carve(o, n, dome(o, n, 4, 5, .7), (206, 194, 164), 699, planes=.15, line=1., grain=.5, edge=1.6, soft=.6, **WARM)
if __name__ == '__main__': F.run()
