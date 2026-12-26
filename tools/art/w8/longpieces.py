"""8-9's two long pieces ($0), out of ART-W6's burrow (src/assets/w8/slate-burrow.webp): the trunk too high for two hops (the same opening at its foot, the wood between it and the mossy top longer), and the
long log on the road (the opening alone, its moss the log's back, drawn out between its two ends). Two dots are one px of the world.
     python3 tools/art/w8/longpieces.py   -> src/assets/w8/slate-trunk.webp (190 wide, 425 high), slate-log.webp (470 wide, 95 high), slate-root.webp (a root over a hole of 310, too thin for him; the little ones run on it)"""
import numpy as np; from PIL import Image
B = Image.open('src/assets/w8/slate-burrow.webp').convert('RGBA'); W, H = B.size; A = np.asarray(B).astype(float)
for y in range(10): A[y, A[y, :, :3].mean(-1) < 60, 3] = 0 # (a black line over the moss, left of the cutting)
def fade(parts, axis, n):
    """one after another, each melting into the next over n dots (premultiplied, so no dark seam)"""
    pre = lambda q: np.dstack([q[..., :3] * q[..., 3:] / 255, q[..., 3:]]); out = pre(parts[0])
    for q in map(pre, parts[1:]):
        w = np.linspace(0, 1, n); w = w[:, None, None] if axis == 0 else w[None, :, None]; cut = lambda z, a, b: z[a:b] if axis == 0 else z[:, a:b]; L = out.shape[axis]
        out = np.concatenate([cut(out, 0, L - n), cut(out, L - n, L) * (1 - w) + cut(q, 0, n) * w, cut(q, n, q.shape[axis])], axis)
    a = out[..., 3:]; return np.dstack([np.where(a > 0, out[..., :3] * 255 / np.maximum(a, 1e-3), 0), a]).clip(0, 255)
def save(a, n): im = Image.fromarray(a.astype(np.uint8)); im.save(f'src/assets/w8/slate-{n}.webp', quality=86, alpha_quality=90, method=6); print(n, im.size)
mix = lambda im, box, size: np.asarray(im.crop(box).resize(size, Image.LANCZOS)).astype(float)
# the trunk: between the mossy top and the opening the wood of the trunk he wakes in (slate-bed-up), half as big again, so nothing in it comes twice
U = Image.open('src/assets/w8/slate-bed-up.webp').convert('RGBA'); n, need = 40, 2 * (425 - 190); hi, lo = 62, 238; tall = need + lo - hi; bb = U.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox(); body = Image.fromarray(A[110:200].astype(np.uint8)).getchannel('A').point(lambda v: 255 * (v > 128)).getbbox()
wide = 392; x0 = 28; wood = np.zeros((tall, W, 4)); piece = mix(U, (bb[0], 0, bb[2], U.height), (wide, tall)); wood[:, x0:x0 + wide] = piece
# (the moss over the opening keeps its own leaves' edge and lies upon the wood, which goes on down behind it)
yy, xx = np.mgrid[0:H, 0:W]; arch = 214 + 30 * ((xx - W / 2) / 200) ** 2; leaf = np.clip((A[..., :3].mean(-1) - 96) / 14, 0, 1); keep = np.where(yy > arch + 12, 1.0, np.where(yy > arch - np.where(abs(xx - W / 2) < 130, 16, 5), leaf, 0)); foot = A.copy(); foot[..., 3] *= keep
out = np.zeros((890, W, 4)); up = fade([A[:hi + n], wood], 0, n); out[:up.shape[0]] = up; drop = 890 - H; more = up[-60:][::-1]; out[up.shape[0]:up.shape[0] + 60] = more; g = foot[..., 3:] / 255; low3 = out[drop:]; low3[..., :3] = low3[..., :3] * (1 - g) + foot[..., :3] * g; low3[..., 3:] = np.maximum(low3[..., 3:] * (yy[..., None] < arch[..., None] + 20), foot[..., 3:]); save(out, 'trunk')
# the log: a dark hollow under a mossy back, long; the two ends are the opening's own, and three of its roots stand in it at uneven places
top = 222; low = A[top:].copy()
for x in range(W): e = min(x, W - 1 - x); low[:int(52 * max(0, 1 - (e / 150)) ** 1.4), x, 3] = 0 # (no wood over the moss at its ends)
k = 190 / (400 - top - 26); size = lambda q: np.asarray(Image.fromarray(q.clip(0, 255).astype(np.uint8)).resize((q.shape[1], round(q.shape[0] * k)), Image.LANCZOS)).astype(float)
end = 150; more = 2 * (470 - 192) + W - 2 * end; plain = low[:, 236:292] # (no root in it)
tile = [low[:, :end + 24]]; got = 0
moss = A[4:62, 40:400].copy(); moss[34:, :, 3] *= np.linspace(1, 0, 24)[:, None] ** 0.7; grass = A[380:, 60:380].copy(); grass[:14, :, 3] *= np.linspace(0, 1, 14)[:, None]
def run(strip, L, m=30):
    ps = [strip[:, 70:]]; 
    while sum(q.shape[1] - m for q in ps) < L + m: ps.append(strip)
    return fade(ps, 1, m)[:, :L]
mid = np.zeros((low.shape[0], more + 48, 4)); mid[..., :3] = low[60:120, 236:292, :3].mean((0, 1)); mid[34:400 - top, :, 3] = 255
def over(dst, src, y, x=0): a = src[..., 3:] / 255; d = dst[y:y + src.shape[0], x:x + src.shape[1]]; src = src[:d.shape[0], :d.shape[1]]; a = a[:d.shape[0], :d.shape[1]]; d[..., :3] = d[..., :3] * (1 - a) + src[..., :3] * a; d[..., 3:] = np.maximum(d[..., 3:], src[..., 3:])
def root(x, x1): q = low[34:, x:x1].copy(); lum = q[..., :3].mean(-1); q[..., 3] = np.clip((lum - 30) * 9, 0, 255); q[384 - top - 34 + 10:, :, 3] = 0; e = np.minimum(np.arange(q.shape[1]), np.arange(q.shape[1])[::-1]); q[..., 3] *= np.clip(e / 8, 0, 1); return q
for x, r in ((70, (292, 372)), (250, (84, 236)), (520, (196, 236)), (more - 90, (292, 372))): over(mid, root(*r), 34, x)
over(mid, run(grass, more + 48), 380 - top); over(mid, run(moss, more + 48), 8)
o = fade([low[:, :end + 24], mid, low[:, W - end - 24:]], 1, 48); o[:8] = 0
im = Image.fromarray(size(o).astype(np.uint8)); im.save('src/assets/w8/slate-log.webp', quality=86, alpha_quality=90, method=6); print('log', im.size, 'road at', (400 - top) * k)
# the root over the hole: the trunk's own bark laid on its side, bent and thinner in its middle, lit from above and inked like the trunk's edge; two side roots hang from it
L, Hh = 2 * 356, 150; bark = np.asarray(U.crop((bb[0] + 30, 60, bb[0] + 150, 400)).rotate(90, expand=True).resize((L, 120), Image.LANCZOS)).astype(float); r = np.zeros((Hh, L, 4))
def strand(path, half, tone=1.0):
    """along path(x) -> y, half as thick as half(x)"""
    for x in range(L):
        h = half(x)
        if h <= 0.6: continue
        c = path(x)
        for y in range(max(0, int(c - h - 2)), min(Hh, int(c + h + 3))):
            d = (y - c) / h; a = np.clip((1 - abs(d)) * h + 0.5, 0, 1)
            if a <= 0: continue
            lit = np.interp(d, [-1, -0.55, 0.1, 1], [1.28, 1.2, 0.95, 0.6]) * tone; ink = np.clip(((1 - abs(d)) * h) / 2.6, 0.18, 1); q = bark[int(np.clip(60 + d * 34, 0, 119)), x, :3] * lit * ink
            r[y, x, :3] = r[y, x, :3] * (1 - a) + q * a; r[y, x, 3] = max(r[y, x, 3], 255 * a)
S = np.sin; main = lambda x: 40 + 7 * S(x / 88) + 3 * S(x / 31 + 1); thick = lambda x: 11.5 + 9 * (abs(x - L / 2) / (L / 2)) ** 2.2 + 1.2 * S(x / 23)
for x0, long, deep in ((150, 88, 74), (452, -96, 82), (560, 54, 46)):
    strand(lambda x: main(x0) + deep * np.clip((x - x0) / long, 0, 1) ** 1.5, lambda x: 7.5 * (1 - (x - x0) / long) ** 0.8 if 0 <= (x - x0) / long < 1 else 0, 0.82)
strand(main, thick); save(r, 'root')
