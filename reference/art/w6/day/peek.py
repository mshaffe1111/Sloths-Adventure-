"""Contact sheet of raw takes for looking at from outside the sandbox (ART-W5C). python peek.py <out.jpg> <cell px> <columns> <name prefix>...
Each take whole, labelled; the jpg is kept under 70 KB so its base64 comes back in one cat."""
import base64, glob, os, sys
from PIL import Image, ImageDraw
F, C, N, PRE = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ps = [p for x in PRE for p in sorted(glob.glob(f'out/{x}-s[0-9]*.png'))]
ims = []
for p in ps:
    im = Image.open(p).convert('RGB'); im.thumbnail((C, C), Image.LANCZOS); ims.append((os.path.basename(p)[:-4], im))
rows = [ims[i:i + N] for i in range(0, len(ims), N)]
hs = [max(i.height for _, i in r) + 14 for r in rows]
S = Image.new('RGB', (N * (C + 4), sum(hs)), (20, 20, 24)); d = ImageDraw.Draw(S); y = 0
for r, h in zip(rows, hs):
    for k, (n, im) in enumerate(r):
        S.paste(im, (k * (C + 4), y + 14)); d.text((k * (C + 4) + 2, y + 1), n, fill=(255, 255, 0))
    y += h
for q in range(85, 20, -5):
    S.save(F, quality=q)
    if os.path.getsize(F) < 70000:
        break
open(F + '.b64', 'w').write(base64.b64encode(open(F, 'rb').read()).decode())
print(F, S.size, q, os.path.getsize(F), len(ps), 'takes')
