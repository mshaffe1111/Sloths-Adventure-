"""9-10, WHAT HE HIDES BEHIND (ART-W6, 12-30; the lead: a stack of his own hoard, not even gray tiles), $0, nothing generated, with 9-9's brushes (../w9-hoard/things.py): eleven flat things, each by itself, each exactly 18 high
(-9 to 9), its middle at 0, 0, flat above and below so that any lies on any; the light from the left, off the lava.   python3 stack.py <out>   -> dr-*.png (three dots a px), at.json, _stack.png"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../w9-hoard')); from things import *
WARM = col(255, 190, 120)
def grain(s, seed=3): return .9 * np.sin(s.y * 1.9 + 1.4 * np.sin(s.x * .08 + seed) + seed) + .5 * s.noise(.6, 60 + seed, 6)
def new(): return P(124, 34, 56, 17)
def light(s, d, k=.34):
    """warm from the left, and dark toward the right"""
    ins = np.clip(s.a * 4 - 3, 0, 1); s.lay(WARM, np.clip((-s.x - 14) / 34, 0, 1) ** 1.6 * k * ins); s.lay(col(24, 16, 30), np.clip((s.x - 2) / 46, 0, 1) * .34 * ins); return s
def flat(x0, x1, r=2., up=-7.2, low=7.2): return lambda s: s.box(x0, up, x1, low, r)
def book(x0, x1, c, seed, gilt=True):
    """a book that lies there, its back to us: the two covers a little over the back, bands of gold"""
    s = new(); b = s.fill(s.box(x0 + 2, -5.6, x1 - 2, 5.6, 2), c * .92, bevel=4.4, ink=1.8); 
    for a, e in ((-7.2, -4.4), (4.4, 7.2)): s.fill(s.box(x0, a, x1, e, 1.2), c * 1.06, bevel=1.4, ink=1.8)
    for x in np.linspace(x0 + 12, x1 - 12, 4): s.fill(s.box(x - 1.7, -5., x + 1.7, 5., .8), c * 1.1, bevel=1.2, ink=.9); gilt and s.lay(col(226, 186, 96), np.clip(1 - np.abs(np.abs(s.x - x) - 3.3) * 1.4, 0, 1) * (np.abs(s.y) < 4) * .9)
    return light(s, s.box(x0, -7.2, x1, 7.2, 1.5))
def pages(x0, x1, c):
    """another, its pages to us"""
    s = new(); p = s.fill(s.box(x0 + 2, -5., x1 - 5, 5., 1), col(224, 204, 168), bevel=1.4, ink=1.6); r = np.random.default_rng(4); [s.stroke([(x0 + 3, y + r.uniform(-.3, .3)), (x1 - 6, y + r.uniform(-.3, .3))], .5, col(150, 122, 94), .7, p) for y in np.arange(-4, 4.4, 1.35)]
    for a, e in ((-7.2, -4.4), (4.4, 7.2)): s.fill(s.box(x0, a, x1, e, 1.2), c, bevel=1.4, ink=1.8)
    s.fill(s.box(x1 - 6, -7.2, x1 + 1, 7.2, 3), c * .94, bevel=2.6, ink=1.8); s.fill(s.poly([(x0 + 14, 5), (x0 + 19, 5), (x0 + 18.6, 8.8), (x0 + 16.4, 7.4), (x0 + 14, 9)]), col(206, 170, 92), bevel=1, ink=.9); return light(s, s.box(x0, -7.2, x1, 7.2, 1.5))
def plates():
    """three plates, one in the other, flat side down"""
    s = new()
    for y, w, c in ((4.6, 30, CREAM), (0, 33, col(170, 190, 196)), (-4.6, 36, CREAM * .98)): s.fill(s.poly([(-w, y - 2.6), (w, y - 2.6), (w - 1.6, y + .2), (w - 11, y + 2.6), (-w + 11, y + 2.6), (-w + 1.6, y + .2)]), c, bevel=1.6, ink=1.6); s.lay(col(74, 104, 140), np.clip(1.1 - np.abs(s.y - y + .8), 0, 1) * (np.abs(s.x) < w - 2) * .85)
    return light(s, s.box(-36, -7.2, 36, 7.2, 1))
def flagstone():
    s = new(); d = s.fill(s.poly([(-39, -6.4), (-30, -7.3), (20, -7.2), (41, -6.8), (42.4, 1), (40, 7), (8, 7.3), (-28, 7.1), (-40.6, 6), (-41, -1)]), col(116, 106, 112), bevel=3.4, tex=.09); [s.stroke(l, 1., a=.55, inside=d) for l in ([(-14, -8), (-11, -1), (-16, 4)], [(20, 8), (24, 1), (31, -2)])]; s.lay(col(176, 160, 142), np.clip(s.noise(1.4, 8) - .7, 0, 1) * np.clip((-2 - s.y) / 3, 0, 1) * np.clip(d, 0, 1) * .8); return light(s, d)
def lid_():
    """a flat box's lid: boards, iron at its corners"""
    s = new(); d = s.fill(s.box(-41, -7.2, 41, 7.2, 1.4), WOOD * 1.04, bevel=2.8, grain=grain(s, 2)); s.stroke([(-41, .6), (41, .2)], 1., a=.6, inside=d)
    for x0, x1 in ((-42, -30), (30, 42), (-6, 6)): s.fill(s.box(x0, -7.4, x1, 7.4, 1.2), IRON * .66, bevel=1.8, ink=1.2); [s.lay(col(206, 214, 220), s.disc((x0 + x1) / 2, y, 1.4) * 2) for y in (-4, 4)]
    return light(s, d)
def frame():
    """a picture frame that lies flat: gold, carved along its edge"""
    s = new(); G_ = col(196, 146, 66); d = s.fill(s.poly([(-42, -7.2), (44, -7.2), (44, -2), (40, 1.6), (42, 7.2), (-40, 7.2), (-38, 1.6), (-42, -2)]), G_, bevel=2.4); s.stroke([(-41, -2.6), (43, -2.6)], 1., a=.6, inside=d); s.stroke([(-38, 2.6), (40, 2.6)], 1., a=.6, inside=d); [s.fill(s.disc(x, 0, 2.3), G_ * 1.14, bevel=1.4, ink=.9) for x in np.arange(-33, 40, 8.2)]; return light(s, d)
def blanket():
    """a blanket of many bits, folded in three; he has more than one"""
    s = new(); d = s.fill(s.poly([(-37, -6.6), (-30, -7.5), (30, -7.2), (36, -6), (38, -1), (36, 6.4), (28, 7.5), (-30, 7.3), (-38, 5.6), (-39.4, 0)], 0), col(92, 120, 126), bevel=3.6, tex=.04); r = np.random.default_rng(6); inn = np.clip(d * 2, 0, 1)
    for i in range(7): c = [col(150, 104, 78), col(190, 162, 112), col(110, 92, 126), col(120, 136, 96)][int(r.integers(4))]; x0 = -40 + i * 11.6; b = np.minimum(s.x - x0, x0 + 11.6 - s.x); s.lay(c, np.clip(b * 2, 0, 1) * inn * .8 * (np.abs(s.y) < 7)); s.lay(CREAM, np.clip(.7 - np.abs(b - 1.2), 0, 1) * (np.sin(s.y * 3) > 0) * inn * .6)
    for y in (-2.4, 2.4): s.stroke([(-38, y), (-10, y + .6), (20, y - .4), (34, y)], 1.7, a=.85, inside=d); s.lay(col(255, 236, 206), np.clip(1 - np.abs(s.y - y - 1.6), 0, 1) * inn * .3)
    return light(s, d)
def drawer():
    """a drawer: a wooden front, a round knob"""
    s = new(); d = s.fill(s.box(-38, -7.2, 38, 7.2, 1.6), WOOD * .84, bevel=2.6, grain=grain(s, 9)); s.fill(s.box(-33, -4.2, 33, 4.2, 1.2), WOOD * 1.08, bevel=1.6, ink=1.2, grain=grain(s, 5)); s.fill(s.disc(0, 0, 3.6), col(204, 164, 88), bevel=2, ink=1.6); s.lay(col(255, 240, 206), s.disc(-1.2, -1.2, 1.1) * 2); return light(s, d)
def pan():
    """a flat pan upside down, its handle out to the right"""
    s = new(); s.fill(s.poly([(32, -3.4), (58, -2.6), (63, -1), (63, 2), (58, 3.2), (32, 3.4)]), IRON * .6, bevel=2, ink=1.8); s.lay(INK, s.disc(58.5, .3, 1.3) * 2); d = s.fill(s.poly([(-34, -7.2), (30, -7.2), (36, 4), (38, 7.2), (-42, 7.2), (-40, 4)]), IRON * .74, bevel=3.); s.stroke([(-40, 4), (37, 4)], 1., a=.6, inside=d); s.rust(d, .45, 21); [s.lay(col(206, 214, 220), s.disc(x, 0, 1.4) * 2) for x in (27, 31)]; return light(s, d)
def cushion():
    """a cushion somebody has sat flat, a tassel at its right"""
    s = new(); s.stroke([(38, 5), (43, 6), (46, 3)], 1.8, col(206, 170, 92)); s.fill(s.poly([(44, 0), (48, 0), (49.6, 8.4), (43, 8.4)]), col(206, 170, 92), bevel=1.4, ink=1.3); d = s.fill(s.poly([(-40, -5.4), (-34, -7.4), (32, -7.3), (39, -5.4), (40.4, 0), (39, 5.6), (32, 7.4), (-34, 7.4), (-40, 5.4), (-41.4, 0)]), col(136, 84, 112), bevel=5., tex=.05); s.stroke([(-41, 0), (0, .8), (40, 0)], 1.1, a=.55, inside=d); s.stroke([(-41, -1.4), (0, -.6), (40, -1.4)], .7, col(206, 170, 92), .8, d); return light(s, d)
def crate():
    """a flat box tied round twice with a cord; it sticks out to the right"""
    s = new(); d = s.fill(s.box(-33, -7.2, 50, 7.2, 1.2), WOOD * .72, bevel=2.6, grain=grain(s, 13)); s.stroke([(-33, -1.8), (50, -1.6)], .9, a=.6, inside=d); s.stroke([(-33, 3), (50, 3.2)], .9, a=.6, inside=d)
    for x in (-18, 33): s.fill(s.box(x - 2.4, -8, x + 2.4, 8, 1.2), col(206, 170, 112), bevel=1.6, ink=1.3); [s.stroke([(x - 2, y), (x + 2, y - 1.6)], .7, col(130, 92, 56), .8) for y in np.arange(-5, 7, 2.6)]
    return light(s, d)
THINGS = [('brown', lambda: book(-37, 37, col(128, 88, 62), 1)), ('plates', plates), ('box', lid_), ('blue', lambda: pages(-36, 33, col(64, 84, 116))), ('flag', flagstone), ('frame', frame), ('blanket', blanket), ('drawer', drawer), ('pan', pan), ('cushion', cushion), ('green', lambda: book(-34, 42, col(72, 98, 74), 2)), ('crate', crate)]
if __name__ == '__main__':
    os.makedirs(out, exist_ok=True); I = {n: f().out(n) for n, f in THINGS}; json.dump(A, open(out + '/at.json', 'w')); Z = Image.new('RGB', (1500, 1180), (60, 44, 58)); y = 30
    for k in range(18): n = THINGS[(k * 7) % 12][0]; ax, ay = A[n][:2]; Z.paste(I[n], (round(300 - ax * 3), round(1060 - k * 54 - ay * 3)), I[n])
    for k, (n, _) in enumerate(THINGS): Z.paste(I[n], (640 + k % 2 * 420, 40 + k // 2 * 130), I[n])
    Z.save(out + '/_stack.png')
