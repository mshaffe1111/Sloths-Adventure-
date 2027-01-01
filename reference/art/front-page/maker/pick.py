"""pick.py (ART-W6): the picked tries made ready: HIM (pr-s1): off the white, the log gone, the raised arm a little longer, its bandage put back, his three claws as their own layer."""
from asis import *
TR=S+'tries/'
def him(n='pr-s1',ext=150):
    a=np.asarray(Image.open(TR+n+'.webp').convert('RGB')).astype(np.float32)/255; H0,W0=a.shape[:2]
    # claws over the log
    box=reg(a.shape,[(618,30),(752,30),(752,138),(618,138)],.6); cr=((a[...,0]>.84)&(a[...,1]>.72)&(a[...,2]>.50)&(a[...,2]<.90)&(box>.5)); cr=nd.binary_opening(cr,iterations=2); cr=nd.binary_closing(cr,iterations=5); cr=nd.binary_dilation(cr,iterations=8); ink=lum(a)<.42; cm=nd.binary_opening((nd.binary_dilation(nd.binary_erosion(cr,iterations=6),iterations=4)|(cr&ink)),iterations=1); claws=np.dstack([a,np.clip((blur(cm.astype(np.float32),1.2)-.25)/.5,0,1)]).astype(np.float32)
    # him
    q=a.copy(); yy,xx=np.mgrid[0:H0,0:W0]; 
    bg=(a.min(2)>.90)&(np.ptp(a,2)<.10); logm=(yy<np.interp(xx[0],[0,350,600,735,896],[276,250,246,252,280])[None]); m=~bg&~logm; l2,_=nd.label(m); m=l2==(np.bincount(l2.ravel())[1:].argmax()+1); m=nd.binary_fill_holes(m); isl=bg&~logm; lb,k=nd.label(isl); e=np.unique(np.concatenate([lb[-1],lb[:,0],lb[:,-1],lb[300]])); sz=np.bincount(lb.ravel()); 
    for i in range(1,k+1):
        if i in e or sz[i]>500: m&=lb!=i
    m=nd.binary_opening(m,iterations=2); al=np.clip((blur(nd.binary_erosion(m,iterations=1).astype(np.float32),2.8)-.36)/.28,0,1); ix=nd.distance_transform_edt(~nd.binary_erosion(m,iterations=3),return_distances=False,return_indices=True); w=nd.binary_erosion(m,iterations=3)[...,None]; q=np.where(w,a,a[ix[0],ix[1]]); p=np.dstack([q,al]).astype(np.float32)
    p=cv2.copyMakeBorder(p,ext,0,0,140,cv2.BORDER_CONSTANT,value=(0,0,0,0)); y0=262+ext # the arm goes on upward from its row 262
    srow=p[y0:y0+1,590:900].copy()
    for y in range(0,y0): sh=(y0-y)*.10; M=np.array([[1,0,sh],[0,1,0]],np.float32); r=cv2.warpAffine(pm(srow),M,(310,1),flags=cv2.INTER_LINEAR,borderValue=0); p[y,590:900]=unpm(r)[0]
    # the bandage back on the wrist, as on the other one
    X=lambda u,y:(604+ (y0-y)*.10+u*128+6+(0 if y<y0 else (y-y0)*-.20*(1-u)),y); ya,yb=y0-96,y0+14; band=reg(p.shape,[X(-.03,ya+10),X(.5,ya-4),X(1.02,ya+6),X(1.02,yb-4),X(.5,yb+10),X(-.03,yb)],1.2)*p[...,3]; yy,xx=np.mgrid[0:p.shape[0],0:p.shape[1]]; u=np.clip((xx-608)/125,0,1); col=(np.array((1.,.945,.80))*(1-u[...,None])+np.array((.83,.71,.56))*u[...,None]); p[...,:3]=p[...,:3]*(1-band[...,None])+col*band[...,None]
    def ln(pts,w,c,o=1.): z=np.zeros(p.shape[:2],np.uint8); cv2.polylines(z,[np.round(two.cur(*pts)*8).astype(np.int32)],False,255,w,cv2.LINE_AA,3); z=blur(z.astype(np.float32)/255,.7)*p[...,3]*o; p[...,:3]=p[...,:3]*(1-z[...,None])+np.array(c)*z[...,None]
    for A_,B_,C_ in((X(0,ya+36),X(.5,ya+30),X(1,ya+44)),(X(0,ya+70),X(.5,ya+52),X(1,ya+30)),(X(0,yb-34),X(.5,yb-26),X(1,yb-44)),(X(.05,ya+48),X(.5,ya+70),X(.97,yb-16))): ln([A_,B_,C_],4,(.66,.47,.33),.9)
    for A_,B_,C_ in((X(-.02,ya+10),X(.5,ya-4),X(1.02,ya+6)),(X(-.02,yb),X(.5,yb+10),X(1.02,yb-4))): ln([A_,B_,C_],7,(.26,.10,.04))
    d=cv2.distanceTransform((p[...,3]>.5).astype(np.uint8),cv2.DIST_L2,5); e=np.clip((7.5-d)/2,0,1)*band*(p[...,3]>0); p[...,:3]=p[...,:3]*(1-e[...,None])+np.array((.24,.07,.03))*e[...,None]; return p,claws,ext
def her(n='mf-s1',out=(([(284,90),(300,104),(303,128),(400,110),(560,125),(560,0),(300,0),(292,60)]),([(90,190),(184,140),(180,165),(190,188),(200,205),(190,232),(110,290)])),w0=1024):
    a=np.asarray(Image.open(TR+n+'.webp').convert('RGB')).astype(np.float32)/255; bg=(a.min(2)>.90)&(np.ptp(a,2)<.08); cut=np.zeros(a.shape[:2],bool)
    for q in out: cut|=reg(a.shape,q,.6)>.5
    m=~bg&~cut; l2,_=nd.label(m); m=l2==(np.bincount(l2.ravel())[1:].argmax()+1); m=nd.binary_fill_holes(m); lb,k=nd.label(bg); sz=np.bincount(lb.ravel()); e=np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]]))
    for i in e[e>0]: m&=lb!=i
    m=nd.binary_opening(m,iterations=3); al=np.clip((blur(nd.binary_erosion(m,iterations=1).astype(np.float32),2.8)-.36)/.28,0,1); w=nd.binary_erosion(m,iterations=3); ix=nd.distance_transform_edt(~w,return_distances=False,return_indices=True); return np.dstack([np.where(w[...,None],a,a[ix[0],ix[1]]),al]).astype(np.float32)
if __name__=='__main__':
    p,cl,e=him(); o=np.zeros((1500,1900,3),np.float32)+np.array((.97,.83,.55)); o[:,900:]=(.20,.32,.24)
    for x in(0,900): h=pm(p); o[:h.shape[0],x:x+h.shape[1]]=h[...,:3]+o[:h.shape[0],x:x+h.shape[1]]*(1-h[...,3:])
    c=cv2.resize(pm(cl)[20:150,600:770],None,fx=2,fy=2); o[1150:1410,1500:1840]=c[...,:3]+o[1150:1410,1500:1840]*(1-c[...,3:]); Image.fromarray((o.clip(0,1)*255).astype(np.uint8)).save(S+'l.png')
