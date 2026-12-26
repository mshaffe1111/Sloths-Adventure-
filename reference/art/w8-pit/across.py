"""8-9's ROOT OVER THE DEEP HOLE, and the dark under it (ART-W6, 12-26), $0. The root grows out of one bank and goes into the other (it ended at the hole's corners, cut off square), a bush over each end; its line and how thick it is over the hole are longpieces.py's, so
the little ones run as they did. And the near trees' picture melts into its own last row (its leaves ended on a ruled line, 150 px down in the hole).
   python3 across.py <repo> <out>     -> slate-root.webp (offset [-85, 40]), w8gray-near.webp, across-look.png. 2 dots a px of the world"""
import sys, math; import pit; from pit import *
HOLE, L = 310, 85; Y0 = 40   # (the hole starts at x L, the road is at Y0)
def main(x): u = np.clip(2 * x, -12, 632) + 46; return (40 + 7 * np.sin(u / 88) + 3 * np.sin(u / 31 + 1)) / 2 - 14      # (over the road, px; longpieces.py's)
def thick(x): u = np.clip(2 * x, -46, 666) + 46; return (11.5 + 9 * (abs(u - 356) / 356) ** 2.2 + 1.2 * np.sin(u / 23)) / 2
def leaf(P, x, y, a, l, w, tone, seed):
    """one broad leaf from (x, y), leaning a from upright, with its rib"""
    t = np.linspace(0, 1, 12); c, s = math.cos(a), math.sin(a); bend = .22 * l * np.sign(s or 1); cx = x + s * l * t + bend * t * t; cy = y - c * l * t + abs(bend) * .7 * t * t; h = w * np.sin(np.pi * t ** .75) * (1 - .15 * t); g = np.gradient(np.c_[cx, cy], axis=0); g /= np.hypot(*g.T)[:, None]; n = np.c_[-g[:, 1], g[:, 0]] * h[:, None]
    q = near(P, min(cx) - w - 4, min(cy) - w - 4, max(cx) + w + 4, max(cy) + w + 4); mid = np.c_[cx, cy]; k = [tuple(p) for p in np.r_[mid + n, (mid - n)[::-1]]]; q.lay(INK8, q.line(k + k[:1], 1.7)); m = q.poly(k); q.lay(tone, m); up = [tuple(p) for p in np.r_[mid, (mid - n if s >= 0 else mid + n)[::-1]]]; q.on(HI, q.poly(up) * .3); q.on(INK8, q.line([tuple(p) for p in mid[:-1]], .8) * .7)
def bush(P, x, y, way, seed):
    r = np.random.default_rng(seed)
    for i, (a, l) in enumerate(((-1.05, 25), (.95, 26), (-.55, 35), (.5, 37), (-.08, 31), (.2, 23), (-.8, 17), (.8, 18))): leaf(P, x + r.normal(0, 4) + math.sin(a) * 5, y + r.uniform(0, 3), a * way + r.normal(0, .06), l * r.uniform(.92, 1.1), 5.6 * r.uniform(.9, 1.15), LOW * .82 + (BARK8 - LOW) * (.2 + .11 * i), i)
    for i in range(5): tuft(P, x - 24 + i * 12 + r.normal(0, 2), y + 5 + r.uniform(-1, 2), 9, r.uniform(9, 15), seed * 7 + i, 8)
if __name__ == '__main__':
    pit.out = out = sys.argv[2]; P = Pic(HOLE + 2 * L, 110); B = lambda pts: [(L + x, Y0 + y, w) for x, y, w in pts]
    side = lambda x, l, d, w: [(x + l * t, main(x) + d * t ** 1.5, w * (1 - t) ** .8 + .3) for t in np.linspace(0, 1, 7)]
    for (x, l, d), w, s in (((52, 44, 40), 3.6, 51), ((203, -48, 44), 3.8, 52), ((257, 27, 27), 3.2, 53), ((120, 16, 24), 2, 54)): root(P, B(side(x, l, d, w)), s, .82)
    # (at each end it goes down into the moss, and one more, thinner, beside it)
    ends = [(-70, 26, 5), (-52, 17, 7), (-30, main(-20.) + 3, 9)], [(HOLE + 30, main(HOLE + 20.) + 3, 9), (HOLE + 52, 16, 7), (HOLE + 72, 27, 5)]
    root(P, B([(-26, 22, 3), (-8, 14, 4.4), (14, 9, 4), (38, main(38.) + 6, 2.6), (60, main(60.) + 3, 1)]), 55, .86); root(P, B([(HOLE + 24, 24, 3), (HOLE + 6, 15, 4), (HOLE - 20, 10, 3.6), (HOLE - 52, main(HOLE - 52.) + 5, 1.6)]), 56, .86)
    root(P, B(ends[0] + [(x, main(x), thick(x)) for x in np.linspace(-6, HOLE + 6, 21)] + ends[1]), 57, 1., True)
    bush(P, L - 34, Y0 + 3, 1, 61); bush(P, L + HOLE + 30, Y0 + 4, -1, 64); flower(P, L - 47, Y0 + 1, 4); flower(P, L + HOLE + 14, Y0 + 5, 3.6)
    i = out2(P, 'slate-root'); k = Image.new('RGB', i.size, (96, 106, 138)); k.paste((50, 57, 82), (0, Y0 * 2, L * 2, 220)); k.paste((50, 57, 82), ((L + HOLE) * 2, Y0 * 2, i.width, 220)); k.paste(i, (0, 0), i); k.save(out + '/across-look.png')
    n = np.asarray(Image.open(os.path.join(sys.argv[1], 'src/assets/backdrops/w8gray-near.webp')).convert('RGBA')).astype(np.float32); m = nd.gaussian_filter1d(n[-1, :, :3], 60, axis=0, mode='wrap'); h = len(n); t = np.clip((np.arange(h) - (h - 230)) / 190., 0, 1); t = (t * t * (3 - 2 * t))[:, None, None]; n[..., :3] += (m[None] - n[..., :3]) * t; Image.fromarray(n.round().astype(np.uint8), 'RGBA').save(f'{out}/w8gray-near.webp', quality=84, method=5)
