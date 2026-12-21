# tbl.py <stage> <base log> <mid log> <mine log>: one markdown row per tier where any column differs; the counts from each log's tier line
import re, sys, subprocess
st, *logs = sys.argv[1:]
def tiers(f):
    d = {}
    for l in open(f):
        m = re.match(r'^(kid|adult|child|middle|expert)\s+(normal|easy)\s+PASS (\d+/\d+); under the floor \d+; time median ([\d.]+|-) s.*?hits (\d+) lives (\d+)', l)
        if m: d[f'{m[1]} {m[2][0].upper()}'] = f'PASS {m[3]}, med {m[4]} s, hits {m[5]}, lives {m[6]}'
        elif re.match(r'^(kid|adult|child|middle|expert)\s', l): d[' '.join(l.split()[:2])] = l.strip()[:90]
    return d
B, M, H = map(tiers, logs)
same = 0
for t in B:
    if B[t] == M.get(t) == H.get(t): same += 1; continue
    print(f'| {st} | {t} | {B[t]} | {M.get(t)} | {H.get(t)} | {"= base" if H.get(t) == B[t] else "DIFFERS from base"} |')
print(f'| {st} | other {same} tiers | same counts in all three | | | |')
