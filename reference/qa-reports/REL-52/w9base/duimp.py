# duimp.py <files>: an import line that stands twice, word for word, in one file: the second one goes
import sys
for p in sys.argv[1:]:
    L=open(p).read().split('\n'); seen=set(); out=[]
    for l in L:
        if l.startswith('import ') and l.rstrip().find(" from '")>0 and l in seen: print('twice, one dropped:',p,l[:120]); continue
        seen.add(l); out.append(l)
    if out!=L: open(p,'w').write('\n'.join(out))
