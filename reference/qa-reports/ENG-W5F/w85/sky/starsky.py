"""8-5's sky, tried from our own paint (ENG-W5F, 12-24): 8-1's rocks and treetops (w8sunset far, mid) graded to night with the sun out, World 10's Milky Way (w10night sky, right of its crescent) over them.
No moon and no lit flower anywhere. A trial for stills, not a set: python3 starsky.py <out dir> writes far.png and mid.png"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
B = 'src/assets/backdrops/'; out = sys.argv[1]
RISES = (.69, .13, .125, .20)  # where the last, small moon stands: x, y, half width, half height, in parts of the picture
lum = lambda a: a[..., :3] @ [.299, .587, .114]
RAMP = np.array([[3, 6, 20], [7, 15, 36], [15, 32, 62], [27, 56, 96], [44, 84, 126]], float)
def night(a, top=1.0):
    l = np.clip(lum(a) / 255, 0, 1) * 4 * top; i = np.minimum(l.astype(int), 3); f = (l - i)[..., None]
    return RAMP[i] * (1 - f) + RAMP[i + 1] * f
far = Image.open(B + 'w8sunset-far.webp').convert('RGB'); a = np.asarray(far).astype(float); h, w, _ = a.shape
# the sky: warm or light, over the hills; the rocks and the wood are dark or dull
y = np.arange(h)[:, None] / h
sky = ((lum(a) > 112) & (y < .62)) | ((lum(a) > 74) & (y < .24))
# (the light faces of the rocks are not sky: only what hangs together with the open sky is; and no hole in the sky where a star or a cloud is dark)
sky = nd.binary_opening(sky, iterations=5); lab, n = nd.label(sky); size = np.bincount(lab.ravel()); size[0] = 0; sky = lab == size.argmax()
hole, n = nd.label(~sky); size = np.bincount(hole.ravel()); small = np.isin(hole, np.where(size < 2600)[0]) & ~sky; sky |= small & (y < .3)
sky = nd.binary_dilation(sky, iterations=3)
k = np.asarray(Image.fromarray((sky * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.4))).astype(float)[..., None] / 255
k = k * np.clip((.625 - y) / .07, 0, 1)[..., None]
grad = np.clip((y - .05) / .6, 0, 1); plain = np.array([6, 11, 34.]) * (1 - grad[..., None]) + np.array([34, 66, 108.]) * grad[..., None]; plain = np.broadcast_to(plain, a.shape).copy()
mw = Image.open(B + 'w10night-sky.webp').convert('RGBA'); mw = mw.crop((int(mw.width * .13), 0, int(mw.width * .93), int(mw.height * .9))).resize((w, int(h * .56)), Image.LANCZOS); q = np.asarray(mw).astype(float)
fade = np.clip((h * .56 - np.arange(q.shape[0])) / (h * .22), 0, 1)[:, None, None]
glow = nd.gaussian_filter(lum(q), 16)
# (the big stars are cut or bent in the source: out they go, down to the haze behind them; the small ones stay. And none at all where the last moon rises)
lab, n = nd.label(lum(q) - glow > 14); size = np.bincount(lab.ravel()); size[0] = 0
big = nd.binary_dilation(np.isin(lab, np.where(size > 150)[0]), iterations=5)
yy, xx = np.mgrid[0:q.shape[0], 0:q.shape[1]]; rises = np.hypot((xx / w - RISES[0]) / RISES[2], (yy / h - RISES[1]) / RISES[3]) < 1
haze = np.dstack([nd.median_filter(q[::6, ::6, c], 15).repeat(6, 0).repeat(6, 1)[: q.shape[0], : q.shape[1]] for c in range(3)]); haze = np.dstack([nd.gaussian_filter(haze[..., c], 7) for c in range(3)])
gone = nd.gaussian_filter((big | rises).astype(float), 1.5)[..., None]; q[..., :3] = q[..., :3] * (1 - gone) + haze * gone
star = np.clip((lum(q) - glow - 24) / 40, 0, 1)[..., None] * (1 - gone)
plain[: q.shape[0]] = 255 - (255 - plain[: q.shape[0]]) * (255 - (np.clip(q[..., :3] - [4, 22, 70], 0, 255) * .8 * (1 - star) + q[..., :3] * star) * fade) / 255
far2 = plain * k + night(a, 1.25) * (1 - k)
# a few big ones of our own, whole: four long points and a round heart
for cx, cy, r in ((.09, .12, 26), (.27, .07, 20), (.40, .20, 30), (.49, .06, 18), (.92, .13, 24), (.845, .045, 17)):
    Y, X = np.mgrid[0:h, 0:w]; X = np.abs(X - cx * w); Y = np.abs(Y - cy * h); near = (X < r * 2) & (Y < r * 2)
    v = np.zeros((h, w)); v[near] = np.clip(1.6 - (np.sqrt(X[near] / r) + np.sqrt(Y[near] / (r * 1.25))) * 1.6, 0, 1) + .35 * np.exp(-(X[near] ** 2 + Y[near] ** 2) / (r * .55) ** 2)
    v = np.clip(v, 0, 1)[..., None] * k; far2 = far2 * (1 - v) + np.array([226, 240, 255.]) * v
Image.fromarray(far2.clip(0, 255).astype('uint8')).save(f'{out}/far.png')
mid = np.asarray(Image.open(B + 'w8sunset-mid.webp').convert('RGBA')).astype(float)
Image.fromarray(np.dstack([night(mid, .95), mid[..., 3]]).clip(0, 255).astype('uint8'), 'RGBA').save(f'{out}/mid.png')
