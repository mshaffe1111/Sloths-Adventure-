"""The lead's keyer for the 3-3 giant job (HF takes on a flat plain grey): each row's background colour is the median of its two
24 px edge bands; alpha from the distance to it (14..34). Everything inside the outline is SOLID (filled holes get alpha 1, not
the distance: grey fur or pale pebbles inside the outline are not background); only the largest piece is kept (`keep_all` keeps
every piece over `min_px`). Returns RGBA cropped to its box."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd


def keyed(path, keep_all=False, min_px=400, lo=14, span=20):
    im = np.asarray(Image.open(path).convert("RGB"), np.float32)
    bg = np.median(np.concatenate([im[:, :24], im[:, -24:]], 1), 1)[:, None, :]
    a = np.clip((np.sqrt(((im - bg) ** 2).sum(-1)) - lo) / span, 0, 1)
    solid = nd.binary_fill_holes(a > 0.5)
    lab, n = nd.label(solid)
    if n:
        sizes = nd.sum(solid, lab, range(1, n + 1))
        keep = [i + 1 for i, s in enumerate(sizes) if s >= min_px] if keep_all else [1 + int(np.argmax(sizes))]
        solid = np.isin(lab, keep)
    inner = nd.binary_erosion(solid, iterations=2)
    alpha = np.where(inner, 1.0, np.where(solid, np.maximum(a, 0.5), 0.0))
    alpha = np.where(nd.binary_dilation(solid, iterations=1) & ~solid, a * 0.5, alpha)
    out = Image.fromarray(np.dstack([im, alpha * 255]).astype(np.uint8))
    return out.crop(out.getbbox())
