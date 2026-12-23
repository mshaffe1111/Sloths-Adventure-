# ENG-SPIREFOOT 2: a buttress of the turning spire: what stops him, so it stands out of the tower at a glance, but it is the TOWER'S: its own stones
# (src/assets/w4-49/spire-wall.webp) at their own size, so the ink, the cracks and the green-grey cast are the wall's, a clear step lighter, with
# the wall's own moss and ferns on it (the lead, 12-22, 10:08 PM: the first ones, flat pale blocks of her ledge's stone, looked pasted on). Courses of
# nine heights, never the wall's 90 all the way, no two next to each other the same; the same courses round the corner on its side.
# One sheet at 2x, its places as they were (spireArt.ts COLUMN): the SHAFT 0..150 x 720 (seamless top to bottom), the CAP at (160, 0) 196 x 60, the
# FOOT at (160, 70) 180 x 48; seen from the side, in shade: the shaft at (364, 0) 70 x 720, the cap (160, 130) 78 x 60, the foot (160, 200) 78 x 48.
#   python3 tools/art/spire/buttress.py      -> src/assets/w4-49/buttress.webp
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
# (the wall twice side by side, a stone over its seam whole; and the tower's crown, the same stone from the same painter, with a few clean ones and loose moss)
one = Image.open('src/assets/w4-49/spire-wall.webp').convert('RGB'); two = Image.new('RGB', (1436, 1440)); two.paste(one, (0, 0)); two.paste(one, (718, 0))
FROM = dict(wall=np.array(two).astype(float), crown=np.array(Image.open('src/assets/w4-49/crown-band.webp').convert('RGBA')).astype(float)[..., :3])
clear = np.array(Image.open('src/assets/w4-49/crown-band.webp').convert('RGBA'))[..., 3] < 128
green = lambda a: (a[..., 1] - a[..., 2] > 32) & (a[..., 1] > a[..., 0] + 4)
grey = lambda m: Image.fromarray((m * 255).astype('uint8'))
grow = lambda m, k: np.array(grey(m).filter(ImageFilter.MaxFilter(k))) > 0
thin = lambda m, k: np.array(grey(m).filter(ImageFilter.MinFilter(k))) > 0
soft = lambda m, r=0.6: np.array(grey(m).filter(ImageFilter.GaussianBlur(r))) / 255
def reach(m):                                                       # what of m is joined to its middle, or to the biggest thing in it
    best = np.zeros_like(m); left = m.copy()
    while left.any():
        y0, x0 = np.argwhere(left)[0]; got = np.zeros_like(m); q = [(y0, x0)]; left[y0, x0] = False
        while q:
            y, x = q.pop(); got[y, x] = True
            for v, u in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= v < m.shape[0] and 0 <= u < m.shape[1] and left[v, u]: left[v, u] = False; q.append((v, u))
        if got.sum() > best.sum(): best = got
    return best
# the stones (whose, x0, y0, x1, y1), the cleanest there are; and what grows on it
STONES = dict(n=('wall', 610, 905, 806, 989), v=('wall', 255, 1356, 441, 1439), e=('wall', 51, 185, 270, 271), s=('wall', 601, 998, 757, 1075),
              chip=('crown', 673, 283, 786, 403), split=('crown', 566, 287, 673, 397), small=('crown', 788, 333, 864, 405), crack=('crown', 1217, 306, 1345, 408))
GROWS = dict(wide=('wall', 28, 706, 152, 760), mound=('wall', 85, 148, 173, 195), corner=('wall', 342, 760, 416, 821), fern=('wall', 86, 1001, 193, 1078),
             tuft=('crown', 288, 377, 402, 427), tuft2=('crown', 634, 370, 724, 414), pad=('crown', 1058, 294, 1142, 328), sill=('crown', 795, 183, 927, 234))
JOINT = np.array([36., 52, 46])
_g = {}
def cut(at): f, x0, y0, x1, y1 = at; return FROM[f][y0:y1, x0:x1].copy()
def stone(n): a = cut(STONES[n]); return np.dstack([a, np.full(a.shape[:2], 255.)])
def corners(a, r=13):                                               # its corners off, as the wall's are (they are ink there already), and its edge inked whole
    h, w = a.shape[:2]; big = Image.new('L', (w * 4, h * 4)); q = ImageDraw.Draw(big); q.rounded_rectangle([0, 0, w * 4 - 1, h * 4 - 1], r * 4, fill=255); full = np.array(big.resize((w, h), Image.LANCZOS)) / 255
    big = Image.new('L', (w * 4, h * 4)); q = ImageDraw.Draw(big); q.rounded_rectangle([11, 11, w * 4 - 12, h * 4 - 12], r * 4 - 10, fill=255); inner = (np.array(big.resize((w, h), Image.LANCZOS)) / 255)[..., None]
    a[..., :3] = a[..., :3] * inner + JOINT * 0.72 * (1 - inner); a[..., 3] = full; return a
def shorter(a, n, axis, at=0.5, fade=14):                           # n px of it: its two ends as painted, a stretch out of its middle left out
    a = np.moveaxis(a, axis, 0); have = a.shape[0]
    if n >= have or n > have * 0.9: out = np.array([np.interp(np.linspace(0, have - 1, n), np.arange(have), c) for c in a.reshape(have, -1).T]).T.reshape(n, *a.shape[1:]); return np.moveaxis(out, 0, axis)
    cut = int(n * at); fade = min(fade, n // 3); f = np.clip((np.arange(n) - cut + fade / 2) / fade, 0, 1).reshape(-1, *[1] * (a.ndim - 1))
    return np.moveaxis(a[:n] * (1 - f) + a[have - n:] * f, 0, axis)
def block(n, w, h, flip=False, at=0.5, gain=1.0):
    a = shorter(shorter(stone(n), w, 1, at), h, 0, 0.55, 10)
    if flip: a = a[:, ::-1]
    # (every stone a clear step lighter than the wall's 127 and a touch warmer; its ink, its cracks and its moss stay as painted)
    rgb = a[..., :3]; l = rgb @ [.3, .59, .11]; k = (np.clip((l - 58) / 40, 0, 1) * (1 - np.clip((rgb[..., 1] - rgb[..., 2] - 22) / 14, 0, 1)))[..., None]; step = 162 * gain / np.median(l[l > 80])
    mid = np.median(rgb[l > 80], 0); cast = (np.array([105, 138, 126]) / 129 / (mid / (mid @ [.3, .59, .11]))) ** 0.7     # (to the wall's own green)
    return corners(np.dstack([np.clip(rgb * (1 + k * (np.array([1.05, 1.0, .99]) * cast * step - 1)), 0, 250), a[..., 3]]))
def put(to, a, x, y, wrap=False):                                   # a (RGB + 0..1) over `to` (RGBA float) at x, y; `wrap`: what runs off its foot is at its top
    for y in ((y - to.shape[0], y, y + to.shape[0]) if wrap else (y,)):
        X0, Y0, X1, Y1 = max(0, x), max(0, y), min(to.shape[1], x + a.shape[1]), min(to.shape[0], y + a.shape[0])
        if X1 <= X0 or Y1 <= Y0: continue
        s = a[Y0 - y:Y1 - y, X0 - x:X1 - x]; t = to[Y0:Y1, X0:X1]; al = s[..., 3:]
        t[..., :3] = t[..., :3] * (1 - al) + s[..., :3] * al; t[..., 3] = np.maximum(t[..., 3], al[..., 0])
def growth(n, flip=False):
    if n not in _g:
        a = cut(GROWS[n]); m = green(a)
        if GROWS[n][0] == 'crown': m |= grow(m, 5) & ~clear[GROWS[n][2]:GROWS[n][4], GROWS[n][1]:GROWS[n][3]]
        if n == 'fern': m[:26, :36] = m[:26, 70:] = m[66:, :20] = m[66:, 88:] = False  # (the moss over it and beside it on the wall)
        m = reach(m); m = grow(thin(grow(m, 7), 7), 3) if n != 'fern' else grow(m, 5); _g[n] = np.dstack([a * [1.04, 1.03, 1.0], soft(m)])
    return _g[n][:, ::-1] if flip else _g[n]
def lit(a, left=0.2, right=0.34, foot=0.0):                          # its own round light: soft, from the upper left
    x = np.linspace(0, 1, a.shape[1])[None, :, None]; y = np.linspace(0, 1, a.shape[0])[:, None, None]
    k = 1 + left * np.clip(1 - x / 0.16, 0, 1) - right * np.clip((x - 0.62) / 0.38, 0, 1) ** 1.4 - foot * y ** 2
    a[..., :3] = np.clip(a[..., :3] * k, 0, 252); return a
COURSES = [84, 76, 88, 72, 80, 84, 78, 86, 72]
def courses(w, rows):                                                # the nine courses, each one stone or two, on the wall's own dark joint
    a = np.zeros((720, w, 4)); a[:, 7:w - 8, :3] = JOINT; a[:, 7:w - 8, 3] = 1; y = 0
    for h, row in zip(COURSES, rows):
        x = 0; free = w - 1 - (len(row) - 1)
        for i, (n, share, flip, at, gain) in enumerate(row):
            bw = round(free * share) if i < len(row) - 1 else w - x; put(a, block(n, bw, h - 1, flip, at, gain), x, y); x += bw + 1
        y += h
    return a
def slab(n1, n2, w, h, split=None):                                  # a cap or a foot: one long stone, or two
    a = np.zeros((h, w, 4)); a[3:h - 3, 6:w - 6, :3] = JOINT; a[3:h - 3, 6:w - 6, 3] = 1
    if not split: put(a, block(n1, w, h, gain=1.07), 0, 0)
    else: put(a, block(n1, split, h, gain=1.07), 0, 0); put(a, block(n2, w - split - 1, h, True, gain=1.04), split + 1, 0)
    return a
def grown(a, things, wrap=False):                                    # what grows on it stays inside its own shape, and the ink of its edge goes on over it: it runs on round the corner
    shape = a[..., 3].copy()
    for n, x, y, flip in things: put(a, growth(n, flip), x, y, wrap)
    m = np.pad(shape, 3, mode='wrap' if wrap else 'constant'); m[:, :3] = m[:, -3:] = 0
    inner = np.array(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(.6)))[3:-3, 3:-3, None] / 255
    green = np.clip((a[..., 1] - a[..., 2] - 24) / 20, 0, 1)[..., None]; a[..., :3] = a[..., :3] * (1 - green * (1 - inner)) + JOINT * .72 * green * (1 - inner); a[..., 3] = shape; return a
S = lambda n, share=1, flip=False, at=0.5, gain=1.0: (n, share, flip, at, gain)
shaft = grown(courses(150, [[S('n', at=.45)], [S('small', .42, gain=.97), S('chip', .58, gain=1.02)], [S('e', at=.62, gain=.98)], [S('crack', .62), S('split', .38, at=.3, gain=.97)], [S('v', at=.55)],
                      [S('chip', .4, True, gain=.97), S('n', .6, True, .3)], [S('s', flip=True, gain=1.01)], [S('split', .58, True), S('small', .42, True, gain=.98)], [S('e', flip=True, at=.3, gain=1.0)]]),
              [('mound', 40, 48, False), ('corner', 82, 262, False), ('fern', -2, 418, False), ('tuft2', 4, 466, False), ('wide', 30, 636, True)], True)
side = grown(courses(70, [[S('chip')], [S('small', .56), S('n', .44, at=.3)], [S('n', at=.7)], [S('s', .42), S('split', .58, at=.2)], [S('chip', flip=True, gain=.96)], [S('e', .58, at=.7), S('small', .42)], [S('s', flip=True)], [S('small', .45, True), S('n', .55, at=.7)], [S('split', at=.2)]]),
             [('mound', -34, 48, True), ('corner', 2, 262, False), ('pad', 12, 476, False), ('wide', -44, 636, False)], True)
cap = grown(slab('n', 'n', 196, 60), [('sill', -10, -8, False), ('wide', 98, -13, True)])
foot = grown(slab('n', 'split', 180, 48, 104), [('tuft', -24, 9, False), ('tuft2', 100, 14, True)])
capS = grown(slab('chip', 'chip', 78, 60), [('wide', -30, -14, False)])
footS = grown(slab('s', 's', 78, 48), [('tuft', -36, 9, False)])
sheet = np.zeros((720, 440, 4))
def lay(a, x, y, w, h, inside=None):
    if inside is not None: a = a * [inside, inside * 1.0, inside * 1.03, 1]
    sheet[y:y + h, x:x + w] = a[:h, :w]
lay(lit(shaft), 0, 0, 150, 720); lay(lit(cap, .14, .26), 160, 0, 196, 60); lay(lit(foot, .14, .3, .12), 160, 70, 180, 48)
lay(lit(side, 0, .2), 364, 0, 70, 720, .6); lay(lit(capS, 0, .16), 160, 130, 78, 60, .62); lay(lit(footS, 0, .16, .1), 160, 200, 78, 48, .6)
sheet[..., 3] = np.clip(sheet[..., 3], 0, 1) * 255
Image.fromarray(np.clip(sheet, 0, 255).round().astype('uint8'), 'RGBA').save('src/assets/w4-49/buttress.webp', quality=93, method=6)
print(sheet.shape, 'side', sheet[:, 364:434][sheet[:, 364:434, 3] > 200][:, :3].mean(0).round(), 'shaft', sheet[:, :150][sheet[:, :150, 3] > 200][:, :3].mean(0).round())
