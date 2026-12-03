import json, sys
a = json.load(open(sys.argv[1])); b = json.load(open(sys.argv[2]))
keys = sorted(set(a) | set(b))
moved = {}
for k in keys:
    if a.get(k) != b.get(k):
        st = k.split(' ')[0]; moved.setdefault(st, []).append(k)
stages = sorted({k.split(' ')[0] for k in keys})
print(f"LOCK counts: {len(keys)} builds of {len(stages)} stages; {sum(len(v) for v in moved.values())} builds moved in {len(moved)} stages")
for st, ks in moved.items(): print(f"  {st}: {len(ks)} builds moved: {', '.join(k.split(' ',1)[1] for k in ks)}")
