import json,sys
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
for k in a:
    A=json.loads(a[k]); B=json.loads(b[k]); print('==',k)
    print(' spawn/exit', A['s'], '->', B['s'])
    pa=[tuple(x) for x in A['p']]; pb=[tuple(x) for x in B['p']]
    print(' platforms', len(pa), '->', len(pb), 'only base', len(set(pa)-set(pb)), 'only head', len(set(pb)-set(pa)))
    print('  first only-base', sorted(set(pa)-set(pb))[:4]); print('  first only-head', sorted(set(pb)-set(pa))[:4])
    print(' zones', len(A['z']), '->', len(B['z']))
    for i,(za,zb) in enumerate(zip(A['z'],B['z'])):
        if za!=zb:
            ks=[kk for kk in set(za)|set(zb) if za.get(kk)!=zb.get(kk)]
            print('  zone',i,za.get('kind'),'differs in',ks, {kk:(str(za.get(kk))[:80],str(zb.get(kk))[:80]) for kk in ks if kk!='lights'})
            if 'lights' in ks: print('   lights', len(za.get('lights') or []), '->', len(zb.get('lights') or []), 'first', (za.get('lights') or [None])[0], (zb.get('lights') or [None])[0])
