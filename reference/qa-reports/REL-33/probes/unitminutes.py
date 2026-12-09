# REL-33: a test file's minutes for tools/engine/rolled.units.json, by the split's rule (the sum of its tests' duration_ms in a CI log).
# usage: python3 -I unitminutes.py <job log> <test file source>. Top-level TAP tests only ('ok N - ' at column 0 after the timestamp); a
# test's name is matched to the file's test('...') titles (a template's ${...} matches anything). Every title must match exactly one result.
import re, sys, math
log = open(sys.argv[1], encoding='utf-8', errors='replace').read().splitlines()
src = open(sys.argv[2], encoding='utf-8').read()
titles = re.findall(r"^test\((?:'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*)`|\"((?:[^\"\\]|\\.)*)\")", src, re.M)
pats = []
for t in titles:
    s = next(x for x in t if x)
    s = s.replace("\\'", "'")
    parts = re.split(r"\$\{[^}]*\}", s)
    pats.append((s, re.compile('^' + '.*'.join(re.escape(p) for p in parts) + '$')))
ts = re.compile(r'^\S+Z (.*)$')
res = []  # (name, ok, duration_ms)
for i, line in enumerate(log):
    m = ts.match(line); body = m.group(1) if m else line
    mm = re.match(r'^(ok|not ok) \d+ - (.*?)(?: # .*)?$', body)
    if not mm: continue
    dur = None
    for j in range(i + 1, min(i + 8, len(log))):
        b = (ts.match(log[j]) or [None, log[j]])[1] if ts.match(log[j]) else log[j]
        d = re.match(r'^  duration_ms: ([0-9.]+)', b)
        if d: dur = float(d.group(1)); break
    res.append((mm.group(2), mm.group(1) == 'ok', dur))
total = 0.0; bad = 0
for s, p in pats:
    hits = [r for r in res if p.match(r[0])]
    if len(hits) != 1: bad += 1; print(f'MATCHES {len(hits)}: {s[:90]}'); continue
    n, ok, d = hits[0]; total += d
    print(f"{'ok' if ok else 'NOT OK'} {d/60000:7.2f} min  {s[:90]}")
mins = math.ceil(total / 60000 * 10 - 1e-9) / 10
print(f'titles {len(pats)}, matched {len(pats) - bad}; sum duration_ms {total:.0f} = {total/60000:.3f} min; rounded up to 0.1: {mins}')
sys.exit(1 if bad else 0)
