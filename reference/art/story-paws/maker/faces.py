# every face of the close-ups, enlarged: the head is the top of the figure's ink
import sys
from hg import *
import numpy as np
def head(s,k,new=True):
    i=cel(s,k,new); a=np.abs(np.asarray(i).astype(int)-np.array((120,165,190))).max(2)>25; ys=np.nonzero(a.any(1))[0]; t=ys[0]; w,h=i.size
    if k.startswith('face'): return i.crop((40,40,min(w,360),min(h,360)))
    n=int(min(w,h*.5,215)); band=a[t:t+int(n*.75)]; c=np.nonzero(band.any(0))[0]; 
    m=int((np.arange(w)*band.sum(0)).sum()/max(1,band.sum())); x=max(0,min(w-n,m-n//2)); return i.crop((x,max(0,t-4),x+n,t-4+n))
if __name__=='__main__':
    for s in('pokey','meeca'):
        L=list(frames(s)); n=28
        for z in range(0,len(L),n):
            o=Image.new('RGB',(1890,1150)); d=ImageDraw.Draw(o)
            for q,k in enumerate(L[z:z+n]): t=head(s,k).resize((267,267),1); o.paste(t,(q%7*270,q//7*287+18)); d.text((q%7*270+2,q//7*287+1),f'{s}.{k}',font=f,fill=(255,255,0))
            o.save(f'fc-{s}{z//n}.png'); print(f'fc-{s}{z//n}')
