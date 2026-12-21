"""Pack every take as webp q88 (longest side 1600) into takes.tar + takes.tar.b64 for bringing back by cat (ART-W5PROPS, 12-21).
python pack.py <takes dir> <out dir>"""
import base64, glob, io, os, sys, tarfile
from PIL import Image
T, O = sys.argv[1:3]
os.makedirs(O, exist_ok=True)
with tarfile.open(os.path.join(O, 'takes.tar'), 'w') as tf:
    for p in sorted(glob.glob(os.path.join(T, '*.png'))):
        if os.path.basename(p).startswith('src-'):
            continue
        im = Image.open(p).convert('RGB'); im.thumbnail((1600, 1600), Image.LANCZOS)
        b = io.BytesIO(); im.save(b, 'WEBP', quality=88); data = b.getvalue()
        ti = tarfile.TarInfo(os.path.basename(p)[:-4] + '.webp'); ti.size = len(data); tf.addfile(ti, io.BytesIO(data))
open(os.path.join(O, 'takes.tar.b64'), 'w').write(base64.b64encode(open(os.path.join(O, 'takes.tar'), 'rb').read()).decode())
print('packed', os.path.getsize(os.path.join(O, 'takes.tar')))
