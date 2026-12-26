"""channel.py (ENG-W6MUD, 12-24): THE WATER OF 7-3's CHANNEL, cut from water this game owns. $0, no painter.   python3 channel.py   writes src/assets/w7/channel.webp and channel.json
World 10's storm water (src/assets/props/w10-water.webp: choppy, inked, a torn white crest) in the greens of the water in 7-2's wall (src/game/wallWaterArt.ts RAMP): World 7 has one green water, and it
moves as every water that costs a heart does since World 6. Two pictures of the same water, one wave wide: `back` lies behind the columns, whole; `front` over them, its crest and what is under it, closing
with the depth: what stands in it goes down into it, and no bed shows. `leaves`: World 6's clump of dead leaves that rides such water, darker and greener."""
import json, os, numpy as np
from PIL import Image
R = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../..'); W, TOP, H = 512, 24, 500
pic = lambda n: np.asarray(Image.open(f'{R}/src/assets/props/{n}-water.webp').convert('RGBA')).astype(np.float32)
s = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
light = lambda q: (q[..., 0] * .3 + q[..., 1] * .59 + q[..., 2] * .11) / 255
RAMP = np.array([(0, 9, 32, 29), (.25, 20, 64, 55), (.5, 42, 108, 85), (.74, 98, 164, 118), (.9, 176, 220, 162), (1, 230, 247, 212)], np.float32)
full = pic('w10')[:528]; c = full[TOP:H].copy()
# (the sheet holds the wave twice, a hair apart: the first one, its last columns melted into the second's beginning, so it meets itself)
u = s(W - 48, W - 1, np.arange(W, dtype=np.float32))[None, :, None]; one = c[:, :W]; before = np.concatenate([full[TOP:H, 1024 - 0:1024], full[TOP:H, :W]], 1)[:, :W]; c = one * (1 - u) + full[TOP:H, np.r_[np.arange(W)]] * u
c = full[TOP:H, :W] if np.abs(full[TOP:H, W] - full[TOP:H, 0]).mean() < 2 else c
y = np.mgrid[0:c.shape[0], 0:W][0].astype(np.float32); line = 92 - TOP; l = np.clip((light(c) - .175) / (.755 - .175), 0, 1)
G = np.dstack([np.interp(l, RAMP[:, 0], RAMP[:, k]) for k in (1, 2, 3)]); deep = np.array((12, 50, 44), np.float32); G += (deep - G) * (s(line + 130, c.shape[0] - 6, y))[..., None]
a = c[..., 3] / 255
# (over what stands in it: from the torn crest down. Its upper edge is one line: the path along which dark turns to light the most, at most two rows a column, and it meets itself)
import cv2
q = cv2.GaussianBlur(np.tile(l, (1, 3)).astype(np.float32), (0, 0), 1.6); up = np.roll(q, -4, 0) - np.roll(q, 4, 0); cost = -np.clip(up, -.1, .6); cost[:line + 14] = 9; cost[line + 78:] = 9; best = cost.copy(); back = np.zeros(cost.shape, int)
for x in range(1, cost.shape[1]):
    c5 = np.stack([np.roll(best[:, x - 1], d) + .012 * abs(d) for d in (-3, -2, -1, 0, 1, 2, 3)]); k = c5.argmin(0); best[:, x] += c5[k, np.arange(cost.shape[0])]; back[:, x] = k - 3
i = int(best[:, -1].argmin()); path = []
for x in range(cost.shape[1] - 1, -1, -1): path.append(i); i -= back[i, x]
crest = np.array(path[::-1][W:2 * W], np.float32) - 2
fr = a * s(-2, 2, y - crest) * np.clip(np.maximum(s(.3, .5, l) * (y < line + 130), .66 + .34 * s(20, 190, y - crest)), 0, 1)
lv = pic('w6')[541:754, :W].copy(); lv[..., :3] *= (.72, .82, .62)
P = {'back': np.dstack([G, a * 255]), 'front': np.dstack([G, fr * 255]), 'leaves': lv}
A = Image.new('RGBA', (2 * W + 8, c.shape[0] + 4 + 214)); at = {'back': (0, 0), 'front': (W + 8, 0), 'leaves': (0, c.shape[0] + 4)}
for n, q in P.items(): A.paste(Image.fromarray(np.clip(q, 0, 255).round().astype(np.uint8), 'RGBA'), at[n])
A.save(f'{R}/src/assets/w7/channel.webp', quality=88, method=6, alpha_quality=95)
json.dump({**{n: [*at[n], q.shape[1], q.shape[0]] for n, q in P.items()}, 'line': line, 'deep': [int(v) for v in deep]}, open(f'{R}/src/assets/w7/channel.json', 'w'), separators=(',', ':'))
print(A.size, os.path.getsize(f'{R}/src/assets/w7/channel.webp') // 1024, 'KB', 'crest', crest.min(), crest.max())
