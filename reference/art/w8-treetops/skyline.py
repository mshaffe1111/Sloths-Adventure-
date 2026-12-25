"""THE THIN LINE ACROSS WORLD 8's SKY (the lead, 12-24): one stray row of faint paint, row 319 of w8-mid.webp (alpha up to 39, x 137 to 2862), in the clear air over the trees. It is taken out of the
picture's own clearness (its ALPH chunk); not one bit of its colours is packed again.
    python3 -I skyline.py <w8-mid.webp> <out.webp>      then: node tools/perf/stripink.mjs (the strip's first row of paint)"""
import io, struct, sys
import numpy as np
from PIL import Image
src = open(sys.argv[1], 'rb').read()
def chunks(b):
    i = 12
    while i < len(b): t, n = b[i:i + 4], struct.unpack('<I', b[i + 4:i + 8])[0]; yield t, b[i + 8:i + 8 + n]; i += 8 + n + (n & 1)
I = np.asarray(Image.open(io.BytesIO(src)).convert('RGBA')).copy(); al = I[..., 3]
lone = [y for y in range(1, 640) if (al[y] > 0).any() and not (al[y - 1] > 0).any() and not (al[y + 1] > 0).any()]; assert lone == [319], lone
al[319] = 0; new = io.BytesIO(); Image.fromarray(I).save(new, 'WEBP', quality=50, alpha_quality=100, method=6); alph = dict(chunks(new.getvalue()))[b'ALPH']
out = b''.join(t + struct.pack('<I', len(d)) + d + b'\0' * (len(d) & 1) for t, d in ((t, alph if t == b'ALPH' else d) for t, d in chunks(src))); out = b'RIFF' + struct.pack('<I', len(out) + 4) + b'WEBP' + out
open(sys.argv[2], 'wb').write(out)
a, b = (np.asarray(Image.open(io.BytesIO(x)).convert('RGBA')).astype(int) for x in (src, out)); d = np.abs(a - b); rows = np.where(d.any((1, 2)))[0]; print('rows changed', rows, 'colour changed', d[..., :3].max(), len(src), '->', len(out), 'bytes')
