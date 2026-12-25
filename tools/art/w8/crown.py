"""THE TREETOPS HE RUNS ON in 8-1, cut from the sunset's own trees (ENG-W5T): the leafy tops of w8sunset's middle strip, laid flat for his feet, their underside ended in leaf rounds with the painting's dark line,
   and a trunk from World 8's own kit. Each piece twice: in the shade, and with the sun on it. No picture is bought.
   python3 tools/art/w8/crown.py <out file>
   Rows (2 px to a world px): 0 shade, 200 sun. Columns: 0 the left end (190 px), 190 the middle (480 px, runs on into itself), 670 the right end (190 px), 880 the trunk (96 px, 200 tall, runs on downward).
   He stands 20 px under the top of the cell; an end is 95 world px wide, of which the outer 20 hang over."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
M = np.array(Image.open('src/assets/backdrops/w8sunset-mid.webp').convert('RGBA')).astype(float); K = np.array(Image.open('src/assets/kits/w8.webp').convert('RGBA')).astype(float)
H, TOP = 200, 40; INK = np.array([26, 20, 34.])
def smooth(v, n): p = np.pad(v, n, 'edge'); k = np.exp(-np.linspace(-2, 2, 2 * n + 1) ** 2); return np.convolve(p, k / k.sum(), 'valid')
def flat(x0, x1):
    """columns x0..x1 of the leafy tops, each slid so the top runs level (its small points stay)"""
    c = M[700:1040, x0:x1]; top = np.argmax(c[..., 3] > 150, axis=0).astype(float); s = smooth(top, 26); out = np.zeros((H, x1 - x0, 4))
    for i in range(x1 - x0):
        d = int(round(s[i])) - TOP; y = np.arange(H) + d; ok = (y >= 0) & (y < c.shape[0]); out[ok, i] = c[y[ok], i]
    # (no hole and no haze in it)
    a = out[..., 3]; f = np.stack([np.array(Image.fromarray(np.where(a > 200, out[..., k], 0).astype('uint8')).filter(ImageFilter.GaussianBlur(9))).astype(float) for k in range(3)], 2); g = np.array(Image.fromarray(((a > 200) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(9))).astype(float)[..., None] / 255
    out[..., :3] = np.where((a > 200)[..., None], out[..., :3], f / np.maximum(g, 0.05))
    # (a clean top: what is haze there goes)
    b = np.array(Image.fromarray((a > 170).astype('uint8') * 255).filter(ImageFilter.MedianFilter(7))).astype(float); out[..., 3] = b; return out
def under(img, x_of, rounds, ends):
    """its underside: leaf rounds along `rounds`, closed by the dark line"""
    h, w = img.shape[:2]; k = 4; sh = Image.new('L', (w * k, h * k), 0); d = ImageDraw.Draw(sh)
    for o in ((-480, 0, 480) if x_of else (0,)):
        P = [(x + o, y) for x, y, r in rounds] + ([(rounds[0][0] + o + 480, rounds[0][1])] if x_of else []); d.polygon([(p[0] * k, p[1] * k) for p in P] + [(P[-1][0] * k, 0), (P[0][0] * k, 0)], fill=255)
        for x, y, r in rounds: d.ellipse([(x + o - r) * k, (y - r) * k, (x + o + r) * k, (y + r) * k], fill=255)
    inn = np.array(sh.filter(ImageFilter.MinFilter(4 * k + 1)).resize((w, h), Image.LANCZOS)).astype(float) / 255; sh = np.array(sh.resize((w, h), Image.LANCZOS)).astype(float) / 255
    yy, xx = np.mgrid[:h, :w]; low = yy > (TOP + 34 if not ends else np.where(xx < 70, TOP + 8, TOP + 34)); line = np.clip(sh - inn, 0, 1) * low; img = img.copy(); solid = np.where(low, 255, img[..., 3])
    img[..., :3] = img[..., :3] * (1 - line[..., None]) + INK * line[..., None]; img[..., 3] = np.minimum(solid, 255) * np.where(low, sh, 1)
    # (and the line round its top)
    al = Image.fromarray(np.tile(img[..., 3], (1, 3)).astype('uint8')) if x_of else Image.fromarray(np.pad(img[..., 3], ((0, 0), (w, 0)), mode='constant').astype('uint8')); al = Image.fromarray(np.hstack([np.array(al), np.tile(img[:, -1:, 3], (1, w))]).astype('uint8')) if not x_of else al
    e = np.array(al.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(0.7))).astype(float)[:, w:2 * w] / 255; edge = np.clip(img[..., 3] / 255 - e, 0, 1) * ~low; img[..., :3] = img[..., :3] * (1 - edge[..., None]) + INK * edge[..., None]
    img[..., 3] = np.array(Image.fromarray(img[..., 3].astype('uint8')).filter(ImageFilter.GaussianBlur(0.6))); return img
def tone(img, sun, wood=False):
    rgb, l = img[..., :3], (img[..., :3] @ [0.3, 0.55, 0.15]) / 255; t = np.clip((l - 0.08) / (0.4 if not wood else 0.55), 0, 1); yy = np.arange(img.shape[0])[:, None]
    ks = [0, 0.3, 0.7, 1]; cs = ([[52, 26, 20], [122, 66, 28], [186, 112, 44], [236, 170, 84]] if wood else [[40, 34, 16], [104, 92, 26], [178, 150, 44], [238, 206, 96]]) if sun else ([[24, 20, 36], [60, 48, 68], [98, 80, 92], [136, 116, 120]] if wood else [[18, 26, 36], [40, 66, 66], [72, 108, 88], [116, 150, 116]])
    if not wood: t = np.clip(t + np.clip((TOP + 46 - yy) / 90.0, -0.22, 0.34), 0, 1)       # (the light comes from above)
    g = np.stack([np.interp(t, ks, [c[i] for c in cs]) for i in range(3)], -1); return np.dstack([g * 0.86 + rgb * 0.14, img[..., 3]])
if __name__ == '__main__':
    L = flat(250, 440); R1 = [(24, 62, 18), (22, 82, 16), (34, 98, 17), (52, 112, 19), (80, 122, 20), (110, 126, 19), (140, 124, 20), (172, 126, 19), (200, 124, 19)]; L = under(L, False, R1, True)
    N = 480; m = flat(830, 830 + N + 70); f = np.linspace(0, 1, 70)[None, :, None]; m[:, :70] = m[:, N:N + 70] * (1 - f) + m[:, :70] * f; m = m[:, :N]
    rng = np.random.RandomState(4); xs = np.arange(0, N, 30); m = under(m, True, [(x, 124 + rng.randint(-5, 6), 18 + rng.randint(0, 4)) for x in xs], False)
    L[:, :8, 3] = np.where(np.arange(H)[:, None] < TOP + 14, 0, L[:, :8, 3]); f = np.linspace(0, 1, 34)[None, :, None]; L[:, -34:] = L[:, -34:] * (1 - f) + m[:, -34:] * f      # (an end runs on into the middle)
    T = np.array(Image.fromarray(K[4:404, 543:664].astype('uint8')).resize((96, 330), Image.LANCZOS)).astype(float); n = 30; f = np.linspace(0, 1, n)[:, None, None]; T = T.copy(); T[200:230] = T[200:230] * (1 - f) + T[:n] * f; T = T[n:n + 200]
    S = Image.new('RGBA', (976, 400))
    for r, sun in ((0, False), (200, True)):
        for x, im, wood in ((0, L, False), (190, m, False), (670, L[:, ::-1], False), (880, T, True)): S.paste(Image.fromarray(np.clip(tone(im, sun, wood), 0, 255).astype('uint8')), (x, r))
    S.save(sys.argv[1], quality=88, method=6); print(S.size)
