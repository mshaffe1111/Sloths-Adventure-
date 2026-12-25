"""8-9's last picture ($0): the enormous one who lands above, out of DIRECT-62's Night-Wing Monarch (8-10: src/assets/w8/monarch.webp + .json there), put together as monarchArt.ts does (her): hanging, both wings
spread; then dark, so that she is a shape in the night and yet somebody: her fur, her fingers and the light along her edge are still told. Her eyes are not in it: they open in the game.
     python3 tools/art/w8/bigone.py <monarch.webp> <monarch.json>   -> src/assets/w8/bigone.webp (her feet at x 350, y 20), bigone-eye.webp, lidfur.webp"""
import sys, json, math; import numpy as np; from PIL import Image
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
a = np.asarray(out).astype(float); L = (a[..., :3] @ np.array([.3, .5, .2])) / 255
# a dark ramp: her folds in deep violet, her fur a step lighter, the light along her edge as slate
X = (0, .15, .35, .6, .8, 1); R = np.array([(9, 8, 18), (15, 13, 29), (25, 22, 45), (44, 42, 74), (78, 82, 122), (128, 138, 178)], float); g = np.stack([np.interp(L, X, R[:, i]) for i in range(3)], -1)
o = Image.fromarray(np.dstack([g, a[..., 3]]).clip(0, 255).astype(np.uint8)); o = o.resize((round(W * 1.6), round(H * 1.6)), Image.LANCZOS); o.save('src/assets/w8/bigone.webp', quality=88, method=6)
part('eye')[0].save('src/assets/w8/bigone-eye.webp', quality=92, method=6); f = part('lidfur')[0].convert('RGB').resize((280, 293), Image.LANCZOS); f.save('src/assets/w8/lidfur.webp', quality=80, method=6); print(o.size)
bg = Image.new('RGBA', o.size, (70, 82, 120, 255)); bg.alpha_composite(o); bg.convert('RGB').save(sys.argv[3]) if len(sys.argv) > 3 else None
