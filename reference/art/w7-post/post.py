"""7-2's STONE BIRDS SIT ON SOMETHING (ART-W6, 12-24; the lead's sweep: "a small stone hangs on nothing"): the old posts that carry their sills over the garden. PARTS=<dir> python3 post.py && python3 ../w7-paint/atlas.py <dir> post
`post0`, `post1`, `post2` 64 x 330, (0, 0) the middle of its top, under the sill: a head of stone, then drum on drum, each broken in its own way; it stands behind the way under the sills, so it is paler and softer than what he stands on, in the garden's own air. `foot` 92 x 40, (0, 0) its middle on the ground: the drum it
stands in, fallen crumbs and moss round it."""
import sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../w7-hold'))
from hold import *
F.FN.clear(); part = F.part
def far(o, k=.8): o.rgb = lerp(o.rgb * k, np.array((132, 132, 100.)), .42)
def stone(o, d, seed, t, cuts=()): return block(o, d, seed, t, 7, 11, cuts, .5, 1.25, (), planes=.8, fall=0, grain=1.4)
for k in range(3):
    @part(f'post{k}', -36, -4, 72, 338)
    def _(o, k=k):
        r = np.random.default_rng(1500 + k); y = 24.; stone(o, rr(-31, -2, 31, 13, 4), 1500 + k, 1.); stone(o, rr(-25, 12, 25, 26, 4), 1503 + k, .86)
        i = 0
        while y < 334:
            h = r.uniform(38, 62); w = 19.5 + r.uniform(-1.6, 1.6); s = r.uniform(-2.2, 2.2); b = r.random()
            d = rr(s - w, y, s + w, y + h, 5) if b < .55 else f'M{s - w + 3} {y} L{s + w - 3} {y} L{s + w} {y + 4} L{s + w} {y + h * .42} L{s + w - 6} {y + h * .5} L{s + w - 5} {y + h * .68} L{s + w} {y + h * .74} L{s + w} {y + h - 4} L{s + w - 3} {y + h} L{s - w + 3} {y + h} L{s - w} {y + h - 4} L{s - w} {y + 4} Z' if b < .8 else f'M{s - w + 3} {y} L{s + w - 3} {y} L{s + w} {y + 4} L{s + w} {y + h - 4} L{s + w - 3} {y + h} L{s - w + 3} {y + h} L{s - w} {y + h - 4} L{s - w} {y + h * .7} L{s - w + 5} {y + h * .6} L{s - w + 4} {y + h * .4} L{s - w} {y + h * .34} L{s - w} {y + 4} Z'
            stone(o, d, 1510 + k * 20 + i, r.uniform(.84, 1.06)); y += h; i += 1
        far(o); hang(o, [(-30, 0), (-20, 0), (-8, 1)] if k != 1 else [(8, 0), (20, 0), (30, 1)], 1571 + k, .5, 1.2, 1.); hang(o, [(-16, 118 + 40 * k), (-4, 120 + 40 * k), (10, 118 + 40 * k)], 1575 + k, .45, .9, 1.)
@part('foot', -50, -30, 100, 40)
def _(o):
    stone(o, rr(-34, -20, 34, 4, 5), 1581, .96); stone(o, 'M-47 -5 C-44 -10 -36 -10 -33 -5 C-32 0 -34 4 -40 4 C-46 4 -49 0 -47 -5 Z', 1583, .9); stone(o, 'M33 -7 C38 -11 45 -9 46 -3 C46 2 42 4 38 4 C33 4 31 -2 33 -7 Z', 1585, .82); far(o); hang(o, [(-33, -20), (-20, -20), (-6, -20)], 1587, .5, 1., 1.); hang(o, [(12, -19), (24, -20), (34, -19)], 1589, .42, .8, 1.)
if __name__ == '__main__': F.run()
