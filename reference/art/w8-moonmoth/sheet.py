"""The moon moth on her two levels' own grounds, at phone size: python3 sheet.py <moth.py's out dir> <dir with 8-5's far.png, mid.png (ENG-W5F's starsky.py) and 8-9's wood.webp (ENG-W89's painted-still-side.webp)> <out.webp>
Above 8-5: shut (is she the moon?), eyes open, wings out. Below 8-9: folded on the ground, sitting awake, flying before the wood and before the pale mist. She stands in stills here, not in the game."""
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
d, bg, out = sys.argv[1:4]; L = Image.LANCZOS
def part(n, wide=None, k=None): i = Image.open(f'{d}/{n}.png'); k = k or wide / i.width; return i.resize((round(i.width * k), round(i.height * k)), L)
def night(W, H, at):
    far = Image.open(bg + '/far.png').convert('RGB'); s = max(H / far.height, W / far.width) * (1.12 if W > H else 1); far = far.resize((int(far.width * s), int(far.height * s)), L); x = int((far.width - W) * at); y = int((far.height - H) * .45) if W > H else 0; p = far.crop((x, y, x + W, y + H)); mid = Image.open(bg + '/mid.png').convert('RGBA'); ms = far.width / mid.width * (.9 if W > H else 1); mid = mid.resize((int(mid.width * ms), int(mid.height * ms)), L); p.paste(mid, (-int((mid.width - W) * at), H - mid.height + int(H * (.22 if W > H else .1))), mid); return p
def halo(p, x, y, r):
    a = np.asarray(p).astype(np.float32); yy, xx = np.mgrid[0:p.height, 0:p.width]; q = np.clip(1 - (np.hypot(xx - x, yy - y) - r) / (r * .75), 0, 1) ** 2.2 * .34; return Image.fromarray((a + (np.array((251, 246, 228)) - a) * q[..., None]).clip(0, 255).astype(np.uint8))
K = 305 / 600  # (8-5: her body 150 px of the world to each side, the phone on its side, two dots a px)
def put(p, i, x, y): p.paste(i, (round(x - i.width / 2), round(y - i.height / 2)), i)
A = []
for n, at in (('body-shut', .2), ('body-open', .2), ('out', .2)):
    p = night(1688, 780, at); x, y = 760, 330
    if n != 'out': p = halo(p, x, y, 152)
    i = part(n, k=K); put(p, i, x, y - (0 if n != 'out' else 36 * K)); A.append(p)
U = halo(night(780, 1688, .35), 390, 700, 218); put(U, part('body-shut', k=436 / 600), 390, 700); U2 = night(780, 1688, .35); put(U2, part('out', k=.52), 390, 690)
w = Image.open(bg + '/wood.webp').convert('RGB'); 
def stand(p, n, x, ground, body):
    i = part(n, k=body / 600); p.paste(i, (round(x - i.width / 2), round(ground - i.height + 3)), i)
stand(w, 'folded', 1010, 566, 86); stand(w, 'sits', 1190, 566, 86); put(w, part('out', k=86 / 600), 905, 255); put(w, part('out', k=86 / 600), 1215, 270); put(w, part('raised', k=86 / 600), 330, 360)
S = Image.new('RGB', (1700, 2 * 392 + 2 * 790 + 20), (12, 14, 22)); S.paste(A[0].resize((844, 390), L), (0, 0)); S.paste(A[1].resize((844, 390), L), (850, 0)); S.paste(A[2].resize((844, 390), L), (0, 396)); S.paste(U.resize((180, 390), L), (850, 396)); S.paste(U2.resize((180, 390), L), (1036, 396)); z = w.crop((800, 420, 1330, 640)).resize((470, 195), L); S.paste(z, (1224, 396)); S.paste(w.crop((760, 130, 1370, 385)).resize((470, 196), L), (1224, 592)); S.paste(w, (6, 796)); S.paste(A[2].resize((1688, 780), L), (6, 1584)); S.save(out, quality=90)
