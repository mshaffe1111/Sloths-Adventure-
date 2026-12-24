"""Clear the green screen left inside World 5's cut-out backdrop strips (ART-W5C, 2026-12-22, by hand, no new paint).
    python3 tools/art/greenscrap/clear.py <dir with the old strips> <out dir> [strip ...]
Only the see-through channel (the webp's ALPH chunk) is written anew: the painted colours (its VP8 chunk) stay byte for byte, and so does every
alpha outside the boxes below. In a box a pixel goes clear by how much screen green is in it (g over the mean of r and b, against the screen's own);
in a `film` box the loose, thin leavings of the screen (alpha under 175) go too, whatever colour they were left."""
import io, os, struct, sys
import numpy as np
from PIL import Image
# strip: (screen green, boxes x0,y0,x1,y1 of gaps, film boxes[, the share of green that starts to go, the share that is gone])
JOBS = {
    'w5dusk1-mid': ((122, 200, 110), [(2150, 80, 2394, 350)], []),
    'w5dusk2-mid': ((120, 182, 93), [(1500, 110, 1640, 250)], []),
    'w5twi2-mid': ((102, 212, 123), [(1450, 290, 1490, 330), (1995, 100, 2060, 180), (1615, 235, 1660, 262)], []),
    'w5gold2-near': ((138, 214, 98), [(0, 470, 60, 634), (3385, 595, 3424, 660)], [(3080, 580, 3405, 706)], 0.35, 0.75),
    'w5-near': ((152, 215, 101), [], [(60, 520, 392, 676)]),
}


def chunks(d):
    p, o = 12, []
    while p < len(d):
        t, s = d[p:p + 4], struct.unpack('<I', d[p + 4:p + 8])[0]; o.append((t, d[p + 8:p + 8 + s])); p += 8 + s + (s & 1)
    return o


def pack(cs):
    b = b''.join(t + struct.pack('<I', len(x)) + x + b'\0' * (len(x) & 1) for t, x in cs)
    return b'RIFF' + struct.pack('<I', len(b) + 4) + b'WEBP' + b


def clear(name, d):
    key, gaps, films, lo, hi = (*JOBS[name], 0.10, 0.42)[:5]; im = Image.open(io.BytesIO(d)).convert('RGBA'); a = np.asarray(im).astype(np.float32); al = a[..., 3].copy()
    green = (a[..., 1] - (a[..., 0] + a[..., 2]) / 2) / (key[1] - (key[0] + key[2]) / 2)
    keep = np.clip((hi - green) / (hi - lo), 0, 1)
    for x0, y0, x1, y1 in gaps:
        al[y0:y1, x0:x1] *= keep[y0:y1, x0:x1]
    for x0, y0, x1, y1 in films:
        b = al[y0:y1, x0:x1]; b[b < 175] = 0
    al = np.round(al).astype(np.uint8); buf = io.BytesIO()
    Image.fromarray(np.dstack([np.zeros((*al.shape, 3), np.uint8), al]), 'RGBA').save(buf, 'WEBP', quality=1, alpha_quality=100, method=4, exact=True)
    new = dict(chunks(buf.getvalue()))[b'ALPH']
    return pack([(t, new if t == b'ALPH' else x) for t, x in chunks(d)])


if __name__ == '__main__':
    for n in sys.argv[3:] or JOBS:
        d = open(os.path.join(sys.argv[1], n + '.webp'), 'rb').read(); o = clear(n, d); open(os.path.join(sys.argv[2], n + '.webp'), 'wb').write(o)
        p, q = (np.asarray(Image.open(io.BytesIO(x)).convert('RGBA')).astype(int) for x in (d, o)); ch = p[..., 3] != q[..., 3]; ys, xs = np.nonzero(ch)
        assert dict(chunks(d))[b'VP8 '] == dict(chunks(o))[b'VP8 '] and p.shape == q.shape
        print(n, len(d), '->', len(o), 'bytes; alpha changed on', int(ch.sum()), 'px inside', (xs.min(), ys.min(), xs.max(), ys.max()))
