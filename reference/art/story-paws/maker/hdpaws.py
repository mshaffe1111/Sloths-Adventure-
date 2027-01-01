import re,json,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
def frames(s):
    t=open(f'hd/{s}.ts').read(); return {k:tuple(map(int,v)) for k,*v in re.findall(r"'?\"?([\w.\-/]+)'?\"?: \{ ?\"?p\"?: (\d+), \"?x\"?: (\d+), \"?y\"?: (\d+), \"?w\"?: (\d+), \"?h\"?: (\d+)",t)}
def load(f): return Image.open(f).convert('RGBA')
def clusters(a,ns=2): # claw-like strips close together
    r=a.astype(float)/255; mn,mx=r[...,:3].min(2),r[...,:3].max(2); m=(mx>.72)&(mn>.5)&(mx-mn<.36)&(r[...,3]>.6); l,n=nd.label(m); keep=np.zeros_like(m)
    for j,s in enumerate(nd.find_objects(l),1):
        q=l[s]==j; A=q.sum(); ys,xs=np.nonzero(q)
        if A<16 or A>700: continue
        e=np.sqrt(np.maximum(np.linalg.eigvalsh(np.cov(np.vstack([xs,ys]))),.05))
        if e[1]/e[0]>1.5: keep|=l==j
    L,n=nd.label(nd.binary_dilation(keep,iterations=6)); return [((s[1].start+s[1].stop)/2,(s[0].start+s[0].stop)/2,max(s[1].stop-s[1].start,s[0].stop-s[0].start,40)/2+6) for s in nd.find_objects(L) if nd.label(keep[s])[1]>=ns]
if __name__=='__main__':
    T=[]
    for s in('pokey','meeca'):
        F=frames(s); print(s,len(F)); pg={}
        for k,(p,x,y,w,h) in F.items():
            if p not in pg: pg[p]=load(f'hd/{s}-{p}.webp')
            i=pg[p].crop((x,y,x+w,y+h)); b=Image.new('RGBA',i.size,(120,165,190,255)); b.alpha_composite(i); b=b.convert('RGB')
            for c in clusters(np.asarray(i)): T.append((s,k,c,b))
    print(len(T)); n=96
    for z in range(0,len(T),n):
        o=Image.new('RGB',(1896,1320)); d=ImageDraw.Draw(o)
        for q,(s,k,(cx,cy,r),b) in enumerate(T[z:z+n]): X,Y=q%12*158,q//12*165; r=min(r,42); o.paste(b.crop((int(cx-r),int(cy-r),int(cx+r),int(cy+r))).resize((156,152),1),(X,Y+12)); d.text((X+1,Y),f'{z+q} {s[0]}.{k}'[:26],fill=(255,255,0))
        o.save(f'hp{z//n}.png')
