# REL-W3: cell-level 3-way of the catalog master: every cell theirs changed from base (and ours did not) is carried onto ours.
# Usage: threeway-cells.py <base> <theirs> <onto>; refuses a cell both sides changed. Writes \n line ends.
import csv, sys
L = lambda p: {r['id']: r for r in csv.DictReader(open(p, newline=''))}
B, T = L(sys.argv[1]), L(sys.argv[2])
rd = csv.DictReader(open(sys.argv[3], newline='')); cols = list(rd.fieldnames); rows = list(rd)
n = 0
for r in rows:
    b, t = B.get(r['id']), T.get(r['id'])
    if not b or not t: continue
    for k in b:
        if b[k] != t.get(k):
            if r[k] != b[k] and r[k] != t[k]: sys.exit(f'CONFLICT {r["id"]} {k}')
            if r[k] != t[k]: r[k] = t[k]; n += 1; print('carried', r['id'], k)
with open(sys.argv[3], 'w', newline='') as f:
    w = csv.DictWriter(f, cols, lineterminator='\n'); w.writeheader(); w.writerows(rows)
print('cells carried', n)
