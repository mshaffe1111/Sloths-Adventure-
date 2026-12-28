"""The white the cutting out had left round the squirrels (story18-squirrels.webp), taken away: white that touches clear, and big shut-in pockets of it; never the sign, never a belly (cream). Run once, 12-24 (DIRECT-62); the sheet as it came is in git before that."""
from PIL import Image
import numpy as np
from collections import deque
p='src/assets/w6to10/gemini/story18-squirrels.webp'
im=np.array(Image.open(p).convert('RGBA'));A=im.astype(int);a=A[...,3];mn=A[...,:3].min(2);sat=A[...,:3].max(2)-mn;H,W=a.shape
def comps(mask):
    seen=np.zeros_like(mask);out=[]
    for y,x in zip(*np.nonzero(mask)):
        if seen[y,x]: continue
        q=deque([(y,x)]);seen[y,x]=True;c=[]
        while q:
            v,u=q.popleft();c.append((v,u))
            for d,e in((v+1,u),(v-1,u),(v,u+1),(v,u-1)):
                if 0<=d<H and 0<=e<W and mask[d,e] and not seen[d,e]: seen[d,e]=True;q.append((d,e))
        out.append(np.array(c))
    return out
white=(mn>=232)&(sat<=16)&(a>=20)
clear=a<20
kill=np.zeros_like(clear)
for c in comps(white):
    ys,xs=c[:,0],c[:,1];touch=False
    for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
        Y=np.clip(ys+dy,0,H-1);X=np.clip(xs+dx,0,W-1)
        if clear[Y,X].sum()>=3 : touch=True
    pure=(mn[ys,xs]>=250).mean()
    box=(xs.min(),ys.min(),xs.max(),ys.max())
    sign=xs.min()>=1420 and ys.min()>25 and xs.max()<1690 and ys.max()<180
    if (touch and len(c)>12) or (len(c)>150 and pure>.8 and not sign):
        kill[ys,xs]=True
        if len(c)>60: print('out',len(c),box,round(pure,2),'touch' if touch else 'pocket')
    elif len(c)>150: print('kept',len(c),box,round(pure,2))
# the light rim left where the white met the ink: one px in, half gone
rim=np.zeros_like(kill)
for dy,dx in((1,0),(-1,0),(0,1),(0,-1)): rim|=np.roll(kill,(dy,dx),(0,1))
rim&=~kill&(mn>=200)&(sat<=30)
im[kill,3]=0; im[rim,3]=im[rim,3]//3
Image.fromarray(im).save(p, quality=90, method=6)
