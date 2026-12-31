"""list.py (ART-W6, 12-31): both faults of a cut-out asked of every picture the game's code names: paper left at its edge (paper_off.py), holes eaten into light paint (holes.py). A list to LOOK at, not a verdict: white
fur, foam and claws count too. python3 tools/art/cutout/list.py [least px, 40]  (run from the root)"""
import sys, os, re, glob, numpy as np
from multiprocessing import Pool
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import holes, paper_off
def ask(p):
    a = np.asarray(Image.open(p).convert('RGBA')); al = a[..., 3]
    if (al < 16).mean() < .03: return None
    H = P = nh = 0
    for y in range(0, a.shape[0], 1500):  # (in strips: a sheet of 2048 x 6900 is 14 million points)
        q = a[y:y + 1500]
        if q.shape[0] < 24: continue
        lab, good = holes.find(q, 4, 140, 2600, 8); s = np.bincount(lab.ravel()); H += int(sum(s[k] for k in good)); nh += len(good)
        mn = q[..., :3].min(2).astype(int); mx = q[..., :3].max(2).astype(int); core = (q[..., 3] > 60) & (mn > 212) & (mx - mn < 30); l, n = nd.label(core, holes.E8); z = np.bincount(l.ravel()); t = np.unique(l[nd.binary_dilation(q[..., 3] < 16, iterations=2) & core]); P += int(sum(z[k] for k in t if k and 6 <= z[k] <= 900))
    return p.replace('src/assets/', ''), P, H, nh
if __name__ == '__main__':
    src = ''.join(open(os.path.join(d, n), errors='ignore').read() for d, _, f in os.walk('src') for n in f if n.endswith(('.ts', '.tsx', '.css')) and '.test.' not in n)
    F = glob.glob('src/assets/**/*.webp', recursive=True); named = lambda p: '' if os.path.basename(p) in src else '   (by no name of its own in the code)'; least = int(sys.argv[1]) if len(sys.argv) > 1 else 40
    with Pool(4) as W: R = [r for r in W.imap_unordered(ask, F, chunksize=3) if r]
    print(len(F), 'pictures,', len(R), 'cut-outs'); print('holes  px | paper px | picture')
    for p, P, H, n in sorted(R, key=lambda r: (-r[2], -r[1])):
        if H >= least or P >= least: print(f'{n:5d} {H:6d} | {P:7d} | {p}{named(p)}')
