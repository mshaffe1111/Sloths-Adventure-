"""noon_plate.py (ART-W6, 12-31): World 6's own story painting (w6-dusk.webp) at noon: the same roots and the same water in the greens and the light of 6-10's last course. $0, no painter.
python3 noon_plate.py <tree>  -> src/assets/story/plates/w6-noon.webp"""
import sys, math, numpy as np, cv2, os
from PIL import Image
T = sys.argv[1]; i = np.asarray(Image.open(T + '/src/assets/story/plates/w6-dusk.webp').convert('RGB')).astype(np.float32) / 255; H, W = i.shape[:2]; y, x = np.mgrid[0:H, 0:W].astype(np.float32); y /= H; x /= W
def sm(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
l = i @ np.array((.35, .45, .2), np.float32); far = cv2.GaussianBlur(l, (0, 0), 90); l = far + (l - far) * 1.55  # (its forms a little firmer: dusk had swallowed them)
wet = sm(.60, .70, y); t = np.clip((l - .13) / .36, 0, 1.15)
sky = np.array([[8, 34, 28], [22, 72, 54], [62, 128, 82], [140, 190, 112], [214, 234, 158]], np.float32) / 255; sea = np.array([[10, 46, 42], [28, 92, 78], [66, 150, 118], [128, 202, 152], [214, 246, 206]], np.float32) / 255
def ramp(R): q = np.clip(t, 0, .9999) * 4; k = q.astype(int); f = (q - k)[..., None]; return R[k] * (1 - f) + R[k + 1] * f
c = ramp(sky) * (1 - wet[..., None]) + ramp(sea) * wet[..., None]
warm = np.clip((i[..., 0] - i[..., 2]) * 3.2 - .28, 0, 1) * sm(.78, .84, y); c = c * (1 - .55 * warm[..., None]) + c * np.array((1.22, 1.12, .6)) * .55 * warm[..., None]  # (the banks of mud: moss)
s = np.zeros_like(l)  # (noon comes down between the leaves)
for at, w, a, lean in ((.40, .05, .5, -.10), (.55, .085, .8, -.12), (.74, .04, .45, -.10), (.16, .035, .3, -.08)): s += a * np.exp(-((x - at - lean * (y - .5)) / w) ** 2 * 1.4)
s *= sm(1.0, .1, y) * (.8 + .2 * np.sin(x * 90 + y * 6)) ; dark = sm(.34, .16, l); s = s * (1 - .72 * dark); c = c + s[..., None] * np.array((.40, .42, .22)) * .62
pool = np.exp(-(((x - .5) / .26) ** 2 + ((y - .76) / .05) ** 2)); c += (pool * .16)[..., None] * np.array((.9, 1., .7)); c *= (1 - .26 * np.clip(np.hypot((x - .5) / .72, (y - .5) / .8) - .55, 0, 1))[..., None]
f = T + '/src/assets/story/plates/w6-noon.webp'; o = Image.fromarray((np.clip(c, 0, 1) * 255).round().astype(np.uint8)); o.save(f, quality=80, method=6); print(o.size, os.path.getsize(f))
