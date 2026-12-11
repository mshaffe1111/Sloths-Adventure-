# REL-1210 (from REL-0109): name-by-name diff of two CI suites (top-level node:test lines in the shard logs). usage: namediff.py <oldglob-dir> <newglob-dir> [prefix]
import sys, re, glob, collections, os
def names(d, pref):
    c = collections.Counter(); per = {}
    for f in sorted(glob.glob(os.path.join(d, pref + '*.txt'))):
        n = 0
        for line in open(f, errors='replace'):
            m = re.match(r'^\S+Z (ok|not ok) \d+ - (.*)$', line.rstrip('\n'))
            if m:
                nm = re.sub(r' # (TODO|SKIP).*$', '', m.group(2)); c[nm] += 1; n += 1
        per[os.path.basename(f)] = n
    return c, per
pref = sys.argv[3] if len(sys.argv) > 3 else 'test_'
a, pa = names(sys.argv[1], pref); b, pb = names(sys.argv[2], pref)
print(f"old {sum(a.values())} tests {list(pa.values())}, new {sum(b.values())} tests {list(pb.values())}")
for k in sorted(set(a) | set(b)):
    if a[k] != b[k]:
        print(('  + ' if b[k] > a[k] else '  - ') + f"{abs(b[k]-a[k])}x " + k[:260])
