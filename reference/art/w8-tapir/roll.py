"""He turns over, in motion: ten pictures, 120 ms each, on his ledge (DIRECT-65's first picture, the stand-in painted out). python3 roll.py <poses.py's out dir> <first-picture.jpg> <strip.webp> <moving.webp>
The ball turns 132 degrees in all, clockwise, and goes 147 px to the right; when his face is under him (66) the picture is changed for the same one turned round, and unrolls the other way."""
import sys
import numpy as np, cv2
from PIL import Image
d, fp, strip, moving = sys.argv[1:5]; F = np.asarray(Image.open(fp).convert('RGB')).copy(); L = Image.LANCZOS; K = 1.06 / 4.2
O = F.astype(np.float32); y0, y1, x0, x1 = 768, 910, 930, 1209; top = cv2.GaussianBlur(O[756:764, x0:x1].mean(0)[None], (0, 0), 6); g = np.linspace(0, 1, y1 - y0)[:, None, None]; N = O.copy(); N[y0:y1, x0:x1] = top * (1 - .55 * g) + np.array((20, 74, 104)) * .55 * g
w = np.zeros(F.shape[:2], np.float32); w[y0:y1, x0:x1] = np.clip((np.arange(x0, x1) - x0) / 40, 0, 1); F = (O + (N - O) * w[..., None]).round().astype(np.uint8); bare = Image.fromarray(F); G = 916
def night(i): a = np.asarray(i).astype(np.float32); a[..., :3] *= (.80, .82, .92); return Image.fromarray(a.round().astype(np.uint8))
X0 = 912; op = lambda n: Image.open(f'{d}/{n}.png').convert('RGBA'); FL = Image.FLIP_LEFT_RIGHT; flat, lit = op('ball'), op('ball-light')
def ball(t, m):
    i = flat.rotate(-t, Image.BICUBIC); i = i.transpose(FL) if m else i; q = Image.alpha_composite(i, lit); q.putalpha(i.getchannel('A')); return q
def frame(what, x, m=False, t=0, sq=1.):
    p = bare.copy(); i = ball(t, m) if what == 'ball' else (op(what).transpose(FL) if m else op(what)); w, h = round(i.width * K / sq), round(i.height * K * sq); i = night(i.resize((w, h), L)); low = 37 * K * sq if what == 'ball' else 0; X = X0 + x * 1.06 - (w / 2 if what == 'ball' else 0); p.paste(i, (round(X), round(G - h + 2 + low)), i); return p.crop((880, 680, 1280, 960)).resize((800, 560), L)
F = [frame('asleep', 0), frame('curling', 6), frame('ball', 76, sq=.95), frame('ball', 108, t=30), frame('ball', 141, t=60), frame('ball', 168, True, 48), frame('ball', 192, True, 24), frame('ball', 208, True, 0, .95), frame('curling', 281 - 226, True), frame('asleep', 0, True)]
S = Image.new('RGB', (5 * 480 - 6, 2 * 340 - 4), (14, 14, 24))
for k, f in enumerate(F): S.paste(f.resize((474, 332), L), (k % 5 * 480, k // 5 * 340))
S.save(strip, quality=90); F[0].save(moving, save_all=True, append_images=F[1:], duration=[700] + [120] * 8 + [900], loop=0, quality=82)
