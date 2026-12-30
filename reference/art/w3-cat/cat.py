"""THE CAT OF 3-10, carved from the Shadow Prowler's own fight frames, $0 (ENG-W6HERD; big() after DIRECT-64's and ART-W6's). One head, on its collar, for every body; its eyes are taken out and painted anew, for they live."""
import json,os,sys; import numpy as np,cv2; from scipy import ndimage as nd; from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../'); L=open(R+'reference/art/w3-cat/src/prowlerAnimData.ts').read().split('\n'); _d=json.JSONDecoder()
def _get(n):
    l=[l for l in L if l.startswith('export const '+n)][0]; return _d.raw_decode(l[l.index('= {')+2:])[0]
CLIPS=_get('PROWLER_CLIPS'); FR=_get('PROWLER_ANIM_FRAMES'); SHEET=Image.open(R+'reference/art/w3-cat/src/prowler-anim.webp').convert('RGBA')
def cut(n): f=FR[n]; return SHEET.crop((f['x'],f['y'],f['x']+f['w'],f['y']+f['h']))
U=6  # dots a source px
def big(a):
    a=np.asarray(a).astype(np.float32).copy(); a[...,3]=np.where(a[...,3]<40,0,a[...,3]); a[...,:3]*=a[...,3:]/255
    b=cv2.resize(a,None,fx=U,fy=U,interpolation=cv2.INTER_CUBIC); b=cv2.GaussianBlur(b,(0,0),1.7); b=b+1.4*(b-cv2.GaussianBlur(b,(0,0),4.6)); al=np.clip((b[...,3:]-128)*2.6+128,0,255)
    b[...,:3]=np.clip(b[...,:3],0,None)*np.where(b[...,3:]>1,al/np.maximum(b[...,3:],1),0); b[...,3:]=al; b[...,:3]=np.minimum(b[...,:3],al); return b
INK=(13,14,27)
def edge(b,trim=.9,ink=1.55,soft=5):
    """one clean line round him, as thick as Pokey's: the sheet's ragged rim smoothed, cut back by `trim` and inked again (source px)"""
    s=cv2.GaussianBlur(np.pad(b[...,3],12),(0,0),soft)[12:-12,12:-12]>127; pad=np.pad(s,1); d=(nd.distance_transform_edt(pad)-nd.distance_transform_edt(~pad))[1:-1,1:-1]; d=cv2.GaussianBlur(d.astype(np.float32),(0,0),2)-trim*U
    al=np.clip(d+.5,0,1); k=np.clip(ink*U-d+.5,0,1); c=b[...,:3]/np.maximum(b[...,3:]/255,1e-3); c=np.where(b[...,3:]>40,np.clip(c,0,255),np.array(INK,np.float32)); c=c*(1-k[...,None])+np.array(INK,np.float32)*k[...,None]; return np.dstack([c*al[...,None],al*255]).astype(np.float32)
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
HEAD=[(276,7),(292,3),(302,-4),(312,8),(327,16),(324,24),(332,33),(350,44),(360,50),(368,58),(377,66),(376,92),(368,107),(357,118),(344,125),(332,124),(322,116),(313,103),(303,103),(296,106),(291,113),(284,106),(276,99),(268,88),(262,74),(260.5,56),(262,38),(268,18)]
def head():
    a=np.asarray(cut('idle_028')).astype(np.float32).copy(); m=poly(a.shape,HEAD); a[...,3]*=m/255.
    r=a[...,:3]; green=(r[...,1]>r[...,0]+9)&(r[...,1]>r[...,2]+2); green[:,:300]=False; green=nd.binary_dilation(green,iterations=3)&(a[...,3]>200)
    yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; green|=(xx>350)&(yy>50)&(yy<101)&((r[...,1]>58)|(a[...,3]<250)) # (the far cheek, where the glow had bleached the rim)
    # (his fight's eyes and their glow go; the fur grows over them from round about)
    im=np.clip(r,0,255).astype(np.uint8); im=cv2.inpaint(im,green.astype(np.uint8)*255,5,cv2.INPAINT_TELEA); a[...,:3]=im
    # (his ears lay flat in the fight: off, new ones come; and the Pact's red light on the collar off)
    r=a[...,:3]; red=nd.binary_dilation((r[...,0]>r[...,1]+7)&(r[...,0]>r[...,2]+4)&(xx<292),iterations=3); old=poly(a.shape,[(292,40),(312,40),(322,54),(318,74),(306,72),(294,62)])>127
    a[...,:3]=cv2.inpaint(np.clip(r,0,255).astype(np.uint8),((old|red)&(a[...,3]>200)).astype(np.uint8)*255,7,cv2.INPAINT_TELEA)
    # (the far cheek, where the glow had bleached the rim and his old ear stood: one clean round from his brow to his cheek, filled with his own fur)
    rim=[(330,28),(337,32.5),(344,38),(351,43),(359,49),(365.5,57),(369.5,66),(371,78),(370,90),(366,100),(350,106),(330,106)]; q=poly(a.shape,rim)/255.; ok=(a[...,3]>240)&~green&(a[...,:3].max(-1)>24)&(xx<366); w=ok.astype(np.float32); f=np.dstack([cv2.GaussianBlur(a[...,c]*w,(0,0),5) for c in range(3)])/np.maximum(cv2.GaussianBlur(w,(0,0),5),1e-4)[...,None]
    lost=(q>.5)&(~ok)&((xx>352)|((xx>331)&(yy<60)))&(yy<99); lost=cv2.GaussianBlur(lost.astype(np.float32),(0,0),.8)[...,None]; a[...,:3]=a[...,:3]*(1-lost)+f*lost; east=(xx>331)&(yy<100); a[...,3]=np.where(east,q*255,a[...,3]); return a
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
        skin=s.a[max(0,int(cy*s.Z)),min(s.a.shape[1]-1,int(cx*s.Z)),:3]; skin=np.clip(skin,30,255)
        if open>.08: put(aa(1.7*k-d),(16,18,34))
        s_=-1 if which=='near' else 1; cx_=X*s_-rx*.8; put(aa((1-np.abs(Y+ry*.34*min(1,open*2-.1)+cx_*.55)/np.clip((rx*.75-cx_)*.3,.01,9))*2*k)*(cx_>0)*(cx_<rx*.75)*(open>.08),(16,18,34)) # (the ink at his outer corner, as he is painted)
        slant=(X*(1 if which=='near' else -1))*.2*min(1,(1-open)*4); lid=ry*(1-2*open)*1.02+X*X/(rx*rx)*ry*(.25 if open>.5 else -.1)+slant; inside=aa(-d)
        if open>.08:
            m=inside*aa(Y-lid-(0 if open>=.95 else .4*k)) if open<.95 else inside; t=np.clip((Y/ry+1)/2,0,1); col=np.stack([150+50*t,232+16*t,110+40*t],-1); L[...,:3]=col*m[...,None]+L[...,:3]*(1-m[...,None]); L[...,3]=255*m+L[...,3]*(1-m)
            px,py=look[0]*rx*.34,look[1]*ry*.3; pr=rx*(.2+.5*wide); pu=np.hypot((X-px)/pr,(Y-py)/(ry*(.72+.04*wide))); put(aa((1-pu)*pr)*m,(12,14,26)); put(aa(ry*.23-np.hypot(X-px+pr*.42,Y-py+ry*.34))*m,(255,255,255)); put(aa(ry*.1-np.hypot(X-px-pr*.4,Y-py-ry*.3))*m,(214,250,200))
        if open<.95: # (his lid: his own fur, a little lighter, its rim in ink)
            top=inside*aa(lid-Y) if open>.08 else inside; put(top if open>.08 else np.clip((4.5*k-d)/(8*k),0,1)**1.3,(80,88,128) if open>.08 else (72,81,118)); 
            if open>.08: put(inside*aa(1.25*k-np.abs(Y-lid)),(16,18,34))
            else: put(aa(-d+1.2)*aa((1.75-.7*np.abs(X/rx))*k-np.abs(Y-ry*(.45-.6*(X/rx)**2))),(12,13,26))
        o=cv2.resize(L,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA); h=o.shape[0]//2; x0,y0=int(round(cx*s.Z))-h,int(round(cy*s.Z))-h; H,W=s.a.shape[:2]; ax,ay=max(0,x0),max(0,y0); bx,by=min(W,x0+o.shape[1]),min(H,y0+o.shape[0])
        if bx>ax and by>ay: q_=o[ay-y0:by-y0,ax-x0:bx-x0]; s.a[ay:by,ax:bx]=q_+s.a[ay:by,ax:bx]*(1-q_[...,3:]/255)
    def out(s,k=2):
        o=cv2.resize(s.a,(int(s.w*k),int(s.h*k)),interpolation=cv2.INTER_AREA); o[...,:3]/=np.maximum(o[...,3:]/255,1e-3); return Image.fromarray(np.clip(o,0,255).round().astype(np.uint8),'RGBA')
PAD=26 # source px over his head, for the ears
SOCK=(('near',17.5,17),('far',12.5,16))
def _face():
    a=fur(head(),gain=1.6); yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]
    for w,rx,ry in SOCK: # (the dark of his own fur round each eye)
        x,y=EYES[w][:2]; e=np.hypot((xx-x)/rx,(yy-y)/ry); a[...,:3]*=(1-.5*np.clip((1.12-e)/.34,0,1))[...,None]
    return edge(big(np.pad(a,((PAD,0),(0,0),(0,0)))),trim=.6,soft=2.6)
FACE=_face()
def curve(pts,n=14):
    """a smooth closed line through points (Catmull-Rom)"""
    q=np.array(pts,float); o=[]
    for i in range(len(q)):
        a,b,c,d=q[i-1],q[i],q[(i+1)%len(q)],q[(i+2)%len(q)]
        for t in np.linspace(0,1,n,endpoint=False): o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
EAR=[(-15,6),(-16.5,-8),(-13,-24),(-5,-36),(1,-38),(7,-31),(13,-16),(15,-3),(12,7)]
def ear(b,at,turn,tall=1,back=0,wide=1):
    """one ear painted on the head's picture. turn: degrees, clockwise; tall: 1 up, .4 flat; back: 1 we see its back (a pale spot, as a jaguar has)"""
    c,s=np.cos(np.radians(turn)),np.sin(np.radians(turn)); put=lambda q:[((x*wide*c-y*tall*s)+at[0],(x*wide*s+y*tall*c)+at[1]+PAD) for x,y in q]; sc=lambda q,k,dx=0,dy=0:[(x*k+dx,y*k+dy) for x,y in q]
    def fill(q,rgb,soft=0,cut=None,al=1):
        nonlocal b; m=poly(b.shape,np.array(put(q))*U,soft)/255.*al
        if cut is not None: m=m*cut
        m=m[...,None]; b=np.dstack([np.array(rgb,np.float32)*m,m*255])+b*(1-m)
    E=curve(EAR); fill(E,INK); fill(sc(E,.87,0,-.6),(74,82,122)); I=poly(b.shape,np.array(put(sc(E,.86,0,-.6)))*U)/255.
    if back: fill(sc(E,.3,1,-19),(136,146,186),9,I,.8)
    else:
        fill(sc(E,.62,1.5,-1.5),(40,40,66),3,I); fill(sc(E,.52,2,-1),(128,98,128),7,I,.95); fill([(-9,8),(-5,-13),(-2.5,-2),(0,-16),(2,-2),(6,-11),(8,8)],(92,101,143),2,I)
    fill([(-17,1),(17,-1),(18,16),(-18,16)],(66,74,112),14,poly(b.shape,np.array(put(sc(E,.87,0,-.6)))*U)/255.,.75); return b
# how his ears stand: (near: turn, tall, back), (far: ...)
EARS={'up':((-16,1,0),(16,1,0)),'keen':((-6,1.06,0),(22,1.06,0)),'flat':((-74,.62,1),(62,.6,1)),'one':((-52,.92,1),(16,1,0)),'soft':((-34,.86,0),(32,.86,0))}
_hd={}
def hd(ears):
    if ears not in _hd:
        n,f=EARS[ears]; b=ear(np.zeros_like(FACE),(357,53),f[0],f[1],f[2],.82); b=FACE+b*(1-FACE[...,3:]/255); _hd[ears]=ear(b,(322,45),*n)
    return _hd[ears]
# bodies: frame, what goes, its neck (source px), the ground under it
B={'sits':('pounce_048',[(236,24),(262,20),(330,30),(330,120),(262,104),(238,74),(230,60)],(238,50),139),
   'bows':('pounce_044',[(234,56),(256,54),(320,70),(320,140),(254,140),(243,124),(232,106),(226,80)],(228,84),131),
   'leaps':('pounce_019',[(304,14),(330,10),(410,20),(410,110),(330,110),(322,82),(306,64),(300,40)],(306,42),150)}
BODY={k:edge(big(fur(body(n,off),gain=1.68,mix=.68,even=.6))) for k,(n,off,_,_) in B.items()}
K=1.0  # units a source px, his bodies
def cat(page,pose,x,ground,look=(0,0),open=1,wide=.8,turn=0,kh=1,dx=0,dy=0,flip=False,tilt=0,far=None,ears='up'):
    n,off,(nx,ny),g=B[pose]; P=page.lay(BODY[pose],(200,g),(x,ground),K,tilt,flip); hx,hy=P(nx+dx,ny+dy); h=page.lay(hd(ears),(NECK[0],NECK[1]+PAD),(hx,hy),K*kh,turn+tilt,flip); H=lambda x,y:h(x,y+PAD)
    for w in ('far','near'): page.eye(H,w,look,open if w=='near' or far is None else far,wide,K*kh,turn+tilt,flip)
    return H
if __name__=='__main__':
    if len(sys.argv)>2:
        p=Page(620,200); cat(p,'sits',500,190,(.3,.1),open=.5,wide=.4,ears='one'); cat(p,'sits',290,190,open=0,ears='soft'); cat(p,'sits',80,190,(.9,.7),open=.88); o=p.out(3); W=Image.new('RGB',o.size,(44,50,74)); W.paste(o,(0,0),o); W.save(sys.argv[2])
    p=Page(1300,560)
    cat(p,'sits',230,230,(.9,.7),open=.88); cat(p,'bows',640,230,(1,.2),wide=1,turn=0,dy=-17,ears='keen'); cat(p,'leaps',1050,230,(.8,.9),wide=1,turn=0,ears='keen')
    cat(p,'sits',230,500,(0,0),open=.5,wide=.3,turn=-6,ears='one'); cat(p,'sits',640,500,open=0,turn=10,ears='soft'); cat(p,'bows',1050,500,(-.6,-.5),turn=4,dy=-17,wide=.9,open=.95,ears='flat')
    o=p.out(1.5); W=Image.new('RGB',o.size,(44,50,74)); W.paste(o,(0,0),o); W.save(sys.argv[1] if len(sys.argv)>1 else '/tmp/cat.png')
