"""6-3's heron: what he stands on in clear water (ART-W6, 12-23): the top of a sunken root that comes up out of the deep and is lost in it below; and his feet round it. python3 heronroot.py <out dir>
In the px of `heron-body` (neighboursAtlasData.ts): his neck begins at (14, 14), the water lies at 106. -> heron-root.png (a frame of its own, 120 x 180, its left upper corner at (-5, 158)), heron-legs.png (104 x 200)."""
from roots import *
LEG, LEGD = (206, 176, 108), (160, 136, 86)
def root(o):
    B, C = (140, 122, 92), (92, 84, 66)
    limb(o, curve('M64 196 C70 230 66 290 72 344'), lambda t: 11 - 2 * t, C, 5, 2); limb(o, curve('M40 200 C34 236 44 290 40 344'), lambda t: 10 - 2 * t, C, 7, 2)
    # (a knee: up out of the deep, over, and down again; his toes round the top of it)
    limb(o, curve('M8 344 C14 262 20 187 53 186 C88 185 96 262 104 344', 60), lambda t: 16 + 6.5 * math.sin(math.pi * t) ** 2 + math.sin(t * 23), B, 11, 3); hang(o, [(28, 184), (38, 178), (50, 175.4), (62, 175.6), (76, 182)], 51, .45, .8, 1.2)
    # (the deep takes it: greener and thinner the further down)
    d = smooth(205, 330, o.gy); o.rgb = lerp(o.rgb, np.array((92, 142, 112), np.float32), (d * .75)[..., None]); o.a = o.a * (1 - smooth(222, 336, o.gy))
def legs(o):
    P = lambda x, y: ((x - 70) * .66, (y - 128) * .66)
    for dx, c, sd in ((17, LEGD, 3), (0, LEG, 5)):
        q = [P(151 + dx, 250), P(160 + dx, 305), P(150 + dx, 352), P(147 + dx, 386)]; way = curve(f'M{q[0][0]} {q[0][1]} L{q[1][0]} {q[1][1]}') + curve(f'M{q[1][0]} {q[1][1] + .6} Q{q[2][0]} {q[2][1]} {q[3][0]} {q[3][1]}'); x, y = q[3]; K = dict(planes=0, line=.8, grain=.25, dark=(74, 58, 38), edge=1., soft=.4)
        # (the toes: three long ones over the root's top to the front, one behind; a claw on each)
        for tx, ty, w in ((-17, 2.6, 2.7), (-13.5, 6.2, 2.8), (-6, 8.6, 2.8), (9, 3.4, 2.5)): e = stroke(o, curve(f'M{x} {y - .8} Q{x + tx * .55} {y - 3.2 + ty * .3} {x + tx} {y + ty}'), w * 1.25); carve(o, e, dome(o, e, 1.6, 1.4, .3), c, sd, **K); paint(o, stroke(o, curve(f'M{x + tx * .97} {y + ty - .3} L{x + tx * 1.13} {y + ty + 2.2}'), 1.3), (52, 44, 38))
        limb(o, way, lambda t: 3.6 + 1.6 * math.exp(-((t - .38) / .07) ** 2) + .9 * smooth(.93, 1., t), c, sd, 1, line=.8, dark=(82, 64, 42)); [paint(o, o.groove(f'M{x + (q[2][0] - x) * z - 1.4} {y + (q[2][1] - y) * z} l2.8 .7', .6, .1), (110, 88, 56), .7) for z in (.12, .3, .48, .66, .84)]
if __name__ == '__main__': D = sys.argv[1]; o = Sheet(-5, 158, 120, 180, 7); root(o); o.save(D + '/heron-root.png'); o = Sheet(0, 0, 104, 200, 7); legs(o); o.save(D + '/heron-legs.png')
