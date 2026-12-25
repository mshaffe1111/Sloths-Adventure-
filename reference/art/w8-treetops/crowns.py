"""8-6's TREETOPS as whole crowns (ART-W6, 12-24), out of our own painted trees: the mangrove (w1-1109/M-10-c), the strangler fig (M-10-a), the berry bush (M-12-i), the ceiba (M-09-a). $0, no generation.
Each crown is cut from its tree, its rim its own leaves; turned to one night by how light each leaf is; and lit by one moon from above as a few great round clumps: pale on top, dark underneath, so that a lower crown always stands
light before the dark of the one over it.   python3 crowns.py <repo> <out dir> -> crowns.webp, crowns.json {name: [x, y, w, h in the picture, and its rim: px from its middle and from its top]}, look.jpg"""
import sys, json, math
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; A = root + '/src/assets/w1-1109/'; HI = 1.6  # (picture px for one of the world's)
RAMP = ([0, .14, .34, .56, .78, 1], np.array([(7, 13, 25), (12, 28, 44), (22, 51, 74), (42, 82, 108), (112, 154, 178), (212, 232, 240.)]))  # (ENG-SWIM's night, a breath greener: leaves)
parts = {}
def crown(name, f, box, foot, wide, blobs, wood=True, gain=1., deep=.8, leaf=44, side=.95):
    """`box` of the picture; `foot`: a line (points) under which it is cut away; `wide`: its width in the world; `blobs`: its clumps, x, y, r in shares of its box"""
    a = np.asarray(Image.open(A + f).convert('RGBA').crop(box)).astype(np.float32); SP = leaf; a = np.pad(a, ((0, 0), (SP, SP), (0, 0))); foot = [(x + SP, y) for x, y in foot]; w0 = a.shape[1] - 2 * SP; blobs = [((x * w0 + SP) / a.shape[1], y, q * w0 / a.shape[1]) for x, y, q in blobs]; wide = wide * a.shape[1] / w0; h, w = a.shape[:2]; r, g, b = a[..., 0], a[..., 1], a[..., 2]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    al = a[..., 3] / 255; cut = np.interp(xx[0], *zip(*foot)); al = al * np.clip((cut[None] + 7 * np.sin(xx / 9.) + 5 * np.sin(xx / 4.1) - yy) / 3, 0, 1)
    if wood: bark = nd.binary_opening((r > g * 1.04) & (al > .5), iterations=2); bark = nd.binary_dilation(bark, iterations=3) & (yy > h * (.62 + nd.gaussian_filter(np.random.default_rng(3).normal(0, 1, (h, w)), 16) * 2.6)); al = al * (1 - nd.gaussian_filter(bark.astype(np.float32), 1.))
    l, n = nd.label(al > .4); al = al * (l == 1 + int(np.argmax(nd.sum(al > .4, l, range(1, n + 1))))) if n else al
    berry = (r > g * 1.25) & (r > 70); berry = nd.gaussian_filter(nd.binary_dilation(berry, iterations=2).astype(np.float32), 1.); lum = a[..., :3] @ np.array((.25, .6, .15), np.float32); lum = lum * (1 - berry) + np.median(lum[al > .6]) * .8 * berry
    on = al > .6; big = nd.gaussian_filter(lum * on, 40) / np.maximum(nd.gaussian_filter(on.astype(np.float32), 40), 1e-3); t = lum / np.maximum(big, 8); lo, hi = np.percentile(t[on], [5, 97]); t = np.clip((t - lo) / (hi - lo), 0, 1)  # (the leaves' own light and dark, the painter's sun taken out)
    # one moon, from above: how deep under its upper rim a leaf lies; and round it goes, in a few clumps, each with its own pale top and its own dark under it
    first = np.where((al > .4).any(0), (al > .4).argmax(0), h).astype(np.float32); first = nd.gaussian_filter1d(nd.median_filter(first, 31), 9); dep = np.clip((yy - first[None]) / (deep * h), 0, 1.4); lit = 1 - dep; z = np.full((h, w), -1e3, np.float32); ball = np.zeros_like(z)
    for bx, by, br in blobs:
        R = br * w; dx, dy = (xx - bx * w) / R, (yy - by * h) / (R * .8); d2 = dx * dx + dy * dy; zz = np.where(d2 < 1, by * h + R * .5 * np.sqrt(np.clip(1 - d2, 0, 1)), -1e3); k = zz > z; z = np.where(k, zz, z); ball = np.where(k, np.clip(-dy, -1, 1), ball)
    ball = nd.gaussian_filter(np.where(z < -900, -.25, ball), w * .016); on2 = nd.gaussian_filter(on.astype(np.float32), 1.)
    v = .20 + .27 * np.clip(lit, -.4, 1) + .17 * ball + (t - .42) * (.16 + .30 * np.clip(lit + .25 * ball, 0, 1)); edge = np.clip(1 - nd.distance_transform_edt(on) / 12, 0, 1) * np.clip(lit * 1.5 - .35, 0, 1); v = v + .06 * np.clip(lit, 0, 1) ** 2 + .38 * edge * np.clip(t * 1.7, 0, 1); v = np.clip(v * gain, 0, 1)
    col = np.stack([np.interp(v, RAMP[0], RAMP[1][:, i]) for i in range(3)], -1)
    # UNDER ITS LEAVES IT IS DARK AND FULL, AND IT ENDS IN LEAVES (the lead, 12-24: it went out in a smear with straight edges). Rows of leaves in the shade hang along its under side, the lower the darker
    sink = np.clip((dep - .72) / .4, 0, 1)[..., None]; dark = np.array((9, 17, 28.)); col = col * (1 - sink * .7) + dark * sink * .7
    cols = np.where((al > .4).any(0))[0]; under = h - 1 - (al > .4)[::-1].argmax(0); a_, b_ = cols[0], cols[-1]; mid = nd.gaussian_filter1d(nd.median_filter(under[a_:b_ + 1].astype(np.float32), 41, mode='nearest'), 16, mode='nearest'); lo = lambda x: float(np.interp(x, np.arange(a_, b_ + 1), mid))
    rng = np.random.default_rng(len(name)); pad = int(leaf * 2.2); C = np.zeros((h + pad, w, 4), np.float32); at_ = lambda x: np.clip(min(x - a_, b_ - x) / (.20 * w), 0, 1)
    def one(x, y, turn, long, tone):
        t_ = np.linspace(0, 1, 9); half = long * .30 * np.sin(np.pi * t_ ** .8) * (1 - .25 * t_); L_ = np.stack([np.r_[half, -half[::-1]], np.r_[t_, t_[::-1]] * long], 1); c_, s_ = np.cos(turn), np.sin(turn); q = L_ @ np.array([[c_, s_], [-s_, c_]]) + (x, y)
        m = np.zeros((h + pad, w), np.uint8); cv2.fillPoly(m, [np.round(q * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); m = m.astype(np.float32) / 255; tip = np.array((0, long)) @ np.array([[c_, s_], [-s_, c_]]) + (x, y); rib = np.zeros_like(m, np.uint8); cv2.line(rib, (int(x * 16), int(y * 16)), (int((x * .2 + tip[0] * .8) * 16), int((y * .2 + tip[1] * .8) * 16)), 255, max(1, round(long / 26)), cv2.LINE_AA, 4)
        edge = np.clip(1 - nd.distance_transform_edt(m > .5) / max(1.2, long / 22), 0, 1); c0 = np.stack([np.interp(tone, RAMP[0], RAMP[1][:, i]) for i in range(3)]); c1 = c0 * (1 - .55 * np.maximum(edge, rib / 255. * .8)[..., None]) + np.array((6, 11, 20)) * .55 * np.maximum(edge, rib / 255. * .8)[..., None]
        C[..., :3] = C[..., :3] * (1 - m[..., None]) + c1 * m[..., None]; C[..., 3] = np.maximum(C[..., 3], m)
    # (first the full dark behind them, well in from the outline they make; then the rows, the lowest first)
    fill = np.zeros((h + pad, w), np.uint8); xs_ = np.arange(a_, b_ + 1); keep = [x for x in xs_ if at_(x) > .3]
    cv2.fillPoly(fill, [np.int32([(x, max(first[x] + 30 * w / 635, lo(x) + leaf * .45 * at_(x) - leaf * 2.8 * min(1, (at_(x) - .3) / .5))) for x in keep] + [(x, lo(x) + leaf * .45 * at_(x)) for x in keep[::-1]])], 255); cov = np.pad(np.maximum.accumulate(al > .4, 0), ((1, pad), (0, 0)), mode='edge')[1:]; fill = fill * np.clip((nd.distance_transform_edt(np.pad(cov, ((0, 200), (0, 0)), mode='edge'))[:h + pad] - .07 * w) / 3, 0, 1); C[..., :3] = dark; C[..., 3] = fill / 255.
    for row, (drop, tone) in enumerate(((.62, .10), (.18, .15), (-.35, .21))):
        x = a_ + leaf * (side + .2 * row)
        while x < b_ - leaf * side:
            if lo(x) + drop * leaf * at_(x) > first[int(min(w - 1, x))] + leaf * .8: one(x, lo(x) + (drop - .45) * leaf * (.35 + .65 * at_(x)), rng.normal(0, .5) + .5 * (.5 - (x - a_) / (b_ - a_)) * 2, leaf * rng.uniform(.8, 1.15), tone + rng.uniform(-.03, .04))
            x += leaf * rng.uniform(.34, .52)
    al = np.vstack([al, np.zeros((pad, w), np.float32)]); col = np.vstack([col, np.zeros((pad, w, 3), np.float32)]); full = al + C[..., 3] * (1 - al); col = (col * al[..., None] + C[..., :3] * (C[..., 3] * (1 - al))[..., None]) / np.maximum(full, 1e-3)[..., None]; al = full
    l_, n_ = nd.label(al > .3); al = al * (nd.binary_dilation(l_ == 1 + int(np.argmax(nd.sum(al > .3, l_, range(1, n_ + 1)))), iterations=1))
    p = np.dstack([col * al[..., None], al * 255]).astype(np.float32); ys, xs = np.where(al > .3); p = p[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; k = wide * HI / w; p = cv2.resize(p, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); p[..., :3] /= np.maximum(p[..., 3:] / 255, 1e-3); parts[name] = np.clip(p, 0, 255).round().astype(np.uint8)
crown('mangrove', 'M-10-c.png', (0, 0, 635, 400), [(0, 330), (120, 352), (240, 340), (330, 330), (420, 340), (540, 350), (635, 320)], 236, [(.5, .3, .26), (.2, .62, .2), (.8, .62, .2), (.5, .74, .2)])
crown('fig', 'M-10-a.png', (0, 0, 985, 420), [(0, 345), (110, 330), (230, 280), (360, 215), (500, 200), (620, 220), (760, 262), (890, 330), (985, 345)], 350, [(.48, .26, .2), (.22, .5, .15), (.75, .46, .15), (.08, .74, .08), (.92, .72, .08)], deep=.5, leaf=48)
crown('bush', 'M-12-i.png', (0, 0, 615, 498), [(0, 470), (615, 470)], 176, [(.5, .32, .27), (.2, .66, .22), (.8, .66, .22), (.5, .85, .22)], wood=False, leaf=62)
crown('ceiba', 'M-09-a.png', (0, 0, 1156, 520), [(0, 500), (200, 440), (380, 385), (520, 300), (650, 300), (800, 385), (960, 440), (1156, 500)], 340, [(.5, .26, .22), (.24, .5, .16), (.76, .48, .16), (.1, .8, .1), (.9, .8, .1)], deep=.62, leaf=50, side=.75)
# ---- two sprigs that stand out of a rim, the berry bush's own; their foot goes under the leaves
sprigs = []
for (ox, oy), poly, wide in (((60, 20), [(90, 185), (240, 85), (340, 88), (405, 195), (372, 290), (390, 390), (290, 392), (225, 362), (148, 342), (205, 250)], 46), ((400, 20), [(110, 300), (166, 262), (166, 100), (264, 104), (268, 240), (440, 276), (425, 310), (330, 335), (250, 392), (120, 392)], 50)):
    q = np.array(poly, float) / 3 + (ox, oy); x0, y0 = q.min(0).astype(int) - 2; x1, y1 = q.max(0).astype(int) + 3; a_ = np.asarray(Image.open(A + 'M-12-i.png').convert('RGBA').crop((x0, y0, x1, y1))).astype(np.float32); h_, w_ = a_.shape[:2]; m_ = np.zeros((h_, w_), np.uint8); cv2.fillPoly(m_, [np.round((q - (x0, y0)) * 16).astype(np.int32)], 255, cv2.LINE_AA, 4); yy_ = np.mgrid[0:h_, 0:w_][0] / h_
    r_, g_ = a_[..., 0], a_[..., 1]; b_ = nd.gaussian_filter(nd.binary_dilation((r_ > g_ * 1.2) & (r_ > 90), iterations=2).astype(np.float32), 1.); l_ = a_[..., :3] @ np.array((.25, .6, .15), np.float32); l_ = l_ * (1 - b_) + 62 * b_; t_ = np.clip((l_ - 40) / 85, 0, 1); v_ = np.clip(.46 + .5 * t_ - .42 * yy_, 0, 1); C_ = np.stack([np.interp(v_, RAMP[0], RAMP[1][:, i]) for i in range(3)], -1); al_ = a_[..., 3] / 255 * m_ / 255. * np.clip((1.02 - yy_) / .2, 0, 1)
    q_ = np.dstack([C_ * al_[..., None], al_ * 255]).astype(np.float32); k_ = wide * HI / w_; q_ = cv2.resize(q_, None, fx=k_, fy=k_, interpolation=cv2.INTER_AREA if k_ < 1 else cv2.INTER_CUBIC); q_[..., :3] /= np.maximum(q_[..., 3:] / 255, 1e-3); sprigs.append(np.clip(q_, 0, 255).round().astype(np.uint8))
# ---- a stretch of trunk (the ceiba's), its top and foot gone into the dark
t_ = np.asarray(Image.open(A + 'M-09-a.png').convert('RGBA').crop((430, 520, 740, 1500))).astype(np.float32); hh_, ww_ = t_.shape[:2]; L_ = t_[..., :3].mean(-1); on_ = t_[..., 3] > 150; L_ = np.clip((L_ - np.percentile(L_[on_], 4)) / (np.percentile(L_[on_], 96) - np.percentile(L_[on_], 4)), 0, 1); yy_, xx_ = np.mgrid[0:hh_, 0:ww_].astype(np.float32); v_ = .10 + .40 * L_ * np.clip(1.15 - xx_ / ww_ * .7, 0, 1); C_ = np.stack([np.interp(v_, RAMP[0], RAMP[1][:, i]) for i in range(3)], -1)
al_ = t_[..., 3] / 255 * np.clip(yy_ / 120, 0, 1) * np.clip((hh_ - yy_) / 520, 0, 1); q_ = np.dstack([C_ * al_[..., None], al_ * 255]).astype(np.float32); k_ = 62 * HI / ww_; q_ = cv2.resize(q_, None, fx=k_, fy=k_, interpolation=cv2.INTER_AREA); q_[..., :3] /= np.maximum(q_[..., 3:] / 255, 1e-3); trunk = np.clip(q_, 0, 255).round().astype(np.uint8)
def pack():
    names = sorted(parts, key=lambda n: -parts[n].shape[0]); W_ = 1024; x = y = hh = 0; at = {}
    for n in names:
        h, w = parts[n].shape[:2]
        if x + w > W_: x, y, hh = 0, y + hh + 4, 0
        # (its whole outline from above and from the sides: the top leaf of 52 columns, the outermost ones of every 9th row; by angles from its middle the ends of the wide crowns were missed, and stood 40 px out over a steep slope)
        al = parts[n][..., 3] > 110; w_ = al.shape[1]; h_ = al.shape[0]; rim = []; cols = [int(q) for q in np.linspace(1, w_ - 2, 52)]
        for c in cols:
            if al[:, c].any(): rim.append([round((c + .5 - w_ / 2) / HI, 1), round(int(al[:, c].argmax()) / HI, 1)])
        for y_ in range(4, h_ - 1, 14):
            on_ = np.where(al[y_])[0]
            if len(on_): rim += [[round((int(q) + .5 - w_ / 2) / HI, 1), round(y_ / HI, 1)] for q in (on_[0], on_[-1])]
        at[n] = {'box': [x, y, w, h], 'rim': rim}; x += w + 4; hh = max(hh, h)
    more = {}
    rest = [('trunk', trunk), ('sprig0', sprigs[0]), ('sprig1', sprigs[1]), *sorted(globals().get('MORE', {}).items(), key=lambda q: -q[1].shape[0])]
    for n, p in rest:
        if x + p.shape[1] > W_: x, y, hh = 0, y + hh + 4, 0
        more[n] = [x, y, p.shape[1], p.shape[0]]; x += p.shape[1] + 4; hh = max(hh, p.shape[0])
    I = Image.new('RGBA', (W_, y + hh)); [I.paste(Image.fromarray(p), tuple(more[n][:2])) for n, p in rest]
    for n in names: I.paste(Image.fromarray(parts[n]), tuple(at[n]['box'][:2]))
    I.save(out + '/crowns.webp', quality=88, method=6, alpha_quality=95); json.dump({'hi': HI, 'more': more, 'crowns': at}, open(out + '/crowns.json', 'w'), separators=(',', ':')); print(I.size, __import__('os').path.getsize(out + '/crowns.webp') // 1024, 'KB')
if __name__ == '__main__':
    pack()
    S_ = Image.new('RGB', (1900, 560), (34, 72, 132)); x = 10; y = 10
    for n, p in parts.items():
        i = Image.fromarray(p); print(n, i.size)
        if x + i.width > 1900: x, y = 10, y + 290
        S_.paste(i, (x, y), i); x += i.width + 20
    for p in (*sprigs, trunk): i = Image.fromarray(p); S_.paste(i, (x, y), i); x += i.width + 20
    S_.save(out + '/look.jpg', quality=92)
