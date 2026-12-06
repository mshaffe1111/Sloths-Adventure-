# Diff two `lockall.ts --out` files: every build whose fingerprint differs, with the parts that differ, grouped by stage.
# python3 -I lockdiff.py lock-base.json lock-fix.json
import json, sys, collections
a, b = (json.load(open(f)) for f in sys.argv[1:3])
moved = collections.defaultdict(list)
for k in sorted(set(a) | set(b)):
    x, y = a.get(k), b.get(k)
    if x == y: continue
    parts = sorted(p for p in set(x or {}) | set(y or {}) if (x or {}).get(p) != (y or {}).get(p)) if isinstance(x, dict) and isinstance(y, dict) else ['(whole build)']
    stage = k.split(' ')[0].split('|')[0].split(':')[0]
    moved[stage].append(f'{k}: {", ".join(parts)}')
print(f'builds compared {len(set(a) | set(b))}; stages moved {len(moved)}: {" ".join(sorted(moved)) or "none"}')
for s in sorted(moved):
    print(f'  {s}: {len(moved[s])} builds'); [print('    ' + l) for l in moved[s][:20]]
