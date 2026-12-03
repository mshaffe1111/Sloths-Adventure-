# read-only scratch (R-165.577): the lock's --check skips a build key the base lacks and never names a key the candidate lacks;
# this names both, and for each key both hold, the parts that differ
import json, sys
B, C = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
kb, kc = set(B), set(C)
print(f"keys base {len(kb)} cand {len(kc)}; only base {len(kb-kc)}: {sorted(kb-kc)[:20]}; only cand {len(kc-kb)}: {sorted(kc-kb)[:20]}")
moved = {}
for k in sorted(kb & kc):
    pb, pc = set(B[k]), set(C[k])
    if pb != pc: print(f"  part keys differ at {k}: only base {sorted(pb-pc)} only cand {sorted(pc-pb)}")
    d = [p for p in pb | pc if B[k].get(p) != C[k].get(p)]
    if d: moved.setdefault(k.split(' ')[0], []).append((k, sorted(d)))
print(f"stages moved: {sorted(moved)}; builds moved {sum(len(v) for v in moved.values())} of {len(kb & kc)}")
for s, v in sorted(moved.items()): print(f"  {s}: {len(v)} builds; parts {sorted({p for _, ps in v for p in ps})}; e.g. {[k for k, _ in v[:4]]}")
