"""7-8's SKY (ENG-W6LEAF, 12-24): python3 sky.py <out.png>   one tall picture that sinks as he climbs: at the foot the sunken court in World 7's own evening (w7dusk), over it cloud on cloud, at the top the first stars.
Out of backdrops the game ships; coloured by SCOUT-W6's sunset (w7sunset). $0."""
import sys, os, numpy as np, cv2
from PIL import Image
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..') + '/src/assets/backdrops/'; W, H = 1250, 2700
def im(n): return np.asarray(Image.open(R + n + '.webp').convert('RGBA')).astype(np.float32)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def hexes(*c): return np.array([[int(q[i:i + 2], 16) for i in (1, 3, 5)] for q in c], np.float32)
LUM = np.array((.35, .53, .12), np.float32)
def fit(a, x0, x1, w): b = a[:, x0:x1]; k = w / (x1 - x0); pre = np.dstack([b[..., :3] * b[..., 3:] / 255, b[..., 3]]); q = cv2.resize(pre, (w, round(b.shape[0] * k)), interpolation=cv2.INTER_AREA); return q
L = np.zeros((H, W), np.float32); X0, X1 = 1244, 2084  # (only what stands far off: the sun, the thin columns, the stepped tower. The great near pillar ended just behind the tower's post, and what lay left and right of it read as two pictures; ART-W6)
def strip(a, y0, up, down):
    """a strip laid over what is there, its top at y0: it fades in over `up` px and out over `down`"""
    h = a.shape[0]; t, b = max(0, y0), min(H, y0 + h); k = np.arange(t - y0, b - y0, dtype=np.float32); m = (smooth(0, up, k) if up else np.ones_like(k)) * (smooth(h, h - down, k) if down else 1.); L[t:b] = L[t:b] * (1 - m[:, None]) + a[t - y0:b - y0] * m[:, None]
def lum(n, x0, x1, top=0, low=None, flip=False): a = im(n)[top:low]; a = a[:, ::-1] if flip else a; q = fit(a, x0, x1, W); return (q[..., :3] @ LUM) / np.maximum(q[..., 3], 1)
far = lum('w7dusk-far', X0, X1); far = far[:round(far.shape[0] * .92)]; far = np.where(far < .4, .4 - (.4 - far) * .46, far)  # (the ruins stand far off in the evening's haze: as dark as they were, one beside the thin post read as another picture; ART-W6)
y = H - far.shape[0]; strip(far, y, 0, 0); k = W / (X1 - X0)
sk = lum('w7dusk-sky', X0, X1, 0, 470); ys = y - round((513 - 65) * k); top = ys + 60
strip(sk, ys, 0, 24)
plain = float(np.median(L[ys + 4:ys + 60])); L[:ys] = plain  # (over the last clouds the open sky goes on)
def cloud(n, x0, x1, y0, low, flip, up=70, down=130, k=1.): a = lum(n, x0, x1, 0, low, flip); base = np.median(a[:60]); strip(plain + np.clip(a - base, 0, 1) * k, y0, up, down)
strip(np.full((90, W), plain, np.float32) * smooth(90, 0, np.arange(90, dtype=np.float32))[:, None] + L[ys:ys + 90] * smooth(0, 90, np.arange(90, dtype=np.float32))[:, None], ys, 0, 0)
cloud('w7court-sky', 9, 979, max(ys - 400, 0), 420, True, 210, 200, .7); cloud('w1dusk-sky', 860, 2160, max(ys - 790, -220), 500, False, 90, 170, 3.4)  # (no round cloud up there: over the tower's edge it was a planet)
print('sun picture', far.shape, 'from', y, 'sky from', ys)
# the hour's colours, from shadow to light; higher up the evening goes out into plum
SUN = hexes('#2a1230', '#4d1c3e', '#8c2f45', '#d2523f', '#f58a4a', '#ffc076'); T = np.array((0, .14, .32, .52, .74, .95), np.float32); v = np.arange(H, dtype=np.float32)[:, None] / H
hi = 1 - smooth(.0, .62, v); q = np.clip((L - .06) * 1.12, 0, 1) * (1 - .52 * hi); C = np.dstack([np.interp(q, T, SUN[:, i]) for i in range(3)])
C = C * (1 - .34 * hi[..., None]) + np.array((52, 26, 74.)) * (.34 * hi)[..., None]
st = im('w10night-sky')[:440]; s = fit(st, 700, 1950, W)[..., :3].max(-1); small = np.clip(s - cv2.GaussianBlur(s, (0, 0), 6), 0, 255) / 255; S = np.zeros((H, W), np.float32); n = small.shape[0]; S[:n] = small; S[n - 60:2 * n - 60] = np.maximum(S[n - 60:2 * n - 60], small[:, ::-1]); S = np.clip(S - .2, 0, 1) * 1.7 * smooth(.3, .1, v)
# (stars stand BEHIND the clouds: only where the open sky is; the lead)
open_ = 1 - smooth(.012, .05, cv2.GaussianBlur(np.abs(L - plain), (0, 0), 5)); C = C + (np.array((255, 236, 214.)) - C) * np.clip(S * open_, 0, 1)[..., None]
# soft: it lies far behind, and nothing in it may look like a step
o = Image.fromarray(np.clip(C, 0, 255).astype(np.uint8)); o.save(sys.argv[1]); print(o.size)
