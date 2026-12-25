"""WORLD 9 AT NOON (ART-W6, 12-25), $0: the ash hour's strips under a white-yellow sky, everything far off bleached by the heat: nothing behind him is as dark as a cold step or as orange as a hot one.
   python3 noon.py <repo> <out>     -> w9noon-{sky,far,mid,near}.webp, the ash strips' own sizes"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
root, out = sys.argv[1:3]
def ramp(l, lo, mid, hi): return np.stack([np.interp(l, (0, .5, 1), c) for c in zip(lo, mid, hi)], -1)
LAYERS = {'far': ((176, 134, 100), (226, 188, 132), (255, 244, 206), .20), 'mid': ((132, 94, 72), (190, 146, 104), (240, 212, 160), .16), 'near': ((104, 70, 56), (164, 118, 84), (226, 188, 136), .16)}
def day(n):
    i = Image.open(f'{root}/src/assets/backdrops/w9ash-{n}.webp').convert('RGBA'); a = np.asarray(i).astype(np.float32); c = a[..., :3]; l = (c @ np.array((.3, .59, .11), np.float32)) / 255; lo, mid, hi, own = LAYERS['far' if n == 'sky' else n]
    if n in ('far', 'sky'):  # (the smoke of the ash hour goes thin and pale in this light; the river of fire is a white glint)
        blue = np.clip((c[..., 2] - c[..., 0]) / 24, 0, 1); l = l * (1 - blue) + (.93 + .07 * l) * blue; l = np.clip(.10 + 1.02 * l, 0, 1)
    fire = np.clip((c[..., 0] - c[..., 2] - 70) / 90, 0, 1); o = ramp(l, lo, mid, hi); g = l[..., None] * 255; o = o + (c - g) * own * (1 - fire[..., None]); o = o * (1 - fire[..., None] * .75) + np.array((255, 226, 150)) * fire[..., None] * .75
    return np.dstack([o, a[..., 3]])
far = day('far'); sky = day('sky')
# (the sun stands high over it, out of the picture: its light comes down in the middle of the sky strip, very wide and soft; the strip repeats, so it does too)
h, w = sky.shape[:2]; y, x = np.mgrid[0:h, 0:w].astype(np.float32); d = np.minimum(np.abs(x - w * .46), w - np.abs(x - w * .46)) / 760; g = np.clip(1 - np.hypot(d, (y - 40) / 620), 0, 1) ** 1.5; sky[..., :3] = nd.gaussian_filter(sky[..., :3], (3, 3, 0)) * (1 - g[..., None] * .8) + np.array((255, 252, 232)) * g[..., None] * .8
for n, p in (('sky', sky), ('far', far), ('mid', day('mid')), ('near', day('near'))): Image.fromarray(np.clip(p, 0, 255).round().astype(np.uint8)).save(f'{out}/w9noon-{n}.webp', quality=82, method=5)
L = Image.new('RGB', (1080, 560), (255, 246, 214))
for n in ('sky', 'far', 'mid', 'near'): i = Image.open(f'{out}/w9noon-{n}.webp').convert('RGBA'); i = i.resize((i.width // 2, i.height // 2)); L.paste(i, (0, 0 if n in ('sky',) else 560 - i.height if n != 'far' else 0), i)
L.save(out + '/noon-look.png')
