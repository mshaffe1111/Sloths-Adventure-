# For a shard log, name test files that shard ran: a file counts as held when the name of one of its top-level tests appears
# as an "ok N - <name>" / "not ok N - <name>" line in that log and in no other shard's log. Usage: holds.py <tree> <log1> <log2> <log3>
import re, sys, glob, os
tree, logs = sys.argv[1], sys.argv[2:]
pats = ['src/audio/*.test.ts','src/game/*.test.ts','src/components/*.test.ts','src/components/**/*.test.ts','src/game/gen2/*.test.ts','src/game/gen2/worlds/*.test.ts','src/game/art/*.test.ts']
files = sorted({f for p in pats for f in glob.glob(os.path.join(tree,p), recursive=False)})
names = []
for L in logs:
    s = set()
    for line in open(L, errors='replace'):
        m = re.match(r'^(?:not )?ok \d+ - (.*?)(?: # (?:TODO|SKIP).*)?$', line.rstrip('\n'))
        if m: s.add(m.group(1).replace('\\#','#'))
    names.append(s)
tre = re.compile(r'''^test\((['"`])(.*?)\1\s*,''')
for i, L in enumerate(logs):
    found = []
    for f in files:
        for line in open(f, errors='replace'):
            m = tre.match(line)
            if not m or '${' in m.group(2): continue
            n = m.group(2).replace("\\'", "'").replace('\\"','"')
            if n in names[i] and not any(n in names[j] for j in range(len(logs)) if j != i):
                found.append((os.path.relpath(f, tree), n)); break
        if len(found) >= 2: break
    print(f'{os.path.basename(L)} holds: ' + ('; '.join(f'{f} ("{n[:60]}")' for f, n in found) if found else 'NONE FOUND'))
