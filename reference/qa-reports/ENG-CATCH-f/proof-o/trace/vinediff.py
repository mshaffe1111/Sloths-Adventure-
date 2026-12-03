# read-only scratch: the vines that differ base vs frozen for one row, and the vine the candidate grabs at the parting frame
import sys
S, b, st, sd, px, py = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], float(sys.argv[5]), float(sys.argv[6])
def V(t): return [l.split() for l in open(f"{S}/tr/{b}-{st}-{sd}-{t}.vines") if l.strip()]
vb, vc = V('base'), V('frozen')
kb = {' '.join(v[1:]) for v in vb}; kc = {' '.join(v[1:]) for v in vc}
print(f"== {b} {st} {sd}: vines base {len(vb)} cand {len(vc)}; only base {sorted(kb-kc)} only cand {sorted(kc-kb)}")
g = [v for v in vc if abs(float(v[1]) - px) < 1 and float(v[2]) <= py <= float(v[3])]
print("   cand grabs at the parting:", g, "| base vine near:", [v for v in vb if abs(float(v[1]) - px) < 60 and float(v[2]) <= py <= float(v[3])])
