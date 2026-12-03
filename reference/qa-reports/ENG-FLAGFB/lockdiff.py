import json,sys
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
st=lambda k:k.split(' ')[0]
stages=sorted({st(k) for k in a}|{st(k) for k in b})
moved={}
for k in set(a)|set(b):
    pa,pb=a.get(k),b.get(k)
    if pa is None or pb is None: moved.setdefault(st(k),set()).add('MISSING'); continue
    d=[p for p in set(pa)|set(pb) if pa.get(p)!=pb.get(p)]
    if d: moved.setdefault(st(k),set()).update(d)
print(f"lockdiff: builds base {len(a)} fix {len(b)}; stages {len(stages)}; unchanged {len(stages)-len(moved)}/{len(stages)}")
for s,ps in sorted(moved.items()): print(f"  {s}: {sorted(ps)} ({sum(1 for k in set(a)|set(b) if st(k)==s and a.get(k)!=b.get(k))} of {sum(1 for k in set(a)|set(b) if st(k)==s)} builds)")
