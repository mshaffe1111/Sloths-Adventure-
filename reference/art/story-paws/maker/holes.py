"""holes in a band (the cut-out took the light blue for paper): found as enclosed see-through spots whose rim is band-coloured; filled from the stripe beside them"""
import numpy as np,cv2,sys
from scipy import ndimage as nd
def spots(v,mn=12): # v float rgba; enclosed see-through spots
    L,n=nd.label(v[...,3]<.5); e=set(np.unique(np.r_[L[0],L[-1],L[:,0],L[:,-1]])); o=[]
    for j in range(1,n+1):
        m=L==j
        if j in e or m.sum()<mn: continue
        r=nd.binary_dilation(m,iterations=4)&~nd.binary_dilation(m,iterations=1)&(v[...,3]>.9); c=v[r][:,:3]; 
        if len(c)<8: continue
        pink=((c[:,0]-c[:,1]>.16)&(c[:,2]-c[:,1]>.03)).mean(); gray=((c[:,1]>=c[:,0]-.02)&(c.max(1)>.3)).mean(); o.append((m,round(float(pink),2),round(float(gray),2)))
    return o
if __name__=='__main__':
    from PIL import Image
    import lv,r1,re
    from hdpaws import frames
    load=lambda f: np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255
    def show(name,a,F):
        out=[]
        for k,(x,y,w,h) in F.items():
            for m,p,g in spots(a[y:y+h,x:x+w]): 
                if p>.12: out.append((k,int(m.sum()),[int(q) for q in nd.center_of_mass(m)],p,g))
        print(name,len(out),out[:40])
    show('standard',load('hd/meeca-standard.webp'),lv.F)
    import cvg; show('carve',load('hd/meeca-carve.webp'),cvg.R)
    for p in range(3): show(f'hd meeca-{p}',load(f'hdnext/meeca-{p}.png'),{k:v[1:] for k,v in frames('meeca').items() if v[0]==p})
    C=r1.frames('data.ts')
    for p in range(7): show(f'cels-{p}',load(f'/home/user/Sloths-Adventure-/reference/art/story-paws/pages/cels-{p}.webp'),{k:v[1:] for k,v in C.items() if v[0]==p})
    show('grave',load('hdnext/meeca-grave.png'),{'a':(2,2,312,450)}); b=load('hd/meeca-blanket.webp'); show('blanket',b,{'all':(0,0,b.shape[1],b.shape[0])})
