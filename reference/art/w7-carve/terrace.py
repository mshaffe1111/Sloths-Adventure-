"""7-3's TERRACE END (ENG-W6MUD, 12-24), carved with ART-W6's own maker of old court wall (../w7-court/court.py `courses`, ../w7-paint/sculpt.py; both on t-art-w6): PARTS=<dir> python3 terrace.py
(0, 0) the upper left of the solid part, px of the game. `terrace` 210 x 884, to the level's foot: the last ground before the channel, one old wall from under its grass down into the water, its side sharp: here the ground ends.
What stands under the water's line is wet: darker, greener."""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + '/../w7-paint', H + '/../w7-court']
import court as C
from court import *
C.F.FN.clear(); part = C.F.part
def cool(o):
    """the stone under 7-3's hour, a cool wet morning: its brown gone, its moss left as it is (SCOUT-W6, 12-24)"""
    l = (o.rgb @ np.array((.3, .59, .11), np.float32))[..., None]; moss = smooth(10, 26, o.rgb[..., 1] - (o.rgb[..., 0] + o.rgb[..., 2]) / 2)[..., None]; o.rgb = lerp(lerp(o.rgb, l * np.array((.95, 1.02, 1.02), np.float32), .62), o.rgb, moss)
W, D, LINE_Y = 210, 884, 520
@part('terrace', -26, -10, W + 34, D + 20)
def _(o):
    # (the joint with the dip's earth on its left, from the dip's floor down: dark, so nothing behind shows through)
    paint(o, smooth(-22, -10, o.gx) * smooth(252, 262, o.gy) * (o.gx < 6), (31, 27, 25))
    r = np.random.default_rng(53); ys = [0]
    while D - ys[-1] > 120: ys.append(ys[-1] + r.uniform(62, 88))
    ys.append(D); paint(o, o.mask(f'M2 3 L{W - 2} 3 L{W - 2} {D - 2} L2 {D - 2} Z'), (33, 29, 27)); sp = [(.46,), (.31, .68), (.60,), (.36,), (.27, .62), (.52,), (.40, .74)]
    for i, (a, b) in enumerate(zip(ys, ys[1:])):
        # (from the dip's floor down its first stones reach over the joint, one more, one less, so that old and new are one wall)
        xs = [-(18, 7, 21, 11)[i % 4] if a > 246 else 0, *[W * q + r.uniform(-6, 6) for q in sp[i % 7]], W]
        for k, (p, q) in enumerate(zip(xs, xs[1:])): block(o, p, a, q - p, b - a, 5300 + i * 9 + k, 1., (i, k) in ((1, 1), (4, 0), (8, 1)))
    for a, b, y in ((2, 74, 1), (126, 208, 1), (20, 82, 236), (132, 206, 372)): hang(o, [(a + (b - a) * u, y) for u in np.linspace(0, 1, 5)], 1193 + a + y, .6, .9, 4.)
    cool(o)
    # the wet foot, with the water's green in it and its line of slime
    wet = smooth(LINE_Y - 34, LINE_Y + 16, o.gy + o.noise(14, 5) * 5) * o.a; o.rgb = o.rgb * (1 - wet[..., None] * (.42, .30, .36))
    hang(o, [(3 + 204 * u, LINE_Y - 12 + 3 * math.sin(u * 9)) for u in np.linspace(0, 1, 14)], 1291, .5, .8, 1.)
if __name__ == '__main__': C.F.run()
