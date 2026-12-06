# Reconcile 3-1 Normal movers by seed across: c's count (ENG-EASY31-c logs/normal-movers-by-cause.txt: kit vs kit + ce9cb7d33, where
# rule 4d ran on both settings), this box's fingerprints (moverdiff kit vs kit + ffa58eda4) and this box's trace (traceclass.py).
# python3 -I reconcile.py <c normal-movers-by-cause> <my movers-diff> <my normal-movers-by-cause> <c movers-diff> <kit movers> <kitmine movers> <c kitfix movers>
import re, sys
def seeds_after(line): return set(int(x) for x in line.split(':', 1)[1].split())
c_i, c_ii = set(), set()
for l in open(sys.argv[1]):
    if l.startswith('(i):'): c_i = seeds_after(l)
    elif l.startswith("(ii'):"): c_ii = seeds_after(l)
def mdiff(f):
    out, cur = {}, None
    for l in open(f):
        m = re.match(r'([A-Z ]+): \d+', l)
        if m: cur = m.group(1); continue
        m = re.match(r'\s+(\d+)', l)
        if m and cur: out[int(m.group(1))] = cur
    return out
mine = mdiff(sys.argv[2]); cdiff = mdiff(sys.argv[4])
F = {s for s, k in mine.items() if k.startswith('NORMAL')}
T, tcls, cur = set(), {}, None
for l in open(sys.argv[3]):
    m = re.match(r"(\(.*?\) [A-Z]+(?: indirect)?|unmoved): \d+", l)
    if m: cur = m.group(1); continue
    m = re.match(r'\s+(\d+):', l)
    if m and cur != 'unmoved': T.add(int(m.group(1))); tcls[int(m.group(1))] = cur
def fps(f):
    d = {}
    for l in open(f):
        m = re.match(r'seed (\d+) N fp (\w+)', l)
        if m: d[int(m.group(1))] = m.group(2)
    return d
kit, kitmine, ckitfix = fps(sys.argv[5]), fps(sys.argv[6]), fps(sys.argv[7])
C = c_i | c_ii
print(f"c's Normal movers {len(C)} ((i) {len(c_i)}, (ii') {len(c_ii)}); this box: fingerprint {len(F)}, trace {len(T)}")
print("\nc's 18 class (i) seeds, now (kit + ffa58eda4):")
for s in sorted(c_i):
    now = f"fingerprint {'MOVES (' + mine[s] + ')' if s in F else 'unmoved'}; trace {tcls.get(s, 'unmoved')}"
    print(f"   {s}: {now}; Normal fp kit {kit.get(s)} | c kit+4d-both {ckitfix.get(s)} | kit+4d-Easy {kitmine.get(s)}{' (= kit)' if kitmine.get(s) == kit.get(s) else ''}")
print(f"\nin c's (ii') but not a fingerprint mover here: {sorted(c_ii - F)}")
print(f"fingerprint movers here not in c's 124: {sorted(F - C)}")
for s in sorted(F - C): print(f"   {s}: c's diff class {cdiff.get(s, 'unmoved')}; here {mine[s]}; trace {tcls.get(s, 'unmoved')}; fp kit {kit.get(s)} c {ckitfix.get(s)} here {kitmine.get(s)}")
print(f"\ntrace movers not fingerprint movers: {sorted(T - F)}")
for s in sorted(T - F): print(f"   {s}: trace {tcls[s]}; here {mine.get(s, 'unmoved')}; Normal fp kit {kit.get(s)} here {kitmine.get(s)}")
print(f"fingerprint movers not trace movers: {sorted(F - T)}")
