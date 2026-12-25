"""THE TREETOPS HE RUNS ON in 8-1, cut from the sunset's own trees (ENG-W5T): the leafy tops of w8sunset's middle strip. What he stands on is level; behind his feet the leaves swell up, under them they hang uneven,
   lobe by lobe, with a few of the wood's thin roots; every edge new to the painting has its dark line. A trunk from World 8's own kit. Each piece three times: in the shade, with the sun on it, and dim, for the wood
   far down under the road. No picture is bought.
   python3 tools/art/w8/crown.py <out file>
   Rows of 260 px (2 to a world px): shade, sun, dim. Columns: 0, 380, 760 three whole crowns (380 each); 1140 a left end (190), 1330 a middle (480, runs on into itself), 1810 a right end (190); 2000 a trunk (96; 200 tall).
   He stands 60 px under the top of the cell; a crown and an end hang 40 px over the floor's edge."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
M = np.array(Image.open('src/assets/backdrops/w8sunset-mid.webp').convert('RGBA')).astype(float); K = np.array(Image.open('src/assets/kits/w8.webp').convert('RGBA')).astype(float)
H, TOP, N = 260, 60, 480; INK = np.array([26, 20, 34.])
blur = lambda a, r: np.array(Image.fromarray(np.clip(a, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)
def smooth(v, n): p = np.pad(v, n, 'edge'); k = np.exp(-np.linspace(-2, 2, 2 * n + 1) ** 2); return np.convolve(p, k / k.sum(), 'valid')
def leaves(x0, w):
    """the painting's leaves, columns x0 on, each slid so their top runs level at 14 px; no hole and no haze in them"""
    c = M[700:1040, x0:x0 + w]; top = np.argmax(c[..., 3] > 150, axis=0).astype(float); s = smooth(top, 26); out = np.zeros((H, w, 4))
    for i in range(w): d = int(round(s[i])) - 14; y = np.arange(H) + d; ok = (y >= 0) & (y < c.shape[0]); out[ok, i] = c[y[ok], i]
    g = (out[..., 3] > 200) & (np.arange(H)[:, None] < 175); f = np.stack([blur(np.where(g, out[..., k], 0), 14) for k in range(3)], 2); n = blur(g * 255.0, 14)[..., None] / 255
    far = np.stack([blur(np.where(g, out[..., k], 0), 45) for k in range(3)], 2) / np.maximum(blur(g * 255.0, 45)[..., None] / 255, 0.02); return np.where(g[..., None], out[..., :3], np.where(n > 0.08, f / np.maximum(n, 0.08), far))
def mask(w, draw):
    k = 4; sh = Image.new('L', (w * k, H * k), 0); draw(ImageDraw.Draw(sh), k); inn = sh.filter(ImageFilter.MinFilter(4 * k + 1)); f = lambda m: np.array(m.resize((w, H), Image.LANCZOS)).astype(float) / 255; return f(sh), f(inn)
def hang(u, rng, kind):
    """how deep it hangs at u (0..1 along the crown), px under his feet"""
    if kind in ('west', 'east'): v = u if kind == 'west' else 1 - u; return 60 + (97 - 60) * np.clip(v / 0.8, 0, 1) ** 0.8 + 22 * np.exp(-((v - 0.55) / 0.2) ** 2)     # (an end: at its inner side as deep as the middle begins)
    return {'dome': 62 + 62 * np.sin(np.pi * u) ** 0.7, 'left': 58 + 76 * np.exp(-((u - 0.32) / 0.24) ** 2), 'two': 60 + 56 * np.exp(-((u - 0.24) / 0.15) ** 2) + 66 * np.exp(-((u - 0.74) / 0.17) ** 2)}[kind]
def crown(x0, w, seed, kind=None, ends=(True, True), wave=0.0):
    """ends: which of its two ends are its own; `wave`: a middle, its depth going round once in its width"""
    rng = np.random.RandomState(seed); tex = leaves(x0, w) if not wave else None
    if wave: t = leaves(x0, w + 80); f = np.linspace(0, 1, 80)[None, :, None]; t[:, :80] = t[:, w:w + 80] * (1 - f) + t[:, :80] * f; tex = t[:, :w]
    deep = (lambda x: 86 + 26 * np.sin(2 * np.pi * x / w) + 13 * np.sin(6 * np.pi * x / w + 1)) if wave else (lambda x: hang(x / w, rng, kind))
    P, x = [], (26 if ends[0] else -20)
    while x < (w - 22 if ends[1] else w + 20): r = rng.randint(13, 25); P.append((x, deep(np.clip(x, 0, w)) - r + rng.randint(-9, 10), r)); x += r * 1.25
    if wave: P = [q for q in P if -4 <= q[0] < w - 14]; P = [(a + o, b, c) for o in (-w, 0, w) for a, b, c in P]
    if ends[0]: P = [(22, 16, 17), (17, 34, 15)] + P
    if ends[1]: P = P + [(w - 17, 32, 15), (w - 22, 15, 17)]
    def front(d, k):
        d.polygon([(P[0][0] * k, (TOP + 2) * k)] + [(a * k, (TOP + b) * k) for a, b, r in P] + [(P[-1][0] * k, (TOP + 2) * k)], fill=255)
        for a, b, r in P: d.ellipse([(a - r) * k, (TOP + b - r) * k, (a + r) * k, (TOP + b + r) * k], fill=255)
        d.rectangle([0, 0, w * k, (TOP - 1) * k], fill=0)
    B, x = [], (34 if ends[0] else -10)
    while x < (w - 30 if ends[1] else w + 10): r = rng.randint(14, 27); edge = min(1, (x if ends[0] else w) / 90, ((w - x) if ends[1] else w) / 90); B.append((x, 12 - edge * rng.randint(2, 21), r)); x += r * 1.15
    if wave: B = [q for q in B if 0 <= q[0] < w - 12]; B = [(a + o, b, c) for o in (-w, 0, w) for a, b, c in B]
    def back(d, k):
        for a, b, r in B: d.ellipse([(a - r) * k, (TOP + b - r) * k, (a + r) * k, (TOP + b + r) * k], fill=255)
    m, mi = mask(w, front); b, bi = mask(w, back); yy = np.arange(H)[:, None]; m, mi = m * (yy >= TOP - 3), mi * (yy >= TOP)
    dark = np.where((m > 0.5)[..., None], 1.0, 0.8); rgb = tex * dark                                    # (what rises behind him is a little dimmer)
    line = np.clip(np.maximum((m - mi) * (yy > TOP + 6), (b - bi) * (m < 0.5)), 0, 1)[..., None]; rgb = rgb * (1 - line) + INK * line; al = np.maximum(m, b)
    # the thin roots, from under the deepest leaves
    im = Image.fromarray(np.dstack([rgb, al * 255]).clip(0, 255).astype('uint8')); under = Image.new('RGBA', (w * 4, H * 4)); d = ImageDraw.Draw(under)
    for _ in range(3 if w < 200 else 5):
        a, b0, r = P[rng.randint(3, len(P) - 3)]; long = rng.randint(24, 58); sway = rng.randint(-7, 8); q = [((a + sway * t * t) * 4, (TOP + b0 + r * 0.5 + (r * 0.5 + long) * t) * 4) for t in np.linspace(0, 1, 12)]; [d.line(q[i:i + 2], fill=(46, 34, 40, 255), width=13 - i) for i in range(11)]
    out = under.resize((w, H), Image.LANCZOS); out.alpha_composite(im); return np.array(out).astype(float)
def tone(img, light, wood=False):
    rgb, l = img[..., :3], (img[..., :3] @ [0.3, 0.55, 0.15]) / 255; t = np.clip((l - 0.08) / (0.4 if not wood else 0.55), 0, 1); yy = np.arange(img.shape[0])[:, None]; ks = [0, 0.3, 0.7, 1]
    cs = {('shade', 0): [[18, 26, 36], [40, 66, 66], [72, 108, 88], [116, 150, 116]], ('sun', 0): [[44, 32, 14], [104, 88, 26], [172, 146, 42], [240, 208, 98]], ('dim', 0): [[40, 25, 18], [74, 53, 28], [108, 82, 40], [140, 108, 54]],
          ('shade', 1): [[24, 20, 36], [60, 48, 68], [98, 80, 92], [136, 116, 120]], ('sun', 1): [[52, 26, 20], [122, 66, 28], [186, 112, 44], [236, 170, 84]], ('dim', 1): [[36, 21, 17], [66, 41, 26], [94, 61, 36], [120, 82, 48]]}[light, int(wood)]
    if not wood: t = np.clip(t + np.clip((TOP + 44 - yy) / 92.0, -0.24, 0.32) * (yy >= TOP - 2) - 0.02, 0, 1)       # (the light comes from above)
    g = np.stack([np.interp(t, ks, [c[i] for c in cs]) for i in range(3)], -1); k = 0.95 if light == 'dim' else 0.86; return np.dstack([g * k + rgb * (1 - k), img[..., 3]])
if __name__ == '__main__':
    A = [crown(262, 380, 3, 'left'), crown(850, 380, 11, 'dome'), crown(1420, 380, 23, 'two')]
    m = crown(830, N, 5, wave=1.0); L, R = crown(262, 190, 7, 'west', (True, False)), crown(1500, 190, 9, 'east', (False, True))
    T = np.array(Image.fromarray(K[4:404, 543:664].astype('uint8')).resize((96, 330), Image.LANCZOS)).astype(float); n = 30; f = np.linspace(0, 1, n)[:, None, None]; T[200:230] = T[200:230] * (1 - f) + T[:n] * f; T = T[n:n + 200]
    S = Image.new('RGBA', (2096, 780))
    for r, light in enumerate(('shade', 'sun', 'dim')):
        for x, im, wood in ((0, A[0], 0), (380, A[1], 0), (760, A[2], 0), (1140, L, 0), (1330, m, 0), (1810, R, 0), (2000, T, 1)): S.paste(Image.fromarray(np.clip(tone(im, light, bool(wood)), 0, 255).astype('uint8')), (x, r * H))
    S.save(sys.argv[1], quality=86, method=6); print(S.size)
