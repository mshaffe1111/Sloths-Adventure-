"""ART-W5PROPS step 3: cut the lead's picks (12-21 5:59 PM) into src/assets/props/w5-props2.webp + rects.json, keyed sources, catalog
rows (NOT wired), the B1/B2 registration check and the phone mocks on World 5's real ground.
python3 reference/art/w5-props2/cut.py <dir with the two World 5 stills: still-up.png 780x1688, still-side.png 1688x780>
Sources: reference/art/w5-props2/step2/takes (cropped takes from sandbox paint-w5p2; background = their border colour)."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

H = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(H, '..', '..', '..'))
T = os.path.join(H, 'step2', 'takes')
STILLS = sys.argv[1]
SHIP = 3  # sheet px per drawn (game) px
POKEY = 89.1
# name, take, brief box (drawn px), kind; soft pieces get a walking top
PICKS = [
    ('bolsterA', 'a2-roll-s23', (280, 48), 'soft'), ('bolsterB', 'a2-roll-s37', (280, 48), 'soft'),
    ('mossBedA', 'a3-moss-s23', (240, 40), 'soft'), ('mossBedB', 'a3-moss-s11', (240, 40), 'soft'),
    ('wheel', 'b3-wheel-s11', (30, 30), 'part'),
    ('pot', 'c1-pot-s23', (62, 50), 'hop'), ('rugA', 'c2-rug-s37', (92, 40), 'hop'), ('rugB', 'c2-rug-s23', (92, 40), 'hop'),
    ('cup', 'c3-cup-s11', (44, 34), 'hop'),
    ('stumpA', 'd1-stump-s37', (70, 80), 'stump'), ('stumpB', 'd1-stump-s23', (70, 80), 'stump'),
]
SHADOW = {'a2-roll-s23', 'a2-roll-s37', 'c1-pot-s23', 'c2-rug-s37', 'c2-rug-s23', 'd1-stump-s37', 'd1-stump-s23'}
DEHALO = {'d1-stump-s37', 'd1-stump-s23', 'a2-roll-s23', 'a2-roll-s37', 'a3-moss-s23', 'a3-moss-s11', 'c1-pot-s23',
          'c2-rug-s37', 'c2-rug-s23', 'b3-wheel-s11'}


def key(im, dehalo=False, shadow=False):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    bg = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0)
    d = np.sqrt(((a - bg) ** 2).sum(2))
    near = d < 60
    if shadow:  # a painted ground shadow is the key colour darkened: same colour direction, any brightness
        un = a / np.maximum(np.linalg.norm(a, axis=2, keepdims=True), 1)
        near = near | (np.linalg.norm(un - bg / np.linalg.norm(bg), axis=2) < 0.05)
    lab, _ = ndimage.label(near)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    # background = near-key regions touching the border, AND enclosed near-key pockets bigger than 0.05% of the take (the gaps
    # between a trolley's legs); small near-key specks inside a piece stay painted
    fg = ~np.isin(lab, list(edge))
    # enclosed pockets of the key colour itself (d < 22: the gaps between a trolley's legs or a wheel's spokes), bigger than
    # 0.03% of the take; cream lace, white china and pale paint sit further than that from the key and stay
    pk = (d < 22) & fg
    lp, npk = ndimage.label(pk)
    if npk:
        sz = ndimage.sum(pk, lp, range(1, npk + 1))
        fg = fg & ~np.isin(lp, [i + 1 for i, v in enumerate(sz) if v > 0.0003 * pk.size])
    lab2, n2 = ndimage.label(fg)
    if n2:
        sz = ndimage.sum(fg, lab2, range(1, n2 + 1))
        fg = np.isin(lab2, [i + 1 for i, s in enumerate(sz) if s >= 0.01 * sz.max()])
    if dehalo:  # peel a painted white rim: near-white pixels reachable from outside within 10 px of the edge
        mn, mx = a.min(2), a.max(2)
        white = (mn > 200) & (mx - mn < 40) & fg
        near = fg & ~ndimage.binary_erosion(fg, iterations=10)
        cand = white & near
        out = ~fg
        grow = out.copy()
        for _ in range(12):
            grow = grow | (ndimage.binary_dilation(grow) & cand)
        fg = fg & ~grow
        lab3, n3 = ndimage.label(fg)
        if n3:
            sz = ndimage.sum(fg, lab3, range(1, n3 + 1))
            fg = lab3 == (int(np.argmax(sz)) + 1) if True else fg
            fg = ndimage.binary_fill_holes(fg)
    alpha = fg.astype(np.float32)
    rim = fg & ~ndimage.binary_erosion(fg, iterations=2)
    alpha[rim] = np.minimum(alpha[rim], np.clip((d[rim] - 25) / 55, 0, 1))
    alpha = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))).astype(np.float32) / 255
    alpha = np.where(fg, alpha, 0)
    A = alpha[..., None]
    rgb = np.clip(np.where(A > 0.02, (a - (1 - A) * bg) / np.maximum(A, 0.02), 0), 0, 255)
    # edge colour: replace the outermost 2 px with the colour 3 px inside (no key-colour spill)
    inner = ndimage.binary_erosion(fg, iterations=3)
    if inner.any():
        idx = ndimage.distance_transform_edt(~inner, return_distances=False, return_indices=True)
        filled = a[idx[0], idx[1]]
        rgb = np.where(rim[..., None], filled, rgb)
    return Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), 'RGBA')


def fit_scale(w, h, box):
    return min(box[0] / w, box[1] / h)


def walk_top(im):
    """y (drawn px) of the walking top: the median top-most opaque row across the middle 60% of the piece."""
    a = np.asarray(im)[..., 3] > 128
    w = a.shape[1]
    tops = [int(np.argmax(a[:, x])) for x in range(int(w * 0.2), int(w * 0.8)) if a[:, x].any()]
    return float(np.median(tops))


pieces = {}  # name -> (RGBA at SHIP scale, drawW, drawH, extra)
os.makedirs(os.path.join(H, 'src'), exist_ok=True)
for name, take, box, kind in PICKS:
    k = key(Image.open(os.path.join(T, take + '.webp')), take in DEHALO, take in SHADOW)
    k = k.crop(k.getbbox())
    s = fit_scale(k.width, k.height, box)
    dw, dh = k.width * s, k.height * s
    im = k.resize((round(dw * SHIP), round(dh * SHIP)), Image.LANCZOS)
    extra = {'kind': kind, 'take': take}
    if kind == 'soft':
        extra['walkTopY'] = round(walk_top(im) / SHIP, 1)
    pieces[name] = (im, round(dw, 1), round(dh, 1), extra)

# B1 / B2: one trolley in two states, REGISTERED. B2 is B1's own pixels except where the seat moved (lower-left), seam feathered.
A = Image.open(os.path.join(T, 'b1-trolley-s23.webp')); B = Image.open(os.path.join(T, 'b2-side-from23-s11.webp'))
DX, DY = 165, 0  # found by matching the right 60% of the trolley (mean abs error 17.7 of 255 at the best shift; edit redrew lines)
ka, kb = key(A), key(B)
canvasA = Image.new('RGBA', B.size, (0, 0, 0, 0)); canvasA.paste(ka, (DX, DY))
m = np.zeros((B.height, B.width), np.float32)
m[330:, :785] = 1  # the lower shelf, the seat and its footplate (below the lace, left of the right leg)
m[170:, :300] = 1  # the left end rail the edit took away
m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))).astype(np.float32) / 255
pa, pb = np.asarray(canvasA).astype(np.float32), np.asarray(kb).astype(np.float32)
mix = pa * (1 - m[..., None]) + pb * m[..., None]
b2full = Image.fromarray(np.clip(mix, 0, 255).astype(np.uint8), 'RGBA')
box2 = b2full.getbbox(); boxA = canvasA.getbbox()
u = (min(box2[0], boxA[0]), min(box2[1], boxA[1]), max(box2[2], boxA[2]), max(box2[3], boxA[3]))
s = fit_scale(boxA[2] - boxA[0], boxA[3] - boxA[1], (130, 72))  # the trolley's own size sets the scale for both frames
b1c, b2c = canvasA.crop((boxA[0], u[1], boxA[2], u[3])), b2full.crop(u)
offx = (boxA[0] - u[0]) * s  # B1's left edge inside the B2 frame (drawn px): B2 grows to the LEFT only
def shp(im): return im.resize((round(im.width * s * SHIP), round(im.height * s * SHIP)), Image.LANCZOS)
pieces['trolleyFolded'] = (shp(b1c), round(b1c.width * s, 1), round(b1c.height * s, 1), {'kind': 'trolley', 'take': 'b1-trolley-s23'})
# the seat's box in the B2 frame: B2 pixels inside the seat region that B1 does not cover
# the seat = where B2 really differs from B1 (blurred, so redrawn lines do not count), low and left, and painted in B2
bl = lambda im: np.asarray(im.convert('RGB').filter(ImageFilter.GaussianBlur(6))).astype(int)
fillA = Image.new('RGB', B.size, tuple(int(v) for v in np.median(np.asarray(B.convert('RGB'))[0], axis=0))); fillA.paste(A, (DX, DY))
seat = (np.abs(bl(fillA) - bl(B)).sum(2) > 60) & (np.asarray(kb)[..., 3] > 128)
seat[:330, :] = False; seat[:, 400:] = False
seat = ndimage.binary_opening(seat, iterations=2)
lab, n = ndimage.label(seat)
seat = lab == (int(np.argmax(ndimage.sum(seat, lab, range(1, n + 1)))) + 1)
ys, xs = np.nonzero(seat)
sx0, sx1, stop = (xs.min() - u[0]) * s, (xs.max() - u[0]) * s, (ys.min() - u[1]) * s
pieces['trolleyOffer'] = (shp(b2c), round(b2c.width * s, 1), round(b2c.height * s, 1),
                          {'kind': 'trolley', 'take': 'b2-side-from23-s11 over b1-trolley-s23',
                           'folded_x_in_this_frame': round(offx, 1),
                           'seat': {'x': float(round(sx0, 1)), 'w': float(round(sx1 - sx0, 1)), 'top': float(round(stop, 1))}})

# registration check: the two frames on one canvas, and where they differ
fa = Image.new('RGBA', b2c.size, (0, 0, 0, 0)); fa.paste(b1c, (round(boxA[0] - u[0]), 0))
da = np.abs(np.asarray(fa).astype(int) - np.asarray(b2c).astype(int))[..., :4].max(2)
chk = Image.new('RGB', (b2c.width * 3 + 40, b2c.height + 30), (40, 40, 48))
for i, im in enumerate((fa, b2c)):
    bgc = Image.new('RGBA', b2c.size, (58, 50, 44, 255)); bgc.alpha_composite(im); chk.paste(bgc.convert('RGB'), (i * (b2c.width + 20), 30))
chk.paste(Image.fromarray(np.clip(da, 0, 255).astype(np.uint8)).convert('RGB'), (2 * (b2c.width + 20), 30))
ImageDraw.Draw(chk).text((6, 8), 'B1 folded (in the B2 frame) | B2 seat offered | difference (white = changed): only the lower-left differs', fill=(255, 255, 0))
chk.save(os.path.join(H, 'check-b1-b2-registered.png'))

# pack
order = sorted(pieces, key=lambda n: -pieces[n][0].height)
SW, PAD, x, y, rowh, rects = 2048, 6, 6, 6, 0, {}
for n in order:
    im = pieces[n][0]
    if x + im.width + PAD > SW:
        x, y, rowh = PAD, y + rowh + PAD, 0
    rects[n] = (x, y); x += im.width + PAD; rowh = max(rowh, im.height)
sheet = Image.new('RGBA', (SW, y + rowh + PAD), (0, 0, 0, 0))
out = []
for n in sorted(pieces):
    im, dw, dh, ex = pieces[n]
    sheet.paste(im, rects[n])
    im.save(os.path.join(H, 'src', n + '.png'))
    r = {'name': n, 'x': rects[n][0], 'y': rects[n][1], 'w': im.width, 'h': im.height, 'drawW': dw, 'drawH': dh,
         'pokeyScale': round(dh / POKEY, 2)}
    r.update(ex)
    if ex['kind'] == 'soft':
        r['sinkPx'] = 3
    if n == 'wheel':
        r['use'] = 'DROPPED (lead 12-21 6:06 PM): pixels left in the sheet so no rect moves; not catalogued, not to be drawn'
    if ex['kind'] == 'stump':
        r['topY'] = round(walk_top(im) / SHIP, 1)
    out.append(r)
sheet.save(os.path.join(ROOT, 'src', 'assets', 'props', 'w5-props2.webp'), 'WEBP', quality=92, method=6)
json.dump({'sheet': 'src/assets/props/w5-props2.webp', 'sheetScale': SHIP,
           'note': 'x,y,w,h in sheet px; drawW/drawH in game px (Pokey 89.1 tall). walkTopY: the y (from the piece top, game px) '
                   'where his feet go on soft ground; sinkPx: draw soft pieces that many px INTO the ground line. trolleyOffer is '
                   'trolleyFolded registered: B1 sits at folded_x_in_this_frame; seat = the offered seat box in the trolleyOffer '
                   'frame (x, w, top). topY on stumps: the flat top where the sparkle sits.',
           'pieces': out}, open(os.path.join(H, 'rects.json'), 'w'), indent=1)
# catalog rows in inventory/w5.json's column order, NOT wired (ENG-W5B registers the sheet)
cols = ['id', 'file', 'frame', 'world_best', 'worlds', 'kind', 'layer', 'engine_slot', 'w', 'h', 'walk_y', 'walk_x0', 'walk_x1',
        'float_class', 'made_thing', 'status', 'pokey_scale', 'scale_ok']
layer = {'soft': 'platform', 'trolley': 'danger look', 'part': 'decor near', 'hop': 'platform', 'stump': 'platform'}
rows = []
for r in out:
    if r['name'] == 'wheel':
        continue  # dropped by the lead 12-21 6:06 PM: mint spoke gaps; trolley s23 carries its own wheels
    wy = r.get('walkTopY', r.get('topY'))
    rows.append([f"game/props/w5-props2#{r['name']}", 'src/assets/props/w5-props2.webp', r['name'], 5, [5], f"W5 {r['name']}",
                 layer[r['kind']], f"W5 5-1 {r['kind']} {r['name']}", r['w'], r['h'],
                 None if wy is None else round(wy * SHIP), None, None, 'grounded', True, 'cut, not wired (ART-W5PROPS)',
                 r['pokeyScale'], True])
json.dump({'cols': cols, 'rows': rows}, open(os.path.join(H, 'catalog-rows.json'), 'w'), indent=1)


# phone mocks on World 5's real ground, pieces at the game's zoom (measured from Pokey in each still)
def mock(still, ground, pokey_px, start_x, label, crop=None):
    z = pokey_px / POKEY
    base = Image.open(os.path.join(STILLS, still)).convert('RGBA')
    panels, cur, x = [], base.copy(), start_x
    seq = ['bolsterA', 'mossBedA', 'trolleyFolded', 'trolleyOffer', 'pot', 'rugA', 'cup', 'stumpA', 'wheel',
           'bolsterB', 'mossBedB', 'rugB', 'stumpB']
    for n in seq:
        im, dw, dh, ex = pieces[n]
        w, h = round(dw * z), round(dh * z)
        if x + w > base.width - 10:
            panels.append(cur); cur, x = base.copy(), start_x
        sink = round(3 * z) if ex['kind'] == 'soft' else 0
        cur.alpha_composite(im.resize((w, h), Image.LANCZOS), (x, ground - h + sink))
        x += w + round(14 * z)
    panels.append(cur)
    outp = []
    for i, p in enumerate(panels):
        p = p.convert('RGB'); d = ImageDraw.Draw(p)
        d.rectangle((0, 0, 560, 26), fill=(0, 0, 0)); d.text((6, 6), f'{label} {i + 1}/{len(panels)}: World 5 ground, Pokey as drawn by the game', fill=(255, 255, 0))
        fn = os.path.join(H, f"mock-{label}-{i + 1}.jpg"); p.save(fn, quality=88); outp.append(p if crop is None else p.crop(crop))
    return outp


ups = mock('still-up.png', 978, 140, 290, 'upright-390x844', crop=(0, 620, 780, 1080))
sides = mock('still-side.png', 430, 116, 760, 'sideways-844x390', crop=(0, 180, 1688, 560))
W = 1688
hgt = sum(p.height + 8 for p in sides) + ((len(ups) + 1) // 2) * (ups[0].height + 8) + 40
S = Image.new('RGB', (W, hgt), (24, 24, 28)); yy = 40
ImageDraw.Draw(S).text((8, 12), 'w5-props2 (ART-W5PROPS 12-21): every piece at its game size on 5-1\'s ground beside Pokey, sideways then upright '
                       '(2x device px). Soft pieces sit 3 game px into the ground.', fill=(255, 255, 255))
for p in sides:
    S.paste(p, (0, yy)); yy += p.height + 8
for i, p in enumerate(ups):
    S.paste(p, ((i % 2) * 844, yy)); yy += (p.height + 8) if i % 2 else 0
S.save(os.path.join(H, 'mock-sheet.jpg'), quality=88)
print('sheet', sheet.size, 'pieces', len(out), 'mocks', len(ups), len(sides))
for r in out:
    print(r['name'], r['drawW'], r['drawH'], r.get('walkTopY', ''), r.get('seat', ''), r.get('topY', ''))
