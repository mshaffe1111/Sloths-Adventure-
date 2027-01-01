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
def king(n='cr-s1',bonnet=True): # the crocodile: off the white, the flower bonnet away, our own crown on; he looks to the left
    a=np.asarray(Image.open(TR+n+'.webp').convert('RGB')).astype(np.float32)/255; a=a[:,:906]; bg=(a.min(2)>.90)&(np.ptp(a,2)<.10); cut=reg(a.shape,[(345,262),(318,268),(285,286),(264,318),(256,360),(254,398),(228,410),(236,420),(238,470),(244,520),(190,530),(100,500),(100,190),(345,190)],.6)>.5
    lb,_=nd.label(bg); e=np.unique(np.concatenate([lb[0],lb[:,0],lb[:,-1]])); m=~np.isin(lb,e[e>0])&~cut; l2,_=nd.label(m); m=l2==(np.bincount(l2.ravel())[1:].argmax()+1); m=nd.binary_fill_holes(m); m=nd.binary_opening(m,iterations=3); al=np.clip((blur(nd.binary_erosion(m,iterations=1).astype(np.float32),2.8)-.36)/.28,0,1); w=nd.binary_erosion(m,iterations=3); ix=nd.distance_transform_edt(~w,return_distances=False,return_indices=True); p=np.dstack([np.where(w[...,None],a,a[ix[0],ix[1]]),al]).astype(np.float32)
    def ln(pts,wd,col,o=1.): z=np.zeros(p.shape[:2],np.uint8); cv2.polylines(z,[np.round(np.array(pts,float)*8).astype(np.int32)],False,255,wd,cv2.LINE_AA,3); z=blur(z.astype(np.float32)/255,1.)*o; p[...,:3]=p[...,:3]*(1-z[...,None])+np.array(col)*z[...,None]; p[...,3]=np.maximum(p[...,3],z)
    ln(two.cur((338,268),(262,284),(256,400)),13,(.22,.05,.02)) # the back of his head, closed again
    yy,xx=np.mgrid[0:p.shape[0],0:p.shape[1]]; f=np.clip(1-((xx-352)/26.)**2-((yy-352)/22.)**2,0,1)*((((xx-339)/36.)**2+((yy-338)/36.)**2)<1); p[...,:3]=p[...,:3]*(1-f[...,None]*.35)+np.array((.93,.52,.05))*f[...,None]*.35; f=np.clip(1-((xx-331)/5.5)**2-((yy-322)/5.5)**2,0,1)[...,None]; p[...,:3]=p[...,:3]*(1-f)+f
    h_=hsv(p); lime=blur((((h_[0]>50)&(h_[0]<85)&(h_[2]>.66)&(h_[1]>.25)).astype(np.float32)),1.5)[...,None]; p[...,:3]=p[...,:3]*(1-lime)+p[...,:3]*np.array((1.,.93,.86))*lime; p[...,:3]*=np.array((.95,.97,1.)); two.form(p,p[...,3],90,.42)
    w_=crown_(); ab=(200,300); t=np.radians(-47); s_=.84; M=np.array([[np.cos(t)*s_,-np.sin(t)*s_,0],[np.sin(t)*s_,np.cos(t)*s_,0]]); M[:,2]=np.array((268,300.))-M[:,:2]@np.array(ab,float); W_=cv2.warpAffine(pm(w_),M,(p.shape[1],p.shape[0]),flags=cv2.INTER_LINEAR,borderValue=0).clip(0,1); q=pm(p); q=W_+q*(1-W_[...,3:]); return unpm(q).astype(np.float32)[:,::-1].copy()
def crown_(): # the king's crown of petals, in the clean line of the new paintings: 400 x 360, its foot's middle at (200,300)
    p=np.zeros((360,400,4),np.float32); INK=np.array((.24,.06,.03)); C=two.cur; yy,xx=np.mgrid[0:360,0:400].astype(np.float32)
    def fill(pts,g0,g1,y0,y1,o=9):
        m=np.zeros((360,400),np.uint8); cv2.fillPoly(m,[np.round(np.array(pts)*8).astype(np.int32)],255,cv2.LINE_AA,3); z=m.copy(); cv2.polylines(z,[np.round(np.array(pts)*8).astype(np.int32)],True,255,o*2,cv2.LINE_AA,3); m,z=m/255.,z/255.; inn=np.clip(blur(m.astype(np.float32),.7)-0,0,1); t=np.clip((yy-y0)/(y1-y0),0,1)[...,None]; c=np.array(g0)*(1-t)+np.array(g1)*t; c=c*(1.05-.16*np.clip((xx-pts_mid(pts))/60+.3,0,1))[...,None]
        p[...,:3]=p[...,:3]*(1-z[...,None])+INK*z[...,None]; p[...,3]=np.maximum(p[...,3],z); e=(m*(1-np.clip(z-m,0,1))).astype(np.float32); e=cv2.erode(e,np.ones((o-2,o-2))); e=blur(e,.9)[...,None]; p[...,:3]=p[...,:3]*(1-e)+c*e
    pts_mid=lambda q: np.array(q)[:,0].mean()
    def petal_(bx,tx,ty,w): return np.vstack([C((bx-w,286),(bx-w*1.25+(tx-bx)*.45,(286+ty)/2+8),(tx,ty)),C((tx,ty),(bx+w*1.25+(tx-bx)*.45,(286+ty)/2+8),(bx+w,286))])
    def bead(x,y,r): z=np.clip(r+5-np.hypot(xx-x,yy-y),0,1); p[...,:3]=p[...,:3]*(1-z[...,None])+INK*z[...,None]; p[...,3]=np.maximum(p[...,3],z); z=np.clip(r-2-np.hypot(xx-x,yy-y),0,1)[...,None]; t=np.clip((yy-y+r)/(2*r),0,1)[...,None]; p[...,:3]=p[...,:3]*(1-z)+(np.array((1.,.86,.42))*(1-t)+np.array((.90,.60,.18))*t)*z; z=np.clip(r*.28-np.hypot(xx-x+r*.3,yy-y+r*.35),0,1)[...,None]; p[...,:3]=p[...,:3]*(1-z)+z
    for bx,tx,ty,w in((128,70,176,27),(272,330,176,27),(158,128,128,31),(242,272,128,31),(200,200,104,36)): fill(petal_(bx,tx,ty,w),(1.,.60,.68),(1.,.80,.62),ty,286); bead(tx,ty-4,13)
    fill(np.vstack([C((98,276),(200,308),(302,276)),C((306,306),(200,344),(94,306))]),(1.,.82,.36),(.90,.60,.18),276,330); return p.clip(0,1)
if __name__=='__main__' and len(ARG)>0:
    p=king(); o=np.zeros((1000,906,3),np.float32)+np.array((.86,.86,.64)); h=pm(p); o=h[...,:3]+o*(1-h[...,3:]); Image.fromarray((o.clip(0,1)*255).astype(np.uint8)).save(S+'l.png'); raise SystemExit
if __name__=='__main__':
    p,cl,e=him(); o=np.zeros((1500,1900,3),np.float32)+np.array((.97,.83,.55)); o[:,900:]=(.20,.32,.24)
    for x in(0,900): h=pm(p); o[:h.shape[0],x:x+h.shape[1]]=h[...,:3]+o[:h.shape[0],x:x+h.shape[1]]*(1-h[...,3:])
    c=cv2.resize(pm(cl)[20:150,600:770],None,fx=2,fy=2); o[1150:1410,1500:1840]=c[...,:3]+o[1150:1410,1500:1840]*(1-c[...,3:]); Image.fromarray((o.clip(0,1)*255).astype(np.uint8)).save(S+'l.png')
