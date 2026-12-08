# REL-33B 5a: which top-level tests a candidate run's six suite shards hold that another run's do not (by name, as a multiset), so a
# change in the suite's total is named test by test. usage: python3 -I namediff.py <dir with old test_*.txt> <dir with new test_*.txt>
import collections, glob, re, sys
def names(d):
    c = collections.Counter()
    for f in sorted(glob.glob(f'{d}/test_*.txt')):
        for line in open(f, encoding='utf-8', errors='replace'):
            m = re.match(r'^\S+Z (?:not )?ok \d+ - (.*?)(?: # (?:TODO|SKIP).*)?$', line.rstrip('\n'))
            if m: c[m.group(1)] += 1
    return c
a, b = names(sys.argv[1]), names(sys.argv[2])
print(f'old {sum(a.values())} tests, new {sum(b.values())} tests')
for n in sorted((b - a).elements()): print('  + ' + n[:200])
for n in sorted((a - b).elements()): print('  - ' + n[:200])
