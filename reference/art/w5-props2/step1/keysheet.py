"""Key every take and make step 1's contact sheets (ART-W5PROPS, 12-21).
python keysheet.py <takes dir> <refs dir> <spec.json> <sheet dir>
-> sheet-phone.jpg (every take at its size in the game, on 5-1's ground beside Pokey's idle frame (89 px) and the painted rose armchair;
the A pieces also on bark), sheet-4x.jpg (the same on moss at 4x, from the full takes), each with a .b64 for bringing back by cat.
Keying: the background is the border's median colour; only background-coloured pixels CONNECTED to the border go clear (so a green stem
inside a dark outline survives the mint key); a 3 px soft rim is un-blended from the key colour (no halo); specks under 1% of the
biggest part are dropped. Each label gives the take, its drawn size in game px, and EDGE% (paint touching the frame: over 0 = reject)."""
import base64, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

TAKES, REFS, SPEC, OUT = sys.argv[1:5]
os.makedirs(OUT, exist_ok=True)
SIZE = {'a1': (150, 44), 'a2': (280, 48), 'a3': (240, 40), 'b1': (130, 72), 'b2': (130, 72), 'b3': (30, 30),
        'c1': (62, 50), 'c2': (92, 40), 'c3': (44, 34), 'b4': (44, 36), 'd1': (70, 80)}
POKEY_H, CHAIR = 89, (84, 94)


def key(path):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    h, w, _ = im.shape
    border = np.concatenate([im[0], im[-1], im[:, 0], im[:, -1]])
    bg = np.median(border, axis=0)
    d = np.sqrt(((im - bg) ** 2).sum(2))
    near = d < 60
    lab, n = ndimage.label(near)
    edge_ids = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgm = np.isin(lab, list(edge_ids))
    fg = ~bgm
    lab2, n2 = ndimage.label(fg)
    if n2:
        sizes = ndimage.sum(fg, lab2, range(1, n2 + 1))
        keep = [i + 1 for i, s in enumerate(sizes) if s >= 0.01 * sizes.max()]
        fg = np.isin(lab2, keep)
    alpha = fg.astype(np.float32)
    rim = fg & ~ndimage.binary_erosion(fg, iterations=3)
    soft = np.clip((d - 25) / 55, 0, 1)
    alpha[rim] = np.minimum(alpha[rim], soft[rim])
    a = alpha[..., None]
    rgb = np.where(a > 0.02, (im - (1 - a) * bg) / np.maximum(a, 0.02), 0)
    rgb = np.clip(rgb, 0, 255)
    edge = (fg[0].sum() + fg[-1].sum() + fg[:, 0].sum() + fg[:, -1].sum()) / (2 * (w + h)) * 100
    out = Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), 'RGBA')
    return out, edge


def ground_line(band):
    return round(band.height * 135 / 190)


spec = json.load(open(SPEC))
takes = {}
for it in spec['items']:
    for s in it['seeds']:
        nm = f"{it['name']}-s{s}"
        p = os.path.join(TAKES, nm + '.png')
        if os.path.exists(p):
            takes[nm] = key(p)
print('keyed', len(takes), flush=True)


def fitted(nm, k, box=None):
    im, edge = takes[nm]
    bb = box or im.getbbox()
    c = im.crop(bb)
    W, H = SIZE[nm[:2]]
    sc = min(W / c.width, H / c.height) * k
    return c.resize((max(1, round(c.width * sc)), max(1, round(c.height * sc))), Image.LANCZOS), edge, sc


def scene(width, k, bark=False):
    if bark:
        t = Image.open(os.path.join(REFS, 'bark-tile.png')).convert('RGB')
        t = t.resize((round(t.width * k * 0.5), round(t.height * k * 0.5)))
        g = Image.open(os.path.join(REFS, 'ground51.png')).convert('RGB')
        g = g.resize((round(g.width * k), round(g.height * k)))
        band = Image.new('RGB', (width, g.height))
        for x in range(0, width, g.width):
            band.paste(g, (x, 0))
        gl = ground_line(g)
        for x in range(0, width, t.width):
            band.paste(t, (x, gl - round(4 * k)))
        return band, gl - round(4 * k)
    g = Image.open(os.path.join(REFS, 'ground51.png')).convert('RGB')
    g = g.resize((round(g.width * k), round(g.height * k)))
    band = Image.new('RGB', (width, g.height))
    for x in range(0, width, g.width):
        band.paste(g, (x, 0))
    return band, ground_line(g)


def row(label, entries, k, bark=False, width=None):
    """entries: list of (caption, RGBA image). Pokey and the armchair first, then the entries, all standing on the ground line."""
    pk = Image.open(os.path.join(REFS, 'pokey-idle.png')).convert('RGBA')
    pk = pk.resize((round(pk.width * POKEY_H * k / pk.height), round(POKEY_H * k)), Image.LANCZOS)
    ch = Image.open(os.path.join(REFS, 'armchair-rose.png')).convert('RGBA')
    ch = ch.resize((round(CHAIR[0] * k), round(CHAIR[1] * k)), Image.LANCZOS)
    allp = [('Pokey 89', pk), ('armchair', ch)] + entries
    gap = round(24 * k)
    W = width or sum(im.width + gap for _, im in allp) + gap
    band, gl = scene(W, k, bark)
    band = band.convert('RGBA')
    d = ImageDraw.Draw(band)
    x = gap
    for cap, im in allp:
        band.alpha_composite(im, (x, gl - im.height))
        d.rectangle((x - 1, gl + 4, x + max(60, len(cap) * 6), gl + 16), fill=(0, 0, 0, 170))
        d.text((x + 1, gl + 5), cap, fill=(255, 255, 0, 255))
        x += im.width + gap
    d.rectangle((0, 0, len(label) * 6 + 8, 14), fill=(0, 0, 0, 200))
    d.text((4, 2), label, fill=(255, 255, 255, 255))
    return band.convert('RGB')


def names(prefix):
    return sorted(n for n in takes if n.startswith(prefix))


def build(k):
    rows = []
    for p, lab in (('a1', 'A1 round cushion (150x44)'), ('a2', 'A2 bolster (280x48)'), ('a3', 'A3 moss bed (240x40)')):
        ents = []
        for n in names(p):
            im, e, _ = fitted(n, k)
            ents.append((f'{n} {round(im.width / k)}x{round(im.height / k)} E{e:.0f}', im))
        rows.append(row(lab + ' on 5-1 moss', ents, k))
        if k == 1:
            rows.append(row(lab + ' on bark', ents, k, bark=True))
    # B1 and its B2 cut with ONE box and ONE scale, so the pair lines up as it will in the game
    b1e, b2e = [], []
    for n in names('b1'):
        s = n.split('-s')[-1]
        im1 = takes[n][0]
        box = im1.getbbox()
        mine = [m for m in names('b2') if f'from{s}-' in m]
        for m in mine:
            b2b = takes[m][0].getbbox()
            box = (min(box[0], b2b[0]), min(box[1], b2b[1]), max(box[2], b2b[2]), max(box[3], b2b[3]))
        f1, e1, _ = fitted(n, k, box)
        b1e.append((f'{n} {round(f1.width / k)}x{round(f1.height / k)} E{e1:.0f}', f1))
        for m in mine:
            f2, e2, _ = fitted(m, k, box)
            b2e.append((f'{m} E{e2:.0f}', f2))
    rows.append(row('B1 trolley, seat folded (130x72)', b1e, k))
    rows.append(row('B2 the same, seat offered (edit of each B1)', b2e, k))
    ents = []
    for n in names('b3') + names('b4') + names('d1'):
        im, e, _ = fitted(n, k)
        ents.append((f'{n} E{e:.0f}', im))
    for n in names('c'):
        im, e, _ = fitted(n, k)
        ents.append((f'{n} {round(im.width / k)}x{round(im.height / k)} E{e:.0f}', im))
    rows.append(row('B3 wheel 30, B4 seat 44x36, D1 stump 70x80 + C hops: C1 pot 62x50, C2 rug 92x40, C3 cup 44x34', ents, k))
    W = max(r.width for r in rows)
    sheet = Image.new('RGB', (W, sum(r.height + 4 for r in rows)), (20, 20, 24))
    y = 0
    for r in rows:
        sheet.paste(r, (0, y)); y += r.height + 4
    return sheet


for k, nm, q in ((1, 'sheet-phone.jpg', 90), (4, 'sheet-4x.jpg', 80)):
    sh = build(k)
    f = os.path.join(OUT, nm)
    sh.save(f, quality=q)
    open(f + '.b64', 'w').write(base64.b64encode(open(f, 'rb').read()).decode())
    print(nm, sh.size, os.path.getsize(f), flush=True)
