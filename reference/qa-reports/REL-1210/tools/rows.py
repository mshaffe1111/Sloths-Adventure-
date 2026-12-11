#!/usr/bin/env python3
"""rows: read castBots --rows jsonl; per bot+setting: runs, passes, rescues, lives, hits, rows with dark.unlit non-empty. Exit 1 if any row
of a stage named in --strict has unlit non-empty, a life lost or a rescue."""
import json, sys
f = sys.argv[1]; strict = set(sys.argv[2].split(',')) if len(sys.argv) > 2 else set()
rows = [json.loads(l) for l in open(f) if l.strip()]
agg = {}; bad = []
for r in rows:
    k = (r['stage'], r['bot'], r['setting'])
    a = agg.setdefault(k, dict(n=0, p=0, resc=0, lives=0, hits=0, unlit=0, seeds=[]))
    unlit = (r.get('dark') or {}).get('unlit') or []
    a['n'] += 1; a['p'] += bool(r.get('pass')); a['resc'] += r.get('rescues', 0); a['lives'] += r.get('lives', 0); a['hits'] += r.get('hits', 0); a['unlit'] += bool(unlit)
    if unlit or r.get('lives', 0) or r.get('rescues', 0) or not r.get('pass'):
        a['seeds'].append(r['seed'])
        if r['stage'] in strict: bad.append((k, r['seed'], unlit, r.get('lives'), r.get('rescues'), r.get('end')))
for k, a in sorted(agg.items()):
    print(f"{k[0]} {k[1]:6} {k[2]:6} runs {a['n']} pass {a['p']} rescues {a['resc']} lives {a['lives']} hits {a['hits']} unlit-rows {a['unlit']}" + (f" off-seeds {a['seeds']}" if a['seeds'] else ''))
print(f"# rows {len(rows)}; strict stages {sorted(strict)}: {len(bad)} rows with unlit/lives/rescues/fail")
for b in bad: print("  BAD", b)
sys.exit(1 if bad else 0)
