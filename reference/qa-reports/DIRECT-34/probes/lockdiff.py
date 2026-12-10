import json,sys
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
moved={}
for k in sorted(set(a)|set(b)):
    st=k.split(' ')[0]
    pa,pb=a.get(k),b.get(k)
    if pa!=pb:
        parts=sorted(p for p in set((pa or {}))|set((pb or {})) if (pa or {}).get(p)!=(pb or {}).get(p))
        moved.setdefault(st,set()).update(parts)
stages=sorted({k.split(' ')[0] for k in a})
print(f"lock vs 0.10.8: {len(stages)-len(moved)}/{len(stages)} stages unchanged; moved: {', '.join(sorted(moved)) or 'none'}")
for st,ps in sorted(moved.items()): print(f"  {st}: {', '.join(sorted(ps))[:300]}")
