# re-encode samples: size and closeness (PSNR on what is seen: colour times alpha) at WebP q; a lossy file is judged against the shipped one, so the true loss against the painting is a little more
import json,io,sys,random,math
from PIL import Image
import numpy as np
from concurrent.futures import ProcessPoolExecutor
R='/tmp/claude-0/s/814435744300/scratchpad/old77/src/'; rows=[r for r in json.load(open('rows.json')) if r[1].endswith('.webp')]
def cat(p):
    a=p.split('/')[1]
    return 'backdrops' if a=='backdrops' else 'creatures' if a in('enemies','characters','bosses') else 'story' if a in('story','title','photos') else 'Pokey' if a=='hero' else 'pieces'
random.seed(4); g={}
for s,p in rows: g.setdefault(cat(p),[]).append((s,p))
pick=[]
for k,v in g.items():
    v.sort(reverse=True); pick+= [(k,s,p) for s,p in random.sample(v[:max(12,len(v)//2)],min(9,len(v)))]
def lum(i):
    a=np.asarray(i.convert('RGBA'),dtype=np.float32); return a[...,:3]*a[...,3:]/255
def one(x):
    k,s,p=x; i=Image.open(R+p); i.load(); i=i.convert('RGBA' if i.mode in('RGBA','LA','P') else 'RGB'); b=lum(i); o=[k,s,p]
    for q in (82,75,65):
        f=io.BytesIO(); i.save(f,'WEBP',quality=q,method=6,alpha_quality=90); j=Image.open(io.BytesIO(f.getvalue())); m=float(((lum(j)-b)**2).mean()); o+= [len(f.getvalue()),round(10*math.log10(65025/max(m,1e-6)),1)]
    return o
if __name__=='__main__':
    for k,v in g.items(): print(k,len(v),'files',round(sum(s for s,_ in v)/1048576,1),'MB')
    with ProcessPoolExecutor(4) as e: res=list(e.map(one,pick))
    for k in g:
        r=[x for x in res if x[0]==k]; T=sum(x[1] for x in r); print(k,len(r),'samples',' '.join(f'q{q}: {sum(x[3+2*i] for x in r)/T:.2f} of the size, PSNR {sum(x[4+2*i] for x in r)/len(r):.1f} (worst {min(x[4+2*i] for x in r)})' for i,q in enumerate((82,75,65))))
