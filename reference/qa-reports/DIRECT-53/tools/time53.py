"""reads time53.sh's rounds: ms (render + readback: the median of a spot, the mean of the spots), the ratio to 4-3 (bar 1.2), and 5-3's costliest draw sites"""
import collections, glob, json, statistics as st, sys
M = collections.defaultdict(dict); last = {}
for f in sorted(glob.glob(sys.argv[1] + '/r*-*.json')):
    if 'partial' in f: continue
    rnd = f.split('/')[-1].split('-')[0]
    for r in json.load(open(f))['results']:
        if not r.get('times'): print(f, r['scenario'], 'NOT PLAYED', r.get('error')); continue
        by = collections.defaultdict(list)
        for q in r['times']: by[q['spot']].append(q['render'] + q['flush'])
        M[(r['orient'], r['scenario'])][rnd] = st.mean(st.median(v) for v in by.values()); last[(r['orient'], r['scenario'])] = r
for (o, s), v in sorted(M.items()):
    base = M[(o, '4-3')]
    print(o, s, ' '.join(f'{k}: {x:.1f} ms' + (f' = {x / base[k]:.2f} x 4-3' if s != '4-3' and k in base else '') for k, x in sorted(v.items())))
for o in ('port', 'land'):
    r = last.get((o, '5-3'))
    if not r: continue
    n = len(r['frames']); L = sorted(((sum(s['area'].values()) / n / 1e6, sum(s['n'].values()) / n, s['fn'], s['site']) for s in r['sites']), reverse=True)[:10]
    print(o, '5-3 draws most at:'); [print('   %.2f Mpx, %.0f calls a frame: %s %s' % x) for x in L]
