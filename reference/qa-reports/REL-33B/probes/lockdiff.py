# REL-31: compare two lockall --out files by stage and part (the same rule as lockall --check: a build key in both whose part hashes differ)
import json, sys, collections
a = json.load(open(sys.argv[1])); b = json.load(open(sys.argv[2]))
by = collections.defaultdict(lambda: {'parts': set(), 'builds': set()})
only_a = sorted(k for k in a if k not in b); only_b = sorted(k for k in b if k not in a)
for k in a:
    if k not in b: continue
    pa, pb = a[k], b[k]
    d = [p for p in set(pa) | set(pb) if pa.get(p) != pb.get(p)]
    if d:
        st = k.split(' ')[0]; by[st]['parts'].update(d); by[st]['builds'].add(' '.join(k.split(' ')[1:]))
stages_a = sorted({k.split(' ')[0] for k in a}); stages_b = sorted({k.split(' ')[0] for k in b})
print(f"builds: {len(a)} vs {len(b)}; stages {len(stages_a)} vs {len(stages_b)}; keys only in first: {len(only_a)}, only in second: {len(only_b)}")
print(f"stages unchanged: {len([s for s in stages_a if s in stages_b and s not in by])}/{len(set(stages_a) & set(stages_b))}")
for st in sorted(by):
    bl = by[st]['builds']; n = sum(1 for x in bl if x.startswith('normal')); e = sum(1 for x in bl if x.startswith('easy'))
    print(f"  {st}: {len(bl)} builds moved (normal {n}, easy {e}); parts: {', '.join(sorted(by[st]['parts']))}")
for k in only_a[:10]: print('  only in first:', k)
for k in only_b[:10]: print('  only in second:', k)
