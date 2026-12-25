"""8-6: THE DEAD TOP (ART-W6, 12-24): our own dead snag (w1-678 w17-snag-a) by moonlight, off its stump, and in its bark a pale torn place with three small scratches, a bird's foot. In three pieces, for it is as
long as the valley under it is deep: its top, a stretch of plain grain, its foot with the creeper. Nothing bought.     python3 mast.py <game tree> <out dir>  -> mast.webp, mast.json, look-mast.jpg"""
import json, sys
import cv2, numpy as np
import scipy.ndimage as nd
from PIL import Image
root, out = sys.argv[1], sys.argv[2]; K, HI = .72, 1.5
A = np.asarray(Image.open(root + '/src/assets/w1-678/w17-snag-a.webp').convert('RGBA')).astype(np.float32)[:742]; H, W = A.shape[:2]; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
off = (xx > 222) & (yy > 690) | (xx < 84) & (yy > 720) | (xx > 210) & (yy > 725); A[..., 3] *= ~off
on = A[..., 3] > 128; lum = A[..., :3] @ np.array((.3, .59, .11), np.float32); green = nd.gaussian_filter(((A[..., 1] > A[..., 2] * 1.35) & on).astype(np.float32), 1.2)[..., None]
t = np.clip((lum - 18) / 150, 0, 1); side = np.clip(1 - np.abs((xx - (138 + yy * .02)) / 60) ** 2.4, 0, 1); v = t * (.70 + .30 * side) * (1 - .18 * np.clip((yy - 200) / 540, 0, 1))
R = lambda v, c: np.stack([np.interp(np.clip(v, 0, 1), np.linspace(0, 1, len(c)), np.array(c, float)[:, i]) for i in range(3)], -1)
col = R(v, [(7, 10, 20), (34, 46, 68), (84, 102, 130), (142, 164, 190), (208, 222, 234)]) * (1 - green) + R(v * 1.15, [(6, 12, 20), (18, 40, 50), (44, 82, 92), (92, 134, 140), (150, 190, 186)]) * green
# the torn place: pale wood, a dark lip round it, the three scratches in it with their own light under them
cx, cy = 134., 164.; a = np.arctan2(yy - cy, xx - cx); r = np.hypot((xx - cx) / 22, (yy - cy) / 34) / (1 + .10 * np.sin(a * 3 + 1) + .07 * np.sin(a * 7)); pale = np.clip((1 - r) * 9, 0, 1); lip = np.clip(1 - np.abs(r - 1) * 9, 0, 1)
grain = .5 + .5 * np.sin(xx * 1.3 + 2 * np.sin(yy * .05)); P = np.stack([206 - 22 * grain, 204 - 22 * grain, 186 - 22 * grain], -1) * (.86 + .14 * np.clip((yy - cy + 35) / 70, 0, 1))[..., None]; col = col * (1 - pale[..., None]) + P * pale[..., None]; col = col * (1 - .8 * lip[..., None]) + np.array((22, 22, 32)) * .8 * lip[..., None]
S = 8; m = np.zeros((H * S // 2, W * S // 2), np.uint8)
for an in (-.46, .02, .47):
    p0 = np.array((cx + np.sin(an) * 5, cy + 21)); p1 = np.array((cx + np.sin(an) * 27, cy + 21 - np.cos(an) * 39)); q = [(p0 + (p1 - p0) * u + np.array((np.cos(an), np.sin(an))) * 2.2 * np.sin(np.pi * u) * -np.sign(round(an, 1)) * .5) for u in np.linspace(0, 1, 16)]
    for i in range(15): cv2.line(m, tuple(np.int32(q[i] * S / 2)), tuple(np.int32(q[i + 1] * S / 2)), 255, max(1, round((2.0 + 2.6 * np.sin(np.pi * (i + 2) / 18)) * S / 2)), cv2.LINE_AA)
m = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA) / 255.; lit = nd.shift(m, (1.2, 1.2), order=1) * (1 - m); col = col * (1 - m[..., None]) + np.array((58, 40, 34)) * m[..., None]; col = col + lit[..., None] * np.array((28, 26, 22))
edge = np.clip(1 - nd.distance_transform_edt(on) / 3.2, 0, 1) * np.clip(1 - yy / 700, 0, 1); col = col + (edge * (t > .3))[..., None] * np.array((50, 62, 74))
A[..., :3] = np.clip(col, 0, 255)
def fit(p): k = K * HI; q = np.dstack([p[..., :3] * p[..., 3:] / 255, p[..., 3]]).astype(np.float32); q = cv2.resize(q, None, fx=k, fy=k, interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC); q[..., :3] /= np.maximum(q[..., 3:] / 255, 1e-3); return np.clip(q, 0, 255).round().astype(np.uint8)
F = fit(A); s = K * HI; I = Image.fromarray(F); I.save(out + '/mast.webp', quality=88, method=6)
json.dump({'hi': HI, 'size': [I.width, I.height], 'stand': round(88 * s), 'mid': round(131 * s), 'cut': [round(478 * s), round(512 * s)]}, open(out + '/mast.json', 'w'))
Z = Image.new('RGB', I.size, (28, 70, 130)); Z.paste(I, (0, 0), I); Z.save(out + '/look-mast.jpg', quality=93); print(I.size)
