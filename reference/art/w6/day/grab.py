"""Pack named takes, cropped to their paint (+24 px), opaque, longest side 1400, webp q90, as <tag>.tar in base64 parts of 95000 (ART-W5C's, for World 6).
python grab.py <tag> <take>..."""
import base64, hashlib, io, sys, tarfile
import numpy as np
from PIL import Image
TAG, T = sys.argv[1], sys.argv[2:]
with tarfile.open(TAG + '.tar', 'w') as tf:
    for n in T:
        im = Image.open(f'out/{n}.png').convert('RGB'); a = np.asarray(im).astype(np.float32)
        bg = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0)
        # who has several states keeps the whole canvas, so the states stay lined up; what fills its frame has nothing to crop
        if not n.startswith(('manatee', 'mudwall', 'mudbite', 'mudmound', 'moundbite', 'calf', 'caiman', 'heron', 'turtle', 'dot', 'cheeks', 'fish', 'otter', 'deepo', 'ribs', 'clearbody', 'graybody', 'pipe', 'sand', 'door', 'head', 'sentry', 'ledge', 'nose', 'moss', 'bald', 'friends', 'turtles', 'dust', 'golem', 'pokey', 'plank', 'sleep', 'hold', 'bloom', 'firebed')):
            ys, xs = np.nonzero(np.sqrt(((a - bg) ** 2).sum(2)) > 40)
            im = im.crop((max(0, xs.min() - 24), max(0, ys.min() - 24), min(im.width, xs.max() + 25), min(im.height, ys.max() + 25)))
        im.thumbnail((1400, 1400), Image.LANCZOS)
        b = io.BytesIO(); im.save(b, 'WEBP', quality=90); d = b.getvalue()
        ti = tarfile.TarInfo(n + '.webp'); ti.size = len(d); tf.addfile(ti, io.BytesIO(d))
raw = open(TAG + '.tar', 'rb').read(); s = base64.b64encode(raw).decode()
parts = [s[i:i + 95000] for i in range(0, len(s), 95000)]
for k, c in enumerate(parts):
    open(f'{TAG}.p{k}', 'w').write(c)
print(TAG, len(raw), 'bytes', len(parts), 'parts md5', hashlib.md5(raw).hexdigest())
