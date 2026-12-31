"""the cat beside Pokey in World 3's own dark: python3 scene.py <out.png>. The hall is the Prowler's lair and the cave's near wall, the mushrooms are World 3's caps (kits/w3caps.webp), all ours"""
import sys,math; from cat import *
A_=R+'src/assets/'; load=lambda f:Image.open(A_+f).convert('RGBA')
hs=load('hero/hero-standard.webp')
def pok(box,h=79,flip=False):
    f=1918/900; q=hs.crop(tuple(int(v*f) for v in box)); a=np.asarray(q).copy(); lb,n=nd.label(a[...,3]>30); k=np.bincount(lb.ravel())[1:].argmax()+1; a[...,3]=np.where(lb==k,a[...,3],0); q=Image.fromarray(a); q=q.crop(q.getbbox()); q=q.resize((round(q.width*h*2/q.height),h*2),Image.LANCZOS); return q.transpose(0) if flip else q
IDLE=(326,224,392,324); RUN=(560,524,632,617)
CAPS=load('kits/w3caps.webp')
# the cap cut inside its ink: the thick rim of light the sheet has round it goes, a soft light behind it comes instead
CAP=[(747,58),(752,42),(766,31),(800,27),(900,26),(1050,24),(1180,22),(1208,27),(1224,40),(1227,56),(1222,70),(1200,82),(1160,97),(1100,112),(1045,122),(1034,128),(1031,134),(951,134),(947,127),(936,121),(880,112),(820,98),(772,82),(752,72)]
def ink(im,pts,w,shut=False):
    q=8; c=np.zeros((im.shape[0]*2,im.shape[1]*2),np.uint8); cv2.polylines(c,[np.int32(np.array(pts,float)*2*q)],shut,255,max(1,round(w*2)),cv2.LINE_AA,3); m=cv2.resize(c,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_AREA)[...,None]/255.; im[...,:3]=im[...,:3]*(1-m)+np.array(INK)*m; im[...,3:]=np.maximum(im[...,3:],m*255)
def over(a,b): m=b[...,3:]/255.; a[...,:3]=np.where(a[...,3:]+b[...,3:]>0,b[...,:3]*m+a[...,:3]*(1-m),0); a[...,3:]=np.maximum(a[...,3:],b[...,3:])
def shroom(w,h,lit,only=None):
    """a mushroom w units wide, h high, 2 dots a unit: World 3's painted cap with its gills, on its painted stalk with a torn ring, a swollen foot and moss; asleep the same in blue gray"""
    Z=4; W,H=round((w+16)*Z),round((h+6)*Z); im=np.zeros((H,W,4),np.float32); k=w*Z/480; cx=W/2; top=4*Z
    M=np.array([[k,0,cx-987*k],[0,k*1.42,top-23*k*1.42]],np.float32); src=np.asarray(CAPS.crop((0,0,1300,200))).astype(np.float32); cp=np.float32(cv2.warpAffine(src,M,(W,H),flags=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)); pts=curve(CAP,6); pts=np.c_[pts,np.ones(len(pts))]@M.T; cp[...,3]=poly(im.shape,pts); cp[...,:3]*=(1.12-.5*np.clip((np.arange(H)-top-48*k*1.42)/(30*k*1.42),0,1))[:,None,None]
    # stalk: its side lines swell to the foot; the paint is the sheet's own long grain
    y0=top+95*k*1.42; y1=H-2*Z; sw=min(w*.085,13)*Z; t=np.linspace(0,1,40); wd=sw*(1-.12*np.sin(t*np.pi)+.55*np.clip((t-.72)/.28,0,1)**2); ys=y0+(y1-y0)*t; bend=np.sin(t*np.pi)*sw*.22; L=np.c_[cx-wd+bend,ys]; Rr=np.c_[cx+wd+bend,ys]
    st=cv2.resize(np.asarray(CAPS.crop((872,212,944,690)).convert('RGB')).astype(np.float32),(W,max(8,round(y1-y0)))); full=np.zeros_like(im); a0=round(y0); n=min(H-a0,st.shape[0]); xx=np.arange(W); prof=np.clip(1.25-.75*np.abs((xx-cx+sw*.35)/sw),.45,1.3)
    grain=cv2.resize(np.asarray(CAPS.crop((872,212,944,690)).convert('RGB')).astype(np.float32),(max(4,round(sw*2.6)),n)); gx=round(cx-sw*1.3); full[a0:a0+n,gx:gx+grain.shape[1],:3]=grain; full[...,:3]=full[...,:3]*.5+np.array([134,150,138])*.62; full[...,:3]*=prof[None,:,None]; tt=np.clip((np.arange(H)-y0)/(y1-y0),0,1); full[...,:3]*=(1.12-.55*tt**1.3)[:,None,None]
    full[...,3]=poly(im.shape,np.r_[L,Rr[::-1]]); over(im,full); ink(im,L,1.5*Z); ink(im,Rr,1.5*Z)
    rs=np.random.RandomState(int(w+h)) # (its fibres)
    for j in range(5):
        u=-.6+.3*j+rs.uniform(-.06,.06); a,b=rs.uniform(.18,.45),rs.uniform(.6,.95); ti=np.linspace(a,b,12); ink(im,np.c_[cx+np.interp(ti,t,wd)*u+np.interp(ti,t,bend),y0+(y1-y0)*ti],.55*Z)
    ry=y0+min((y1-y0)*.2,17*Z); rw=sw*1.75; rt=y0+min((y1-y0)*.09,8*Z); teeth=[]; m=7
    for j in range(m*2+1): u=-1+j/m; teeth.append((cx+rw*u,ry+(1-u*u)*3*Z+(2.6*Z if j%2 else -.8*Z)*(1 if 0<j<2*m else 0)))
    ring=[(cx-sw*.92,rt),*teeth,(cx+sw*.92,rt),(cx,rt+1.4*Z)]; rg=np.zeros_like(im); rg[...,:3]=np.array([150,178,164])*np.clip(1.2-.5*np.abs((xx-cx+sw*.4)/rw),.5,1.3)[None,:,None]; rg[...,3]=poly(im.shape,ring); over(im,rg); ink(im,ring,1.35*Z,True)
    for u in (-.55,-.15,.3,.62): ink(im,[(cx+sw*.85*u,rt+1.5*Z),(cx+rw*.86*u,ry+1*Z)],.5*Z)
    if only=='cap': im[:]=0
    if only!='stalk': over(im,cp); ink(im,pts,1.7*Z,True)
    im=cv2.resize(np.dstack([im[...,:3]*im[...,3:]/255,im[...,3]]),(W*2//Z,H*2//Z),interpolation=cv2.INTER_AREA); im[...,:3]/=np.maximum(im[...,3:]/255,1e-3)
    if not lit: l=im[...,:3]; g=l@np.array([.25,.45,.3]); g=np.where(g>150,150+(g-150)*.75,g); im[...,:3]=g[...,None]*np.array([.80,.72,1.08])*.86+np.array([12,9,20])
    return Image.fromarray(np.clip(im,0,255).astype(np.uint8))
def glow(c,x,y,r,rgb,k):
    w,h=c.size; yy,xx=np.mgrid[0:h,0:w]; d=np.clip(1-np.hypot(xx-x,yy-y)/r,0,1)**1.7*k; a=np.asarray(c).astype(np.float32).copy(); a[...,:3]=255-(255-a[...,:3])*(1-d[...,None]*np.array(rgb,np.float32)/255); return Image.fromarray(np.clip(a,0,255).astype(np.uint8))
def hall(w,h,ground,x0=0,dark=.55,lip=True):
    """w by h units, 2 dots a unit; the floor at `ground`. The lair's own floor line lies on ours, its own mushrooms are asleep (only what he may follow may glow), and under it World 3's rock with its moss"""
    l=load('lairs/prowler-lair.webp').convert('RGB'); F=.815; k=max(w*2/l.width,ground*2/(F*l.height)); l=l.resize((round(l.width*k),round(l.height*k)),1); y0=round(l.height*F)-ground*2; x0=min(round(x0*(l.width-w*2)),l.width-w*2)
    b=np.asarray(l.crop((x0,y0,x0+w*2,y0+h*2))).astype(np.float32); m=b.max(-1,keepdims=True); sat=(m-b.min(-1,keepdims=True))/np.maximum(m,1); q=np.clip((sat-.18)/.3,0,1)*np.clip((m-60)/60,0,1); g=b.mean(-1,keepdims=True); b=b*(1-q*.93)+(g*.46*np.array([.82,.95,1.15]))*q*.93; b=b*(1-dark)+np.array([24,30,62])*dark
    r=np.asarray(load('ground/w3.webp').convert('RGB').crop((0,0,2048,2000))).astype(np.float32); H=(h-ground)*2; r=np.tile(r,(1,3,1))[:H,300:300+w*2]; d=np.linspace(.62,.22,H)[:,None,None]; b[ground*2:]=(r*.75+r.mean(-1,keepdims=True)*.25)*d*np.array([.72,.86,1.12]); b[ground*2:ground*2+26]*=np.linspace(.55,1,26)[:,None,None]
    c=Image.fromarray(np.clip(b,0,255).astype(np.uint8)).convert('RGBA')
    if not lip: return c
    lip=load('ground/w3.webp').crop((0,2076,1530,2185)); a=np.asarray(lip).astype(np.float32).copy(); a[...,:3]*=.8; lip=Image.fromarray(a.astype(np.uint8))
    for x in range(-90,w*2,1530): c.alpha_composite(lip.crop((max(0,-x),0,1530,109)),(max(0,x),ground*2-26))
    return c
def put(c,q,x,y): c.alpha_composite(q,(round(x*2-q.width/2),round(y*2-q.height))) 
def bead(c,x,y):
    """the light: a warm heart in a green-gold glow, a little cross of light, sparks behind it"""
    X,Y=x*2,y*2; c=glow(c,X,Y,300,(150,205,80),.7); c=glow(c,X,Y,110,(255,214,110),.95); h,w=c.size[::-1]; a=np.asarray(c).astype(np.float32).copy(); yy,xx=np.mgrid[0:h,0:w]; dx,dy=xx-X,yy-Y
    ray=np.maximum(np.exp(-np.abs(dx)/1.7-np.abs(dy)/22),np.exp(-np.abs(dy)/1.7-np.abs(dx)/22)); d=np.hypot(dx,dy); r=np.clip(21-d+.5,0,1); core=np.clip(1-d/21,0,1)[...,None]
    for (sx,sy,sr) in ((-46,16,4.5),(-70,34,3.2),(-34,-30,3),(40,-38,3.4),(-96,44,2.4)): m=np.clip(sr-np.hypot(dx-sx,dy-sy)+.5,0,1)[...,None]; a[...,:3]=a[...,:3]*(1-m)+np.array([255,236,150])*m
    a[...,:3]=a[...,:3]*(1-ray[...,None])+np.array([255,246,200])*ray[...,None]; o=np.clip(23.5-d+.5,0,1)[...,None]; a[...,:3]=a[...,:3]*(1-o)+np.array([232,168,58])*o; col=np.array([255,206,92])*(1-core)+np.array([255,255,236])*core; k=np.clip(core*2.2,0,1); col=np.array([255,206,92])*(1-k)+np.array([255,253,226])*k; a[...,:3]=a[...,:3]*(1-r[...,None])+col*r[...,None]; return Image.fromarray(np.clip(a,0,255).astype(np.uint8))
def scene(w,h,ground,mush,who,poks,light,x0=0,dark=.55):
    c=hall(w,h,ground,x0,dark)
    for x,wd,hi,lit in mush:
        if lit: c=glow(c,x*2,(ground-hi+12)*2,430,(60,190,190),.4); c=glow(c,x*2,(ground-hi+12)*2,wd*1.35,(110,240,225),.45)
    for x,wd,hi,lit in mush: put(c,shroom(wd,hi,lit),x,ground)
    if light: c=bead(c,*light)
    p=Page(w,h); 
    for a,kw in who: cat(p,*a,**kw)
    m=p.out(2); c.alpha_composite(m)
    for (box,flip,x,y) in poks: q=pok(box,flip=flip); c.alpha_composite(q,(round(x*2-q.width/2),round(y*2-q.height+4)))
    return c
if __name__=='__main__':
    up=scene(620,1000,640,[(120,156,92,True),(470,156,190,False)],[(('bows',330,640,(1,-.7)),dict(turn=-6,wide=1,open=1,dy=-12,ears='keen'))],[(IDLE,False,60,640)],(455,434),x0=.2)
    side=scene(960,444,330,[(130,156,92,True),(520,156,190,True),(800,200,110,False)],[(('sits',370,330,(.2,.6)),dict(open=.86,turn=4,ears='one'))],[(RUN,False,130,330)],None,x0=0,dark=.4)
    side2=scene(960,444,330,[(130,156,92,False),(620,156,92,False)],[(('leaps',470,250,(.9,.9)),dict(wide=1,turn=-4,ears='keen'))],[(IDLE,False,190,330)],(730,320),x0=.5)
    # his eyes at a phone's size: 0.63 css px a unit
    e=Page(1840,250); L=[((1,.1),.88,.8,None,'up'),((-.2,-.9),1,.9,None,'keen'),((.9,.8),1,1,None,'flat'),((.4,.1),.5,.3,None,'one'),((.5,.3),.9,.8,0,'soft'),((0,0),0,0,None,'soft')]
    for i,(lk,o,wd,far,er) in reversed(list(enumerate(L))): cat(e,'sits',170+i*300,235,lk,o,wd,far=far,ears=er)
    st=e.out(1); W=Image.new('RGB',(1840,1000+250),(24,30,52)); W.paste(up.convert('RGB').resize((620,1000),1),(0,0)); W.paste(side.convert('RGB').resize((1210,560),1),(630,0))
    s2=side2.convert('RGB').resize((1210,560),1).crop((0,80,1210,510)); W.paste(s2,(630,570)); W.paste(st,(0,1000),st); W.save(sys.argv[1],quality=88)
    e.out(2.4).crop((100,0,2300,600)).convert('RGBA').save(sys.argv[2])
