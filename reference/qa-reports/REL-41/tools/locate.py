#!/usr/bin/env python3
"""REL-41: locate each added (+) / removed (-) test name of a namediff in a test file: the file whose source holds the longest verbatim piece
of the name (template parts like ${...} break a name into pieces; the longest literal run of >= 18 chars wins). '+' names are read at the new
head, '-' names at the old. usage: locate.py namediff.txt <old rev> <new rev> <changed-tests list>"""
import sys, subprocess, re, collections
nd, old, new, lst = sys.argv[1:5]
changed = [l.strip() for l in open(lst) if l.strip()]
allf = subprocess.run(['git', 'ls-tree', '-r', '--name-only', new], capture_output=True, text=True).stdout.split()
allt = [f for f in allf if f.endswith('.test.ts')]
cache = {}
def src(rev, f):
    k = (rev, f)
    if k not in cache: cache[k] = subprocess.run(['git', 'show', f'{rev}:{f}'], capture_output=True, text=True).stdout
    return cache[k]
def best(name, rev, files):
    b = (0, None)
    for f in files:
        s = src(rev, f)
        if not s: continue
        # the longest substring of the name (from word starts) found verbatim in the file
        words = name.split(' ')
        for i in range(len(words)):
            for j in range(len(words), i, -1):
                piece = ' '.join(words[i:j])
                if len(piece) <= b[0]: break
                if piece in s: b = (len(piece), f); break
    return b
out = collections.Counter(); unloc = []; rows = []
for l in open(nd):
    m = re.match(r'^  ([+-]) (\d+)x (.*)$', l.rstrip('\n'))
    if not m: continue
    sign, n, name = m[1], int(m[2]), m[3]
    rev = new if sign == '+' else old
    L, f = best(name, rev, changed)
    where = 'changed'
    if L < 18:
        L2, f2 = best(name, rev, allt)
        if L2 > L: L, f, where = L2, f2, 'UNCHANGED FILE'
    if L < 18: unloc.append((sign, name)); f = None
    out[(sign, f, where)] += n; rows.append(f"{sign} {n}x [{f} ({where}, {L} chars)] {name[:150]}")
print(f"# located {sum(out.values())} names; by file:")
for (sign, f, where), n in sorted(out.items(), key=lambda kv: (-kv[1], str(kv[0]))): print(f"  {sign} {n:3} {f} ({where})")
print(f"# not located: {len(unloc)}"); [print('  ', u) for u in unloc]
print('# every name:'); [print('  ', r) for r in rows]
