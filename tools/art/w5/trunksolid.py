"""trunksolid.py: the table TRUNK_SOLID of src/game/greatTreeArt.ts, and the picture's hash for greatTree.test.ts (ENG-W5G).
For each 32 rows of the great tree's picture: the unbroken run of columns, about the trunk's middle, where every pixel is wholly solid."""
import hashlib
import numpy as np
from PIL import Image
P = 'src/assets/w5tree/w5-greattree.webp'
solid = np.array(Image.open(P).convert('RGBA'))[..., 3] == 255
out = []
for y in range(0, solid.shape[0], 32):
    d = np.diff(np.concatenate([[0], solid[y:y + 32].all(0).astype(int), [0]]))
    runs = list(zip(np.where(d == 1)[0], np.where(d == -1)[0]))
    l, r = max(runs, key=lambda q: min(q[1], 640) - max(q[0], 400), default=(0, 0))
    out.append(f'[{l}, {r}],')
for i in range(0, len(out), 12):
    print('  ' + ' '.join(out[i:i + 12]))
print('hash', hashlib.sha256(open(P, 'rb').read()).hexdigest()[:16])
