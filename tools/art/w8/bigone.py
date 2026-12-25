"""(bigone.webp is made by reference/art/w8-bigone/folded.py since 12-25: wrapped in her wings. This one still makes her eye and his lids; run it, then that one.)
8-9's last picture ($0): the enormous one who lands above, out of DIRECT-62's Night-Wing Monarch (8-10: src/assets/w8/monarch.webp + .json there), put together as monarchArt.ts does (her): hanging, both wings
spread; then dark: 8-10 is where he meets her, here she is a guess (the lead, 12-25), so nothing of her is told but her outline, wings and ears, with a breath of night light along its upper side. Her eyes are not in it: they open in the game.
     python3 tools/art/w8/bigone.py <monarch.webp> <monarch.json>   -> src/assets/w8/bigone.webp (her feet at x 350, y 20), bigone-eye.webp, lidfur.webp"""
import sys, json, math; import numpy as np; from PIL import Image, ImageFilter
S = Image.open(sys.argv[1]).convert('RGBA'); A = json.load(open(sys.argv[2])); Q = 2; W, H, OX, OY = 700, 420, 350, 20
part = lambda n: (S.crop((A[n][0], A[n][1], A[n][0] + A[n][2], A[n][1] + A[n][3])), A[n][4], A[n][5])
out = Image.new('RGBA', (W * Q, H * Q))
def put(n, s=1, tx=0, ty=0, a=0.0, k=1.0):
    """drawn at its own offset, then turned by `a`, moved by tx, ty, mirrored by s; all in her px"""
    im, x, y = part(n); c, d = math.cos(a), math.sin(a); M = np.array([[c * k, -d * k, tx], [d * k, c * k, ty], [0, 0, 1]]) @ np.array([[1, 0, x], [0, 1, y], [0, 0, 1]]); M = np.array([[s, 0, OX], [0, 1, OY], [0, 0, 1]]) @ M; M = np.diag([Q, Q, 1]) @ M; I = np.linalg.inv(M)
    out.alpha_composite(im.transform(out.size, Image.AFFINE, tuple(I[0]) + tuple(I[1]), Image.BICUBIC))
for s in (1, -1): put('spread-h', s, -46, 226, 0.12)
put('body-h')
for s in (1, -1): put('ear-h', s, -38.5, 310)
A8 = out.getchannel('A').filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7)); al = np.asarray(A8).astype(float) / 255 # (no seam between ear and head)
# one dark all over; the light: where she ends within some px upwards, thinner and thinner inwards
soft = np.asarray(A8.filter(ImageFilter.GaussianBlur(5))).astype(float) / 255; up = np.roll(soft, 7, 0); rim = np.clip((0.93 - up) * 1.9, 0, 1)[..., None] * 0.62
g = np.array([9, 8, 19.0]) * (1 - rim) + np.array([84, 92, 138.0]) * rim
o = Image.fromarray(np.dstack([g, al * 255]).clip(0, 255).astype(np.uint8)); o = o.resize((round(W * 1.6), round(H * 1.6)), Image.LANCZOS); o.save('src/assets/w8/bigone.webp', quality=80, alpha_quality=90, method=6)
part('eye')[0].save('src/assets/w8/bigone-eye.webp', quality=92, method=6); f = part('lidfur')[0].convert('RGB').resize((280, 293), Image.LANCZOS); f.save('src/assets/w8/lidfur.webp', quality=80, method=6); print(o.size)
bg = Image.new('RGBA', o.size, (70, 82, 120, 255)); bg.alpha_composite(o); bg.convert('RGB').save(sys.argv[3]) if len(sys.argv) > 3 else None
