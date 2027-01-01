import json,sys
S='/tmp/claude-0/s/101580516924/scratchpad/k/'; N={q['n']:q for q in json.load(open(S+'need2.json'))}; F=sys.argv[1:]; R=[{j['n']:j for j in map(json.loads,open(S+f))} for f in F]
def t(j,w,v,before):
    pre={'pokey':('pokey-','pokeyface-'),'pokeyface':('pokeyface-',),'meeca':('meeca-',),'dot':('dot-',)}.get(w)
    if w.startswith('cels'): return j['cast'].get(v['pages'][0])
    if before: return max((x for p,x in j['cast'].items() if p.startswith(pre)),default=None)
    return min((j['cast'][p] for p in v['pages'] if p in j['cast']),default=None)
for n in R[-1]:
    print(n)
    for w,v in N[n]['who'].items():
        print('   ',w.ljust(10),'picture',str(v['i']+1).rjust(2),*['%5.1f s (late %5.1f)'%((x or 0)/1000,((x or 0)-j[n]['shown'].get(str(v['i']),0))/1000) for k,j in enumerate(R) for x in [t(j[n],w,v,'before' in F[k])]],sep='  ')
