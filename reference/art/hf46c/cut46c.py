"""Cut spec-46c (the lead, 12-17, for ENG-46C): 4-6's wind column, its crown, the rest nook. Files are 2x world; Pokey is 89 world.
In the HF sandbox:  python cut46c.py <out dir> <cut dir> tile=<take> crown=<take> nook=<take>   (take = e.g. wind-tile-s23)
Wind is light on black: alpha from light, coloured a pale teal-grey with some of the painting's own tint. The nook is keyed off magenta.
  wind-tile 400x800 (200x400 world, repeats top to bottom), wind-crown 400x300 (200x150 world), rest-nook 1400 px wide (700 world).
Writes <name>.webp, sizes.json, check46c.jpg (each over the falls colour and over a pale sky, Pokey's box 178 px in red), and .b64 of each."""
import sys, os, json, base64
import numpy as np
from PIL import Image, ImageDraw

FALLS, SKY = (34, 62, 66), (196, 214, 210)
D, OUT = sys.argv[1], sys.argv[2]
pick = dict(a.split('=') for a in sys.argv[3:])
os.makedirs(OUT, exist_ok=True)


def lum_alpha(im, lo=14.0, hi=235.0, tint=(214, 236, 232), own=0.45):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    al = np.clip((a.max(-1) - lo) / (hi - lo), 0, 1)
    c = np.clip(a / np.maximum(al, 0.25)[..., None], 0, 255)
    c = own * c + (1 - own) * np.array(tint, np.float32)
    return Image.fromarray(np.dstack([c, al * 255]).astype(np.uint8), 'RGBA')


def key(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    border = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    bg = np.median(border, axis=0)
    alpha = np.clip((np.sqrt(((a - bg) ** 2).sum(-1)) - 38.0) / 82.0, 0, 1)
    c = np.clip((a - (1 - alpha[..., None]) * bg) / np.maximum(alpha, 1e-3)[..., None], 0, 255)
    spill = np.minimum(c[..., 0], c[..., 2]) - c[..., 1]          # magenta cast: red and blue both above green
    fix = np.clip(spill, 0, None)[..., None] * np.array([1.0, 0.0, 1.0])
    c = np.clip(c - fix * (alpha < 0.98)[..., None], 0, 255)
    from scipy import ndimage
    lab, n = ndimage.label(alpha > 0.5)
    if n > 1:
        sizes = ndimage.sum(np.ones_like(alpha), lab, range(1, n + 1))
        keep = ndimage.binary_dilation(lab == 1 + int(np.argmax(sizes)), iterations=6)
        alpha = np.where(keep, alpha, 0)
    out = Image.fromarray(np.dstack([c, alpha * 255]).astype(np.uint8), 'RGBA')
    return out.crop(out.getbbox())


def wrap_v(im, band):
    a = np.asarray(im).astype(np.float32)
    h = a.shape[0]
    t = a[band:h].copy()
    w = np.linspace(0, 1, band)[:, None, None]
    t[-band:] = a[h - band:h] * (1 - w) + a[:band] * w
    return Image.fromarray(np.clip(t, 0, 255).astype(np.uint8), im.mode)


def load(n):
    return Image.open(os.path.join(D, n + '.png')).convert('RGB')


files, sizes = {}, {}


def save(name, im, q):
    p = os.path.join(OUT, name + '.webp')
    im.save(p, 'WEBP', quality=q, method=6)
    files[name] = im
    sizes[name] = {'px': list(im.size), 'world': [round(im.width / 2), round(im.height / 2)], 'bytes': os.path.getsize(p)}
    open(p + '.b64', 'w').write(base64.b64encode(open(p, 'rb').read()).decode())


w = lum_alpha(load(pick['tile']))
W, H = w.size
r0, r1 = int(H * 0.06), int(H * 0.80)                     # below ~0.85 the painter adds a strip of ground and its shadow
cols = np.asarray(w.crop((0, r0, W, r1)))[..., 3].mean(0) / 255
xs = np.nonzero(cols > 0.03)[0]
x0, x1 = int(xs[0]), int(xs[-1]) + 1                         # the strokes' own width, kept in proportion (no squash)
A = 400 / 860
h = min(r1 - r0, round((x1 - x0) / A))
cw, cx, cy = round(h * A), (x0 + x1) // 2, (r0 + r1) // 2
box = (max(0, cx - cw // 2), cy - h // 2, max(0, cx - cw // 2) + cw, cy - h // 2 + h)
save('wind-tile', wrap_v(w.crop(box).resize((400, 860), Image.LANCZOS), 60), 84)
cr = lum_alpha(load(pick['crown']))  # its bottom tenth is a strip of ground the painter added: cut off
save('wind-crown', cr.crop((0, 0, cr.width, int(cr.height * 0.9))).resize((400, 300), Image.LANCZOS), 84)
k = key(load(pick['nook']))
save('rest-nook', k.resize((1400, round(k.height * 1400 / k.width)), Image.LANCZOS), 86)
sizes['_picks'] = pick
json.dump(sizes, open(os.path.join(OUT, 'sizes.json'), 'w'), indent=1)

C = Image.new('RGB', (2 * 1480, 1000), FALLS)
C.paste(Image.new('RGB', (1480, 1000), SKY), (1480, 0))
dr = ImageDraw.Draw(C)
for ox in (0, 1480):
    t = Image.new('RGBA', (400, 800 * 1 + 300 - 60), (0, 0, 0, 0))
    t.alpha_composite(files['wind-crown'], (0, 0))
    t.alpha_composite(files['wind-tile'], (0, 240))
    t = t.resize((t.width * 9 // 10, t.height * 9 // 10))
    C.alpha_composite(t, (ox + 20, 20)) if C.mode == 'RGBA' else C.paste(t, (ox + 20, 20), t)
    n = files['rest-nook'].resize((1000, round(files['rest-nook'].height * 1000 / 1400)))
    C.paste(n, (ox + 420, 400), n)
    dr.rectangle((ox + 420 + 60, 400 + n.height - 10 - 178 * 1000 // 1400, ox + 420 + 60 + 130 * 1000 // 1400, 400 + n.height - 10), outline=(230, 40, 40), width=3)
C.save(os.path.join(OUT, 'check46c.jpg'), quality=74)
open(os.path.join(OUT, 'check46c.jpg.b64'), 'w').write(base64.b64encode(open(os.path.join(OUT, 'check46c.jpg'), 'rb').read()).decode())
print(json.dumps(sizes))
