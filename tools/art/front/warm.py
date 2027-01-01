"""The letters of the painted first page: the page's own (name.webp, cut on src/front/name.ts's strokes), in the evening's warm light, as ART-W6 warmed its log (reference/art/front-page/maker/pieces.py).
Run it again whenever name.webp is cut anew (name2.py), or the scored name stands beside the cut one: frontcheck.mjs, "letters".   python3 tools/art/front/warm.py"""
import numpy as np
from PIL import Image
A = 'src/assets/front/'
i = np.asarray(Image.open(A + 'name.webp').convert('RGBA'), np.float32) / 255
i = i.copy(); i[..., :3] = (i[..., :3] * np.array((1.04, .965, .84), np.float32)).clip(0, 1)
Image.fromarray((i * 255).round().astype(np.uint8), 'RGBA').save(A + 'm-name.webp', quality=62, method=6, alpha_quality=70)
