# ENG-PERCH-e: carry the lead's picks (each row's meets; a "lead's pick" scale) from the perch branch's master onto another branch's master
# (the merge guard's own rule, catalog_master.py merge()); writes \n line ends as the committed master has. Usage: carry-picks.py <from> <onto>
import csv, sys
src, dst = sys.argv[1], sys.argv[2]
prev = {r['id']: r for r in csv.DictReader(open(src, newline=''))}
rd = csv.DictReader(open(dst, newline='')); cols = list(rd.fieldnames); rows = list(rd)
if 'meets' not in cols: cols.append('meets')
n_m = n_s = 0
for r in rows:
    p = prev.get(r['id'])
    r.setdefault('meets', '')
    if not p: continue
    if (p.get('meets') or '').strip(): r['meets'] = p['meets']; n_m += 1
    if (p.get('scale_basis') or '').startswith("lead's pick"):
        for k in ('pokey_scale', 'scale_ok', 'scale_basis'): r[k] = p.get(k) or ''
        n_s += 1
with open(dst, 'w', newline='') as f:
    w = csv.DictWriter(f, cols, lineterminator='\n'); w.writeheader(); w.writerows(rows)
print('rows', len(rows), 'meets carried', n_m, 'picked scales carried', n_s)
