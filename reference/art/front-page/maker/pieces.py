"""pieces.py (ART-W6): the new player's page cut into layers for scene.json (t-front). Everything is laid out on page2's page and measured back into FRONT's units.
  to 'name': x from the log's middle, y from its lower edge; to 'board': the group's units. Writes pieces/*.webp and pieces/pieces.json"""
import page2 as P2; from page2 import *
import json
OUT=S+'fp/pieces/'; os.makedirs(OUT,exist_ok=True); J={}
def shot(fn,w,h): # what fn paints, with its own alpha (soft shadows too): once on black, once on white
    FN.setup(w,h); a=np.zeros((h*Z,w*Z,3),np.float32); fn(a); b=np.ones((h*Z,w*Z,3),np.float32); fn(b); al=(1-(b-a).mean(2)).clip(0,1); return np.dstack([a.clip(0,1),al]).astype(np.float32)
def box(p): ys,xs=np.nonzero(p[...,3]>.02); return max(xs.min()-2,0),max(ys.min()-2,0),min(xs.max()+3,p.shape[1]),min(ys.max()+3,p.shape[0])
def save(n,p,units,bx=None,px=2.,q=80): # units(x,y) -> (x,y,scale): page -> FRONT; px: pixels a unit in the file
    x0,y0,x1,y1=bx or box(p); c=p[y0:y1,x0:x1]; sc=units(0,0)[2]; f=px*sc/Z; c=cv2.resize(c,(round((x1-x0)*f),round((y1-y0)*f)),interpolation=cv2.INTER_AREA if f<1 else cv2.INTER_CUBIC).clip(0,1); u=unpm(c); Image.fromarray((u*255).round().astype(np.uint8),'RGBA').save(OUT+n+'.webp',quality=q,method=6,alpha_quality=90)
    X,Y,_=units((x0+x1)/2/Z,y1/Z); J[n]=dict(x=round(X,1),y=round(Y,1),h=round((y1-y0)/Z*sc,1),px=[c.shape[1],c.shape[0]],kb=round(os.path.getsize(OUT+n+'.webp')/1024,1)); print(n,J[n]); return (x0,y0,x1,y1)
qU=305/332.2; NU=lambda x,y:((x-206)*qU,(y-168)*qU,qU); qS=1/1.023; NS=lambda x,y:((x-665)*qS,(y-140)*qS,qS) # name units, upright and sideways
BU=lambda x,y:(206+(x-206)/.98,601+(y-645)/.98,1/.98)
# ---- faces that stand for a moment
def eye_(a,x,y,rx,ry,brown,lid,look=(0,0)): # an open eye in its patch, `lid` of it covered
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]].astype(np.float32); E=lambda X,Y,A_,B_,s=1.: np.clip((1-np.sqrt(((xx-X)/A_)**2+((yy-Y)/B_)**2))*min(A_,B_)/s,0,1)[...,None]; ink=np.array((.20,.07,.03)); top=np.clip((yy-(y-ry+2*ry*lid+(xx-x)*.06))/1.2,0,1)[...,None]
    m=E(x,y,rx+4,ry+4)*top; a[...,:3]=a[...,:3]*(1-m)+ink*m; w=E(x,y,rx,ry)*np.clip((yy-(y-ry+2*ry*lid+(xx-x)*.06)-3.5)/1.2,0,1)[...,None]; a[...,:3]=a[...,:3]*(1-w)+np.array((.99,.97,.93))*w; i=E(x+look[0],y+look[1],rx*.62,ry*.72)*w; a[...,:3]=a[...,:3]*(1-i)+np.array((.33,.17,.09))*i; i=E(x+look[0],y+look[1],rx*.40,ry*.48)*w; a[...,:3]=a[...,:3]*(1-i)+np.array((.08,.03,.02))*i; i=E(x+look[0]-rx*.2,y+look[1]-ry*.14,rx*.17,ry*.19)*w; a[...,:3]=a[...,:3]*(1-i)+i
def cover(a,x,y,rx,ry,col,s=2.5): yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]].astype(np.float32); m=(np.clip((1-np.sqrt(((xx-x)/rx)**2+((yy-y)/ry)**2))*min(rx,ry)/s,0,1)*(a[...,3]>.5))[...,None]; a[...,:3]=a[...,:3]*(1-m)+np.array(col)*m
def arc(a,p0,p1,p2,w,col=(.20,.07,.03)): z=np.zeros(a.shape[:2],np.uint8); cv2.polylines(z,[np.round(two.cur(p0,p1,p2)*8).astype(np.int32)],False,255,w,cv2.LINE_AA,3); z=blur(z.astype(np.float32)/255,.8)[...,None]; a[...,:3]=a[...,:3]*(1-z)+np.array(col)*z
def med(a,x,y,r=5): return np.median(a[y-r:y+r,x-r:x+r,:3].reshape(-1,3),0)
H0,M0,K0=P2.HIM.copy(),P2.HER.copy(),P2.KING.copy()
def peek(): a=H0.copy(); b=med(a,372,486+EXT); cover(a,412,443+EXT,35,27,b); eye_(a,411,441+EXT,22,21,b,.34,(2,1)); arc(a,(388,436+EXT),(411,428+EXT),(434,437+EXT),7); return a
def blink(): 
    a=M0.copy()
    for (x,y,rx,ry),(bx,by) in(((562,366,40,40),(500,372)),((715,360,31,37),(752,372))): b=med(a,bx,by,4); cover(a,x,y,rx,ry,b); arc(a,(x-rx*.62,y-2),(x,y+17),(x+rx*.62,y-4),7)
    return a
def kblink(): a=K0.copy(); g=med(a,566,290,4); cover(a,566,338,47,47,g); arc(a,(530,334),(566,362),(602,330),9); return a
def prop(w,h,fn): return shot(fn,w,h)
if __name__=='__main__':
    for way,(w,h),arg,U in(('up',(412,785),((270,170),.236,0,.246,15),NU),('side',(844,420),P2.SIDEWAYS[0],NS)):
        bx=None
        for nm,hh,mm in(('',H0,M0),('-peek',peek(),M0),('-blink',H0,blink())):
            P2.HIM,P2.HER=hh,mm; p=shot(lambda c:duo2(c,*arg),w,h); bx=save(f'm-two-{way}{nm}',p,U,bx,2. if way=='up' else 2.4,78)
        P2.HIM,P2.HER=H0,M0
    def held(w,h,pw,sg,hk): # the claws, and of the paw only what looks over the log
        p_,s_,c_=shot(pw,w,h),shot(sg,w,h),shot(hk,w,h); p_=p_*(1-s_[...,3:]); return (c_+p_*(1-c_[...,3:])).astype(np.float32)
    def sg_side(c): t=load(T+'name.png'); lay_(c,warp(t,(550,0),(665,-3),.2836,-3.))
    save('m-claws-up',held(412,785,lambda c:paw(c,(275,60),.235,4),lambda c:lay_(c,warp(load(T+'name.png'),(550,0),(206,16),.302,3.2)),lambda c:hook(c,(275,57),.235,4)),NU,None,3.); save('m-claws-side',held(844,390,lambda c:paw(c,*P2.SIDEWAYS[1]),sg_side,lambda c:hook(c,*P2.SIDEWAYS[1])),NS,None,3.)
    bx=None
    for nm,k in(('',K0),('-blink',kblink())): P2.KING=k; p=shot(lambda c:croc2(c,(352,676),.166,0,738),412,785); bx=save('m-king'+nm,p,BU,bx,2.1)
    P2.KING=K0
    save('m-squirrel',shot(lambda c:AS.squirrel(c,86,54,36),412,785),NU,None,3.); save('m-dot',shot(lambda c:dot(c),412,785),NU,None,3.)
    save('m-petal',shot(lambda c:petal(c,100,100,5.4,20),200,200),lambda x,y:(x,y,1.),None,3.)
    save('m-leaves',shot(lambda c:canopy(c),412,785),NU,None,1.6,70)
    fe=load(A+'w3-36/fern.webp'); fe[...,:3]=fe[...,:3]*np.array((.34,.36,.30)); save('m-fern',shot(lambda c:put(c,fe,(120,200),(200,300),1.1,4,False,2.8),412,785),lambda x,y:(x,y,1.),None,1.3,68)
    for n,src in(('m-namelog',A+'front/namelog.webp'),('m-name',T+'name-cut.webp')): i=load(src); i[...,:3]=(i[...,:3]*np.array((1.04,.965,.84),np.float32)).clip(0,1); Image.fromarray((i*255).round().astype(np.uint8),'RGBA').save(OUT+n+'.webp',quality=72 if 'log' in n else 62,method=6,alpha_quality=70); print(n,i.shape,round(os.path.getsize(OUT+n+'.webp')/1024,1))
    def wide(c): q=load(A+'w1-1113/w15-leafcurtain.webp'); q[...,:3]=q[...,:3]*np.array((.46,.50,.42)); [put(c,q,(316,0),(x,y),k,0,f,s_) for x,y,k,s_,f in((120,-196,.60,2.4,False),(420,-206,.60,2.4,True),(720,-190,.62,2.4,False),(900,-200,.6,2.4,True))]
    p=shot(wide,844,390); save('m-leaves-side',p,lambda x,y:(x,y,1.),(0,0,844*Z,box(p)[3]),1.3,62)
    json.dump(J,open(OUT+'pieces.json','w'),indent=1); print('kb',sum(j['kb'] for j in J.values()))
