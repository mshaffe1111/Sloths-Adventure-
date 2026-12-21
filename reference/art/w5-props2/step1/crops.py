"""Pack each take cropped to its painted box (+24 px; background = the border's median colour), opaque, longest side 1200, webp q88,
into <out>/crops-<tag>.tar plus 95000-byte space-padded base64 parts (.b64.pN) for bringing back by cat (ART-W5PROPS step 2).
python crops.py <takes dir> <out dir> <tag: gen|edit>"""
import base64, glob, io, os, sys, tarfile
import numpy as np
from PIL import Image
T, O, TAG = sys.argv[1:4]
f = os.path.join(O, f'crops-{TAG}.tar')
with tarfile.open(f, 'w') as tf:
    for p in sorted(glob.glob(os.path.join(T, '*.png'))):
        nm = os.path.basename(p)[:-4]
        if nm.startswith('src-') or (TAG == 'edit') != nm.startswith('b2-'):
            continue
        im = Image.open(p).convert('RGB'); a = np.asarray(im).astype(np.float32)
        bg = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0)
        ys, xs = np.nonzero(np.sqrt(((a - bg) ** 2).sum(2)) > 60)
        if len(xs):
            im = im.crop((max(0, xs.min() - 24), max(0, ys.min() - 24), min(im.width, xs.max() + 25), min(im.height, ys.max() + 25)))
        im.thumbnail((1200, 1200), Image.LANCZOS)
        b = io.BytesIO(); im.save(b, 'WEBP', quality=88); d = b.getvalue()
        ti = tarfile.TarInfo(nm + '.webp'); ti.size = len(d); tf.addfile(ti, io.BytesIO(d))
for g in [f, os.path.join(O, 'sheet-phone.jpg')]:
    d = base64.b64encode(open(g, 'rb').read()).decode()
    for k, i in enumerate(range(0, len(d), 95000)):
        c = d[i:i + 95000]; open(f'{g}.{TAG}.b64.p{k}', 'w').write(c + ' ' * (95000 - len(c)))
    print(g, os.path.getsize(g), k + 1, 'parts', flush=True)
