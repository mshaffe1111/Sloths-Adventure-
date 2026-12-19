#!/usr/bin/env python3
"""REL-45: locate each +/- test name of namediff.py's output in a test file (git grep -F on the NEW head for '+', on the OLD head for
'-'), trying the whole name, then shorter and shorter pieces of it (a template name matches only its fixed text), and say whether
that file changed between the release's base and its head. usage: locate45.py <namediff output> <old head> <new head> <base>"""
import sys, subprocess, re
out, old, new, base = sys.argv[1:5]
changed = set(subprocess.run(['git', 'diff', '--name-only', base, new], capture_output=True, text=True).stdout.split())
def grep(rev, s):
    r = subprocess.run(['git', 'grep', '-F', '-l', s, rev, '--', '*.test.ts', '*.test.mts', 'tools/'], capture_output=True, text=True)
    return [l.split(':', 1)[1] for l in r.stdout.split() if ':' in l]
unloc = 0
for line in open(out):
    m = re.match(r'^  ([+-]) (.*)$', line.rstrip('\n'))
    if not m: print(line.rstrip('\n')); continue
    sign, name = m.groups(); rev = new if sign == '+' else old
    words = name.split(' '); hit = None
    for k in (len(words), 8, 6, 5, 4):
        for i in range(0, max(1, len(words) - k + 1)):
            piece = ' '.join(words[i:i + k])
            if len(piece) < 18: continue
            f = grep(rev, piece)
            if f: hit = (f, piece); break
        if hit: break
    if hit:
        fs = ', '.join(f + (' (changed)' if f in changed else ' (NOT changed)') for f in hit[0][:3])
        print(f'  {sign} {fs} : {name[:110]}')
    else:
        unloc += 1; print(f'  {sign} NOT LOCATED : {name[:110]}')
print(f'# located on {new[:9]} (+) / {old[:9]} (-); not located: {unloc}')
