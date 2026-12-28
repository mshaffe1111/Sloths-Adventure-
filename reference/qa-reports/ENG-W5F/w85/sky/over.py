"""The toy's real stills over the tried sky: its gray night (two bars of near black) and the moon's halo over it are taken out, all else stays as the page drew it.
python3 over.py <dir with far.png, mid.png> <still.png> <out> <x of the picture 0..1>"""
import sys, numpy as np
from PIL import Image
d, still, out, at = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
p = np.asarray(Image.open(still).convert('RGB')).astype(float); H, W, _ = p.shape
far = Image.open(d + '/far.png').convert('RGBA'); s = max(H / far.height, W / far.width) * (1.0 if H > W else 1.12); far = far.resize((int(far.width * s), int(far.height * s)), Image.LANCZOS)
mid = Image.open(d + '/mid.png'); ms = far.width / mid.width * (1.0 if H > W else .9); mid = mid.resize((int(mid.width * ms), int(mid.height * ms)), Image.LANCZOS)
x = int((far.width - W) * at); y0 = 0 if H > W else int((far.height - H) * .45); c = far.crop((x, y0, x + W, y0 + H)); mx = int((mid.width - W) * min(1, at * 1.2)); my = H - mid.height + int(H * (.10 if H > W else .22)); t = Image.new('RGBA', (W, H)); t.paste(mid.crop((mx, 0, mx + W, mid.height)), (0, my)); c.alpha_composite(t)
back = np.asarray(c.convert('RGB')).astype(float); best = np.full((H, W), 1e9); res = p.copy()
for bg in ((52, 52, 60), (59, 58, 66), (51, 51, 59), (60, 59, 67)):
    bg = np.array(bg, float); g = np.array([251, 246, 228.]); a = ((p - bg) @ (g - bg)) / ((g - bg) @ (g - bg)); a = np.clip(a, 0, .36); e = np.abs(p - (bg + (g - bg) * a[..., None])).max(-1); ok = (e < 5) & (e < best); best[ok] = e[ok]; res[ok] = (back + (g - back) * a[..., None])[ok]
Image.fromarray(res.clip(0, 255).astype('uint8')).save(out, quality=88)
