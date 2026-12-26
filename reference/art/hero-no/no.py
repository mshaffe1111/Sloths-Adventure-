"""HE SHAKES HIS HEAD (ART-W6, 12-26, for 9-5's "I can't"), $0, all his own pictures: his crossed arms (hero-story `crossed`), and on them his head to the right, to the front (hero-standard `turn`, his smile gone) and
to the left. Feet, arms and bag do not move by a dot.   python3 no.py <repo> <out>    -> src/assets/hero/hero-no.webp: three pictures side by side, 118 x 214 each, his feet's middle at 40, 208; no-look.png"""
import sys, math, numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
repo, out = sys.argv[1:3]; H = repo + '/src/assets/hero/'
A = np.asarray(Image.open(H + 'hero-story.webp').convert('RGBA')).astype(np.float32)[220:426, 260:365]; B = np.asarray(Image.open(H + 'hero-standard.webp').convert('RGBA')).astype(np.float32)[908:1112, 458:594]
# (his colors are those he stands in, hero-standard `idle`: the story picture is darker and browner, and he looked like another sloth for a moment. Measured on fur, face and mask, at the 20th, 50th and 80th of a hundred)
I = np.asarray(Image.open(H + 'hero-standard.webp').convert('RGBA')).astype(np.float32)[478:687, 674:801]
def parts(a): p = a[a[..., 3] > 250][:, :3]; l = p @ np.array((.3, .59, .11)); sat = p.max(1) - p.min(1); return p[(l > 25) & (l < 70)], p[(l > 85) & (l < 165) & (sat > 70)], p[l > 195]
def dress(a, to=I):
    o = a.copy()
    for c in range(3):
        x, y = [0.], [0.]
        for u, v in zip(parts(a), parts(to)):
            for q in (20, 50, 80):
                g, h = np.percentile(u[:, c], q), np.percentile(v[:, c], q)
                if g > x[-1] + 5: x.append(g); y.append(max(h, y[-1] + 1))
        x.append(256.); y.append(256.); xs = np.arange(257.); f = nd.gaussian_filter1d(np.interp(xs, x, y), 7, mode='nearest'); o[..., c] = np.interp(a[..., c], xs, f)
    return np.clip(o, 0, 255)
A, B = dress(A), dress(B)
W, HH, Z = 118, 214, 4; OX, OY = 6, 5
def up(a, k): p = a.copy(); p[..., :3] *= p[..., 3:] / 255; q = cv2.resize(p, None, fx=k * Z, fy=k * Z, interpolation=cv2.INTER_CUBIC); q[..., :3] = np.clip(q[..., :3] / np.maximum(q[..., 3:] / 255, .04), 0, 255); q[..., 3] = np.clip(q[..., 3], 0, 255); return q
def lay(o, a, x, y, m=None):
    x, y = round(x * Z), round(y * Z); h, w = a.shape[:2]; s = np.s_[max(0, y):min(o.shape[0], y + h), max(0, x):min(o.shape[1], x + w)]; q = a[s[0].start - y:s[0].stop - y, s[1].start - x:s[1].stop - x]; k = q[..., 3:] / 255 * (1 if m is None else m[s[0].start - y:s[0].stop - y, s[1].start - x:s[1].stop - x, None]); al = o[s][..., 3:] / 255; n = k + al * (1 - k); o[s][..., :3] = np.where(n > 1e-3, (q[..., :3] * k + o[s][..., :3] * al * (1 - k)) / np.maximum(n, 1e-3), 0); o[s][..., 3:] = n * 255
def head(a, k, cx, cy, rx, ry, chin):
    """his head alone: all above his chin's round, tuft and all"""
    q = up(a, k); y, x = np.mgrid[0:q.shape[0], 0:q.shape[1]] / (Z * k); d = np.hypot((x - cx) / rx, (y - cy) / ry); m = np.where(y < cy, 1., np.clip((1 - d) * min(rx, ry) * 2 + .5, 0, 1)); return q, m
CX = 51.5; h, hm = head(A, 1, CX, 37, 41.5, 37.6, 0)
def mirror(q, m, cx): return q[:, ::-1], m[:, ::-1], q.shape[1] / Z - cx
body = up(A, 1); y, x = np.mgrid[0:body.shape[0], 0:body.shape[1]] / Z; neck = np.clip((y - 60 + 10 * np.clip(np.abs(x - CX) / 40, 0, 1) ** 2) * 2, 0, 1); body[..., 3] *= neck   # (what the other heads do not cover of the old one is gone; the rest lies under them)
t, tm = head(B, .905, 68, 41, 45.5, 40.2, 0); C = 68 * .905
# the front one is not to smile: skin over the smile, and a mouth like the others'
yy, xx = np.mgrid[0:t.shape[0], 0:t.shape[1]] / (Z * .905); sk = np.array((250, 232, 196.)); k = np.exp(-(((xx - 68) / 16) ** 4 + ((yy - 59.6) / 4.9) ** 4))[..., None]; t[..., :3] = t[..., :3] * (1 - k) + np.array((249, 230, 198.)) * k
pts = np.int32(np.array([(68 + u, 60.4 - 3.0 * (1 - (u / 9.5) ** 2)) for u in np.linspace(-9.5, 9.5, 24)]) * Z * .905 * 16); m = np.zeros(t.shape[:2], np.uint8); cv2.polylines(m, [pts], False, 255, 6, cv2.LINE_AA, 4); m = nd.gaussian_filter(m / 255., .8)[..., None]; t[..., :3] = t[..., :3] * (1 - m) + np.array((62, 38, 30)) * m
f = []
for i in range(3):
    o = np.zeros((HH * Z, W * Z, 4), np.float32)
    if i == 0: lay(o, up(A, 1), OX, OY)
    else:
        lay(o, body, OX, OY)
        if i == 1: lay(o, t, OX + CX - C + .4, OY + 74.8 - 81.2 * .905, tm)
        else: q, m, c = mirror(h, hm, CX); lay(o, q, OX + CX - c, OY, m)
    p = o.copy(); p[..., :3] *= p[..., 3:] / 255; p = cv2.resize(p, (W, HH), interpolation=cv2.INTER_AREA); p[..., :3] = p[..., :3] / np.maximum(p[..., 3:] / 255, .02); f.append(Image.fromarray(np.clip(p, 0, 255).round().astype(np.uint8), 'RGBA'))
s = Image.new('RGBA', (W * 3, HH)); [s.paste(q, (W * i, 0)) for i, q in enumerate(f)]; s.save(f'{out}/hero-no.webp', quality=92, method=6); st = Image.fromarray(I.astype(np.uint8), 'RGBA'); row = Image.new('RGBA', (W * 4 + 20, HH)); row.paste(st, (0, 3)); row.paste(s, (130, 0))
L = Image.new('RGB', (W * 12 + 60, HH * 3 + 130), (222, 190, 140)); b = row.resize((row.width * 3, HH * 3), Image.LANCZOS); L.paste(b, (0, 0), b); b = row.resize((row.width * 89 // 200, HH * 89 // 200), Image.LANCZOS); L.paste(b, (20, HH * 3 + 15), b); L.save(f'{out}/no-look.png')
