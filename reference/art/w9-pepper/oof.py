"""9-1's SLEEPERS, THE FACE OF WHO IS LANDED ON (ART-W6, 12-28; the lead: a change a phone shows), $0: her own head, the jaw dropped in a laugh, the eye pressed shut.
   python3 oof.py <repo> <out>   -> 'jag-oof', 226 x 384, into the free place of src/assets/w9/w9-sleeper.webp at 800, 532 (the sheet is 920 high for it): it is 'jag-bare' from 560 on, and stands in its place; _oof.png to look at.  Three dots are one px of the world"""
import sys, numpy as np, cv2; from PIL import Image; from scipy import ndimage as nd
repo, out = sys.argv[1:3]; p = repo + '/src/assets/w9/w9-sleeper.webp'; S = Image.open(p).convert('RGBA'); K = 4; W, H = 226, 254
c = np.asarray(S.crop((560, 388 + 130, 786, 388 + 384)).convert('RGBa').resize((W * K, H * K), Image.LANCZOS)).astype(np.float32) / 255; yy, xx = np.mgrid[0:H * K, 0:W * K] / K; INK = np.array((40, 24, 20)) / 255
def poly(q, soft=.7): m = np.zeros((H * K, W * K), np.uint8); cv2.fillPoly(m, [np.int32(np.array(q, float) * K * 16)], 255, cv2.LINE_AA, 4); return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), soft)
def line(q, w, soft=.7): m = np.zeros((H * K, W * K), np.uint8); cv2.polylines(m, [np.int32(np.array(q, float) * K * 16)], False, 255, max(1, round(w * K)), cv2.LINE_AA, 4); return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), soft)
def lay(r, col, m): m = np.clip(m, 0, 1)[..., None]; r[..., :3] = r[..., :3] * (1 - m) + np.array(col, float) / (255 if max(col) > 1 else 1) * m; r[..., 3:] = r[..., 3:] * (1 - m) + m
def curve(q, n=40): from scipy.interpolate import CubicSpline; q = np.array(q, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; return CubicSpline(t, q)(np.linspace(0, t[-1], n))
# her lower jaw, by itself: the white part with its dark edge; it swings open about the corner of her mouth
JAW = [(83, 74), (86, 58), (100, 50), (117, 54), (113, 66), (103, 78), (100, 92), (104, 104), (92, 112), (84, 104), (84, 88)]; j = poly(JAW, 1.); jaw = c * j[..., None]
M = cv2.getRotationMatrix2D((100 * K, 106 * K), 27, 1.04); jaw = np.clip(cv2.warpAffine(jaw, M, (W * K, H * K), flags=cv2.INTER_CUBIC), 0, 1)
r = c.copy(); r *= (1 - poly([(70, 40), (116, 40), (117, 58), (112, 76), (98, 100), (92, 106), (70, 112)], 1.))[..., None]
mouth = curve([(107, 112), (96, 100), (86, 84), (80, 66), (86, 62), (94, 70), (103, 76), (112, 69), (118, 57), (123, 68), (121, 84), (118, 100), (107, 112)], 120); mm = poly(mouth); lay(r, (74, 20, 26), mm)
tongue = curve([(104, 106), (96, 95), (91, 80), (89, 66), (95, 60), (102, 66), (108, 84), (109, 98), (104, 106)], 60); lay(r, (232, 112, 112), poly(tongue)); lay(r, (188, 74, 80), line(curve([(97, 68), (100, 82), (104, 98)]), 1.6) * .8); lay(r, INK * 255, line(tongue[14:34], 1.5))
r = jaw + r * (1 - jaw[..., 3:]); lay(r, INK * 255, line(mouth[78:], 2.6)); lay(r, INK * 255, line(curve([(118, 100), (113, 110), (105, 114), (98, 110)]), 3.))
# the eye: pressed shut, its lashes in a fold; the cheek is pushed up under it
lay(r, (246, 200, 122), np.exp(-(((xx - 157) / 19) ** 2 + ((yy - 106) / 17) ** 2) ** 1.6) * .92 * (r[..., 3] > .9)); lay(r, (240, 140, 110), np.exp(-(((xx - 133) / 11) ** 2 + ((yy - 118) / 9) ** 2)) * .55 * (r[..., 3] > .9))
lay(r, INK * 255, line(curve([(144, 119), (149, 104), (157, 93)]), 6.4)); lay(r, INK * 255, line(curve([(157, 93), (166, 103), (171, 117)]), 6.4)); lay(r, INK * 255, line(curve([(150, 124), (158, 119), (166, 122)]), 2.6) * .7)
q = cv2.resize(r.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA); q[..., :3] /= np.maximum(q[..., 3:], 1e-3); one = Image.fromarray(np.clip(q * 255, 0, 255).round().astype(np.uint8), 'RGBA')
L = Image.new('RGB', (1500, 1040), (238, 200, 180)); a_ = S.crop((560, 518, 786, 772)); L.paste(one.resize((W * 4, H * 4), 3), (0, 10), one.resize((W * 4, H * 4), 3))
for n, i in ((0, a_), (1, one)): L.paste(i, (950 + n * 240, 10), i); s = i.resize((54, 60), Image.LANCZOS); L.paste(s, (980 + n * 240, 320), s)
L.save(out + '/_oof.png')
if '--look' not in sys.argv: T = Image.new('RGBA', (1600, 920)); T.paste(S, (0, 0)); T.paste(Image.new('RGBA', (W, 388)), (800, 532)); T.paste(S.crop((560, 388, 786, 518)), (800, 532)); T.paste(one, (800, 662)); T.save(p, quality=90, method=6)
