"""ART-W5SLEEPY (12-21): how far a take's line and colour are from Pokey's own idle frame (the lead: "side by side at 89 px I cannot
tell which is new"). python measure.py <takes dir> <spec.json> [take px, default 512] -> a table (markdown) on stdout.
Each figure is keyed and brought to ATLAS scale (standing Pokey 200 px, 2.25x game size: the line is ~2 px there, so its width can
be counted) and to GAME scale (standing 89 px). Measured:
- line L: mean luminance (0-255) of the darkest third of the pixels in the figure's outermost 1-px ring (lower = blacker outline);
- line w: how many px inward from the edge stay darker than 0.7 x the fur's luminance (median over the edge), at atlas scale;
- line hue: mean RGB of those dark edge pixels (his own line is a warm brown, not black);
- fur: mean RGB of brown fur pixels away from the edge (not cream belly/face, not dark patches); sat: mean saturation 0-1 of the fur.
Takes are scaled by the source's scale (the paint canvas px per atlas px), as on the contact sheets."""
import json, os, sys, colorsys, io, urllib.request
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
TD, SPEC = sys.argv[1], json.load(open(sys.argv[2]))
TS = int(sys.argv[3]) if len(sys.argv) > 3 else 512
GH = 'https://raw.githubusercontent.com/mshaffe1111/Sloths-Adventure-/c5c433d56f36ddcdee1966c2099bbcf21e76e4c4/src/assets/hero/hero-standard.webp'
HERO = Image.open(io.BytesIO(urllib.request.urlopen(GH).read())).convert('RGBA')
IDLE = HERO.crop((674, 478, 801, 687))
WPX = 89.1 / 200


def key(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.int32)
    bg = np.median(np.concatenate([a[:6, :6].reshape(-1, 3), a[:6, -6:].reshape(-1, 3), a[-6:, :6].reshape(-1, 3), a[-6:, -6:].reshape(-1, 3)]), 0)
    d = np.sqrt(((a - bg) ** 2).sum(2))
    al = np.clip((d - 16) / 22, 0, 1)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    al[(b > r + 50) & (b > g + 25)] = 0
    return Image.fromarray(np.dstack([a, (al * 255).astype(np.int32)]).astype(np.uint8), 'RGBA')


def stats(im):
    a = np.asarray(im).astype(float)
    m = a[..., 3] > 200
    m = ndi.binary_fill_holes(ndi.binary_opening(m, iterations=1))
    lum = a[..., :3] @ [0.299, 0.587, 0.114]
    dist = ndi.distance_transform_edt(m)
    rgb = a[..., :3]
    mx, mn = rgb.max(2), rgb.min(2)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    fur = m & (dist > 4) & (rgb[..., 0] > rgb[..., 1]) & (rgb[..., 1] > rgb[..., 2]) & (lum > 85) & (lum < 175) & (rgb[..., 0] - rgb[..., 2] > 45)
    furL = lum[fur].mean() if fur.any() else 128
    ring = m & (dist <= 1.0)
    rl = np.sort(lum[ring]); dark = rl[: max(1, len(rl) // 3)]
    lineL = dark.mean()
    thr = rl[len(rl) // 3] if len(rl) > 3 else 0
    darkring = ring & (lum <= thr)
    lineRGB = rgb[darkring].mean(0)
    # width: per depth 1..6, share of edge-band pixels darker than 0.7 x fur
    w = 0
    for k in range(1, 7):
        band = m & (dist > k - 1) & (dist <= k)
        if band.any() and np.median(lum[band]) < 0.7 * furL:
            w = k
        else:
            break
    return lineL, w, lineRGB, rgb[fur].mean(0) if fur.any() else np.array([0, 0, 0]), sat[fur].mean() if fur.any() else 0


def at(im, k):
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


rows = []
def add(name, im_atlas):
    A = stats(im_atlas)
    G = stats(at(im_atlas, WPX))
    rows.append((name, A, G))

add('IDLE (his own)', IDLE)
for it in SPEC['items']:
    cw, ch = it['crop'][2] - it['crop'][0], it['crop'][3] - it['crop'][1]
    sc = min(it['w'] * (1 - 2 * it['margin']) / cw, it['h'] * (1 - 2 * it['margin']) / ch) * TS / 1024
    for tk in it['takes']:
        p = os.path.join(TD, f"{it['name']}-s{tk['seed']}.webp")
        if os.path.exists(p):
            im = key(p); im = im.crop(im.getbbox())
            add(f"{it['name']} s{tk['seed']} L{tk['lora']}", at(im, 1 / sc))
f = lambda c: '%d,%d,%d' % tuple(int(round(v)) for v in c)
print('| take | line L atlas | line w atlas px | line RGB | fur RGB | fur sat | line L game | fur RGB game |')
print('|---|---|---|---|---|---|---|---|')
for n, A, G in rows:
    print(f'| {n} | {A[0]:.0f} | {A[1]} | {f(A[2])} | {f(A[3])} | {A[4]:.2f} | {G[0]:.0f} | {f(G[3])} |')
