"""the brush for the story cels (ART-W6): a small box of a cel, drawn in at 12 times its size; coordinates are px of the cel"""
import re,numpy as np,cv2
from PIL import Image
R='/home/user/Sloths-Adventure-/'; K=12; INK=(.13,.05,.03)
def frames(f): return {k:tuple(map(int,v)) for k,*v in re.findall(r"'([\w-]+\.[\w-]+)': \{ a: (\d+), x: (\d+), y: (\d+), w: (\d+), h: (\d+)",open(f).read())}
class Box:
    def __init__(s,pages,C,k,x,y,N):
        a,X,Y,w,h=C[k]; s.pg=pages[a]; s.X,s.Y=X+max(x,0),Y+max(y,0); s.ox,s.oy=max(x,0),max(y,0); s.w=min(N+min(x,0),w-s.ox); s.h=min(N+min(y,0),h-s.oy); s.dx,s.dy=x-s.ox,y-s.oy; s.x0,s.y0=x,y
        p=s.pg[s.Y:s.Y+s.h,s.X:s.X+s.w]; q=p.copy(); q[...,:3]*=q[...,3:]; b=cv2.resize(q,None,fx=K,fy=K,interpolation=cv2.INTER_CUBIC).clip(0,1); s.a=b[...,3]; s.b=np.where(s.a[...,None]>.004,b[...,:3]/np.maximum(s.a[...,None],.004),0).clip(0,1); s.t=np.zeros(s.a.shape,np.float32)
    def P(s,q): q=np.array(q,np.float32); return np.round(np.stack([q[:,0]+s.dx,q[:,1]+s.dy],1)*K+K/2).astype(np.int32)  # box px: 0,0 = the corner asked for
    def mask(s,poly,bl=.25): m=np.zeros(s.a.shape,np.uint8); cv2.fillPoly(m,[s.P(poly)],255); return cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),max(bl*K,.1))
    def over(s,m,col): na=s.a+m-s.a*m; c=(s.b*(s.a*(1-m))[...,None]+np.array(col,np.float32)*m[...,None])/np.maximum(na,.004)[...,None]; s.b=np.where(na[...,None]>.004,c,s.b); s.a=na; s.t=np.maximum(s.t,m)
    def put(s,poly,col,bl=.25,a=1.,inside=False): m=s.mask(poly,bl)*a; m=m*s.a if inside else m; s.over(m,col) if not inside else s.tint(m,col)
    def tint(s,m,col): s.b=s.b*(1-m[...,None])+np.array(col,np.float32)*m[...,None]; s.t=np.maximum(s.t,m)
    def line(s,pts,w=1.6,col=INK,bl=.3,inside=False): m=np.zeros(s.a.shape,np.uint8); cv2.polylines(m,[s.P(curve(pts))],False,255,max(1,int(w*K)),cv2.LINE_AA); m=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),bl*K); s.tint(m*(s.a>.02),col) if inside else s.over(m,col)
    def under(s,poly,col,bl=.3): # only where nothing is painted yet
        m=s.mask(poly,bl); na=s.a+m*(1-s.a); c=(s.b*s.a[...,None]+np.array(col,np.float32)*(m*(1-s.a))[...,None])/np.maximum(na,.004)[...,None]; s.b=np.where(na[...,None]>.004,c,s.b); s.t=np.maximum(s.t,m*(s.a<.99)); s.a=na
    def thumb(s,pts,r,col,ink=1.6,inkc=INK): s.line(pts,2*(r+ink),inkc); s.line(pts,2*r,col); s.line([np.array(p)+(-r*.35,-r*.35) for p in pts],r*.5,tuple(min(1,c*1.12) for c in col),.5)
    def band(s,A,B_,pink=(.84,.40,.52),teal=(.45,.66,.70)): # A and B_: its two edges, hand side and elbow side, each from top to bottom
        A,B_=curve(A),curve(B_); n=60; f=lambda c: np.stack([np.interp(np.linspace(0,1,n),np.linspace(0,1,len(c)),c[:,i]) for i in(0,1)],1); A,B_=f(A),f(B_); S=lambda u,v: np.vstack([A*(1-u)+B_*u,(A*(1-v)+B_*v)[::-1]])
        c=S(0,1).mean(0); big=S(0,1)+2.6*(S(0,1)-c)/np.linalg.norm(S(0,1)-c,axis=1)[:,None]; m=s.mask(big,.3); mn,mx=s.b.min(2),s.b.max(2); m=m*np.clip((mx-.5)/.12,0,1)*np.clip((.24-(mx-mn))/.06,0,1); s.tint(m,np.array(pink)*.9); s.put(S(0,1),pink,.2); s.put(S(0,.2),teal,.2); s.put(S(.8,1),teal,.2); k=n*2//3; s.put(np.vstack([A[k:],B_[k:][::-1]]),(.35,.12,.20),1.2,.28)
        for e in(0,1): s.line(A*(1-e)+B_*e,1.3)
        for e in(.2,.8): s.line(A*(1-e)+B_*e,.7,(.45,.2,.28),.3)
    def heal(s,poly,r=4): # what lies round it grows over it
        x=(s.b*255).clip(0,255).astype(np.uint8); z=cv2.resize(x,(s.w*2,s.h*2),interpolation=cv2.INTER_AREA); m=s.mask(poly,.1); mz=(cv2.resize(m,(s.w*2,s.h*2),interpolation=cv2.INTER_AREA)>.1).astype(np.uint8)*255
        y=cv2.inpaint(z,mz,r*2,cv2.INPAINT_TELEA); y=np.where(mz[...,None]>0,cv2.GaussianBlur(y,(0,0),3),y); y=cv2.resize(y,(x.shape[1],x.shape[0]),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255; m=s.mask(poly,.3); s.b=s.b*(1-m[...,None])+y*m[...,None]; s.t=np.maximum(s.t,m)
    def clear(s,poly): m=s.mask(poly,.3); s.a=s.a*(1-m); s.t=np.maximum(s.t,m)
    def claw(s,a,c,b,w,ink=0.,wh=(.99,.93,.85),sh=(.86,.74,.64),round_=False,inkc=INK):
        t=np.linspace(0,1,50)[:,None]; q=(1-t)**2*np.array(a,float)+2*t*(1-t)*np.array(c,float)+t*t*np.array(b,float); d=np.gradient(q,axis=0); n=np.stack([-d[:,1],d[:,0]],1)/np.linalg.norm(d,axis=1)[:,None]; r=w*(1-t**2.4)**.75*(np.clip(t*8+.5,0,1)**.6 if round_ else 1)
        P=lambda z=0.: np.vstack([q+n*(r+z),(q-n*(r+z))[::-1]])
        if ink: s.put(P(ink),inkc,.3); s.line([q[0]-n[0]*(r[0]+ink*.5),q[0]+n[0]*(r[0]+ink*.5)],ink,inkc)
        s.put(P(),wh,.22); g=q+n*r*.5*(1 if n[10,1]>0 else -1); s.put(np.vstack([g+n*r*.38,(g-n*r*.38)[::-1]]),sh,.35,.5)
    def fur(s,poly,col,lo=.42,hi=.56): # a claw becomes fur: its light goes, its line stays
        m=s.mask(poly,.4); bl=s.b[...,2]; m=m*np.clip((bl-lo)/(hi-lo),0,1); l=s.b.mean(2); top=np.percentile(l[m>.5],85) if (m>.5).any() else .8; s.tint(m,(0,0,0)) if False else None
        c=np.array(col,np.float32)*np.clip(l/top,.55,1.08)[...,None]; s.b=s.b*(1-m[...,None])+c*m[...,None]; s.t=np.maximum(s.t,np.clip(m*1.5,0,1))
    def done(s):
        q=np.dstack([s.b*s.a[...,None],s.a]); q=cv2.resize(q,(s.w,s.h),interpolation=cv2.INTER_AREA); m=np.clip(cv2.resize(s.t,(s.w,s.h),interpolation=cv2.INTER_AREA)*1.6,0,1)[...,None]
        p=s.pg[s.Y:s.Y+s.h,s.X:s.X+s.w]; o=p.copy(); o[...,:3]*=o[...,3:]; n=o*(1-m)+q*m; al=n[...,3:]; p[:]=np.where(m>0,np.concatenate([np.where(al>.004,n[...,:3]/np.maximum(al,.004),p[...,:3]),al],2),p)
def curve(p): # smooth through the points
    p=np.array(p,float)
    if len(p)<3: return p
    q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); o=[]
    for i in range(1,len(q)-2):
        t=np.linspace(0,1,14,endpoint=False)[:,None]; a,b,c,d=q[i-1:i+3]; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.vstack(o+[p[-1:]])
