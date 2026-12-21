# item2.py <stage> <base text log> <midplay text log> <my head text log> <my head rows> [trace rows files as base:path or mid:path ...]
# Prints: the tier lines that differ (normalized, run-order free) base vs mine and midplay vs mine; then the pinned rows per seed.
import json, subprocess, sys
st, bl, ml, hl, hr = sys.argv[1:6]
norm = lambda f: subprocess.run(['python3', '/tmp/claude-0/s/245656564734/scratchpad/norm.py', f], capture_output=True, text=True).stdout.split('\n')
def tiers(f):
    d = {}; cur = None
    for l in norm(f):
        if l and not l.startswith(' '): cur = ' '.join(l.split()[:2]); d[cur] = [l]
        elif cur: d[cur].append(l)
    return d
B, M, H = tiers(bl), tiers(ml), tiers(hl)
def cmp(a, b):
    return [t for t in sorted(set(a) | set(b)) if a.get(t) != b.get(t)]
cb, cm = cmp(B, H), cmp(M, H)
print(f'{st} mine vs base 2b2428a60: ' + ('IDENTICAL, all %d tier lines and their fail lines' % len(H) if not cb else 'DIFFER: ' + ', '.join(cb)))
print(f'{st} mine vs MIDPLAY head: ' + ('IDENTICAL' if not cm else 'differ on ' + ', '.join(cm)))
for t in cb: print('  base ', B.get(t, ['-'])[0]); print('  mine ', H.get(t, ['-'])[0])
rows = [json.loads(l) for l in open(hr) if l.strip()]
sig = lambda r: json.dumps([r['end'], r['pass'], r['time'], r['goal'], r['rescues'], r['hits'], r['lives'], r['turnBacks'], r.get('hitBy')], sort_keys=True)
for spec in sys.argv[6:]:
    who, path = spec.split(':', 1)
    ref = [json.loads(l) for l in open(path) if l.strip()]
    bad = []
    for r in ref:
        m = [x for x in rows if x['bot'] == r['bot'] and x['setting'] == r['setting'] and x['seed'] == r['seed']]
        if not m or sig(m[0]) != sig(r): bad.append(f"{r['bot']} {r['setting']} {r['seed']}")
    groups = sorted({f"{r['bot']} {r['setting']}" for r in ref})
    print(f'  rows vs {who} {path.split("/logs/")[-1]} ({len(ref)} runs: {", ".join(groups)}): ' + ('every run the same' if not bad else f'{len(bad)} differ: ' + '; '.join(bad[:12])))
