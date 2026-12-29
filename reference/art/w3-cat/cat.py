"""THE CAT OF 3-10, carved from the Shadow Prowler's own fight frames, $0 (ENG-W6HERD; big() after DIRECT-64's and ART-W6's). One head, on its collar, for every body; its eyes are taken out and painted anew, for they live."""
import json,os,sys; import numpy as np,cv2; from scipy import ndimage as nd; from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../'); L=open(R+'src/game/prowlerAnimData.ts').read().split('\n'); _d=json.JSONDecoder()
def _get(n):
    l=[l for l in L if l.startswith('export const '+n)][0]; return _d.raw_decode(l[l.index('= {')+2:])[0]
CLIPS=_get('PROWLER_CLIPS'); FR=_get('PROWLER_ANIM_FRAMES'); SHEET=Image.open(R+'src/assets/enemies/prowler-anim.webp').convert('RGBA')
def cut(n): f=FR[n]; return SHEET.crop((f['x'],f['y'],f['x']+f['w'],f['y']+f['h']))
U=6  # dots a source px
def big(a):
    a=np.asarray(a).astype(np.float32).copy(); a[...,3]=np.where(a[...,3]<40,0,a[...,3]); a[...,:3]*=a[...,3:]/255
    b=cv2.resize(a,None,fx=U,fy=U,interpolation=cv2.INTER_CUBIC); b=cv2.GaussianBlur(b,(0,0),1.7); b=b+1.4*(b-cv2.GaussianBlur(b,(0,0),4.6)); al=np.clip((b[...,3:]-128)*2.6+128,0,255)
    b[...,:3]=np.clip(b[...,:3],0,None)*np.where(b[...,3:]>1,al/np.maximum(b[...,3:],1),0); b[...,3:]=al; b[...,:3]=np.minimum(b[...,:3],al); return b
def poly(shape,pts,soft=0):
    m=np.zeros(shape[:2],np.uint8); cv2.fillPoly(m,[np.int32(np.array(pts,float)*16)],255,cv2.LINE_AA,4); return cv2.GaussianBlur(m,(0,0),soft) if soft else m
# ── the light he stands in: his fur brought to one night blue, a step lighter than in the fight, so that he is a cat and no hole in the dark; ink, claws and collar as they are
def fur(a,gain=1.5,to=(78,86,128),mix=.5,even=0):
    a=np.asarray(a).astype(np.float32).copy(); r=a[...,:3]
    if even: # (the fight's frames are blotched: the broad light of the fur evened out, its lines and rosettes kept)
        o=(a[...,3]>200)&(r.max(-1)>26); w=o.astype(np.float32); l0=r.max(-1); m=cv2.GaussianBlur(l0*w,(0,0),9)/np.maximum(cv2.GaussianBlur(w,(0,0),9),1e-3); k=(46/np.maximum(m,16))**even; r=np.where(o[...,None],r*k[...,None],r)
    l=r.max(-1); sat=l-r.min(-1); warm=np.clip((r[...,0]-r[...,2])/18,0,1); skin=np.clip((l-20)/22,0,1)*(1-warm)
    g=(np.maximum(l,1)/255)**(1/gain)*255; k=g/np.maximum(l,1); lit=r*k[...,None]; tone=np.array(to,np.float32)/max(to)*g[...,None]; new=lit*(1-mix)+tone*mix; a[...,:3]=np.clip(r*(1-skin[...,None])+new*skin[...,None],0,255); return a
def body(n,off):
    """a frame without its head: `off`, what goes (source px)"""
    a=np.asarray(cut(n)).astype(np.float32).copy(); a[...,3]*=1-poly(a.shape,off)/255.; lb,k=nd.label(a[...,3]>60)
    if k>1: s=nd.sum(np.ones_like(lb),lb,range(1,k+1)); a[...,3]=np.where((lb==0)|(lb==1+int(np.argmax(s))),a[...,3],0)
    return a
# ── HIS HEAD on its collar (idle_028)
HEAD=[(276,7),(292,3),(302,-4),(312,8),(327,16),(324,24),(332,33),(352,45),(362,43),(375,47),(377,62),(376,92),(368,107),(357,118),(344,125),(332,124),(322,116),(313,103),(303,103),(296,106),(291,113),(284,106),(276,99),(268,88),(262,74),(260.5,56),(262,38),(268,18)]
def head():
    a=np.asarray(cut('idle_028')).astype(np.float32).copy(); m=poly(a.shape,HEAD); a[...,3]*=m/255.
    r=a[...,:3]; green=(r[...,1]>r[...,0]+9)&(r[...,1]>r[...,2]+2); green[:,:300]=False; green=nd.binary_dilation(green,iterations=3)&(a[...,3]>200)
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; green|=(xx>350)&(yy>50)&(yy<101)&((r[...,1]>58)|(a[...,3]<250)) # (the far cheek, where the glow had bleached the rim)
    # (his fight's eyes and their glow go; the fur grows over them from round about)
    im=np.clip(r,0,255).astype(np.uint8); im=cv2.inpaint(im,green.astype(np.uint8)*255,5,cv2.INPAINT_TELEA); a[...,:3]=im
    # (where the glow had run over the rim of his face: cut away, and the rim drawn on in ink from his brow to his cheek)
    rim=[(364,46),(369.5,55),(371,66),(371,78),(370,90),(367,99)]; keep=poly(a.shape,[(0,0),(364,0)]+rim+[(362,164),(0,164)])/255.; out_=poly(a.shape,[(330,40),(388,40),(388,102),(330,102)])/255.; a[...,3]*=np.where(np.arange(a.shape[1])[None]>355,1-out_*(1-keep),1)
    c=np.zeros((a.shape[0]*8,a.shape[1]*8),np.uint8); cv2.polylines(c,[np.int32((np.array(rim)+.5)*8*16)],False,255,18,cv2.LINE_AA,4); c=cv2.resize(c,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA)[...,None]/255.; a[...,:3]=a[...,:3]*(1-c)+np.array([13,14,26])*c; a[...,3:]=np.maximum(a[...,3:],c*255); return a
EYES={'near':(331,80,12.4,11.8),'far':(358,79.5,8,11)}  # middle and half axes, source px
NECK=(281,58) # where the collar sits on a neck
class Page:
    """a picture `Z` dots a unit; everything is laid by where it is on the ground"""
    def __init__(s,w,h,Z=4): s.Z=Z; s.w,s.h=w,h; s.a=np.zeros((h*Z,w*Z,4),np.float32)
    def lay(s,b,at,to,k=1,turn=0,flip=False,dim=1):
        """the piece's point `at` (source px) on `to` (units), k units a source px, turned (degrees, clockwise)"""
        Z=s.Z; c,q=np.cos(np.radians(turn)),np.sin(np.radians(turn)); f=-1 if flip else 1; t=k*Z/U; A=np.array([[f*c,-f*q],[q,c]])*t; p=np.array(at)*U; M=np.c_[A,np.array(to)*Z-A@p]
        o=cv2.warpAffine(b,M,(s.a.shape[1],s.a.shape[0]),flags=cv2.INTER_AREA if t<1 else cv2.INTER_CUBIC); o=np.clip(o,0,255)
        if dim!=1: o[...,:3]*=dim
        s.a=o+s.a*(1-o[...,3:]/255); return lambda x,y:tuple(np.array(to)+(A@(np.array([x,y])*U-p))/Z)
    def eye(s,P,which,look=(0,0),open=1,wide=.8,k=1,turn=0,flip=False):
        """his eye on the head laid by P. look: where to (-1 to 1 each way); open: 1 wide, 0 shut; wide: his pupil, 0 a slit"""
        x,y,rx,ry=EYES[which]; Z=s.Z*2; (cx,cy)=P(x,y); rx*=k; ry*=k; n=int(max(rx,ry)*3*Z); g=np.mgrid[-n:n,-n:n].astype(np.float32)/Z; v,u=g; f=-1 if flip else 1; c,q=np.cos(np.radians(turn)),np.sin(np.radians(turn)); X=(f*u)*c+v*q; Y=-(f*u)*q+v*c
        e=np.hypot(X/rx,Y/ry); d=(e-1)*min(rx,ry); aa=lambda t:np.clip(t*Z*.5+.5,0,1); L=np.zeros(X.shape+(4,),np.float32)
        def put(m,rgb): L[...,:3]=np.array(rgb,np.float32)*m[...,None]+L[...,:3]*(1-m[...,None]); L[...,3]=255*m+L[...,3]*(1-m)
        glow=np.exp(-np.clip(d,0,99)**2/(2*(5.5*k)**2))*.42*open*(d>0); put(glow,(150,240,120)); skin=s.a[max(0,int(cy*s.Z)),min(s.a.shape[1]-1,int(cx*s.Z)),:3]; skin=np.clip(skin,30,255)
        if open>.08: put(aa(1.7*k-d),(16,18,34))
        s_=-1 if which=='near' else 1; cx_=X*s_-rx*.8; put(aa((1-np.abs(Y+ry*.34*min(1,open*2-.1)+cx_*.55)/np.clip((rx*.75-cx_)*.3,.01,9))*2*k)*(cx_>0)*(cx_<rx*.75)*(open>.08),(16,18,34)) # (the ink at his outer corner, as he is painted)
        slant=(X*(1 if which=='near' else -1))*.2*min(1,(1-open)*4); lid=ry*(1-2*open)*1.02+X*X/(rx*rx)*ry*(.25 if open>.5 else -.1)+slant; inside=aa(-d)
        if open>.08:
            m=inside*aa(Y-lid-(0 if open>=.95 else .4*k)) if open<.95 else inside; t=np.clip((Y/ry+1)/2,0,1); col=np.stack([150+50*t,232+16*t,110+40*t],-1); L[...,:3]=col*m[...,None]+L[...,:3]*(1-m[...,None]); L[...,3]=255*m+L[...,3]*(1-m)
            px,py=look[0]*rx*.34,look[1]*ry*.3; pr=rx*(.2+.5*wide); pu=np.hypot((X-px)/pr,(Y-py)/(ry*(.72+.04*wide))); put(aa((1-pu)*pr)*m,(12,14,26)); put(aa(ry*.23-np.hypot(X-px+pr*.42,Y-py+ry*.34))*m,(255,255,255)); put(aa(ry*.1-np.hypot(X-px-pr*.4,Y-py-ry*.3))*m,(214,250,200))
        if open<.95: # (his lid: his own fur, a little lighter, its rim in ink)
            top=inside*aa(lid-Y) if open>.08 else inside; put(top*(1 if open>.08 else np.clip(-d/(2.5*k),0,1)),skin*1.14+3); 
            if open>.08: put(inside*aa(1.25*k-np.abs(Y-lid)),(16,18,34))
            else: put(aa(-d+1.2)*aa((1.75-.7*np.abs(X/rx))*k-np.abs(Y-ry*(.45-.6*(X/rx)**2))),(12,13,26))
        o=cv2.resize(L,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); h=o.shape[0]//2; x0,y0=int(round(cx*s.Z))-h,int(round(cy*s.Z))-h; H,W=s.a.shape[:2]; ax,ay=max(0,x0),max(0,y0); bx,by=min(W,x0+o.shape[1]),min(H,y0+o.shape[0])
        if bx>ax and by>ay: q_=o[ay-y0:by-y0,ax-x0:bx-x0]; s.a[ay:by,ax:bx]=q_+s.a[ay:by,ax:bx]*(1-q_[...,3:]/255)
    def out(s,k=2):
        o=cv2.resize(s.a,(int(s.w*k),int(s.h*k)),interpolation=cv2.INTER_AREA); o[...,:3]/=np.maximum(o[...,3:]/255,1e-3); return Image.fromarray(np.clip(o,0,255).round().astype(np.uint8),'RGBA')
HD=big(fur(head()))
# bodies: frame, what goes, its neck (source px), the ground under it
B={'sits':('pounce_048',[(236,24),(262,20),(330,30),(330,120),(262,104),(238,74),(230,60)],(238,50),139),
   'bows':('pounce_044',[(234,56),(256,54),(320,70),(320,140),(254,140),(243,124),(232,106),(226,80)],(228,84),131),
   'leaps':('pounce_019',[(304,14),(330,10),(410,20),(410,110),(330,110),(322,82),(306,64),(300,40)],(306,42),150)}
BODY={k:big(fur(body(n,off),gain=1.68,mix=.68,even=.6)) for k,(n,off,_,_) in B.items()}
K=1.0  # units a source px, his bodies
def cat(page,pose,x,ground,look=(0,0),open=1,wide=.8,turn=0,kh=.86,dx=0,dy=0,flip=False,tilt=0,far=None):
    n,off,(nx,ny),g=B[pose]; P=page.lay(BODY[pose],(200,g),(x,ground),K,tilt,flip); hx,hy=P(nx+dx,ny+dy); H=page.lay(HD,NECK,(hx,hy),K*kh,turn+tilt,flip)
    for w in ('far','near'): page.eye(H,w,look,open if w=='near' or far is None else far,wide,K*kh,turn+tilt,flip)
    return H
if __name__=='__main__':
    p=Page(1300,560)
    cat(p,'sits',230,230,(.9,.7),open=.88); cat(p,'bows',640,230,(1,.2),wide=1,turn=8); cat(p,'leaps',1050,230,(.8,.9),wide=1,turn=0)
    cat(p,'sits',230,500,(0,0),open=.5,wide=.3,turn=-6); cat(p,'sits',640,500,open=0,turn=10); cat(p,'bows',1050,500,(-.6,-.5),turn=8,wide=.9,open=.95)
    o=p.out(1.5); W=Image.new('RGB',o.size,(44,50,74)); W.paste(o,(0,0),o); W.save(sys.argv[1] if len(sys.argv)>1 else '/tmp/cat.png')
