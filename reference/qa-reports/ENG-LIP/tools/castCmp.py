# usage: python3 castCmp.py <base rows dir> <head rows dir>   prints each moved summary line and each moved run (by stage, bot, setting, seed)
import json, os, sys, statistics
bd, hd = sys.argv[1], sys.argv[2]
def load(d, f):
    p = os.path.join(d, f)
    if not os.path.exists(p): return None
    return [json.loads(l) for l in open(p) if l.strip()]
stages = sorted(set(os.listdir(bd)) | set(os.listdir(hd)), key=lambda f: [int(x) if x.isdigit() else ord(x[0]) * 100 for x in f.replace('.jsonl', '').split('-')])
def line(R):
    P = [r for r in R if r['pass']]
    t = sorted(r['time'] for r in P)
    return {'pass': len(P), 'n': len(R), 'median': t[len(t) >> 1] if t else None, 'lives': sum(r['lives'] for r in R), 'hits': sum(r['hits'] for r in R), 'rescues': sum(r['rescues'] for r in R)}
worse = better = same = moved_lines = 0
runs_moved = []
for f in stages:
    B, H = load(bd, f), load(hd, f)
    st = f.replace('.jsonl', '')
    if B is None or H is None: print(f'{st}: MISSING base={B is not None} head={H is not None}'); continue
    for bot in ['kid', 'adult', 'child', 'middle', 'expert']:
        for setting in ['normal', 'easy']:
            rb = sorted([r for r in B if r['bot'] == bot and r['setting'] == setting], key=lambda r: r['seed'])
            rh = sorted([r for r in H if r['bot'] == bot and r['setting'] == setting], key=lambda r: r['seed'])
            if not rb and not rh: continue
            lb, lh = line(rb), line(rh)
            if lb == lh and all((a['end'], a['time'], a['lives'], a['hits'], a['rescues'], a['pass']) == (b['end'], b['time'], b['lives'], b['hits'], b['rescues'], b['pass']) for a, b in zip(rb, rh)):
                same += 1; continue
            moved_lines += 1
            kind = 'WORSE' if lh['pass'] < lb['pass'] else 'better' if lh['pass'] > lb['pass'] else 'moved'
            if kind == 'WORSE': worse += 1
            if kind == 'better': better += 1
            print(f"{st} {bot} {setting}: {kind} PASS {lb['pass']}/{lb['n']} -> {lh['pass']}/{lh['n']}; median {lb['median']} -> {lh['median']}; lives {lb['lives']} -> {lh['lives']}; hits {lb['hits']} -> {lh['hits']}; rescues {lb['rescues']} -> {lh['rescues']}")
            for a, b in zip(rb, rh):
                if (a['end'], a['time'], a['lives'], a['hits'], a['rescues'], a['pass']) != (b['end'], b['time'], b['lives'], b['hits'], b['rescues'], b['pass']):
                    print(f"   seed {a['seed']}: {a['end']} pass {a['pass']} {a['time']} s lives {a['lives']} hits {a['hits']} rescues {a['rescues']} -> {b['end']} pass {b['pass']} {b['time']} s lives {b['lives']} hits {b['hits']} rescues {b['rescues']}")
                    runs_moved.append(f"cast:{bot}:{setting}:{st}:{a['seed']}")
print(f"# lines: {same} unchanged, {moved_lines} moved ({worse} with fewer passes, {better} with more); runs moved {len(runs_moved)}")
open(os.path.join(os.path.dirname(bd.rstrip('/')), 'runs-moved.txt'), 'w').write('\n'.join(runs_moved) + '\n')
