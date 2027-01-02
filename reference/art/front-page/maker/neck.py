"""neck.py (ART-W6; Matt 1-1: "Sitting on the log, Mika's neck looks too long"): her head, 12 % larger, set down on the collar, with a cheek and a jaw of its own; the body stays as it is"""
import numpy as np,cv2
INK=(.30,.09,.045); K,A_,B_=1.12,(480,436),(497,477) # size; the chin in the original; where it comes to lie
JAW=[(629.5,292),(629.5,306),(627.5,330),(619,356),(602,383),(575,407),(540,424),(500,433),(460,433),(428,426.5),(400,414),(373,399.5),(350.5,384),(331,365.5)]
def bl(a,s): return cv2.GaussianBlur(a,(0,0),s)
def curve(p,n=16):
    p=np.array(p,float); q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); o=[]
    for i in range(1,len(q)-2):
        t=np.linspace(0,1,n,endpoint=False)[:,None]; a,b,c,d=q[i-1:i+3]; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.vstack(o+[p[-1:]])
def reg(sh,pts,s=.7): m=np.zeros((sh[0]*2,sh[1]*2),np.uint8); cv2.fillPoly(m,[np.round(np.array(pts)*2).astype(np.int32)],255); return bl(cv2.resize(m,(sh[1],sh[0]),interpolation=cv2.INTER_AREA).astype(np.float32)/255,s)
def stroke(sh,pts,w0,w1,s=.8): # a line whose width goes from w0 (the ends) to w1 (the middle)
    n=len(pts); m=np.zeros((sh[0]*2,sh[1]*2),np.uint8)
    for i,p in enumerate(pts): u=abs(i/(n-1)*2-1)**1.6; cv2.circle(m,tuple(np.round(p*2*8).astype(int)),int((w1+(w0-w1)*u)*8),255,-1,cv2.LINE_AA,3)
    return bl(cv2.resize(m,(sh[1],sh[0]),interpolation=cv2.INTER_AREA).astype(np.float32)/255,s)
def pm(a): a=a.copy(); a[...,:3]*=a[...,3:]; return a
def un(a): return np.dstack([np.where(a[...,3:]>.003,a[...,:3]/np.maximum(a[...,3:],.003),0),a[...,3]])
def neck(M):
    sh=M.shape[:2]; J=curve(JAW); H=pm(M)
    cut=reg(sh,np.vstack([J,[(318,372),(280,372),(270,90),(700,90),(700,292)]]),.6)
    h=H*cut[...,None]
    # the jaw turns under: darker toward its edge, more at the back
    yy,xx=np.mgrid[0:sh[0],0:sh[1]].astype(np.float32); d=cv2.distanceTransform((cut>.5).astype(np.uint8),cv2.DIST_L2,5); below=np.clip((yy-352)/60,0,1); e=np.clip(1-d/26,0,1)**1.5*below*.34; h[...,:3]*=1-e[...,None]*np.array((.75,1.,1.05),np.float32)
    m=np.float32([[K,0,B_[0]-K*A_[0]],[0,K,B_[1]-K*A_[1]]]); h=cv2.warpAffine(h,m,(sh[1],sh[0]),flags=cv2.INTER_CUBIC).clip(0,1); h[...,:3]=np.minimum(h[...,:3],h[...,3:]); Jd=(J-np.array(A_))*K+np.array(B_); l=stroke(sh,Jd,8.8,7.2,.6); h=h*(1-l[...,None])+np.dstack([INK[i]+np.clip((395-xx)/40,0,1)*((.40,.16,.05)[i]-INK[i]) for i in range(3)]+[np.ones(sh,np.float32)])*l[...,None]
    # the body: what was head and neck above the collar goes
    b=H.copy(); gone=reg(sh,[(200,60),(760,60),(760,250),(662,372),(645,384),(600,420),(540,440),(440,440),(405,432),(396,441),(380,436),(200,436)],.5); b*=1-gone[...,None]
    # the chin's shade on the fur inside the collar only
    c=M[...,:3]; fur=(c[...,0]-c[...,1]<.34)&(c.max(-1)>.36); col=reg(sh,[(400,425),(425,458),(452,498),(480,514),(505,518),(535,512),(562,494),(600,450),(640,400),(600,380),(420,400)],.8); s=bl(np.roll(h[...,3],13,0),7)*bl(fur.astype(np.float32),.8)*col*.42; b[...,:3]*=1-s[...,None]*np.array((.8,1.,1.05),np.float32)
    return un(h+b*(1-h[...,3:])).clip(0,1).astype(np.float32),h[...,3]
if __name__=='__main__':
    from PIL import Image
    S='/tmp/claude-0/s/955264230877/scratchpad/'; M=np.load(S+'neck/sitm.npy'); N,_=neck(M)
    on=lambda a,g: Image.fromarray(((a[...,:3]*a[...,3:]+np.array(g)*(1-a[...,3:])).clip(0,1)*255).astype(np.uint8))
    o=Image.new('RGB',(1900,1130)); o.paste(on(N,(.76,.6,.4)).crop((220,80,760,640)).resize((1080,1120),1),(0,0)); o.paste(on(M,(.76,.6,.4)).crop((240,90,800,1180)).resize((400,779),1),(1090,0)); o.paste(on(N,(1,0,0)).crop((240,90,800,1180)).resize((400,779),1),(1495,0)); o.save(S+'l.png')
