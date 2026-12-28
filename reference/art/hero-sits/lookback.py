"""HE SITS AND LOOKS BACK OVER HIS SHOULDER (ART-W6, 12-28; ENG-W6LEAF's wish for 9-1), $0: his own slumped body (hero-story `slump`), and on it his own head from `look_a`, turned round. Same size, same foot and same place as `slump`.
   python3 lookback.py <repo> <out>   -> src/assets/hero/hero-lookback.webp, 151 x 171, and _look.png to look at. Its foot is where `slump` has it: ax 38, ay 168"""
import sys, numpy as np, cv2; from PIL import Image
repo, out = sys.argv[1:3]; A = Image.open(repo + '/src/assets/hero/hero-story.webp').convert('RGBA'); K = 4; W, H = 151, 171
cut = lambda x, y, w, h: np.asarray(A.crop((x, y, x + w, y + h)).convert('RGBa').resize((w * K, h * K), Image.LANCZOS)).astype(np.float32) / 255   # (premultiplied)
B = cut(523, 1218, W, H); L = cut(665, 0, 125, 209)[:, ::-1]; yy, xx = np.mgrid[0:H * K, 0:W * K] / K; soft = lambda d, s=1.: np.clip(.5 - d / s, 0, 1)
over = lambda a, b: b + a * (1 - b[..., 3:])
# his bowed head comes off: all that is over the shoulders and outside the body; what lay under it is fur in shade
S_ = 124 - 65; k = .97; dx, dy = 70, 40   # (the middle of the head in look_a, turned: 59, 41; where it goes on the body)
off = soft(np.minimum(np.hypot((xx - 70) / 41, (yy - 38) / 36.5) - 1, 9) * 30, 1.5); chest = np.zeros_like(B); fur = np.array((150, 92, 56)) / 255; neck = soft((np.hypot((xx - 68) / 30, (yy - 66) / 17) - 1) * 20, 2.) ; chest[..., :3] = fur * neck[..., None]; chest[..., 3] = neck
body = over(chest, B * (1 - off)[..., None])
# his head, turned: down to the hood's lower edge and no further
M = np.float32([[k, 0, (dx - S_ * k) * K], [0, k, (dy - 41 * k) * K]]); hd = cv2.warpAffine(L, M, (W * K, H * K), flags=cv2.INTER_CUBIC); u, v = (xx - dx) / k, (yy - dy) / k
edge = np.where(np.abs(u) < 60, 38.5 - 13 * np.clip(np.abs(u + 1) / 42, 0, 1.3) ** 2.4, 0); m = soft(v - edge, 1.); hd = np.clip(hd, 0, 1) * m[..., None]
sh = cv2.GaussianBlur(hd[..., 3], (0, 0), 2.2 * K); sh = np.roll(sh, 5 * K, 0) * body[..., 3] * .45; body[..., :3] *= (1 - sh[..., None] * np.array((.55, .75, .85)))   # (its shade on his chest)
r = over(body, hd); line = np.exp(-((v - edge) / .9) ** 2) * (np.abs(u) < 37) * r[..., 3] * .8; r[..., :3] = r[..., :3] * (1 - line[..., None]) + np.array((84, 44, 26)) / 255 * line[..., None] * r[..., 3:]
def save(q): q = cv2.resize(q.astype(np.float32), (W, H), interpolation=cv2.INTER_AREA); q[..., :3] /= np.maximum(q[..., 3:], 1e-3); return Image.fromarray(np.clip(q * 255, 0, 255).round().astype(np.uint8), 'RGBA')
n, lb, st, _ = cv2.connectedComponentsWithStats((r[..., 3] > .1).astype(np.uint8)); r *= (cv2.GaussianBlur(cv2.dilate((lb == 1 + st[1:, 4].argmax()).astype(np.float32), np.ones((9, 9))), (0, 0), 1))[..., None]   # (no specks)
one = save(r); one.save(repo + '/src/assets/hero/hero-lookback.webp', quality=92, method=6); L_ = Image.new('RGB', (1500, 760), (238, 190, 180)); i = one.resize((W * 4, H * 4), 3); L_.paste(i, (10, 20), i); s = A.crop((523, 1218, 674, 1389)); L_.paste(s, (700, 20), s); L_.paste(one, (900, 20), one); q = one.resize((64, 73), Image.LANCZOS); L_.paste(q, (1100, 60), q); L_.save(out + '/_look.png')
