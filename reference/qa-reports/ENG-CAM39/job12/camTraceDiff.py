# job 12: base vs fix camera traces (camTrace12.mts): per stage and size, the frames that differ; for the claw toy, whether every
# differing frame is one where a shelter is near (he within one screen of the overhang 1460..1640 at the ledge, or the view still easing
# back from it)
import sys
b = [l.split() for l in open(sys.argv[1]) if l.startswith(('1-', '3-', '4-'))]
f = [l.split() for l in open(sys.argv[2]) if l.startswith(('1-', '3-', '4-'))]
assert len(b) == len(f), (len(b), len(f))
runs = {}
for x, y in zip(b, f):
    k = (x[0], x[1]); r = runs.setdefault(k, {'n': 0, 'diff': [], 'first': None, 'last': None})
    r['n'] += 1
    if x[3:] != y[3:]:
        r['diff'].append(int(x[2]))
for (sid, size), r in runs.items():
    d = r['diff']
    print(f"{sid} {size}: {r['n']} frames, {len(d)} differ" + (f" (frames {d[0]}..{d[-1]})" if d else " -- identical"))
