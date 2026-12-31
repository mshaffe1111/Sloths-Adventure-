"""9-9: what tells of HIM, each once in the whole level (the lead, 12-29), and what lies beyond his door (ART-W6), $0: his bed with the blanket he scorched, his cooled coals in a row by size, his drawing of the mountain with
one small somebody beside it; the house's outer side, and the morning.   python3 his.py <out of things.py>   -> ho-bed, -cooled, -drawing, -outer, -mount, added to at.json, _his.png"""
import sys; from things import *
def grain(s, seed=3): return .9 * np.sin(s.y * 1.5 + 1.4 * np.sin(s.x * .07 + seed) + seed) + .5 * s.noise(.7, 60 + seed, 6)
def bed():
    """190 long, 62 high (its foot's middle at 0): a heap of cushions, pressed in where he lies; over it a blanket of many bits, and at its right end, where his nose was, it is scorched"""
    s = P(220, 86, 110, 78)
    for q, c in (([(-96, -2), (-100, -24), (-84, -40), (-58, -38), (-50, -20), (-56, -2)], col(134, 84, 88)), ([(58, -2), (52, -22), (62, -36), (88, -36), (99, -20), (95, -2)], col(112, 88, 116)), ([(-60, -2), (-66, -26), (-30, -34), (30, -33), (66, -25), (62, -2)], col(128, 92, 76))): d = s.fill(s.poly(q, 1), c, bevel=7, tex=.05); s.stroke([(q[0][0] + 8, -8), (q[1][0] * .92, -20)], .9, a=.35, inside=d)
    top = [(-88, -44), (-70, -50), (-40, -42), (-8, -37), (26, -38), (54, -44), (76, -46), (88, -38)]; hem = [(92, -16), (80, -9), (66, -14), (50, -7), (34, -12), (16, -6), (-4, -11), (-22, -6), (-42, -12), (-60, -7), (-78, -13), (-92, -18)]
    d = s.fill(s.poly(top + hem, 1), col(84, 116, 124), bevel=6, tex=.05); inn = np.clip(d * 2 + .5, 0, 1); fold = s.y + 3 * np.sin(s.x * .06); r = np.random.default_rng(8)
    for i in range(12):
        for j in range(3):
            c = [col(150, 74, 62), col(92, 122, 128), col(186, 158, 110), col(112, 92, 124), col(120, 136, 96)][int(r.integers(5))]; x0, y0 = -92 + i * 15.6, -50 + j * 14.5; b = np.minimum(np.minimum(s.x - x0, x0 + 15.6 - s.x), np.minimum(fold - y0, y0 + 14.5 - fold)); s.lay(c * r.uniform(.86, 1.08), np.clip(b * 2 + .5, 0, 1) * inn * .74); s.lay(col(236, 222, 192), np.clip(.6 - np.abs(b - 1.3), 0, 1) * (np.sin((s.x + fold) * 2.4) > .1) * inn * .55)
    for x in (-66, -30, 8, 44): f = lambda q, o: [(x + o + q * 5 * math.sin((y + 44) / 32 * 2.6), y) for y in range(-44, -11, 2)]; s.stroke(f(1, 0), 1.3, a=.28, inside=d); s.stroke(f(1, 3), 2., col(255, 240, 214), .15, d)
    n = s.noise(2.2, 5) * 2.2 + s.noise(.8, 6)
    for x, y, a, b in ((70, -31, 13, 9), (84, -20, 8, 7), (52, -17, 6, 4.4), (44, -34, 3.4, 2.6)): h = s.disc(x, y, a, b) + n; s.lay(col(120, 66, 34), np.clip((h + 5) / 5, 0, 1) * inn * .8); s.lay(col(38, 24, 24), np.clip((h + 1.6) * .8, 0, 1) * inn * .95); s.lay(col(112, 74, 72), np.clip(h - 1.6, 0, 1) * inn)
    return s
def cooled():
    """a shelf of its own, 178 long (its middle, under the board, at 0); on it his coals, long cold, from the smallest to the largest"""
    s = P(200, 74, 100, 66); g = grain(s, 5)
    for x in (-62, 62): s.fill(s.poly([(x - 5, -26), (x + 5, -26), (x + 5, -20), (x, -2), (x - 5, -2)]), WOOD * .42, bevel=2.4, grain=g)
    s.fill(s.box(-89, -31, 89, -23, 1.6), WOOD * .52, bevel=2.6, grain=g); x = -84.; r = np.random.default_rng(3)
    for k, q in enumerate((3.6, 5., 6.6, 8.2, 10., 12., 14.4)):
        x += q + 1.6; p = [(x + q * r.uniform(.88, 1.04) * math.cos(t), -31 - q * .94 + q * r.uniform(.88, 1.04) * math.sin(t)) for t in np.linspace(0, 6.283, 11, endpoint=False)]; d = s.fill(s.poly(p), col(104, 98, 106), bevel=q * .4, tex=.10, ink=1.7); y = -31 - q * .94
        w = r.uniform(0, 6.3); [s.stroke([(x, y), (x + q * .5 * math.cos(w + v + .3), y + q * .5 * math.sin(w + v + .3)), (x + q * math.cos(w + v), y + q * math.sin(w + v))], .9, a=.6, inside=d) for v in (0, r.uniform(1.7, 2.4), r.uniform(3.6, 4.6))]; s.lay(col(214, 208, 204), np.clip(s.noise(1., 40 + k) - .5, 0, 1) * np.clip((y - q * .3 - s.y) / 3, 0, 1) * np.clip(d, 0, 1) * .7); x += q
    return s
def drawing():
    """96 by 74 (its middle at 0), a big sheet nailed to the wall, done in chalk by somebody with very large hands: the mountain, its smoke, the sun, and at its foot himself, waving, and nobody"""
    s = P(116, 96, 58, 48); d = s.fill(s.poly([(-47, -36), (0, -37.4), (46, -35), (48, 0), (46, 31), (38, 36.4), (-46, 36)]), col(232, 214, 178), bevel=2, ink=1.8, tex=.05); s.fill(s.poly([(46, 31), (38, 36.4), (37, 29)]), col(206, 184, 146), bevel=1, ink=1.2); chalk = np.clip(1.15 + .5 * s.noise(.45, 9), 0, 1); r = np.random.default_rng(2)
    def rub(pts, w, c, a=.9): l = s.line(pts, w); s.lay(c, np.clip(l * K / 2 + .5, 0, 1) * a * chalk * np.clip(d - 1, 0, 1))
    for i in range(26): u = i / 25; x = -30 + 50 * u; h = 40 * (1 - abs(u - .5) * 2) ** .8; rub([(x - 2 + r.uniform(-1, 1), 22), (x + 2, 22 - h + r.uniform(-2, 2))], 2.2, col(120, 78, 84), .7)
    rub([(-32, 23), (-16, -4), (-9, -17), (-1, -17), (8, -3), (22, 23)], 2.4, col(74, 46, 56)); [rub([(-7 + k * 2.4, -16), (-9 + k * 4, -4 + 3 * (k % 2))], 2., col(214, 84, 44)) for k in range(4)]
    rub([(-5, -20), (-9, -25), (-2, -28), (-7, -33)], 2.6, col(136, 126, 134)); rub([(34 + 6 * math.cos(t), -22 + 6 * math.sin(t)) for t in np.linspace(0, 12, 40)], 2., col(232, 162, 50)); [rub([(34 + 9 * math.cos(t), -22 + 9 * math.sin(t)), (34 + 12.6 * math.cos(t), -22 + 12.6 * math.sin(t))], 1.6, col(232, 162, 50)) for t in np.linspace(.3, 6.3, 8, endpoint=False)]
    rub([(-44, 24), (-10, 23), (20, 25), (45, 23)], 2., col(98, 128, 84)); R_ = col(176, 58, 44); rub([(30, 23), (30, 12), (35, 12), (35, 23)], 2.2, R_); rub([(32.5, 12), (32.5, 3)], 6., R_); rub([(32.5, 0), (32.6, -3)], 7., R_); rub([(29, 8), (24, 3)], 2., R_); rub([(36, 8), (41, 1), (42, -3)], 2., R_); [rub([(x, -4), (x, -4.6)], 1.3, INK) for x in (31, 34)]; rub([(30, -7), (28.6, -10)], 1.6, R_); rub([(35, -7), (36.6, -10)], 1.6, R_)
    [s.fill(s.disc(x, y, 1.8), IRON * .8, bevel=1, ink=1) for x, y in ((-43, -32), (42, -31.6), (-42, 32))]; return s
def outer():
    """the house from where nobody sees it: boards, 120 by 120, dark; they meet themselves both ways"""
    s = P(120, 120, 0, 0); t = 2 * math.pi / 120; c = np.zeros_like(s.c)
    for i in range(3): m = (s.x >= i * 40) & (s.x < i * 40 + 40); g = np.sin((s.x - i * 40) * .62 + 1.1 * np.sin(s.y * t + i * 2) + i); u = (s.x - i * 40) / 40; c = np.where(m[..., None], WOOD * (.30 + .03 * i) * (1.1 - .3 * u + .07 * g)[..., None], c)
    s.lay(c * np.array((.92, .84, 1.02)), np.ones_like(s.a)); [s.lay(INK * .7, np.clip(1.5 - np.abs((s.x - x + 60) % 120 - 60), 0, 1)) for x in (0, 40, 80)]; [s.lay(INK * .7, np.clip(1.4 - np.abs(s.y - y), 0, 1) * (np.floor(s.x / 40) == i)) for i, y in enumerate((30, 84, 56))]; [s.lay(IRON * .5, s.disc(x, y, 1.4) * 2) for x, y in ((8, 38), (32, 38), (48, 92), (72, 92), (88, 64), (112, 64))]; return s
def mount():
    """what stands before his door in the morning, 300 by 180 (its foot's middle at 0): the mountain far off, quiet, and hills"""
    s = P(320, 210, 160, 200); n = s.noise(5, 3)
    def hill(pts, c, light): d = s.poly(pts, 1) + .5 * n; gx = np.gradient(cv2.GaussianBlur(np.clip(d, -1, 16).astype(np.float32), (0, 0), 3 * K), axis=1) * K; s.lay(c, np.clip(d * 1.2 + .5, 0, 1)); s.lay(light, np.clip(d, 0, 1) * np.clip(-gx * 1.1, 0, .75))
    for k, (x, y, q) in enumerate(((6, -152, 8), (13, -164, 11), (24, -178, 14))): s.lay(col(250, 214, 196), np.clip(s.disc(x, y, q, q * .7) / 6, 0, 1) * .5)
    hill([(-150, 2), (-110, -40), (-62, -98), (-22, -140), (10, -141), (36, -108), (84, -52), (150, 2)], col(150, 104, 122), col(255, 196, 150))
    hill([(-158, 6), (-150, -26), (-90, -44), (-30, -24), (30, -34), (90, -18), (156, -30), (158, 6)], col(116, 82, 104), col(238, 160, 128)); return s
if __name__ == '__main__':
    A.update(json.load(open(out + '/at.json'))); L = [bed().out('bed'), cooled().out('cooled'), drawing().out('drawing'), outer().out('outer'), mount().out('mount')]
    for n in ('bed', 'cooled', 'drawing'): i = np.asarray(Image.open(f'{out}/ho-{n}.png')).astype(np.float32); i[..., :3] = (i[..., :3] * .8 + i[..., :3].mean(-1, keepdims=True) * .2) * np.array((.80, .74, .74) if n != 'cooled' else (1.08, 1.02, 1.04)); Image.fromarray(np.clip(i, 0, 255).round().astype(np.uint8)).save(f'{out}/ho-{n}.png')  # (they belong to the wall behind him)
    json.dump(A, open(out + '/at.json', 'w')); S = Image.new('RGB', (1500, 1000), (92, 62, 66)); x = y = m = 8
    for i in L:
        if x + i.width > 1490: x, y, m = 8, y + m + 14, 0
        S.paste(i, (x, y), i); x += i.width + 14; m = max(m, i.height)
    S.crop((0, 0, 1500, y + m + 8)).save(out + '/_his.png')
