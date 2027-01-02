# every suspicious paw of the close-ups with its claws numbered: the number is what I name as the thumb
import sys,numpy as np
from hdpaws import *
from hdcount import F as FF,Q
import hz,hg,hx
from PIL import ImageFont
f=ImageFont.truetype('/tmp/claude-0/s/955264230877/scratchpad/fp/row.ttf',13)
R0=30
def parts(s,k,cx,cy,R=R0):
    i=np.asarray(hx.cel(s,k,True)).astype(float)/255; x0,y0=int(cx)-R,int(cy)-R; h,w=i.shape[:2]; t=np.zeros((2*R,2*R,3)); ys,xs=np.mgrid[y0:y0+2*R,x0:x0+2*R]; ok=(ys>=0)&(ys<h)&(xs>=0)&(xs<w); t[ok]=i[ys[ok],xs[ok]]
    mx,mn=t.max(2),t.min(2); m=(mx>.66)&(mn>.45)&(t[...,0]>=t[...,2]-.03)&(mx-mn<.42) if s=='meeca' else (mx>.74)&(t[...,2]>.52)&(t[...,0]>t[...,2]-.02)
    l,n=nd.label(m); o=[]
    for j in range(1,n+1):
        a=(l==j); 
        if a.sum()>=14: c=nd.center_of_mass(a); o.append((a,c[1]+x0,c[0]+y0))
    return t,o,x0,y0
if __name__=='__main__':
    ix=[int(a) for a in sys.argv[2:]]; nc=8; sz=234; o=Image.new('RGB',(nc*(sz+3),-(-len(ix)//nc)*(sz+18))); d=ImageDraw.Draw(o)
    for q,i in enumerate(ix):
        s,k,(cx,cy,r),_=hz.T[i]; t,p,x0,y0=parts(s,k,cx,cy); X,Y=q%nc*(sz+3),q//nc*(sz+18); z=sz/(2*R0); o.paste(Image.fromarray((t*255).astype(np.uint8)).resize((sz,sz),3),(X,Y+16)); d.text((X+2,Y+1),f'{i} {s[0]}.{k}',font=f,fill=(255,255,0))
        for j,(a,x,y) in enumerate(p): u,v=X+(x-x0+.5)*z,Y+16+(y-y0+.5)*z; d.text((u-4,v-8),str(j),font=f,fill=(220,0,0),stroke_width=2,stroke_fill=(255,255,255))
    o.save(sys.argv[1]); print(o.size)
