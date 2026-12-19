# REL-44 (freeze 4, the lead 8:16 PM: the mist rule reaches 4-6 and 4-9): from castBots rows, the stuck spots that are the mist's
# ("a still spot (mist)" in castBots' own words), per bot and setting: runs, runs stuck at a mist spot, how many such spots, rescued or not.
# python3 mistrescues.py <rows.jsonl> [<rows.jsonl> ...]  (before and after side by side)
import json, sys, collections
for f in sys.argv[1:]:
    rows = [json.loads(l) for l in open(f) if l.strip()]
    by = collections.defaultdict(lambda: [0, 0, 0, 0, 0])
    for r in rows:
        k = (r['bot'], r['setting']); m = [s for s in (r.get('stuck') or []) if '(mist)' in (s.get('what') or '')]
        b = by[k]; b[0] += 1; b[1] += bool(m); b[2] += len(m); b[3] += sum(1 for s in m if s.get('rescued')); b[4] += r.get('rescues') or 0
    tot = [sum(v[i] for v in by.values()) for i in range(5)]
    print(f'# {f.split("/")[-1]}: runs {tot[0]}, runs stuck at a mist spot {tot[1]}, mist stuck spots {tot[2]} (rescued {tot[3]}), all rescues {tot[4]}')
    for k in sorted(by): v = by[k]; print(f'  {k[0]:7s}{k[1]:7s} runs {v[0]:3d}  at mist {v[1]:3d}  mist spots {v[2]:3d} (rescued {v[3]:3d})  all rescues {v[4]:4d}')
