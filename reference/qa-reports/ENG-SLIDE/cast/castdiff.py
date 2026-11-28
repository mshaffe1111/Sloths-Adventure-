import json, sys
def load(p):
    out = {}
    for line in open(p):
        r = json.loads(line); d = r.get('dark') or {}
        out[(r['bot'], r['setting'], r['seed'])] = dict(end=r['end'], pass_=r['pass'], time=r['time'], rescues=r['rescues'],
            unlit=d.get('unlit', []), gaveUp=d.get('gaveUp', []), edgeTurns=d.get('edgeTurns', []), crossed=d.get('crossed'), stuck=len(r.get('stuck', [])))
    return out
b, f = load(sys.argv[1]), load(sys.argv[2])
for grp in sorted({k[:2] for k in b}):
    ks = [k for k in b if k[:2] == grp]
    tot = lambda m, key: sum(len(m[k][key]) for k in ks if k in m)
    print(f"{grp[0]:6} {grp[1]:6} base: pass {sum(b[k]['pass_'] for k in ks)}/40 unlit {tot(b,'unlit')} gaveUp {tot(b,'gaveUp')} edgeTurns {tot(b,'edgeTurns')} rescues {sum(b[k]['rescues'] for k in ks)} | fix: pass {sum(f[k]['pass_'] for k in ks if k in f)}/40 unlit {tot(f,'unlit')} gaveUp {tot(f,'gaveUp')} edgeTurns {tot(f,'edgeTurns')} rescues {sum(f[k]['rescues'] for k in ks if k in f)}")
print('moved rows (base -> fix):')
for k in sorted(b):
    x, y = b[k], f.get(k)
    if y is None: print(' ', k, 'MISSING on fix'); continue
    if (x['end'], x['pass_'], x['time'], x['rescues'], x['unlit'], x['gaveUp'], x['edgeTurns']) != (y['end'], y['pass_'], y['time'], y['rescues'], y['unlit'], y['gaveUp'], y['edgeTurns']):
        print(f"  {k[0]} {k[1]} {k[2]}: end {x['end']}->{y['end']} pass {x['pass_']}->{y['pass_']} time {x['time']}->{y['time']} rescues {x['rescues']}->{y['rescues']} unlit {len(x['unlit'])}->{len(y['unlit'])} gaveUp {len(x['gaveUp'])}->{len(y['gaveUp'])} edgeTurns {len(x['edgeTurns'])}->{len(y['edgeTurns'])}")
        for u in y['unlit']:
            if u not in x['unlit']: print('      NEW unlit:', u)
        for u in x['unlit']:
            if u not in y['unlit']: print('      gone unlit:', u)
