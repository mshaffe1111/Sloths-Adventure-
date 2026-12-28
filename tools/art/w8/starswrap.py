"""8-5's far picture (w8stars-far.webp) joins where it repeats (ENG-W5F, 12-26): its land did, its sky did not (one side lighter, two stars cut in half). Sky only: half the difference to each side, faded out over
RAMP px; a star that touches the join is taken out. `python3 tools/art/w8/starswrap.py [--check]`: --check prints the join against its neighbours, and fails over 1.5 times theirs + 1."""
import sys
import numpy as np
from PIL import Image
F, RAMP, SKY, END = 'src/assets/backdrops/w8stars-far.webp', 460, 390, 560
def smooth(v, n=61):
    p = np.pad(v, ((n // 2, n // 2), (0, 0)), 'edge'); return np.stack([np.convolve(p[:, c], np.ones(n) / n, 'valid') for c in range(3)], 1)
def join(a):
    return np.abs(a[:SKY, 0] - a[:SKY, -1]).mean(), np.abs(a[:SKY, 1:] - a[:SKY, :-1]).mean()
a = np.asarray(Image.open(F).convert('RGB')).astype(float); d, n = join(a)
print(f'join {d:.2f}, its neighbours {n:.2f}')
if '--check' in sys.argv: sys.exit(int(d > 1.5 * n + 1))
W = a.shape[1]; L, R = smooth(np.median(a[:SKY, :30], 1)), smooth(np.median(a[:SKY, -30:], 1))
for side, col, at in ((L, slice(0, 14), 0), (R, slice(W - 14, W), W - 14)):
    p = a[:SKY, col]; hot = p.sum(2) > side.sum(1)[:, None] + 24
    for _ in range(4): hot = hot | np.roll(hot, 1, 0) | np.roll(hot, -1, 0) | np.pad(hot, ((0, 0), (1, 0)))[:, :-1] | np.pad(hot, ((0, 0), (0, 1)))[:, 1:]
    p[hot] = np.broadcast_to(side[:, None], p.shape)[hot]
D = np.zeros((a.shape[0], 3)); D[:SKY] = L - R; D[SKY:END] = D[SKY - 1] * np.linspace(1, 0, END - SKY)[:, None]
base = np.zeros_like(D); base[:SKY] = (L + R) / 2; base[SKY:] = base[SKY - 1]
for x in range(RAMP):
    k = 0.5 * (1 + np.cos(np.pi * x / RAMP)) / 2
    for col, s, side in ((x, -1, L), (W - 1 - x, 1, R)):
        own = np.zeros(a.shape[0]); own[:SKY] = side[:, 2]; own[SKY:] = side[-1, 2]
        sky = np.clip((a[:, col, 2] - (own - 22)) / 10, 0, 1)
        a[:, col] += (s * k * D) * sky[:, None]
d, n = join(a); print(f'now {d:.2f}, {n:.2f}')
Image.fromarray(np.clip(a.round(), 0, 255).astype('uint8')).save(F, quality=88, method=6)
