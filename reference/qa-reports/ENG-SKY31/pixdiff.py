"""ENG-SKY31: compare two stills pixel by pixel. python3 pixdiff.py before.png after.png [diff.png]
Prints how many pixels differ, by how much (the largest channel difference, 0-255), and where; writes the difference x16 as a picture."""
import sys
from PIL import Image
import numpy as np
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
b = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)
if a.shape != b.shape:
    print('sizes differ', a.shape, b.shape); sys.exit(2)
d = np.abs(a - b).max(axis=2)
n = d.size
h = [int((d == 0).sum()), int(((d >= 1) & (d <= 2)).sum()), int(((d >= 3) & (d <= 5)).sum()), int(((d >= 6) & (d <= 12)).sum()), int((d > 12).sum())]
print(f'{sys.argv[2].split("/")[-1]}: {a.shape[1]}x{a.shape[0]}  same {100*h[0]/n:.2f}%  off by 1-2 {100*h[1]/n:.2f}%  3-5 {100*h[2]/n:.3f}%  6-12 {100*h[3]/n:.4f}%  over 12 {h[4]} px  max {int(d.max())}  mean {d.mean():.3f}')
if d.max() > 5:
    ys, xs = np.nonzero(d > 5)
    print(f'   over 5: x {xs.min()}..{xs.max()}  y {ys.min()}..{ys.max()}')
if len(sys.argv) > 3:
    Image.fromarray(np.clip(d * 16, 0, 255).astype('uint8')).save(sys.argv[3])
