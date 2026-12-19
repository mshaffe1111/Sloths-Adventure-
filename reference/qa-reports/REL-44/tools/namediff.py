#!/usr/bin/env python3
"""REL-44: the unit suite by NAME, one CI run's six test shards against another's. usage: namediff.py <old ci dir> <new ci dir>
Names are the top-level 'ok N - name' / 'not ok N - name' lines of each test_*.txt (deploy's six shards), with their file (the line
'# Subtest' carries no file, so the file is read from the 'location:' of the failing ones only; the count and the set are by name)."""
import sys, re, glob, collections
def names(d):
    c = collections.Counter(); fails = []
    for f in sorted(glob.glob(f'{d}/test_*.txt')):
        for l in open(f, errors='replace'):
            l = re.sub(r'^\S+Z ', '', l.rstrip('\n'))
            m = re.match(r'^(not ok|ok) \d+ - (.*?)( # (TODO|SKIP).*)?$', l)
            if m: c[m.group(2)] += 1; (fails.append(m.group(2)) if m.group(1) == 'not ok' and not m.group(3) else None)
    return c, fails
o, of = names(sys.argv[1]); n, nf = names(sys.argv[2])
print(f'old {sum(o.values())} tests, new {sum(n.values())} tests; new fails {len(nf)}')
add = sorted((n - o).elements()); rem = sorted((o - n).elements())
print(f'+{len(add)} / -{len(rem)}')
for a in add: print('  + ' + a[:160])
for r in rem: print('  - ' + r[:160])
