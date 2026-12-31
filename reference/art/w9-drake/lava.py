"""9-10, THE LAVA HE LIVES BY (ART-W6, 12-30), $0, nothing generated: cut through from the side: brightest in a thin line at its top, a crust of plates over most of it with fire in the cracks, deeper down the lumps are larger and the
fire dies; and the shore: World 9's black rock, uneven, its edge baked dark and lit from the lava.   python3 lava.py <out>   -> dr-lava.png (480 by 420 px of the world, two dots a px; it meets itself left and right; its surface
at 14), dr-shore0.png, dr-shore1.png (their right side in the lava; three dots a px; the floor at 0), added to at.json, _lava.png"""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../w9-hoard')); from things import *
from scipy.spatial import cKDTree
W, H, D, TOP = 480, 420, 2, 14
def lava():
    h, w = H * D, W * D; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32) / D; yy -= TOP; r = np.random.default_rng(12); pts = []
    y = 5.
    while y < H + 40:
        k = 15 + 26 * min(1, max(0, y) / 260); n = max(6, round(W / (k * 2.5))); o = r.uniform(0, W / n)
        for i in range(n): pts.append((o + (i + r.uniform(-.34, .34)) * W / n, y + r.uniform(-.36, .36) * k, k))
        y += k * 1.24
    p = np.array(pts); q = np.concatenate([p + (s * W, 0, 0) for s in (-1, 0, 1)]); wob = lambda sd, a: (lambda n: a * n / n.std())(cv2.GaussianBlur(np.hstack([np.random.default_rng(sd).normal(0, 1, (h, w)).astype(np.float32)] * 3), (0, 0), 4.5 * D)[:, w:2 * w])
    X, Y_ = xx + wob(1, 2.1), yy + wob(2, 1.7); t = cKDTree(np.c_[q[:, 0] * .5, q[:, 1]]); d, i = t.query(np.stack([X * .5, Y_], -1).reshape(-1, 2), 2); d = d.reshape(h, w, 2); i = i.reshape(h, w, 2); gap = (d[..., 1] - d[..., 0]).astype(np.float32); own = i[..., 0]; deep = np.clip(yy / 330, 0, 1)
    e = np.random.default_rng(3).uniform(.84, 1.14, len(p)); tone = np.tile(e, 3)[own].astype(np.float32); hot = np.tile(np.random.default_rng(5).uniform(0, 1, len(p)), 3)[own]
    # a plate: black rock, its upper edge lit, its lower edge glowing from what is under it
    n = wob(7, 1.); wide = 1.3 + 9.4 * np.exp(-np.clip(yy, 0, H) / 62) + 1.1 * n * np.exp(-np.clip(yy, 0, H) / 120) + 2.6 * (hot > .80) * (1 - deep);
    cy = q[own, 1]; ck = q[own, 2]; up = np.clip((cy - Y_) / ck, -1, 1); base = np.array((58, 42, 46.)) * tone[..., None] * (1 + .10 * n + .30 * np.clip(up, 0, 1) - .22 * np.clip(-up, 0, 1))[..., None]; rim = np.clip(gap - wide, 0, 40); near = np.exp(-rim / 3.2) * (1 - .55 * deep); base = base + np.array((190, 62, 22.)) * near[..., None] * .55
    base = base + np.array((170, 58, 24.)) * (np.clip(hot - .72, 0, 1) * 2.2 * (1 - deep))[..., None] * .35
    # what runs between them: white-yellow at the top, orange, then a dark red that goes out
    a = np.array((255, 196, 86.)); b = np.array((250, 138, 44.)); c = np.array((206, 62, 26.)); z = np.array((92, 26, 26.)); f = deep[..., None]; g = lambda u, v, x: u + (v - u) * np.clip(x, 0, 1); fire = g(g(g(a, b, f / .10), c, (f - .10) / .34), z, (f - .46) / .5);  crack = np.clip((wide - gap) * .8 + .5, 0, 1)[..., None]; core = np.clip((wide * .34 - gap) * .5 + .4, 0, 1)[..., None] * np.exp(-np.clip(yy, 0, H) / 46)[..., None]
    run = np.sin(xx * 2 * np.pi / 60 + 2.4 * np.sin(yy / 9 + xx * 2 * np.pi / 120) + yy / 3.2); fire = fire * (1 + .10 * run * (1 - deep))[..., None]; fire = fire + np.array((40, 52, 34.)) * (np.clip(run - .55, 0, 1) * 1.4 * np.exp(-np.clip(yy, 0, H) / 90))[..., None]; out_ = base * (1 - crack) + fire * crack; out_ = out_ * (1 - core * .7) + np.array((255, 246, 200.)) * core * .7
    # its top: a thin line of light, and the plates' black backs a little over it
    rows = np.tile(np.random.default_rng(21).uniform(0, 1, len(p)), 3); back = np.zeros((h, w), np.float32); x = 6.; rr = np.random.default_rng(31)
    while x < W - 26:
        l = rr.uniform(26, 62); l = min(l, W - 10 - x); hh = rr.uniform(3.2, 5.6); m = 1 - np.minimum(1, np.abs((xx - x - l / 2) / (l / 2))) ** 3.2; back = np.maximum(back, np.clip((m * hh + yy + 1.) * D * .8, 0, 1) * (np.abs(xx - x - l / 2) < l / 2)); x += l + rr.uniform(7, 20)
    surf = np.clip((yy + 1.6 + .5 * n) * D, 0, 1); alpha = np.maximum(surf, back); line = np.exp(-(np.clip(yy, 0, 40) / 4.2) ** 1.6) * (yy > -3); under = back * np.clip((3.4 - yy) / 3, 0, 1); rock = np.array((64, 50, 54.)) * (1 + .35 * np.clip(-yy / 5, 0, 1))[..., None]
    out_ = g(out_, np.array((255, 228, 140.)), (line * .92)[..., None]); out_ = g(out_, rock, under[..., None]); edge = np.clip(1.5 - np.abs(yy + back * 0 + 1), 0, 1); ink = np.clip(cv2.dilate((alpha > .5).astype(np.uint8), np.ones((5, 5), np.uint8)) - (alpha > .5), 0, 1).astype(np.float32); out_ = g(out_, np.array((26, 18, 22.)), ink[..., None]); alpha = np.maximum(alpha, ink)
    out_ *= (1 - .74 * np.clip((yy - 110) / 270, 0, 1) ** 1.15)[..., None]; return Image.fromarray(np.dstack([np.clip(out_, 0, 255), alpha * 255]).round().astype(np.uint8), 'RGBA')
def shore(seed, wide=34, tall=440):
    """a bank of rock that stands out of the wall into the lava, `wide` at the most; 0, 0: where the floor ends"""
    s = P(wide + 34, tall + 30, 24, 16); r = np.random.default_rng(seed); y = 0.; k = 0; L = []
    while y < tall: h = r.uniform(24, 50) * (1 + y / 700); x = wide * r.uniform(.42, 1.) * (1 - .35 * y / tall); L.append((y, h, x)); y += h * .8; k += 1
    for y, h, x in L[::-1]:   # (the lower ones first: each lies on the next)
        c = col(64, 60, 66) * r.uniform(.9, 1.1); d = s.fill(s.poly([(-30, y - (r.uniform(0, 5) if y else -.4)), (x * r.uniform(.2, .5), y - (r.uniform(-2, 4) if y else -.4)), (x * r.uniform(.7, .95), y + h * r.uniform(.08, .3)), (x, y + h * r.uniform(.4, .62)), (x * r.uniform(.55, .85), y + h * r.uniform(.85, 1.05)), (x * r.uniform(0, .3), y + h + r.uniform(2, 9)), (-30, y + h + r.uniform(0, 6))]), c, bevel=6, tex=.08); ins = np.clip(d * 2, 0, 1); s.lay(col(30, 22, 26), np.clip((s.x - x + 13) / 12, 0, 1) * .62 * ins); hot = np.clip(1 - y / 230, .12, 1)
        s.lay(col(255, 140, 56), np.clip(1 - np.abs(d - 1.3) / 1.3, 0, 1) * np.clip((s.x - x * .45) / (x * .4), 0, 1) * .85 * hot * (y + h * .5 > 6)); [s.stroke([(x * a, y + h * b), (x * (a - .16), y + h * (b + .2)), (x * (a - .1), y + h * (b + .42))], .8, a=.5, inside=d) for a, b in ((.6, .24),)]
    s.lay(col(16, 12, 18), np.clip((s.y - 90) / 220, 0, 1) * .8 * np.clip(s.a * 4 - 3, 0, 1)); f = np.clip((s.x + 24) / 10, 0, 1) * np.clip((tall - s.y) / 60, 0, 1); s.a = s.a * f; return s
if __name__ == '__main__':
    A.update(json.load(open(out + '/at.json'))); L = lava(); L.save(out + '/ho-lava.png'); A['lava'] = (0, TOP * 1., *L.size); B = [shore(3).out('shore0'), shore(8).out('shore1')]; json.dump(A, open(out + '/at.json', 'w'))
    Z = Image.new('RGB', (1500, 900), (58, 54, 60)); Z.paste((40, 28, 40), (0, 0, 1500, 40)); q = Image.new('RGBA', (960 * 2, 840)); q.paste(L, (0, 0)); q.paste(L, (960, 0)); q = q.crop((300, 0, 1500, 840)); Z.paste(q, (150, 30), q)
    for k, i in enumerate(B): ax, ay = A[f'shore{k}'][:2]; j = i.resize((round(i.width * 2 / 3), round(i.height * 2 / 3)), Image.LANCZOS); j = j.transpose(Image.FLIP_LEFT_RIGHT) if k else j; Z.paste(j, (round(150 - ax * 2) if not k else round(1350 + ax * 2 - j.width), round(26 - ay * 2 + 14)), j)
    Z.save(out + '/_lava.png')
