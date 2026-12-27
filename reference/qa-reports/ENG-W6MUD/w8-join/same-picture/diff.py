import sys,os
from PIL import Image, ImageChops
R='/tmp/claude-0/s/721601433028/scratchpad/cmp/'
for k in sys.argv[1:]:
    a,b=R+'old-'+k+'/',R+'new-'+k+'/'
    la={l.split(' ',1)[0]:l.split(' ',1)[1] for l in open(a+'log.txt').read().split('\n') if l and not l.startswith('KEYS')}; lb={l.split(' ',1)[0]:l.split(' ',1)[1] for l in open(b+'log.txt').read().split('\n') if l and not l.startswith('KEYS')}
    for f in sorted(la):
        if f not in lb: print(k,f,'missing'); continue
        A=Image.open(a+f+'.png').convert('RGB');B=Image.open(b+f+'.png').convert('RGB'); d=ImageChops.difference(A,B).convert('L'); h=d.histogram(); n=sum(h); m=max(i for i,v in enumerate(h) if v)
        print(k,f,'state','SAME' if la[f]==lb[f] else la[f]+' | '+lb[f],'max',m,'px>8: %.3f%%'%(100*sum(h[9:])/n),'px>24: %.3f%%'%(100*sum(h[25:])/n),'box',d.point(lambda v:255 if v>24 else 0).getbbox())
