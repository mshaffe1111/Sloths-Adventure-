"""THE LIVE LEVELS' LOOK, 2 of 2 (DIRECT-58): python3 livecmp.py <live out> <new out> <pairs dir> [stage]
Three moments of each stop are kept a build. A dot counts as CHANGED only where the new build's whole range over the three lies outside live's, by more than
FAINT steps of 255 on some colour: what drifts, sways or breathes is in both ranges and drops out. Writes list.json, and a pair (live, new, where) for each stop with a change to see."""
import sys, glob, os, json
import numpy as np
from PIL import Image
FAINT, SEE, AREA, G = 2, 14, 220, 16
def patches(m):
    """the changed dots gathered in patches: squares of G dots with 24 changed or more, joined to their neighbours"""
    h, w = (m.shape[0] + G - 1) // G, (m.shape[1] + G - 1) // G
    c = np.pad(m, ((0, h * G - m.shape[0]), (0, w * G - m.shape[1]))).reshape(h, G, w, G).sum((1, 3)); on = c >= 24; out = []
    for y, x in zip(*np.nonzero(on)):
        if not on[y, x]: continue
        on[y, x] = False; todo = [(y, x)]; got = []
        while todo:
            q = todo.pop(); got.append(q)
            for j in range(max(0, q[0] - 1), min(h, q[0] + 2)):
                for i in range(max(0, q[1] - 1), min(w, q[1] + 2)):
                    if on[j, i]: on[j, i] = False; todo.append((j, i))
        ys, xs = [q[0] for q in got], [q[1] for q in got]
        out.append((int(sum(c[q] for q in got)), [int(v) * G for v in (min(xs), min(ys), max(xs) + 1, max(ys) + 1)]))
    return out
a, b, out = sys.argv[1:4]; only = sys.argv[4] if len(sys.argv) > 4 else ''
os.makedirs(out, exist_ok=True); rows = []
load = lambda d, n: np.stack([np.asarray(Image.open(f'{d}/{n}-{k}.png').convert('RGB')).astype(np.int16) for k in range(3)])
for f in sorted(glob.glob(f'{a}/{only}*-0.png')):
    n = os.path.basename(f)[:-6]
    if not all(os.path.exists(f'{b}/{n}-{k}.png') for k in range(3)): continue
    A, B = load(a, n), load(b, n)
    gap = np.maximum(B.min(0) - A.max(0), A.min(0) - B.max(0)).max(2)
    spots = [dict(dots=c, box=q, most=int(gap[q[1]:q[3], q[0]:q[2]].max())) for c, q in patches(gap > SEE) if c >= AREA]
    spots.sort(key=lambda q: -q['dots'])
    rows.append(dict(name=n, faint=round(float((gap > FAINT).mean()) * 100, 1), most=int(gap.max()), seen=int(sum(q['dots'] for q in spots)), spots=spots[:6]))
    if spots:
        P = [Image.fromarray(q[0].astype(np.uint8)) for q in (A, B)]; w = Image.fromarray((np.clip(gap, 0, 60) * 4.25).astype(np.uint8)).convert('RGB')
        o = Image.new('RGB', (P[0].width * 3 + 16, P[0].height)); [o.paste(q, (i * (P[0].width + 8), 0)) for i, q in enumerate(P + [w])]
        o.resize((o.width // 2, o.height // 2), Image.LANCZOS).save(f'{out}/{n}.jpg', quality=84)
json.dump(rows, open(f'{out}/list{only}.json', 'w'), default=int)
print(f'{len(rows)} stops, {sum(1 for r in rows if r["seen"])} with a change to see, {sum(1 for r in rows if not r["seen"] and r["faint"] > 1)} with a faint one only')
for r in sorted(rows, key=lambda r: -r['seen']):
    if r['seen']: print(r['name'], 'seen', r['seen'], 'faint %', r['faint'], 'most', r['most'], [q['box'] for q in r['spots'][:3]])
