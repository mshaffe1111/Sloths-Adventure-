"""THE WALLS HIS CHAIRS COME OUT OF, 7-3 (ENG-W6MUD, 12-24; the lead: "old stones of uneven size, a few sunk or broken, moss in the joints, as the terrace beside them"). PARTS=<dir> python3 chairwall.py
`stones` 250 x 960: as high as the ten's; a lower wall is its lower part. Its first and last joints lie level, so it goes on under itself.   `crown` its broken top, 250 x 34.
A shade calmer than the chairs, and no stone in it looks like a seat."""
import sys, os
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H + '/../w7-paint', H + '/../w7-court']
import court as C
from court import *
C.F.FN.clear(); part = C.F.part
def cool(o):
    """the stone under 7-3's hour, a cool wet morning: its brown gone, its moss left as it is (SCOUT-W6, 12-24)"""
    l = (o.rgb @ np.array((.3, .59, .11), np.float32))[..., None]; moss = smooth(10, 26, o.rgb[..., 1] - (o.rgb[..., 0] + o.rgb[..., 2]) / 2)[..., None]; o.rgb = lerp(lerp(o.rgb, l * np.array((.95, 1.02, 1.02), np.float32), .62), o.rgb, moss)
W, D = 250, 960
@part('stones', -5, -5, W + 10, D + 10)
def _(o):
    r = np.random.default_rng(83); tall = [78, 60, 92, 70, 84, 58, 88, 74, 64, 90, 72, 66, 64]; ys = np.r_[0, np.cumsum(tall)] * D / sum(tall); paint(o, o.mask(f'M1 0 L{W - 1} 0 L{W - 1} {D} L1 {D} Z'), (31, 27, 26))
    sp = [(.36, .70), (.24, .55, .80), (.46,), (.30, .62), (.20, .52, .77), (.41, .73), (.58,), (.28, .60, .82), (.38, .66), (.50,), (.22, .57), (.34, .72), (.47, .78)]; sunk = {(1, 1), (4, 2), (8, 0), (10, 1)}; broken = {(3, 1), (7, 1)}
    for i, (a, b) in enumerate(zip(ys, ys[1:])):
        xs = [0, *[W * q + r.uniform(-5, 5) for q in sp[i]], W]
        for k, (p, q) in enumerate(zip(xs, xs[1:])):
            if (i, k) in sunk: n = 4.; block(o, p + n, a + n, q - p - 2 * n, b - a - 2 * n, 6100 + i * 9 + k, .70, False)
            elif (i, k) in broken:
                m = q - (q - p) * .36; block(o, p, a, m - p, b - a, 6100 + i * 9 + k, .98, False); block(o, m + 1, a + (b - a) * .46, q - m - 1, (b - a) * .54, 6200 + i * 9 + k, .84, False, 5.)
            else: block(o, p, a, q - p, b - a, 6100 + i * 9 + k, (1., .95, 1.03)[(i + k) % 3], (i, k) in ((2, 0), (5, 2), (9, 1)))
        if i % 2 == 1 or i == 6: s = (.08, .55, .30, .64)[i % 4] * W; w = r.uniform(44, 84); hang(o, [(s + w * u, a + 1) for u in np.linspace(0, 1, 5)], 6300 + i, r.uniform(.45, .62), r.uniform(.7, 1.2), 2.)
    cool(o)
@part('crown', -5, -34, W + 10, 40)
def _(o):
    for k, (x, w, h, t) in enumerate(((2, 58, 27, .97), (62, 40, 13, .9), (150, 66, 21, 1.))): block(o, x, -h, w, h + 5, 6400 + k, t, False, 5.)
    hang(o, [(64, -13), (82, -14), (100, -13)], 6411, .5, .8, 3.); hang(o, [(152, -21), (180, -22)], 6413, .5, .8, 3.); hang(o, [(108, 1), (128, 0), (146, 1)], 6415, .5, .8, 3.); cool(o)
if __name__ == '__main__': C.F.run()
