"""The lead's leg cut for the 3-3 giant (gC-79 frame): each lower leg below its fur line becomes its own piece, hinged at its top;
the body keeps everything above, faded out over the 20 px above each cut so a leg drawn behind or in front covers the join.
Coordinates are gC-79's own (1536x1024). Legs, left to right: hindNear (under the rump), hindFar (darker, under the belly),
frontNear (the big column under the chest), frontFar (the raised one; cut from the body, kept as a lifted spare)."""
import numpy as np
from PIL import Image, ImageDraw

LEGS = {
    'hindNear':  {'poly': [(205, 735), (405, 735), (405, 968), (205, 968)], 'cut': 745},
    'hindFar':   {'poly': [(495, 735), (752, 735), (752, 932), (495, 932)], 'cut': 745},
    'frontNear': {'poly': [(795, 760), (1000, 760), (1000, 878), (1088, 878), (1088, 968), (795, 968)], 'cut': 770},
    'frontFar':  {'poly': [(1005, 640), (1162, 640), (1268, 760), (1268, 938), (1140, 938), (1060, 872), (1005, 800)], 'cut': 700},
}
FADE, OVER = 20, 30


def mask(poly, shape):
    m = Image.new('L', (shape[1], shape[0]), 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    return np.asarray(m, np.float32) / 255


def split(im, alpha, keep=()):
    """-> body alpha, {leg: (rgba array, box, pivot, foot)} in gC-79 coordinates"""
    H, W = alpha.shape
    ys = np.arange(H, dtype=np.float32)[:, None]
    body = alpha.copy()
    legs = {}
    for name, L in LEGS.items():
        x0 = min(p[0] for p in L['poly']); x1 = max(p[0] for p in L['poly'])
        c = L['cut']
        poly_ext = [(x, min(y, c - OVER) if y <= c else y) for x, y in L['poly']]
        m = mask(poly_ext, alpha.shape)
        if name in keep:
            m_body = 0 * m
        else:
            m_body = m
        # the body: gone below the cut inside the leg's shape, faded over FADE px above it
        fade_body = np.clip((c - ys) / FADE, 0, 1)
        body = body * (1 - m_body * (1 - fade_body))
        # the leg: the same pixels from OVER px above the cut, faded in over its top FADE px
        fade_leg = np.clip((ys - (c - OVER)) / FADE, 0, 1)
        la = alpha * m * fade_leg
        rgba = np.dstack([im, la * 255]).astype(np.uint8)
        ys_, xs_ = np.nonzero(la > 0.02)
        box = (int(xs_.min()), int(ys_.min()), int(xs_.max()) + 1, int(ys_.max()) + 1)
        solid_row = np.nonzero((alpha * m)[c] > 0.5)[0]
        pivot = (float(solid_row.mean()), float(c))
        # the foot: the lowest solid row's middle (where its sole and claws meet the floor)
        low = int(np.nonzero((alpha * m).max(1) > 0.5)[0].max())
        fr = np.nonzero((alpha * m)[low - 6] > 0.5)[0]
        foot = (float(fr.mean()), float(low))
        legs[name] = (rgba, box, pivot, foot)
    return body, legs
