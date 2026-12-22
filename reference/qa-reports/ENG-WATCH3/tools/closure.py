# every test file that reaches one of the given files by its imports.  python3 closure.py <root> [--not-through a.ts,b.ts] <file> [<file> ...]
import os, re, sys
av = sys.argv[1:]; stop = set()
if '--not-through' in av: i = av.index('--not-through'); stop = set(av[i + 1].split(',')); del av[i:i + 2]
root = os.path.abspath(av[0]); want = {os.path.join(root, f) for f in av[1:]}; stop = {os.path.join(root, f) for f in stop}
files = []
for d in ('src', 'tools'):
    for dp, dn, fn in os.walk(os.path.join(root, d)):
        dn[:] = [x for x in dn if x != 'node_modules']
        files += [os.path.join(dp, f) for f in fn if re.search(r'\.(ts|tsx|mts)$', f)]
imp = re.compile(r"""(?:from\s+|import\s*\(\s*|import\s+)['"](\.[^'"]+)['"]""")
g = {}
for f in files:
    s = open(f, encoding='utf8', errors='replace').read()
    out = set()
    for m in imp.findall(s):
        p = os.path.normpath(os.path.join(os.path.dirname(f), m))
        for q in (p, p + '.ts', p + '.tsx', p + '.mts'):
            if os.path.isfile(q): out.add(q); break
    # (a test that reads a source file as text reaches it too)
    if '.test.' in f:
        for w in want:
            if re.search(r"""['"`][^'"`]*""" + re.escape(os.path.basename(w)) + r"""['"`]""", s): out.add(w)
    g[f] = out
for t in sorted(f for f in files if '.test.' in f):
    seen, st = set(), [t]
    while st:
        x = st.pop()
        if x in seen: continue
        seen.add(x)
        if x not in stop: st += g.get(x, ())
    if seen & want: print(os.path.relpath(t, root))
