"""neckpair.py (ART-W6): g-pair and its two blinks with her new head; every pixel outside her head and neck from the shipped files"""
from pieces2 import *
import neck,io
l=load(F+'log.png'); kk=372/l.shape[1]; setup(); lw=sunlit(warp(l,(l.shape[1]/2,0),(204+OX,477),kk),**{**SUN,'body':.30}); P0,M0=sit.sitp(),sit.sitm(); pr=lambda c:pair(c,lw,(158+OX,508),(303+OX,510),1.,None)
def shut(a,E,col=(.28,.10,.05)):
    a=a.copy()
    for x,y,rx,ry,bx,by,up in E: b=med(a,bx,by,4); cover(a,x,y,rx+6,ry+6,b); arc(a,(x-rx*.75,y+up),(x,y+ry*.62+up),(x+rx*.75,y+up),8,col)
    return a
def px(P,M,bx): G.SITP,G.SITM=P,M; p=shot(pr); x0,y0,x1,y1=bx; f=2.1/Z; c=cv2.resize(p[y0:y1,x0:x1],(round((x1-x0)*f),round((y1-y0)*f)),interpolation=cv2.INTER_AREA).clip(0,1); return (unpm(c)*255).round()
G.SITP,G.SITM=P0,M0; bx=box(shot(pr)); old=px(P0,M0,bx); N=neck.neck(M0)[0]; print(bx,old.shape,box(shot(lambda c:(setattr(G,'SITM',N),pr(c)))))
shipped=lambda n: np.asarray(Image.open(S+f'neck/{n}.webp').convert('RGBA')).astype(np.float32)
P1=shut(P0,[(618,331,33,34,560,372,-2),(744,336,24,33,770,352,-2)]); E2=[(338,249,20,22,318,262,0),(466,271,33,28,520,318,0)]
new=px(P0,N,bx); yy,xx=np.mgrid[0:old.shape[0],0:old.shape[1]]; zone=(xx>368)&(yy<275)
d=(np.abs(new-old).max(2)>6)&zone; 
from scipy import ndimage as nd
d=nd.binary_dilation(d,iterations=2)&zone; ys,xs=np.nonzero(d); print('changed zone',xs.min(),xs.max(),ys.min(),ys.max())
out={'g-pair':(P0,N),'g-pair-blink':(P1,N),'g-pair-blink2':(P0,neck.neck(shut(M0,E2))[0])}
for n,(p,m) in out.items():
    a=px(p,m,bx); s=shipped(n); w=cv2.GaussianBlur(d.astype(np.float32),(0,0),.8)[...,None]; a_=a.copy(); a_[...,:3]*=a[...,3:]/255; s_=s.copy(); s_[...,:3]*=s[...,3:]/255; r=a_*w+s_*(1-w); r[~d]=s_[~d]; al=r[...,3:]; r[...,:3]=np.where(al>0,r[...,:3]/np.maximum(al/255,1e-3),s[...,:3]); i=Image.fromarray(r.round().clip(0,255).astype(np.uint8),'RGBA'); i.save(S+f'neck/new-{n}.png')
    for q in(86,82): i.save(S+f'neck/new-{n}.webp',quality=q,method=6,alpha_quality=92)
    e=np.asarray(Image.open(S+f'neck/new-{n}.webp').convert('RGBA')).astype(int); v=(~d)&(s[...,3]>200); print(n,i.size,os.path.getsize(S+f'neck/{n}.webp')//1024,'->',os.path.getsize(S+f'neck/new-{n}.webp')//1024,'KB; outside the head, mean diff after saving',np.abs(e-s)[...,:3].max(2)[v].mean().round(2),'alpha max',np.abs(e-s)[...,3][~d].max())
