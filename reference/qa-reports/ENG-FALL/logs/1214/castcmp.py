# base vs head castBots rows (castBots --rows): per stage, bot, setting: runs | to the shrine | passed | stranded | out of time | passed under the floor | rescues | lives
import json, sys, collections
FLOOR = {'1-1': 120, '3-1': 100, '4-1': 100, '4-6': 100}  # ENG-FALL2 1214: each stage's floor as castBots prints it (logs/1212's copy had 4-6 at 120 and no 3-1)
def load(p):
    d = collections.defaultdict(list)
    for l in open(p):
        l = l.strip()
        if not l.startswith('{'): continue
        r = json.loads(l); d[(r['stage'], r['bot'], r['setting'])].append(r)
    return d
def agg(rs, st):
    f = FLOOR.get(st, 120)
    return [len(rs), sum(r['end'] == 'shrine' for r in rs), sum(bool(r['pass']) for r in rs), sum(r['end'] == 'stranded' for r in rs),
            sum(r['end'] in ('time', 'out of time') for r in rs), sum(bool(r['pass']) and r['time'] < f for r in rs), sum(r['rescues'] for r in rs), sum(r['lives'] for r in rs),
            sum(bool(r.get('error')) for r in rs)]
b, h = load(sys.argv[1]), load(sys.argv[2])
cols = ['runs', 'to the shrine', 'passed', 'stranded', 'out of time', 'passed under floor', 'rescues', 'lives', 'errors']
worse = []
for k in sorted(set(b) | set(h)):
    A, B = agg(b.get(k, []), k[0]), agg(h.get(k, []), k[0])
    print(f"{k[0]} {k[1]:6} {k[2]:6} | " + ' | '.join(f"{x} -> {y}" for x, y in zip(A, B)))
    # worse: fewer to the shrine or passed, more stranded / out of time / under floor / errors
    for i, better_high in [(1, True), (2, True), (3, False), (4, False), (5, False), (8, False)]:
        if (B[i] < A[i]) if better_high else (B[i] > A[i]): worse.append(f"{k[0]} {k[1]} {k[2]} {cols[i]} {A[i]} -> {B[i]}")
print('columns:', ' | '.join(cols))
print(f"castcmp: {sum(len(v) for v in b.values())} base runs, {sum(len(v) for v in h.values())} head runs; worse on {len(worse)} counts" + (': ' + '; '.join(worse) if worse else ''))
