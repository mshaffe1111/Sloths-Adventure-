"""Peels a pale sticker line off a cut-out sheet (World 6's otters: the lead, 12-23): from the clear outside in, through pale, colourless px only, no deeper than DEEP; where the line
was, the dark edge under it is the rim, softened by a px.   python3 tools/art/w6/unhalo.py <sheet.webp> [...]"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

DEEP = 14
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert('RGBA')).astype(float)
    rgb, al = a[..., :3], a[..., 3]
    light, sat = rgb @ np.array([.3, .59, .11]), rgb.max(-1) - rgb.min(-1)
    out = al < 40
    pale, line = (light > 96) & (sat < 60), (light > 196) & (sat < 46)
    gone = out.copy()
    # (the line itself, into every nook it fills; then the px or two in which it goes over into the dark edge. A spear's gray tip is darker than the line, and stays)
    for steps, what in ((DEEP, line), (2, pale)):
        for _ in range(steps):
            step = nd.binary_dilation(gone, np.ones((3, 3))) & ~gone & what
            if not step.any():
                break
            gone |= step
    body = ~gone
    # (specks of the line left alone in the air)
    lab, n = nd.label(body, np.ones((3, 3)))
    size = nd.sum(body, lab, range(1, n + 1))
    for i, s in enumerate(size, 1):
        if s < 60:
            body[lab == i] = False
    soft = np.clip(nd.gaussian_filter(body.astype(float), 0.7) * 1.35 - 0.2, 0, 1) * nd.binary_dilation(body)
    # (the soft rim takes the nearest body px's colour, never the line's)
    core = nd.binary_erosion(body) | (body & ~pale)
    iy, ix = nd.distance_transform_edt(~core, return_distances=False, return_indices=True)
    rim = ~core
    rgb[rim] = rgb[iy[rim], ix[rim]]
    o = np.dstack([rgb, np.minimum(255, soft * 255)]).round().astype('uint8')
    o[o[..., 3] == 0] = 0
    Image.fromarray(o, 'RGBA').save(f, quality=92, method=6)
    print(f, 'peeled', int((~out & ~body).sum()), 'px of', int((~out).sum()))
