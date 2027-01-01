"""hands.py (ART-W6, after READ-1's cold look): her gripping paw and the paw behind his claws on the log, drawn in the line of the paintings."""
from pick import *
INK=np.array((.225,.085,.035),np.float32)
def draw(a): # tools on an unpremultiplied picture, in place
    H_,W_=a.shape[:2]; yy,xx=np.mgrid[0:H_,0:W_].astype(np.float32)
    def m(q,w=0,s=.7): z=np.zeros((H_,W_),np.uint8); q=np.round(np.array(q,float)*8).astype(np.int32); (cv2.polylines(z,[q],False,255,w,cv2.LINE_AA,3) if w else cv2.fillPoly(z,[q],255,cv2.LINE_AA,3)); return blur(z.astype(np.float32)/255,s)
    def put_(k,c): al=a[...,3]; n=k+al*(1-k); c=np.array(c,np.float32); a[...,:3]=(c*k[...,None]+a[...,:3]*(al*(1-k))[...,None])/np.maximum(n,1e-4)[...,None]; a[...,3]=n
    return m,put_,xx,yy
def claw_(a,root,mid,tip,w): # one pale claw: thick at its root, curved, a point
    m,put_,xx,yy=draw(a); c=two.cur(root,mid,tip); d=np.gradient(c,axis=0); n=np.stack([-d[:,1],d[:,0]],1)/np.linalg.norm(d,axis=1)[:,None]; t=np.linspace(0,1,len(c))[:,None]; r=w*np.sqrt(np.clip(1-t**1.7,0,1)); q=np.vstack([c+n*r,(c-n*r)[::-1]]); k=m(q)
    put_(np.clip(cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13))),0,1),INK); g=np.clip(((xx-root[0])*(tip[0]-root[0])+(yy-root[1])*(tip[1]-root[1]))/((tip[0]-root[0])**2+(tip[1]-root[1])**2),0,1)[...,None]; put_(k,(1.,.90,.73)); low=m(np.vstack([c,(c+n*r*(1 if n[len(n)//2,1]>0 else -1))[::-1]]))*.45; put_(low,(.90,.75,.57))
def grip(her_): # the painted fist away, a paw in its place; its claws lie over what it holds: the middle of the grip is (150,142)
    a=her_.copy(); m,put_,xx,yy=draw(a); top=np.interp(xx[0],[0,196,250,306,1024],[226,226,238,214,214])[None]; gone=(yy<top)&(xx>150)&(xx<330); a[...,3][gone]=0
    fur_=np.median(her_[330:420,225:280,:3].reshape(-1,3),0); paw=np.vstack([two.cur((204,232),(192,206),(190,172)),two.cur((190,172),(188,118),(236,112)),two.cur((236,112),(290,112),(297,164)),two.cur((297,164),(302,198),(298,222)),two.cur((298,222),(250,246),(204,232))]); k=m(paw)
    put_(cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15))),INK); put_(k,fur_); put_(k*np.clip((xx-225)/80,0,1)*.35,fur_*.72); put_(m(np.vstack([two.cur((206,138),(216,120),(248,120)),two.cur((248,120),(224,130),(212,150))]))*.5,fur_*1.18)
    band=her_.copy(); band[...,3]*=(yy>=top-9)*(yy<330)*(xx>150)*(xx<330); q=pm(a); b=pm(band); q=b+q*(1-b[...,3:]); a[:]=unpm(q)
    K_=[((206,138),15.5),((200,169),16),((207,199),15)] # three knuckles; out of each one claw, round the ankle, its tip over the far edge
    for (x,y),tp,w in zip([k_[0] for k_ in K_],((107,163),(101,194),(111,222)),(11.5,12.5,11.5)): claw_(a,(x+2,y),(146,y-27),tp,w)
    m,put_,xx,yy=draw(a); dsk=lambda x,y,r: np.clip(r-np.hypot(xx-x,yy-y),0,1)
    for (x,y),r in K_: put_(dsk(x,y,r+5.5)*(xx<x+9),INK); put_(dsk(x,y,r),fur_); put_(dsk(x-3,y-4,r*.62)*.35,fur_*1.18)
    put_(m([(205,142),(240,130),(250,205),(214,205)],0,4.)*.9,fur_)
    return a
def logpaw(cl): # the knuckles of his paw behind the three claws
    a=cl.copy(); b=np.zeros_like(a); m,put_,xx,yy=draw(b); q=np.vstack([two.cur((624,92),(618,26),(664,22)),two.cur((664,22),(738,12),(748,84)),[(752,150),(622,150)]]); k=m(q); put_(cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15))),INK); put_(k,(.49,.265,.135)); put_(m(np.vstack([two.cur((632,40),(660,26),(716,30)),two.cur((716,30),(662,38),(636,56))]))*.6,(.66,.39,.20)); put_(k*np.clip((yy-50)/50,0,1)*.45,(.33,.16,.08))
    return b # alone: it lies BEHIND the log, the claws before it
if __name__=='__main__':
    h=grip(her()); _,c,e=him(); p_=logpaw(c); c=unpm(pm(c)+pm(p_)*(1-pm(c)[...,3:])); o=np.zeros((620,1200,3),np.float32)+np.array((.93,.84,.64)); 
    for p,(x,y) in((cv2.resize(pm(h)[50:360,60:360],None,fx=2,fy=2),(0,0)),(cv2.resize(pm(c)[0:150,580:780],None,fx=2.5,fy=2.5),(640,0))): s=np.s_[y:y+p.shape[0],x:x+p.shape[1]]; o[s]=p[...,:3]+o[s]*(1-p[...,3:])
    Image.fromarray((o.clip(0,1)*255).astype(np.uint8)).save(S+'l.png')
