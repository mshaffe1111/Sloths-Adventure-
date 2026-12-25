"""small tools for World 9's mood stills (ART-W6): everything is cut from paint the game already ships; what is drawn here is small (a stick, a lamp's post, lettering, light)"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy.ndimage import gaussian_filter as blur, distance_transform_edt as far, label, binary_fill_holes as fill, binary_dilation as grow, map_coordinates as pick, maximum_filter1d
G = sys.argv[1].rstrip('/') + '/src/assets/'; INK = (38, 26, 30)
A = lambda p: Image.open(G + p).convert('RGBA')
arr = lambda im: np.array(im).astype(float)
pic = lambda a: Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
smooth = lambda e0, e1, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - e0) / (e1 - e0), 0, 1))
def put(base, im, x, y, w=None, turn=0, flip=False, foot=False, tint=None, k=1.0):
    """im so wide (w), its middle at x, its top (or its foot) at y"""
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if w: im = im.resize((int(w), max(1, int(im.height * w / im.width))), Image.LANCZOS)
    if turn: im = im.rotate(turn, Image.BICUBIC, expand=True)
    if tint: a = arr(im); a[..., :3] = a[..., :3] * (1 - k) + a[..., :3] * np.array(tint) / 255 * k; im = pic(a)
    base.alpha_composite(im, (int(x - im.width / 2), int(y - im.height if foot else y))) if x - im.width / 2 >= 0 and (y - im.height if foot else y) >= 0 else base.paste(im, (int(x - im.width / 2), int(y - im.height if foot else y)), im)
def part(im, box=None):
    """the biggest thing in this box of a sheet"""
    im = im.crop(box) if box else im; a = arr(im); L, n = label(a[..., 3] > 40); s = np.bincount(L.ravel()); s[0] = 0; m = grow(L == s.argmax(), iterations=2); a[..., 3] *= m; o = pic(a); return o.crop(o.getbbox())
def light(base, m, col, k, how='add'):
    """light (or shade) of this colour where m (0..1) is"""
    a = arr(base); m = (m * k)[..., None]; c = np.array(col, float)
    a[..., :3] = a[..., :3] + c * m if how == 'add' else 255 - (255 - a[..., :3]) * (1 - c / 255 * m) if how == 'screen' else a[..., :3] * (1 - m + c / 255 * m); return pic(a)
def stick(d, pts, w, k=4, col=(122, 82, 52), hi=(166, 118, 76)):
    P = [(x * k, y * k) for x, y in pts]; n = len(P)
    for c, e in ((INK, 5), (col, 0)):
        for i in range(n - 1): t = i / max(1, n - 1); q = (w * (1 - 0.25 * t) + e) * k; d.line([P[i], P[i + 1]], fill=c + (255,), width=int(q)); d.ellipse([P[i][0] - q / 2, P[i][1] - q / 2, P[i][0] + q / 2, P[i][1] + q / 2], fill=c + (255,)); d.ellipse([P[i + 1][0] - q / 2, P[i + 1][1] - q / 2, P[i + 1][0] + q / 2, P[i + 1][1] + q / 2], fill=c + (255,))
    for i in range(n - 1): d.line([(P[i][0] - w * k * 0.2, P[i][1]), (P[i + 1][0] - w * k * 0.2, P[i + 1][1])], fill=hi + (255,), width=max(1, int(w * k * 0.2)))
def over(base, draw, k=4):
    """draw(d) at k times the size, laid on"""
    im = Image.new('RGBA', (base.width * k, base.height * k)); draw(ImageDraw.Draw(im)); base.alpha_composite(im.resize(base.size, Image.LANCZOS))
def ground(near, x0, w, k, deep):
    """a backdrop's front strip as ground: its top edge level"""
    a = arr(near.crop((x0, 0, x0 + int(w / k), near.height))); top = np.argmax(a[..., 3] > 200, 0).astype(float); s = blur(maximum_filter1d(top, 320, mode='nearest'), 60); out = np.zeros((int(deep / k) + 4, a.shape[1], 4))
    for i in range(a.shape[1]): y = np.clip(np.arange(out.shape[0]) + int(s[i]) + 8, 0, a.shape[0] - 1); out[:, i] = a[y, i]
    out[..., 3] = 255; return pic(out).resize((w, deep), Image.LANCZOS)
