"""8-5's sky, tried from our own paint (ENG-W5F, 12-24): 8-1's rocks and treetops (w8sunset far, mid) graded to night with the sun out, World 10's Milky Way (w10night sky, right of its crescent) over them.
No moon and no lit flower anywhere. A trial for stills, not a set: python3 starsky.py <out dir> writes far.png and mid.png"""
import sys, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
B = 'src/assets/backdrops/'; out = sys.argv[1]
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
star = np.clip((lum(q) - nd.gaussian_filter(lum(q), 16) - 24) / 40, 0, 1)[..., None]
plain[: q.shape[0]] = 255 - (255 - plain[: q.shape[0]]) * (255 - (np.clip(q[..., :3] - [4, 22, 70], 0, 255) * .8 * (1 - star) + q[..., :3] * star) * fade) / 255
far2 = plain * k + night(a, 1.25) * (1 - k)
Image.fromarray(far2.clip(0, 255).astype('uint8')).save(f'{out}/far.png')
mid = np.asarray(Image.open(B + 'w8sunset-mid.webp').convert('RGBA')).astype(float)
Image.fromarray(np.dstack([night(mid, .95), mid[..., 3]]).clip(0, 255).astype('uint8'), 'RGBA').save(f'{out}/mid.png')
