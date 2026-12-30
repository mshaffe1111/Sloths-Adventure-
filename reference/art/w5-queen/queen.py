"""THE QUEEN OF 5-10, carved from her own calm pictures (queen-collar-off.webp: the lace on her head, her fur, her hand), $0 (ENG-W89; the road is ENG-W6HERD's cat, w3-cat/cat.py).
Her head is one half, mirrored, so she faces us; her old eyes and mouth are taken out and painted anew for each feeling (teaHarness.ts Face)."""
import os,sys; import numpy as np,cv2; from PIL import Image
from scipy import ndimage as nd
from coat import coat,along,lace
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../'); SHEET=Image.open(R+'src/assets/w6to10/gemini/queen-collar-off.webp').convert('RGBA')
AT={'stand':(0,0,235,125),'look-back':(1140,0,220,151),'wave':(474,0,220,150)}
def cut(n): x,y,w,h=AT[n]; return np.asarray(SHEET.crop((x,y,x+w,y+h))).astype(np.float32)
U=8 # dots a source px
def big(a):
    a=a.copy(); a[...,3]=np.where(a[...,3]<60,0,a[...,3]); a[...,:3]*=a[...,3:]/255
    b=cv2.resize(a,None,fx=U,fy=U,interpolation=cv2.INTER_CUBIC); b=cv2.GaussianBlur(b,(0,0),2.1); b=b+1.25*(b-cv2.GaussianBlur(b,(0,0),6)); al=np.clip((b[...,3:]-128)*2.4+128,0,255)
    b[...,:3]=np.clip(b[...,:3],0,None)*np.where(b[...,3:]>1,al/np.maximum(b[...,3:],1),0); b[...,3:]=al; b[...,:3]=np.minimum(b[...,:3],al); return b
def poly(shape,pts,k=1,soft=0):
    m=np.zeros(shape[:2],np.uint8); cv2.fillPoly(m,[np.int32(np.array(pts,float)*k*16)],255,cv2.LINE_AA,4); return cv2.GaussianBlur(m,(0,0),soft) if soft else m
def edge(b,trim=1.0,ink=1.0,soft=2.2,only=None):
    """the pale rim of the old cut taken off (`trim`, source px), and one dark line in its place"""
    s=cv2.GaussianBlur(np.pad(b[...,3],20),(0,0),soft)>127; d=(cv2.distanceTransform(s.astype(np.uint8),cv2.DIST_L2,5)-cv2.distanceTransform((~s).astype(np.uint8),cv2.DIST_L2,5))[20:-20,20:-20]; d=cv2.GaussianBlur(d,(0,0),1.5)-trim*U
    al=np.clip(d*.6+.5,0,1); k=np.clip((ink*U-d)/(U*.55)+.5,0,1); k=k if only is None else k*only
    c=b[...,:3]/np.maximum(b[...,3:]/255,1e-3); c=np.where(b[...,3:]>60,np.clip(c,0,255),np.array((26,16,16),np.float32)); c=c*(1-k[...,None])+np.array((26,16,16),np.float32)*k[...,None]; return np.dstack([c*al[...,None],al*255])
def light(a,g=1.18,warm=(1.07,1,.96)):
    """a step lighter than in the story, so that she is somebody and no hole in the dusk"""
    a=a.copy(); r=np.clip(a[...,:3],0,255)/255; l=r.max(-1,keepdims=True); k=np.where(l<.62,np.power(np.maximum(l,.004),1/g)/np.maximum(l,.004),1); r=r*k; r=r.mean(-1,keepdims=True)+(r-r.mean(-1,keepdims=True))*1.3; a[...,:3]=np.clip(r*np.array(warm),0,1)*255; return a
def piece(n,pts,**k): a=cut(n); a[...,3]*=poly(a.shape,pts)/255.; return edge(big(light(a,**k)))
HX=113 # the middle of her face in 'look-back'
def head():
    a=cut('look-back'); im=np.clip(a[...,:3],0,255).astype(np.uint8); m=np.zeros(a.shape[:2],np.uint8)
    for x,y,rx,ry in ((104,29,10,8.5),(121,26,6.5,5.5)): cv2.ellipse(m,(int(x),int(y)),(int(rx),int(ry)),0,0,360,255,-1)
    cv2.polylines(m,[np.int32([(136,44),(133,50),(127,55),(118,58)])],False,255,4) # (the line of her cheek)
    lace=(im.min(-1)>120)&(np.mgrid[0:a.shape[0],0:a.shape[1]][0]<22); m[lace]=0; m[:21]=0; a[...,:3]=cv2.inpaint(im,m,4,cv2.INPAINT_TELEA)
    a[...,3]*=poly(a.shape,[(100,-2),(128,-2),(144,10),(153,30),(153,48),(147,56),(140,60.5),(128,62),(100,62)])/255.
    h=a[:64,HX:HX+40]; h=np.concatenate([h[:,::-1],h],1); b=big(light(h)); y,x=np.mgrid[0:b.shape[0],0:b.shape[1]].astype(np.float32)/U; e=(1-np.hypot((x-40)/37.2,(y-33.5)/27.6))*27.6; m=np.clip(e*U*.5+.5,0,1); m=np.where(y<24,1,m)[...,None]; b=b*m
    shade=1-.34*np.clip((y-48)/14,0,1)*np.clip(1-e/9,0,1); b[...,:3]*=shade[...,None]
    n=np.clip((y-18)/5,0,1); return edge(b,trim=.9,ink=1.15,soft=3,only=np.maximum(n,.55)) # (its middle: 40)
CLOTH=np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../src/assets/w5tree/w5-tabletop.webp')).convert('RGBA')).astype(np.float32)
def dressed():
    b=head(); y=np.mgrid[0:b.shape[0],0:b.shape[1]][0]/U; pale=np.clip((b[...,:3].min(-1)-105)/30,0,1)*(y<27); pale=np.maximum(cv2.dilate(pale.astype(np.float32),np.ones((25,25))),(y<23)*1.)
    b=coat(b,lambda x,y:((x-40)*1.0,(y-20)*.9+6),long=5.0,seed=3,skip=pale,blur=2.2,ink=1.0,wide=.44,calm=lambda x,y:.62); return lace(b,CLOTH)
HEAD=dressed(); HW,HH=80,64
def over(b,rgb,m): m=np.clip(m,0,1)[...,None]; return np.dstack([np.array(rgb,np.float32)*m,m*255])+b*(1-m)
def face(mood,look=(0,0)):
    """her face on her head. look: where to, -1 to 1 each way"""
    b=HEAD.copy(); y,x=np.mgrid[0:b.shape[0],0:b.shape[1]].astype(np.float32)/U; aa=lambda d:np.clip(d*U*.8+.5,0,1); inn=b[...,3]/255
    ell=lambda cx,cy,rx,ry:(1-np.hypot((x-cx)/rx,(y-cy)/ry))*min(rx,ry); INK=(24,14,14); FUR=(92,66,60)
    glad=mood in('glad','true'); wide=1.16 if mood in('brave','oh') else 1
    for m in(-1,1): b=over(b,(214,96,86),np.clip(1-np.hypot((x-40-m*20)/9,(y-43)/5.5),0,1)*(.62 if glad else .26 if mood!='polite' else .1)*inn) # (her cheeks)
    lx,ly=look
    # three small pairs, beads as she has them; and the two great ones
    for ex,ey,r in((27.5,25,3.3),(30.8,33.5,2.5),(4.6,24.2,2.3)):
        for m in(-1,1):
            cx=40+m*ex
            if mood=='true': d=np.abs(np.hypot((x-cx),(y-ey-r*.7)*1.15)-r); b=over(b,INK,aa(.62-d)*(y<ey+r*.2)); continue
            b=over(b,INK,aa(ell(cx,ey,r+.9,r+.9))); b=over(b,(126,46,38),aa(ell(cx,ey,r,r))); b=over(b,(58,18,18),aa(ell(cx+.4*lx,ey+.5+.4*ly,r*.68,r*.68))); b=over(b,(255,236,222),aa(ell(cx-r*.32,ey-r*.38,r*.33,r*.3)))
            k={'glad':.1,'polite':.05,'busy':-.3}.get(mood)
            if k is not None: q=aa(ell(cx,ey,r+.3,r+.3))*aa(ey+r*k-y); b=over(b,FUR,q); b=over(b,INK,aa(ell(cx,ey,r+.3,r+.3))*aa(.4-np.abs(y-ey-r*k)))
    for m in(-1,1):
        cx,ey,rx,ry=40+m*14.2,33.2,8.1*wide,8.6*wide
        if mood=='true': # (shut, and smiling themselves)
            q=(x-cx)/rx; d=np.abs(y-(ey+1.6-5.4*(1-q*q)))/np.sqrt(1+(10.8*q/rx)**2); b=over(b,INK,aa(1.15*np.sqrt(np.clip(1-q*q*.8,0,1))-d)*(np.abs(q)<1))
            for t in(.62,.86,1.05): # (her lashes)
                p0=np.array([cx+m*rx*t*.92,ey+1.6-5.4*(1-min(1,(t*.92)**2))]); p1=p0+np.array([m*2.7,-1.5+t]); v=p1-p0; s=np.clip(((x-p0[0])*v[0]+(y-p0[1])*v[1])/(v@v),0,1); b=over(b,INK,aa(.55*(1-s*.6)-np.hypot(x-p0[0]-s*v[0],y-p0[1]-s*v[1])))
            continue
        eye=ell(cx,ey,rx,ry); b=over(b,INK,aa(eye+1.15)); g=np.clip((y-ey+ry)/(2*ry),0,1)[...,None]; w=aa(eye)
        col=np.array((214,190,170),np.float32)*(1-g)+np.array((255,246,232),np.float32)*g; b=np.dstack([col*w[...,None],w*255])+b*(1-w[...,None])
        px,py=cx+lx*rx*.4-m*.7,ey+ly*ry*.34; pr=(4.1 if mood=='brave' else 5.4 if glad else 4.9)
        iris=ell(px,py,pr,pr*1.06); b=over(b,INK,aa(iris+.55)*w); g2=np.clip((y-py)/pr*.5+.5,0,1)[...,None]; ic=np.array((62,30,24),np.float32)*(1-g2)+np.array((176,100,56),np.float32)*g2; wi=(aa(iris)*w)[...,None]; b=np.dstack([ic*wi,wi*255])+b*(1-wi)
        b=over(b,(20,10,12),aa(ell(px,py-.2,pr*.58,pr*.62))*w); b=over(b,(255,255,250),aa(ell(px-pr*.34,py-pr*.42,pr*.34,pr*.32))*w); b=over(b,(255,240,220),aa(ell(px+pr*.36,py+pr*.42,pr*.15,pr*.15))*w*.85)
        # her lid: glad and busy half down, polite slanting away from the middle
        L={'glad':(-.12,0,.16),'busy':(-.42,-.05,.1),'polite':(-.3,.34,.05),'calm':(-.72,0,.12),'brave':(-1.05,.3,0),'oh':(-1.3,0,0)}[mood]
        q=(x-cx)/rx*m; lid=ey+ry*(L[0]+L[1]*q+L[2]*(q*q-.5)); s=aa(eye+.5)*aa(lid-y); sh=np.clip((y-ey+ry)/ry,0,1)[...,None]; lc=np.array((70,48,46),np.float32)*(1-sh)+np.array((128,94,82),np.float32)*sh; b=np.dstack([lc*s[...,None],s*255])+b*(1-s[...,None]); b=over(b,INK,aa(eye+.8)*aa(.62-np.abs(y-lid)))
        for t in(.7,1.0): # (two lashes at the outer corner)
            p0=np.array([cx+m*rx*t*.97,min(ey,ey+ry*(L[0]+L[1]*t+L[2]*(t*t-.5)))+.3*(t>.9)*ry]); p1=p0+np.array([m*3.0,-1.9+t*.6]); v=p1-p0; s=np.clip(((x-p0[0])*v[0]+(y-p0[1])*v[1])/(v@v),0,1); b=over(b,INK,aa(.7*(1-s*.65)-np.hypot(x-p0[0]-s*v[0],y-p0[1]-s*v[1])))
        if mood in('brave','polite'): # (her brow goes up in the middle)
            q=(x-cx)/rx*m; br=ey-ry*1.13+1.9*q; b=over(b,(44,28,28),aa(.95*np.clip(1.1-q*q,0,1)-np.abs(y-br))*(np.abs(q)<1.05)*inn)
    X=x-40; Y=y-49.2
    line=lambda f,w,half:aa(w*np.sqrt(np.clip(1.06-(X/half)**2,0,1))-np.abs(Y-f))*(np.abs(X)<half*1.03)
    if mood=='glad': b=over(b,INK,line(3.2-4.4*(X/11)**2,.95,11)); b=over(b,INK,aa(.75-np.abs(np.hypot(np.abs(X)-11.6,Y+1.6)-1.5))*(np.abs(X)>10.6))
    elif mood=='calm': b=over(b,INK,line(2.2-2.7*(X/8)**2,.85,8))
    elif mood=='busy': b=over(b,INK,line(1.7-1.7*((X-lx*1.5)/4.6)**2,.85,4.9))
    elif mood=='brave': b=over(b,INK,line(1.2+.55*np.sin(X*1.15),.85,7.4))
    elif mood=='polite': b=over(b,INK,line(1.4+.5*(X/5.6)**2,.85,5.6))
    elif mood=='oh': b=over(b,INK,aa(ell(40,50.6,3.1,3.7))); b=over(b,(122,40,44),aa(ell(40,52,2,1.9)))
    else: # (the true one: open, her tongue in it)
        up,dn=-1.6+.4*(X/11)**2-1.6*(X/11)**2,5.6-7.4*(X/11)**2; q=aa(np.minimum(Y-up,dn-Y)+.9)*(np.abs(X)<11.6); b=over(b,INK,q); q=aa(np.minimum(Y-up,dn-Y))*(np.abs(X)<11); b=over(b,(112,30,38),q); b=over(b,(226,112,108),q*aa(ell(40,54.6,5.4,3.4))); b=over(b,(255,248,236),q*aa(up+1.5-Y)*(np.abs(X)<7.5))
        b=over(b,INK,aa(.75-np.abs(np.hypot(np.abs(X)-12,Y+2.2)-1.6))*(np.abs(X)>11.2))
    return b
def dome():
    """her back, seen from the front: one half and its mirror"""
    a=cut('stand'); a[...,3]*=poly(a.shape,[(30,46),(28,24),(42,6),(64,-2),(88,-2),(88,60),(60,60)])/255.; h=a[:50,30:80]; h[36:,:,:3]=h[35:36,:,:3]*.9; h[36:,8:,3]=255; h=np.concatenate([h,h[:,::-1]],1); b=big(light(h,1.22)); y,x=np.mgrid[0:b.shape[0],0:b.shape[1]].astype(np.float32)/U; e=(1-np.hypot((x-50)/45,(y-25)/27))*27; b=b*np.where(y<24,1,np.clip(e*U*.5+.5,0,1))[...,None]; b[...,:3]*=(1-.3*np.clip((y-24)/14,0,1))[...,None]; return edge(b,trim=.8,ink=1,soft=2)
def tidy(b): # (threads of the old cut, thinner than a hair of hers)
    m=nd.binary_opening(np.pad(b[...,3]>127,30),np.hypot(*np.mgrid[-9:10,-9:10])<=9)[30:-30,30:-30]; return b*np.clip(cv2.GaussianBlur(nd.binary_dilation(m,iterations=3).astype(np.float32),(0,0),1.5),0,1)[...,None]
ABD=coat(tidy(dome()),lambda x,y:((x-50)*1.1,(y-44)),long=6.6,wide=.5,seed=5,blur=2.0)
LEG_A=coat(piece('stand',[(66,38),(66,50),(43,63),(35,74),(30,92),(24,101),(12,109),(-2,108),(-2,98),(13,91),(17,70),(27,55),(45,43)]),along([(66,44),(43,56),(30,70),(22,92),(10,103),(-4,105)]),long=4.8,wide=.46,seed=7,blur=1.2)
LEG_B=coat(piece('stand',[(100,36),(97,47),(85,61),(77,73),(75,99),(67,114),(56,121),(48,117),(57,96),(57,76),(63,61),(73,44),(86,34)]),along([(94,38),(78,55),(66,72),(65,98),(53,120)]),long=4.8,wide=.46,seed=8,blur=1.2)
LEG_C=coat(piece('wave',[(100,66),(106,60),(118,61),(123,72),(124,100),(125,122),(128,142),(124,152),(113,152),(108,140),(108,122),(104,98)]),along([(110,60),(113,98),(118,150)]),long=4.8,wide=.46,seed=9,blur=1.2)
ARM=coat(piece('wave',[(172,65),(166,64),(164,58),(168,47),(184,33),(183,8),(188,3),(206,-2),(220,2),(220,24),(208,31),(196,42),(182,55)]),along([(168,64),(176,46),(194,28),(204,0)]),long=4.4,wide=.46,seed=10,blur=1.2)
class Page:
    """a picture, Z dots a unit"""
    def __init__(s,w,h,Z=3,back=None): s.Z,s.w,s.h=Z,w,h; s.a=np.zeros((h*Z,w*Z,4),np.float32) if back is None else back
    def lay(s,b,at,to,k=1,turn=0,flip=False,wide=1,u=U,dim=1):
        c,q=np.cos(np.radians(turn)),np.sin(np.radians(turn)); f=-wide if flip else wide; t=k*s.Z/u; A=np.array([[f*c,-q],[f*q,c]])*t; p=np.array(at,float)*u; M=np.c_[A,np.array(to,float)*s.Z-A@p]
        o=cv2.warpAffine(b,M,(s.a.shape[1],s.a.shape[0]),flags=cv2.INTER_AREA if t<1 else cv2.INTER_CUBIC); 
        if t<.7: # (small: softened first, so nothing glitters)
            o=cv2.warpAffine(cv2.GaussianBlur(b,(0,0),.42/t),M,(s.a.shape[1],s.a.shape[0]),flags=cv2.INTER_LINEAR)
        o=np.clip(o,0,255); o[...,:3]*=dim; s.a=o+s.a*(1-o[...,3:]/255)
    def out(s,k=1): o=s.a.copy(); o[...,:3]/=np.maximum(o[...,3:]/255,1e-3); im=Image.fromarray(np.clip(o,0,255).round().astype(np.uint8),'RGBA'); return im if k==1 else im.resize((int(s.w*k),int(s.h*k)),Image.LANCZOS)
K=1.72 # units a source px, her head
def queen(p,x,y,mood,look=(0,0),droop=0,behind=None):
    """(x, y): the middle of her face, as teaHarness.ts hostess()"""
    for m in(-1,1):
        f=m>0; p.lay(LEG_A,(62,45),(x+m*40,y-44),1.5,m*(-16-droop),f,dim=.62)
    for m in(-1,1):
        f=m>0; p.lay(LEG_A,(62,45),(x+m*46,y-24),1.55,(-14-droop)*(-m) if 0 else m*(14-droop),f); p.lay(LEG_B,(91,42),(x+m*38,y-6),1.42,m*(20-droop),f)
    p.lay(ABD,(50,24),(x,y-46),1.75,0)
    if behind: behind()
    p.lay(face(mood,look),(40,38),(x,y),K)
MOODS=['calm','busy','glad','brave','polite','oh','true']
if __name__=='__main__':
    p=Page(1290,560,2); 
    for i,m in enumerate(MOODS): queen(p,170+320*(i%4),150+270*(i//4),m,{'busy':(.9,.2),'polite':(-.5,.9),'brave':(-.7,.9)}.get(m,(0,.2)))
    o=p.out(); W=Image.new('RGB',o.size,(150,136,176)); W.paste(o,(0,0),o); W.save(sys.argv[1])
