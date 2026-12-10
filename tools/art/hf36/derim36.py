"""3-6's cut pieces (12-10): clear the pale 'sticker' outline the style model paints round an object, so it does not read as a white
ring on the dark cave, then let every part-see-through edge pixel take its nearest solid colour. In place, keyed pieces only.

    python3 -I tools/art/hf36/derim36.py [--outer N] <piece.webp>...

--outer N: first strip an N px ring off the outside (a sticker drawn with its own thin dark line OUTSIDE the white band, as the
thimble's: without this the band is shut in and stays), then clear the band 4 px wider.
--pockets: also clear the background shut INSIDE the piece (the white showing between a fern's fronds, which never touches the
outside): every pale, nearly grey patch of at least 6 px, and the pale edge pixels round it.

derim and defringe are tools/art/hfbatch/cutbatch.py's (as w5/repack.py --derim): pale, nearly grey pixels joined to the outside
within a few px of it, stopping at the dark outline.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage


def derim(im, band=5):
    a = np.asarray(im).astype(np.float32)
    rgb, al = a[..., :3], a[..., 3]
    lum, sat = rgb.mean(-1), rgb.max(-1) - rgb.min(-1)
    out = al < 40
    near = ndimage.binary_dilation(out, iterations=band)
    pale = near & ~out & (sat < 45) & (lum > 120)
    lab, _ = ndimage.label(out | pale)
    k = np.unique(lab[out])
    cut = np.isin(lab, k[k > 0]) & pale
    a[..., 3] = np.where(cut, 0, al)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def defringe(im):
    a = np.asarray(im).copy()
    solid = a[..., 3] >= 250
    if not solid.any():
        return im
    _, (iy, ix) = ndimage.distance_transform_edt(~solid, return_indices=True)
    soft = (a[..., 3] > 0) & ~solid
    a[..., :3][soft] = a[iy[soft], ix[soft], :3]
    return Image.fromarray(a, 'RGBA')


def pockets(im):
    a = np.asarray(im).astype(np.float32)
    rgb, al = a[..., :3], a[..., 3]
    lum, sat = rgb.mean(-1), rgb.max(-1) - rgb.min(-1)
    pale = (al >= 40) & (sat < 45) & (lum > 170)
    lab, n = ndimage.label(pale)
    if n == 0:
        return im
    size = ndimage.sum(pale, lab, range(1, n + 1))
    cut = np.isin(lab, 1 + np.flatnonzero(size >= 6))
    edge = ndimage.binary_dilation(cut, iterations=2) & (sat < 60) & (lum > 120) & (al >= 40)
    a[..., 3] = np.where(cut | edge, 0, al)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


args = sys.argv[1:]
outer, inner = 0, False
while args and args[0] in ('--outer', '--pockets'):
    if args[0] == '--outer':
        outer, args = int(args[1]), args[2:]
    else:
        inner, args = True, args[1:]
for p in args:
    im = Image.open(p).convert('RGBA')
    before = int((np.asarray(im)[..., 3] > 0).sum())
    if outer:
        a = np.asarray(im).copy()
        keep = ndimage.binary_erosion(a[..., 3] >= 40, iterations=outer)
        a[..., 3] = np.where(keep, a[..., 3], 0)
        im = Image.fromarray(a, 'RGBA')
    im = derim(im, band=5 + (4 if outer else 0))
    if inner:
        im = pockets(im)
    im = defringe(im)
    a = np.asarray(im).copy(); a[a[..., 3] == 0, :3] = 0
    Image.fromarray(a, 'RGBA').save(p, lossless=True, method=6)
    print(p, 'cleared', before - int((a[..., 3] > 0).sum()), 'px')
