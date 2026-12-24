"""7-3's TERRACE END (ENG-W6MUD, 12-24), carved with ART-W6's own maker of old court wall (../w7-court/court.py `courses`, ../w7-paint/sculpt.py; both on t-art-w6): PARTS=<dir> python3 terrace.py
(0, 0) the upper left of the solid part, px of the game. `terrace` 210 x 884, to the level's foot: the last ground before the channel, one old wall from under its grass down into the water, its side sharp: here the ground ends.
What stands under the water's line is wet: darker, greener."""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + '/../w7-paint', H + '/../w7-court']
import court as C
from court import *
C.F.FN.clear(); part = C.F.part; W, D, LINE_Y = 210, 884, 520
@part('terrace', -26, -10, W + 34, D + 20)
def _(o):
    # (the joint with the dip's earth on its left, from the dip's floor down: dark, so nothing behind shows through)
    paint(o, smooth(-22, -10, o.gx) * smooth(252, 262, o.gy) * (o.gx < 6), (31, 27, 25))
    def split(i, r):
        return [[r.uniform(84, 104)], [r.uniform(56, 72), r.uniform(132, 150)], [r.uniform(118, 138)], []][i % 4] if i % 4 != 3 else [r.uniform(70, 86)]
    courses(o, 0, 0, W, D, 53, split, tall=(66, 86))
    for a, b, y in ((2, 74, 1), (126, 208, 1), (20, 82, 236), (132, 206, 372)): hang(o, [(a + (b - a) * u, y) for u in np.linspace(0, 1, 5)], 1193 + a + y, .6, .9, 4.)
    # the wet foot, with the water's green in it and its line of slime
    wet = smooth(LINE_Y - 34, LINE_Y + 16, o.gy + o.noise(14, 5) * 5) * o.a; o.rgb = o.rgb * (1 - wet[..., None] * (.42, .30, .36))
    hang(o, [(3 + 204 * u, LINE_Y - 12 + 3 * math.sin(u * 9)) for u in np.linspace(0, 1, 14)], 1291, .5, .8, 1.)
if __name__ == '__main__': C.F.run()
