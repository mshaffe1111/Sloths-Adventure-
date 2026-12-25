"""8-2's last sleeper (ART-W6, 12-25), $0. The last sleeper: the puzzle kit's beetle (props/puzzle-kit.webp b2, b15, b16), his shell a warm red so that the night does not swallow him, upright on the flower's stem.
(who looks at him at the end: who.py)   python3 small.py <repo> <out dir>"""
import sys, math
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]; rng = np.random.default_rng(3); K = 3            # dots for one px of the world
def save(a, n): Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8)).save(f'{out}/{n}.webp', quality=93, method=6)
# ---- the beetle: 119 dots long in the kit, 62 px on the stem
KIT = Image.open(root + '/src/assets/props/puzzle-kit.webp').convert('RGBA')
def beetle(box, turn, n, H=(108, 84)):
    i = KIT.crop((box[0], box[1], box[0] + box[2], box[1] + box[3])); i = i.resize((i.width * 2, i.height * 2), Image.LANCZOS); a = np.asarray(i).astype(np.float32)
    # his shell only: what is teal and gold and lies in its oval; head, legs, bow and bubble stay
    m = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(m, [np.int32(np.array(SHELL[n.split('-')[1][:6]]) * 16)], 255, cv2.LINE_AA, 4); m = nd.gaussian_filter(m / 255., 1.6)
    lum = a[..., :3] @ np.array((.3, .55, .15)); xs = [0, 30, 60, 90, 120, 150, 180, 255]; red = np.stack([np.interp(lum, xs, q) for q in ((22, 74, 134, 178, 206, 226, 244, 255), (16, 24, 40, 62, 86, 124, 176, 236), (30, 34, 40, 46, 52, 70, 108, 200))], -1)
    c = a[..., :3] * (1 - m[..., None]) + red * m[..., None]; c = c + (255 - c) * .10 * (1 - m[..., None]) * (a[..., 3:] > 0); a = np.dstack([c, a[..., 3]])
    pad = 80; p = np.zeros((a.shape[0] + 2 * pad, a.shape[1] + 2 * pad, 4), np.float32); p[pad:-pad, pad:-pad] = a; p[..., :3] *= p[..., 3:] / 255; k = 66 * K / 238
    M = cv2.getRotationMatrix2D((p.shape[1] / 2, p.shape[0] / 2), turn, k); W_, H_ = H[1] * K, H[0] * K; M[0, 2] += W_ / 2 - p.shape[1] / 2; M[1, 2] += H_ / 2 - p.shape[0] / 2; q = np.clip(cv2.warpAffine(p, M, (W_, H_), flags=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC), 0, 255); q[..., :3] = np.clip(q[..., :3] / np.maximum(q[..., 3:] / 255, 1e-2), 0, 255); save(q, n); return q
# (his shell in the kit's drawing, two dots for one)
SHELL = {'asleep': [(-4, 98), (20, 111), (50, 121), (90, 125), (122, 119), (122, 98), (129, 78), (145, 63), (162, 57), (198, 62), (190, 32), (160, 6), (120, -6), (70, -6), (24, 22), (-2, 65)], 'awake': [(-4, 122), (12, 128), (40, 132), (70, 127), (100, 115), (130, 97), (125, 76), (132, 52), (148, 37), (182, 32), (170, 8), (130, -6), (80, -6), (36, 16), (4, 60)]}
if __name__ == '__main__':
    B = {n: beetle(b, t, n) for n, b, t in (('beetle-asleep', (1014, 789, 119, 77), 74), ('beetle-asleep2', (1137, 789, 124, 77), 74), ('beetle-awake', (222, 693, 107, 90), 66))}
    S = Image.new('RGB', (1000, 380), (24, 44, 92))
    for k, a in enumerate(B.values()): i = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); S.paste(i, (40 + k * 300, 20), i)
    S.save(out + '/_look.jpg', quality=90)
