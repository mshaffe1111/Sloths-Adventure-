# calcmp.py <old.jsonl> <new.jsonl>: runs moved (by tier/setting/variant, which fields), and the calibration tables' checks side by side
import json, sys
def load(f):
    runs, cals, ps = {}, {}, {}
    for l in open(f):
        l = l.strip()
        if not l: continue
        j = json.loads(l)
        if 'calibration' in j: c = j['calibration']; cals[(c['tier'], c['setting'])] = c
        elif 'pieceSeconds' in j: p = j['pieceSeconds']; ps[(p['tier'], p['setting'])] = p
        else: runs[(j['tier'], j['setting'], j['variant'])] = j
    return runs, cals, ps
A, B = load(sys.argv[1]), load(sys.argv[2])
moved = {}
for k in sorted(set(A[0]) | set(B[0])):
    a, b = A[0].get(k), B[0].get(k)
    if a == b: continue
    fields = sorted(f for f in set(a or {}) | set(b or {}) if (a or {}).get(f) != (b or {}).get(f))
    moved[k] = fields
print(f'runs moved: {len(moved)} of {len(A[0])}')
from collections import Counter
cnt = Counter(f for fs in moved.values() for f in fs)
print('fields:', dict(cnt))
for k, fs in moved.items():
    a, b = A[0][k], B[0][k]
    print(f'  {k[0]} {k[1]} v{k[2]}: ' + '; '.join(f"{f} {a.get(f)} -> {b.get(f)}" for f in fs if f in ('finishSeconds', 'lives', 'putbacks', 'rescues', 'end', 'handed')) + (' (+pieces/presses)' if set(fs) - {'finishSeconds', 'lives', 'putbacks', 'rescues', 'end', 'handed'} else ''))
for k in sorted(set(A[1]) | set(B[1])):
    a, b = A[1].get(k), B[1].get(k)
    print(f'{k[0]} {k[1]}: pass {a and a["pass"]} -> {b and b["pass"]}')
    for ca, cb in zip(a['checks'], b['checks']):
        flag = '' if ca['pass'] == cb['pass'] else '   <-- FLIPPED'
        print(f'    {ca["name"]}: bot {ca["bot"]} -> {cb["bot"]} (tier {ca["tier"]}, {ca["tol"]}) pass {ca["pass"]} -> {cb["pass"]}{flag}')
print('pieceSeconds identical:', A[2] == B[2])
