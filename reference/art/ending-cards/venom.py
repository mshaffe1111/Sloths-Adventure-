"""THE ENDING'S CARD OF VENOM FANG (ART-W6, 12-30; $0): the snake one ties in 1-10, scratched under his chin, and without the General's collar, for this is weeks after. Before, it showed another snake.
python3 reference/art/ending-cards/venom.py   (from src/venom-fang-before.webp; the forest behind the old one is taken from the mailman's and the squirrels' cards, painted over the same scene;
he himself is src/venom-body.webp, which is reference/art/w1-knot/src/story-calm.webp, and his faces venom-bliss.png and venom-calm.png are knot.webp's)"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
R = Path(__file__).resolve().parents[3]; C = R / 'src/assets/story/cards'; INK = (24, 14, 13)
old = np.asarray(Image.open(Path(__file__).parent / 'src/venom-fang-before.webp').convert('RGB')).astype(float); mail, squ = [np.asarray(Image.open(C / f'{n}.webp').convert('RGB')).astype(float) for n in ('mailman', 'squirrels')]; H, W = old.shape[:2]; OX, OY = 560, 380
def area(p, soft=0, size=(W, H), o=(OX, OY)):
    m = Image.new('L', (size[0] * 2, size[1] * 2), 0); ImageDraw.Draw(m).polygon([((x + o[0]) * 2, (y + o[1]) * 2) for x, y in p], fill=255); m = m.resize(size, Image.BOX); return np.asarray(m.filter(ImageFilter.GaussianBlur(soft)) if soft else m) / 255.
# THE OLD ONE'S PLACE (px from OX, OY), and not Pokey's hand
gone = area([(364, 40), (530, 36), (580, 52), (650, 58), (716, 120), (728, 205), (784, 262), (800, 330), (846, 430), (836, 506), (800, 552), (610, 548), (440, 548), (322, 536), (287, 480), (287, 414), (302, 344), (346, 302), (372, 300), (380, 262), (392, 246), (388, 214), (388, 190), (384, 168), (376, 146)])
def lay(base, src, where, dx=0, soft=9):
    """`src`, moved dx px to the right, into `where`; its light brought to the picture's along the seam"""
    s = np.roll(src, dx, 1); m = area(where, soft); ring = (m > .02) & (m < .6) & (gone < .5); off = np.median((base - s)[ring], 0) * .8 if ring.sum() > 80 else 0; return base * (1 - m[..., None]) + np.clip(s + off, 0, 255) * m[..., None]
bg = old.copy()
bg = lay(bg, mail, [(440, 20), (660, 20), (660, 556), (440, 556)], -152, 10)
bg = lay(bg, mail, [(606, 20), (900, 20), (900, 560), (606, 560)], 0, 12)
bg = lay(bg, mail, [(250, 280), (480, 280), (480, 556), (250, 556)], -330, 10)
bg = lay(bg, mail, [(330, 96), (452, 96), (452, 312), (330, 312)], -238, 8)
bg = lay(bg, squ, [(330, 20), (458, 20), (458, 96), (330, 96)], 0, 7)
# (a soft edge, for the forest behind is not quite the same in each; a hard one at Pokey)
pokey = area([(-200, -100), (296, 20), (300, 150), (340, 172), (386, 146), (388, 214), (378, 262), (340, 304), (292, 296), (286, 420), (290, 500), (270, 540), (-200, 560)]); near = np.asarray(Image.fromarray(((N.binary_dilation(gone > .5, iterations=20)) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(9))) / 255.; near *= 1 - np.asarray(Image.fromarray((pokey * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))) / 255.; g = np.maximum(near, gone); bg = old * (1 - g[..., None]) + bg * g[..., None]
# HIM: his coils and neck, and on them the face he has when he is scratched
D = Path(__file__).parent / 'src'; him = Image.open(D / 'venom-body.webp').convert('RGBA'); J = np.array([605.9, 389.4]); way = np.array([.545, -.838]); a = np.asarray(him).astype(float).copy(); yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
along = (xx - J[0]) * way[0] + (yy - J[1]) * way[1]; a[..., 3] *= np.clip(1 - (along - 2) / 3, 0, 1); body = Image.fromarray(a.round().astype('uint8'), 'RGBA')
def edge(im, line, off, fill, Z=3, r=3.1):
    """one line where the rig had laid short straight bits: what stands out beyond it goes, what was a notch inside it is filled"""
    from scipy.interpolate import make_interp_spline
    p = np.array(line, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; f = make_interp_spline(t, p, 3); c = f(np.linspace(0, t[-1], 80)); n = np.gradient(c, axis=0); n = np.stack([-n[:, 1], n[:, 0]], 1) / np.hypot(*n.T)[:, None] * off
    def box(q): m = Image.new('L', (im.width * Z, im.height * Z)); ImageDraw.Draw(m).polygon([tuple(v * Z) for v in q], fill=255); return np.asarray(m.resize(im.size, Image.BOX)) / 255.
    a = np.asarray(im).astype(float); a[..., 3] *= 1 - box(np.r_[c, (c + n)[::-1]]); bad = (a[..., :3].sum(-1) < 250) | (a[..., 3] < 250); i = box(np.r_[c, (c - n * .5)[::-1]]) * bad; m = N.gaussian_filter(i, .8)[..., None]; a[..., :3] = a[..., :3] * (1 - m) + np.array(fill) * m; a[..., 3] = np.where(i > .5, 255, a[..., 3])
    o = Image.fromarray(a.round().clip(0, 255).astype('uint8'), 'RGBA'); l = Image.new('L', (im.width * Z, im.height * Z)); d = ImageDraw.Draw(l)
    for x, y in f(np.linspace(0, t[-1], 1400)): d.ellipse([(x - r) * Z, (y - r) * Z, (x + r) * Z, (y + r) * Z], fill=255)
    k = Image.new('RGBA', im.size, INK + (0,)); k.putalpha(l.resize(im.size, Image.BOX)); o.alpha_composite(k); return o
def clean(body):
    a = np.asarray(body).astype(float).copy(); hole = N.binary_closing(a[..., 3] > 200, iterations=9) & (a[..., 3] < 200); hole[:int(J[1] + 60)] = False; a[hole] = (20, 42, 36, 255); body = Image.fromarray(a.round().astype('uint8'), 'RGBA')
    body = edge(body, [(585, 262), (548, 305), (512, 368), (484, 446), (466, 524), (458, 610)], 26, (72, 140, 114)); body = edge(body, [(700, 408), (668, 432), (642, 474), (626, 536), (618, 620)], -26, (222, 200, 168))
    a = np.asarray(body).astype(float).copy(); q = (a[..., 0] > 90) & (a[..., 1] < 85) & (yy > 395) & (yy < 480) & (xx > 630) & (xx < 730); a[N.binary_dilation(q, iterations=2)] *= (1, 1, 1, 0); body = Image.fromarray(a.round().astype('uint8'), 'RGBA')
    l = Image.new('RGBA', (body.width * 3, body.height * 3), INK + (0,)); ImageDraw.Draw(l).line([(x * 3, y * 3) for x, y in ((484, 851), (520, 856), (577, 858), (630, 856), (668, 850))], fill=INK + (255,), width=17, joint='curve'); body.alpha_composite(l.resize(body.size, Image.LANCZOS)) # (where his neck goes down behind the front coil)
    return body
def whole(body, face, ax, ay, k=440 / 242):
    f = Image.open(D / f'{face}.png').convert('RGBA'); f = f.resize((round(f.width * k), round(f.height * k)), Image.LANCZOS); body = body.copy(); body.alpha_composite(f, (round(J[0] - ax * k), round(J[1] - ay * k))); return clean(body)
whole(body, 'venom-calm', 65.8, 128.6).save(D / 'venom-free.png') # (for the Golem's council: council.py)
body = whole(body, 'venom-bliss', 63.5, 122.6)
# INTO THE PICTURE: as tall as the old one was, turned to Pokey, his chin at Pokey's claws; softened and shaded as the painting is
b = body.crop(body.getbbox()).transpose(Image.FLIP_LEFT_RIGHT); h = 486; b = b.resize((round(b.width * h / b.height), h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(.5)); X, Y = OX + 340, OY + 56
c = np.asarray(b).astype(float); v = np.linspace(0, 1, h)[:, None, None]; c[..., :3] = c[..., :3] * (1.03 - .24 * v) * np.array((1.0, .985, .93)); b = Image.fromarray(c.round().clip(0, 255).astype('uint8'), 'RGBA')
out = Image.fromarray(bg.round().clip(0, 255).astype('uint8')).convert('RGBA'); sh = Image.new('L', (W, H)); ImageDraw.Draw(sh).ellipse((X - 14, Y + h - 74, X + b.width + 20, Y + h + 16), fill=150); dark = Image.new('RGBA', (W, H), (10, 18, 16, 0)); dark.putalpha(sh.filter(ImageFilter.GaussianBlur(9))); out.alpha_composite(dark); out.alpha_composite(b, (X, Y))
# (Pokey's hand stays before him; and blades of the old ground before his coils)
hand = area([(296, 140), (388, 140), (388, 300), (296, 320)], 1) * (1 - np.clip(gone * 1.5, 0, 1)); o = np.asarray(out.convert('RGB')).astype(float); o = o * (1 - hand[..., None]) + old * hand[..., None]
Image.fromarray(o.round().clip(0, 255).astype('uint8')).save(C / 'venom-fang.webp', quality=90, method=6); print((C / 'venom-fang.webp').stat().st_size, b.size)
