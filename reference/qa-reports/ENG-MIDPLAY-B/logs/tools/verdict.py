# verdict.py <stage> <setting>: each replayed run against base and head rows: back to BASE / as HEAD / neither; per reader
import json, glob, os, sys
S='/tmp/claude-0/s/245656564734/scratchpad'; st, sett = sys.argv[1:3]
rd = lambda f: [json.loads(l) for l in open(f) if l.strip()]
sig = lambda r: json.dumps([r['end'], r['pass'], r['time'], r['goal'], r['rescues'], r['hits'], r['lives'], r['turnBacks'], r.get('hitBy')], sort_keys=True)
key = lambda r: (r['bot'], r['setting'], r['seed'])
B = {key(r): r for r in rd(f'{S}/out/rows/{st}-base.jsonl')}; H = {key(r): r for r in rd(f'{S}/out/rows/{st}-head.jsonl')}
for R in ['head', 'heartfall', 'kick', 'behind', 'tipband']:
    fs = sorted(glob.glob(f'{S}/out/replay/{st}-{R}-*-{sett}.jsonl'))
    runs = [r for f in fs for r in rd(f)]
    if not runs: print(f'{R}: no rows'); continue
    nb = sum(sig(r) == sig(B[key(r)]) for r in runs); nh = sum(sig(r) == sig(H[key(r)]) for r in runs)
    other = [f"{r['bot']} {r['seed']}" for r in runs if sig(r) != sig(B[key(r)]) and sig(r) != sig(H[key(r)])]
    print(f'{st} {sett}, {R} switched back alone: {len(runs)} moved runs replayed; back to BASE {nb}, as HEAD {nh}, neither {len(other)}' + (f' ({", ".join(other)})' if other else ''))
