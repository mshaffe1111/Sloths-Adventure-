import sys, numpy as np, cv2, os
from PIL import Image
S='/tmp/claude-0/s/955264230877/scratchpad/'; A=S+'fr/src/assets/'; F=S+'fp/fig/'; Z=3
def load(p): return np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)/255
def pm(a): b=a.copy(); b[...,:3]*=b[...,3:]; return b
def size(a,w,h): return cv2.resize(a,(max(1,int(round(w))),max(1,int(round(h)))),interpolation=cv2.INTER_AREA if w<a.shape[1] else cv2.INTER_CUBIC).clip(0,1)
def over(c,a,x,y,o=1.):
    x,y=int(round(x)),int(round(y)); H,W=c.shape[:2]; h,w=a.shape[:2]; x0,y0,x1,y1=max(0,x),max(0,y),min(W,x+w),min(H,y+h)
    if x1<=x0 or y1<=y0: return
    q=a[y0-y:y1-y,x0-x:x1-x]*o; c[y0:y1,x0:x1,:3]=q[...,:3]+c[y0:y1,x0:x1,:3]*(1-q[...,3:])
def blur(a,s): return cv2.GaussianBlur(a,(0,0),s)
# one light, from the upper left: a round body out of the figure's own outline, a light side, a dark side, a lit rim
L=np.array([-.62,-.55,.56]); WARM=np.array([1.10,1.0,.84]); COOL=np.array([.62,.72,.92])
def light(a,k=1.,rim=.55,WARM=WARM,COOL=COOL,RIM=(1.,.86,.58)):
    al=a[...,3]; h=al.shape[0]; d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5); r=max(6,h*.16); z=np.sqrt(np.clip(1-(1-np.clip(d/r,0,1))**2,0,1))*r; z=blur(z,h*.02+1)
    gx=cv2.Sobel(z,cv2.CV_32F,1,0,ksize=5)/128; gy=cv2.Sobel(z,cv2.CV_32F,0,1,ksize=5)/128; n=np.dstack([-gx,-gy,np.full_like(z,.75)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
    l=(n@L); l=blur(l.astype(np.float32),h*.012+.6); t=np.clip((l-.1)/.75,0,1)[...,None]; yy=np.linspace(0,1,h)[:,None,None]; tone=COOL*(1-t)+WARM*t; tone=1+(tone-1)*k; tone=tone*(1.03-.2*k*yy**2)
    e=np.clip((l-.62)/.25,0,1)*np.clip(1-d/(3.2+h*.004),0,1); out=a.copy(); c=a[...,:3]*tone; c=c+(np.array(RIM)-c)*(e*rim)[...,None]; out[...,:3]=c.clip(0,1); return out
def haze(a,col,o): b=a.copy(); b[...,:3]=b[...,:3]*(1-o)+np.array(col)*o; return b
def dark(a,col,h): # not met yet: a soft dark shape, its foot lost in the mist
    al=blur(a[...,3],max(1.2,h*.006)); hh=al.shape[0]; l=a[...,:3].mean(2); y=np.linspace(0,1,hh)[:,None]; c=np.array(col)*(1+.10*(blur(l,3)-.4))[...,None]; c=c+(np.array(MIST)-c)*(np.clip((y-.35)/.65,0,1)**1.3*.55)[...,None]; return np.dstack([c,al*(1-.25*np.clip((y-.7)/.3,0,1))]).astype(np.float32).clip(0,1)
MIST=(.56,.66,.60)
