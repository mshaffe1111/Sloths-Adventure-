"""8-9's gray hour (ART-W6, 12-25), $0: World 8's ground and kit in slate, so that only the figures have colour. Same size, same places, same outline as the two sheets they stand for.
python3 slate.py <repo> <out dir> -> ground-w8slate.webp, kits-w8slate.webp"""
import sys
import numpy as np
from PIL import Image
root, out = sys.argv[1:3]; X = (0, 14, 34, 62, 96, 134, 176, 216, 255); R = np.array([(12, 14, 25), (19, 22, 38), (34, 39, 60), (54, 61, 86), (82, 91, 119), (118, 128, 154), (162, 171, 190), (204, 210, 218), (240, 241, 238.)])
def slate(im, lift=1.0):
    a = np.asarray(im.convert('RGBA')).astype(np.float32); c = a[..., :3]; l = np.clip((c @ np.array((.34, .48, .18), np.float32)) * lift, 0, 255); mx, mn = c.max(-1), c.min(-1)
    # moss and blossoms were told from the bark by their colour alone: moss a step lighter, blossoms (warm and light) pale as mist, purple leaves a step darker than the wood they grow on
    moss = np.clip((c[..., 1] - np.maximum(c[..., 0] * .98, c[..., 2]) - 4) / 26, 0, 1); bloom = np.clip((c[..., 0] - c[..., 2] - 18) / 40, 0, 1) * np.clip((mx - 130) / 50, 0, 1); plum = np.clip((np.minimum(c[..., 0], c[..., 2]) - c[..., 1] - 14) / 34, 0, 1) * np.clip((150 - mx) / 40, 0, 1)
    l = l * (1 + .20 * moss - .10 * plum) + 26 * bloom; g = np.stack([np.interp(l, X, R[:, i]) for i in range(3)], -1); return Image.fromarray(np.dstack([g, a[..., 3]]).round().clip(0, 255).astype(np.uint8))
for f, q in (('ground/w8', 84), ('kits/w8', 88)): i = slate(Image.open(f'{root}/src/assets/{f}.webp')); i.save(f"{out}/{f.replace('/', '-')}slate.webp", quality=q, method=6); print(f, i.size)
