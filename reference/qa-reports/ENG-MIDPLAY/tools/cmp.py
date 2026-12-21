# cmp.py: base | head side by side as jpg, and each single as jpg, into the branch's stills dir
import glob, os, sys
from PIL import Image, ImageDraw
S = '/tmp/claude-0/s/060182239571/scratchpad'; OUT = '/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/stills'
os.makedirs(OUT, exist_ok=True)
for h in sorted(glob.glob(f'{S}/stills/*-head-normal-*.png')):
    name = os.path.basename(h)
    b = f'{S}/stills-base/' + name.replace('-head-', '-base-')
    Image.open(h).convert('RGB').save(f'{OUT}/' + name.replace('.png', '.jpg'), quality=82)
    if not os.path.exists(b): print('no base for', name); continue
    Image.open(b).convert('RGB').save(f'{OUT}/' + os.path.basename(b).replace('.png', '.jpg'), quality=82)
    A, B = Image.open(b).convert('RGB'), Image.open(h).convert('RGB')
    W = A.width + B.width + 16
    im = Image.new('RGB', (W, max(A.height, B.height) + 40), (20, 20, 20))
    im.paste(A, (0, 40)); im.paste(B, (A.width + 16, 40))
    d = ImageDraw.Draw(im)
    d.text((10, 10), 'BASE 2b2428a60', fill=(255, 255, 255)); d.text((A.width + 26, 10), 'HEAD decb7bceb', fill=(255, 255, 255))
    shot, shape = name.split('-head-normal-')[0], name.split('-head-normal-')[1].replace('.png', '')
    im.save(f'{OUT}/cmp-{shot}-{shape}.jpg', quality=80)
    print('cmp', shot, shape)
