"""7-8's TOWER, what the two of them use (ART-W6, 12-23; waysArt.ts's outlines, carved): PARTS=<dir> python3 ways.py [name ...]
`friend` his friend's stone, 100 x 30, (0, 0) its top left: worn deep where feet go, his flower on its front. `spot` the worn place he knocks on, 27 x 45, (0, 0) its middle: rubbed bright, never a face; `spotNear` lies over it.
`face` the face in the floor, 60 wide, (0, 0) the middle of its brow; its lid, eye, mouth, cheeks, and the moss on its chin that the wind takes, each for itself. `lift` his floor, 100 x 24, `sill` 75 x 24, `rope` 40 of what it hangs on;
`crack` the tile that goes, 88 x 24; `shutter` the window's, 40 x 130, (0, 0) its foot's left."""
import friends as FR
from friends import *
F.FN.clear(); part = F.part
STEP, OLD, DARKS = (160, 153, 136), (150, 144, 128), (116, 111, 99)
def slab(o, w, h, seed, c=STEP, cuts=(), chips=(), top=5., worn=0., a=0.):
    """a flat stone he stands on: its top light and worn, its front in the shade"""
    m = o.mask(f'M{a + 1.4} 0 L{a + w - 1.4} 0 C{a + w + .6} 1 {a + w + .4} {h - 2} {a + w - 1.6} {h - .4} L{a + 1.6} {h - .4} C{a - .4} {h - 2} {a - .6} 1 {a + 1.4} 0 Z', .3, chips); carve(o, m, dome(o, m, 6, 8, .8), c, seed, planes=.35, line=1.3, grain=1.1, edge=2.6, soft=.75, cuts=cuts, **WARM)
    y = top + worn * np.exp(-((o.gx - a - w / 2) / (w * .3)) ** 2) + o.noise(9, seed + 3) * .5; t = m * smooth(y + .6, y - .4, o.gy); o.over(np.array((230, 222, 198.)) * (.74 + .26 * skin(o, seed + 1)), t * .96); paint(o, smooth(y + 2.8, y + .8, o.gy) * smooth(y - .6, y + .6, o.gy) * m, (52, 45, 40), .5); return m
def flower(o, x, y, r):
    """the flower he wears, cut into the stone, old white paint in it"""
    for k in range(5): a = -math.pi / 2 + k * TAU / 5; q = o.mask(ov(x + math.cos(a) * r * .62, y + math.sin(a) * r * .62, r * .5, r * .4, a), .1); shadow(o, q, .4, .8, .6, .5); paint(o, np.clip(cv2.GaussianBlur(q, (0, 0), .5 * S) * 1.6, 0, 1), LINE, .8); o.over(np.array((238, 232, 214.)) * (.86 + .14 * skin(o, 31 + k)), q)
    paint(o, o.mask(ov(x, y, r * .27, r * .27)), (222, 168, 66))
@part('friend', -5, -6, 110, 46)
def _(o): slab(o, 100, 30, 831, cuts=[(o.groove('M22 9 L19 16 L23 23', 1.4, .4), 3.), (o.groove('M84 29 L80 22', 1.3, .3), 2.6)], chips=[(-.6, 25, 3), (100, 5, 3)], top=6.4, worn=2.); flower(o, 50, 19.6, 7.6); hang(o, [(4, 28), (12, 29), (20, 28.6)], 833, .42, .7, 1.)
@part('spot', -20, -30, 40, 60)
def _(o):
    m = o.mask(ov(0, 0, 15.6, 25), .5, [(12, 17, 3)]); carve(o, m, dome(o, m, 8, 8, 1.), (164, 156, 138), 841, planes=.3, line=1.5, grain=1., edge=3., soft=.7, **WARM)
    q = np.hypot(o.gx / 10.6, o.gy / 18.4) + o.noise(5, 843) * .02; b = smooth(1.03, .97, q); c = lerp(np.array((70, 62, 54.)), np.array((214, 203, 176.)), smooth(-.9, 1., (o.gy / 18 + o.gx / 14) * .8)[..., None]) * (.86 + .14 * skin(o, 845)); o.over(c, b); paint(o, smooth(.06, .0, np.abs(q - 1.)), LINE, .85)
    for r, a in ((.72, .5), (.45, .62)): paint(o, smooth(.055, .0, np.abs(q - r)), (56, 48, 42), a)
    paint(o, smooth(.24, .14, q), (44, 38, 34), .9)
@part('spotNear', -20, -30, 40, 60)
def _(o): q = np.hypot(o.gx / 10.6, o.gy / 18.4); paint(o, smooth(1.0, .8, q) * smooth(.12, .26, q), (255, 226, 150), .62); paint(o, smooth(.09, .0, np.abs(q - 1.38)), (255, 226, 150), .8)
FACEC = (140, 134, 119)
@part('face', -40, -10, 80, 64)
def _(o):
    m = o.mask('M-30.6 -1 L30.6 -1 C32 8 31.6 16 30.4 23 C27 38 14 45.4 0 45.6 C-14 45.4 -27 38 -30.4 23 C-31.6 16 -32 8 -30.6 -1 Z', .35, [(-31, 15, 3)]); carve(o, m, dome(o, m, 9, 15, 1.2), FACEC, 851, planes=.6, line=1.4, grain=1.15, edge=2.8, soft=.8, cuts=[(o.groove('M29 26 L22 28 L21 34', 1.3, .5), 3.)], **WARM)
    # (its brow: the step he treads on, a light slab over both eyes)
    b = o.mask('M-33 -4 L33 -4 C34.6 -2 34.4 3 32.8 5.4 C22 8 12 7 5 5.2 L-5 5.2 C-12 7 -22 8 -32.8 5.4 C-34.4 3 -34.6 -2 -33 -4 Z', .25); shadow(o, b, 0, 2.6, 1.8, .6); carve(o, b, dome(o, b, 4, 5, .8), STEP, 853, planes=.2, line=1.3, grain=.9, edge=2., soft=.6, **WARM); t = b * smooth(1.6, .4, o.gy + o.noise(8, 855) * .5); o.over(np.array((232, 224, 200.)) * (.76 + .24 * skin(o, 857)), t)
    bit(o, 'M-2.6 14 C-1 12.6 1 12.6 2.6 14 C3.4 19 6.4 21.6 6.4 24.6 C5 27.6 -5 27.6 -6.4 24.6 C-6.4 21.6 -3.4 19 -2.6 14 Z', FACE2, 5, 5, t=1.06)
@part('faceLid', -14, -12, 28, 24)
def _(o): bit(o, 'M-10 .6 C-9 -8.4 9 -8.4 10 .6 C6.4 7 -6.4 7 -10 .6 Z', FACE2, 5, 7, t=1.06); paint(o, o.groove('M-10.2 .6 Q0 8.8 10.2 .6', 2.6, .08), LINE)
part('faceEye', -16, -16, 32, 32)(lambda o: eyeball(o, 0, 0, 8.6, 8.2, 2.5)); part('pupil', -8, -8, 16, 16)(lambda o: (paint(o, smooth(1.12, .9, np.hypot(o.gx, o.gy) / 6), (24, 19, 18)), paint(o, smooth(1.2, .6, np.hypot(o.gx + 2, o.gy + 2.4) / 1.7), (240, 232, 208), .9)))
part('faceCheeks', -30, -8, 60, 18)(lambda o: [bit(o, ov(20 * d, 0, 6., 4.6), (172, 134, 112)) for d in (-1, 1)])
part('faceMouth', -12, -5, 24, 10)(lambda o: paint(o, o.groove('M-8.6 -.4 Q0 1.6 8.6 -.4', 2.6, .1), LINE))
part('faceOpen', -12, -10, 24, 20)(lambda o: (paint(o, o.mask(ov(0, 0, 8, 6)), LINE), paint(o, o.mask(ov(0, 2.6, 5, 2.4)), (170, 90, 78), .95)))
part('faceBlow', -9, -8, 18, 16)(lambda o: (bit(o, ov(0, 0, 5.6, 4.6), FACE2, 3, 3, t=1.04), paint(o, o.mask(ov(0, 0, 3.4, 2.7)), LINE)))
@part('faceMoss', -20, -5, 40, 34)
def _(o):
    """a beard of moss, (0, 0) the middle of where it hangs from"""
    r = np.random.default_rng(861)
    for k, (x, L, w) in enumerate(((-12, 9, 5.6), (12, 10, 5.6), (-7, 15, 6.4), (8, 16, 6.4), (0, 21, 7.4), (-3.4, 18, 5.4), (4, 14, 5.4))):
        m = o.mask(f'M{x - w * .5} -2.4 C{x - w * .62} {L * .4} {x - w * .3} {L * .8} {x + r.uniform(-1, 1):.2f} {L} C{x + w * .36} {L * .78} {x + w * .62} {L * .4} {x + w * .5} -2.4 Z', .3); paint(o, np.clip(cv2.GaussianBlur(m, (0, 0), .6 * S) * 1.7, 0, 1), (34, 40, 20), .92); o.over(np.array((112, 130, 54.)) * (1.12 - .034 * o.gy + .12 * np.clip(o.noise(1.8, 863 + k), -1, 1) + .05 * (k % 3 - 1))[..., None], m); paint(o, o.groove(f'M{x - w * .12} 0 L{x - w * .06} {L * .7}', 1., .2), (74, 92, 36), .7)
@part('lift', -5, -5, 110, 36)
def _(o): slab(o, 100, 24, 871, OLD, cuts=[(o.groove(f'M{x} 10 L{x} 22', 1.6, .1), 2.4) for x in (20, 80)], top=5., worn=1.2); [(paint(o, o.mask(ov(x, 15, 4, 4)), LINE), o.over(np.array((186, 176, 152.)) * np.ones_like(o.rgb), o.mask(ov(x, 15.4, 2.4, 2.4)))) for x in (10, 90)]
@part('sill', -5, -5, 85, 36)
def _(o): slab(o, 75, 24, 873, OLD, cuts=[(o.groove(f'M{x} 10 L{x} 22', 1.6, .1), 2.4) for x in (18, 57)], top=5., worn=1.2); [(paint(o, o.mask(ov(x, 15, 4, 4)), LINE), o.over(np.array((186, 176, 152.)) * np.ones_like(o.rgb), o.mask(ov(x, 15.4, 2.4, 2.4)))) for x in (10, 65)]
@part('rope', -8, 0, 16, 40)
def _(o):
    """a plaited vine, 40 of it, over and over"""
    u = o.gy / 40 * TAU
    for k in (0, 1, 2):
        a = u * 2 + k * TAU / 3; x = np.cos(a) * 2.3; d = np.abs(o.gx - x); z = np.sin(a); a2 = smooth(2.5, 2., d); paint(o, a2 * (z > -.5), (30, 28, 20)); o.over(np.array((126, 122, 70.)) * (.78 + .26 * z)[..., None] * (1 - .16 * smooth(0, 2, o.gx - x))[..., None], smooth(1.9, 1.4, d) * (z > -.5))
@part('crack', -5, -5, 98, 36)
def _(o):
    m = slab(o, 88, 24, 881, (146, 136, 118), cuts=[(o.groove(d, w, .5), 5.) for d, w in (('M20 1 L30 11 L25 23', 2.2), ('M52 1 L46 9 L57 15 L53 23', 2.2), ('M46 9 L30 11', 1.8), ('M70 1 L66 9 L72 16', 1.8), ('M66 9 L57 15', 1.4))], chips=[(24, 24, 4), (54, 24, 4.4), (88, 20, 3.6), (52, -.4, 2.6)], top=4.6)
    for d, w in (('M20 1 L30 11 L25 23', 2.4), ('M52 1 L46 9 L57 15 L53 23', 2.4), ('M46 9 L30 11', 1.8), ('M70 1 L66 9 L72 16', 1.8), ('M66 9 L57 15', 1.4)): paint(o, o.groove(d, w, .5) * m, LINE, .95)
@part('shutter', -5, -136, 50, 142)
def _(o):
    for k in range(5): y = -130 + k * 26; m = o.mask(f'M1 {y + .6} L39 {y + .6} C40.4 {y + 6} 40.4 {y + 20} 39 {y + 25.4} L1 {y + 25.4} C-.4 {y + 20} -.4 {y + 6} 1 {y + .6} Z', .3, [(40, y + 20, 3)] if k == 2 else []); carve(o, m, dome(o, m, 5, 7, 1.), tuple(v * (.94, 1.02, .97, 1.04, .98)[k] for v in DARKS), 891 + k, planes=.5, line=1.1, grain=1.1, edge=2.4, soft=.7, **WARM)
    hang(o, [(6, -4), (14, -2), (24, -3)], 897, .42, .6, 1.)
if __name__ == '__main__': F.run()
