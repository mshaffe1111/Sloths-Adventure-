# reference/art/CATALOG-MASTER.csv three ways, by its rows: theirs' gone rows go, theirs' new rows come in behind the row they stood behind
import subprocess,collections
f='reference/art/CATALOG-MASTER.csv'
if ' 2\t' not in subprocess.check_output(['git','ls-files','-u','--',f],text=True): raise SystemExit
b,o,t=[subprocess.check_output(['git','show',f':{n}:{f}'],text=True).split('\n') for n in (1,2,3)]
B,T,O=set(b),set(t),set(o); out=[l for l in o if l not in B or l in T]; new=[(t[i-1] if i else None,l) for i,l in enumerate(t) if l not in B and l not in O]
for p,l in new: out.insert(out.index(p)+1 if p in out else len(out)-1,l)
k=collections.Counter(l.split(',')[0] for l in out if l); d=[x for x,c in k.items() if c>1]; k0=collections.Counter(l.split(',')[0] for l in o if l); d=[x for x in d if k0[x]<2]
__import__('os').makedirs('reference/art',exist_ok=True); open(f,'w').write('\n'.join(out)); print('catalog: rows',len(o),'->',len(out),'new',len(new),'TWICE' if d else '',d[:5])
