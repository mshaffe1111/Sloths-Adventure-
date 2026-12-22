"""Every take keyed and drawn at its game size beside Pokey (89 px) on World 5's ground, 2 device px per game px (ART-W5C).
python gamesheet.py <out.jpg> <name prefix>...  One row a piece. Labels: take, drawn size, E = % of the frame's edge touched by paint.
sizes.json holds each piece's box in game px, how it sits ("ground", "hang", "air") and, for a pose, "like": the piece whose scale it keeps."""
import base64, glob, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
F, PRE = sys.argv[1], sys.argv[2:]
SIZES = json.load(open('sizes.json')); K = 2


def key(path):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32); h, w, _ = im.shape
    bg = np.median(np.concatenate([im[0], im[-1], im[:, 0], im[:, -1]]), axis=0)
    d = np.sqrt(((im - bg) ** 2).sum(2)); lab, _ = ndimage.label(d < 55)
    ids = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(ids)) & ~(d < 22)
    l2, n = ndimage.label(fg)
    if n:
        z = ndimage.sum(fg, l2, range(1, n + 1)); fg = np.isin(l2, [i + 1 for i, s in enumerate(z) if s >= 0.004 * z.max()])
    rim = fg & ~ndimage.binary_erosion(fg, iterations=3); al = fg.astype(np.float32)
    al[rim] = np.minimum(al[rim], np.clip((d - 25) / 55, 0, 1)[rim]); a = al[..., None]
    rgb = np.clip(np.where(a > .02, (im - (1 - a) * bg) / np.maximum(a, .02), 0), 0, 255)
    e = (fg[0].sum() + fg[-1].sum() + fg[:, 0].sum() + fg[:, -1].sum()) / (2 * (w + h)) * 100
    return Image.fromarray(np.dstack([rgb, al * 255]).astype(np.uint8), 'RGBA'), e


def scale(name, im):
    z = SIZES[name]
    if z.get('like'):
        ref = sorted(glob.glob(f"out/pick-{z['like']}.png") or glob.glob(f"out/{z['like']}-s*.png"))
        r = key(ref[0])[0]
        return scale(z['like'], r) * r.width / im.width
    b = im.getbbox(); W, H = z['box']
    return min(W / (b[2] - b[0]), H / (b[3] - b[1]))


G = Image.open('refs/ground51.png').convert('RGB'); PK = Image.open('refs/pokey-idle.png').convert('RGBA')
PK = PK.resize((round(PK.width * 89 * K / PK.height), 89 * K), Image.LANCZOS)
rows = []
for name in PRE:
    ents = []
    for p in sorted(glob.glob(f'out/{name}-s[0-9]*.png')):
        im, e = (Image.open(p).convert('RGBA'), 0) if SIZES[name].get('full') else key(p)
        if not im.getbbox():
            continue
        s = scale(name, im) * K; c = im.crop(im.getbbox())
        c = c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.LANCZOS)
        ents.append((f"{os.path.basename(p)[:-4]} {c.width // K}x{c.height // K} E{e:.0f}", c))
    if not ents:
        print('no takes', name); continue
    H = max([PK.height] + [c.height for _, c in ents]) + 40 * K; g = G.resize((G.width * K, G.height * K)); gl = round(g.height * 135 / 190)
    W = PK.width + sum(max(c.width, 170) + 24 for _, c in ents) + 60
    top = max(0, H - 40 * K - gl); band = Image.new('RGBA', (W, top + g.height), (42, 62, 108, 255))
    for x in range(0, W, g.width):
        band.paste(g, (x, top))
    y0 = top + gl; d = ImageDraw.Draw(band); band.alpha_composite(PK, (12, y0 - PK.height)); x = PK.width + 36
    for t, c in ents:
        y = 16 if SIZES[name].get('sit') == 'hang' else y0 - c.height - (30 * K if SIZES[name].get('sit') == 'air' else 0)
        band.alpha_composite(c, (x, max(0, y))); d.rectangle((x, y0 + 6, x + len(t) * 6 + 4, y0 + 18), fill=(0, 0, 0, 190))
        d.text((x + 2, y0 + 7), t, fill=(255, 255, 0)); x += max(c.width, 170) + 24
    rows.append(band.convert('RGB').crop((0, 0, W, min(band.height, y0 + 26))))
S = Image.new('RGB', (max(r.width for r in rows), sum(r.height + 4 for r in rows)), (20, 20, 24)); y = 0
for r in rows:
    S.paste(r, (0, y)); y += r.height + 4
for q in range(88, 25, -4):
    S.save(F, quality=q)
    if os.path.getsize(F) < 140000:
        break
s = base64.b64encode(open(F, 'rb').read()).decode()
n = [open(f'{F}.p{k}', 'w').write(s[i:i + 95000]) for k, i in enumerate(range(0, len(s), 95000))]
print(F, S.size, 'q', q, os.path.getsize(F), len(n), 'parts')
