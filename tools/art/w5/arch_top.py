"""THE HOLLOW ARCH'S BROKEN TOP (5-7, ENG-STEPFOOT 12-22): its trunk ended in a ruler-straight cut. Made only from paint the game owns: the
mossy top of World 1's painted stump (props-atlas.webp `stump`) over it, and behind it the torn wood of 1-7's snag (w17-snag-a.webp), both
turned to World 5's evening as the trunk is.
  python3 tools/art/w5/arch_top.py [out dir]      -> w5-archtop.webp
He stands on the trunk's top as before: `LINE` px down the picture is that line; nothing about what is solid changes."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter as F
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, 'src/assets/w5tree')
K, WIDE, OVER, UP, DOWN = 1.6, 170, 10, 75, 60   # px a world unit; the trunk, the moss past each side, above and below his line (units)
W, H, LINE = round((WIDE + 2 * OVER) * K), round((UP + DOWN) * K), round(UP * K)


def load(p, box):
    return np.asarray(Image.open(os.path.join(R, 'src/assets', p)).convert('RGBA').crop(box)).astype(np.float32)


def size(im, w, h):
    """scaled with its alpha multiplied in, so no edge picks up what is under the clear part"""
    a = im[..., 3:4] / 255; q = np.dstack([im[..., :3] * a, im[..., 3]])
    q = np.dstack([np.asarray(Image.fromarray(q[..., i]).resize((round(w), round(h)), Image.LANCZOS)) for i in range(4)])
    al = np.clip(q[..., 3:4], 0, 255); return np.dstack([np.clip(q[..., :3] * 255 / np.maximum(al, 1), 0, 255), al])


def over(can, q, x, y):
    x, y = round(x), round(y); X0, Y0, X1, Y1 = max(0, x), max(0, y), min(W, x + q.shape[1]), min(H, y + q.shape[0])
    q = q[Y0 - y:Y1 - y, X0 - x:X1 - x]; a = q[..., 3:4] / 255; b = can[Y0:Y1, X0:X1]; na = a + b[..., 3:4] / 255 * (1 - a)
    can[Y0:Y1, X0:X1] = np.dstack([(q[..., :3] * a + b[..., :3] * b[..., 3:4] / 255 * (1 - a)) / np.maximum(na, 1e-6), na * 255])


def tone(im, mul, add=(0, 0, 0)):
    q = im.copy(); q[..., :3] = np.clip(q[..., :3] * np.array(mul) + np.array(add), 0, 255); return q


def main():
    can = np.zeros((H, W, 4), np.float32)
    # the torn wood standing up behind: the snag's top, twice, the second turned and shorter; bark-violet, a little darker than the front
    snag = load('w1-678/w17-snag-a.webp', (84, 0, 176, 190))
    lum = snag[..., :3].mean(2, keepdims=True) / 255; snag[..., :3] = np.array([30, 18, 46]) * (1 - lum) + np.array([214, 168, 196]) * lum
    for x, w, h, flip in ((14, 60, 128, False), (118, 50, 100, True), (84, 34, 74, False)):
        q = size(snag, w * K, h * K)
        if flip: q = q[:, ::-1]
        over(can, q, (OVER + x) * K, LINE - h * K * .47)
    can[LINE + 4:] = 0   # (their feet are behind the moss)
    # the moss: the stump's top, its torn rim and a little of the wood under it, which fades into the trunk's own bark
    st = load('proto/props-atlas.webp', (80, 647, 386, 647 + 176)); g = st[..., 1] - st[..., 0]
    pil = lambda m: Image.fromarray((m * 255).astype(np.uint8)); green = np.asarray(pil((g > -14) & (st[..., :3].mean(2) > 45) & (st[..., 3] > 128)).filter(F.MedianFilter(5))) > 0
    # (each column's moss runs from the top to the last green of its rim, and the rim's ink line under that)
    green[:60] = False; green[140:] = False; foot = np.full(st.shape[1], np.nan); rows = np.arange(st.shape[0])
    for x in range(st.shape[1]):
        on = rows[green[:, x]]
        if len(on): foot[x] = on.max()
    has = ~np.isnan(foot); foot = np.interp(np.arange(len(foot)), np.flatnonzero(has), foot[has]); foot = np.array([np.median(foot[max(0, x - 3):x + 4]) for x in range(len(foot))])
    moss = np.asarray(pil(rows[:, None] <= foot[None] + 5).filter(F.GaussianBlur(1))) / 255
    # (under the rim its shade on the trunk, no wood of the stump's own)
    shade = np.clip(1 - (rows[:, None] - foot[None] - 4) / 26, 0, 1) * .5 * (np.abs(rows * 0 + 1)[:, None])
    st = tone(st, (.80, .84, .96), (0, 0, 6)); al = st[..., 3] / 255; inn = np.zeros_like(al); inn[:, 14:-14] = 1
    dark = shade * inn * (1 - moss); A = al * moss; na = A + dark * (1 - A)
    st = np.dstack([(st[..., :3] * A[..., None] + np.array([30, 18, 46]) * (dark * (1 - A))[..., None]) / np.maximum(na, 1e-6)[..., None], na * 255])
    q = size(st, W, W * st.shape[0] / st.shape[1]); over(can, q, 0, LINE - 78 * W / 306)
    im = Image.fromarray(np.clip(can, 0, 255).astype(np.uint8), 'RGBA'); p = os.path.join(OUT, 'w5-archtop.webp'); os.makedirs(OUT, exist_ok=True)
    im.save(p, quality=90, method=6); print(im.size, 'line', LINE, os.path.getsize(p) // 1024, 'KB')


if __name__ == '__main__': main()
