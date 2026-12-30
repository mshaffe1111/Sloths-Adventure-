"""the Queen beside Pokey in her own violet garden, at the game's true sizes (teaHarness.ts TEA, faceY): python3 scene.py <out folder>. Every picture is ours (props/w5-props, backdrops/w5arena-*, hero/hero-standard)"""
import sys,os; import numpy as np,cv2; from PIL import Image,ImageDraw; from queen import *
A=R+'src/assets/'; load=lambda p:np.asarray(Image.open(A+p).convert('RGBA')).astype(np.float32)
pr=load('props/w5-props.webp'); hs=load('hero/hero-standard.webp'); TB=load('backdrops/w5arena-table.webp'); WB=load('backdrops/w5arena-webs.webp')
def pm(a): a=a.copy(); a[...,:3]*=a[...,3:]/255; return a
P=lambda x,y,w,h:pm(pr[y:y+h,x:x+w])
CUP,POT,CLOTH,ARMCHAIR,DOILY=P(1700,1550,122,82),P(1648,1411,178,135),P(1076,1551,617,114),P(0,484,218,236),P(1620,308,270,274)
F=900; TOPS=(F-48,F-132,F-216); L,RR,CX=70,514,292; X0,X1=30,554
STD=89/205.; HERO={'idle':(674,478,127,209,57,205),'run':(1339,1119,166,196,131,192),'duck':(0,1522,127,160,63,156)}
def soft(q): return cv2.GaussianBlur(q,(0,0),9)
GR=pm(pr[60:330,268:432]); GR=cv2.GaussianBlur(np.rot90(GR).copy(),(0,0),sigmaX=9,sigmaY=1.1) # her tables' wood: World 5's own trunk, lying
def tall_chair():
    """the head of the table, off the painting of her garden (w5arena-table): its own chair, found by its own lines (GrabCut), its two hind legs as painted"""
    x0,y0=1500,262; a=TB[y0:868,x0:1840].copy(); im=np.clip(a[...,:3],0,255).astype(np.uint8)[...,::-1].copy(); H,W=im.shape[:2]; m=np.full((H,W),cv2.GC_BGD,np.uint8)
    may=[(150,60),(170,22),(208,14),(262,18),(298,56),(316,110),(316,300),(300,430),(318,606),(262,606),(250,500),(110,520),(70,590),(70,606),(16,606),(16,400),(60,370),(122,370),(130,200),(130,90)]
    sure=[(176,70),(214,50),(262,66),(284,120),(280,250),(268,400),(240,420),(60,420),(40,404),(130,386),(150,300),(150,130)]
    cv2.fillPoly(m,[np.int32(may)],cv2.GC_PR_FGD); cv2.fillPoly(m,[np.int32(sure)],cv2.GC_FGD); cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
    k=((m==1)|(m==3)).astype(np.uint8); k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); n,lb,st,_=cv2.connectedComponentsWithStats(k); k=(lb==1+int(np.argmax(st[1:,4]))).astype(np.uint8)*255; k=cv2.erode(k,np.ones((3,3),np.uint8)); a[...,3]=cv2.GaussianBlur(k,(0,0),1); yy,xx=np.where(k>0); a=a[yy.min():yy.max()+1,xx.min():xx.max()+1]
    # (ART-W6, 12-30: her tablecloth's lace, the table's foot and scraps of the garden go from it; one leg was painted whole, and it lends itself to the others, whose feet were lost in the mist)
    k=1/2.107; q=lambda *p: poly(a.shape,[(x*k,y*k) for x,y in p])/255.; own=q((20,862),(90,870),(84,905),(78,940),(82,1000),(78,1060),(60,1100),(-4,1100),(-4,1040),(40,1040),(40,985),(16,930),(10,890)); leg=a.copy(); leg[...,3]*=own
    for z in (q((225,560),(277,560),(262,690),(258,728),(225,728)),q((-6,915),(21,915),(21,975),(-6,975)),q((83,896),(205,920),(205,990),(81,990)),q((527,690),(550,690),(550,800),(524,815)),q((318,70),(338,98),(332,124),(318,112)),q((232,917),(275,921),(520,868),(560,860),(560,1110),(232,1110))): a[...,3]*=1-z
    a=np.pad(a,((0,24),(0,0),(0,0))); leg=pm(np.pad(leg,((0,24),(0,0),(0,0)))); a=pm(a); top=np.array((52,866))*k; o=np.zeros_like(a)
    for (x,y),wide,tall,dim in (((332,890),-.72,.80,.62),((482,846),-1.0,.97,.9),((272,906),.95,1.04,1.0)): # (the far one, the right one, the near corner)
        M=np.float32([[wide,0,x*k-wide*top[0]],[0,tall,y*k-tall*top[1]]]); l=np.clip(cv2.warpAffine(leg,M,(a.shape[1],a.shape[0]),flags=cv2.INTER_CUBIC),0,255); l[...,:3]*=dim; o=l+o*(1-l[...,3:]/255)
    return np.clip(a+o*(1-a[...,3:]/255),0,255).astype(np.float32)
class Scene(Page):
    def __init__(s,x0,y0,w,h,Z): super().__init__(int(w),int(h),Z); s.x0,s.y0=x0,y0
    def lay(s,b,at,to,*a,**k): super().lay(b,at,(to[0]-s.x0,to[1]-s.y0),*a,**k)
    def put(s,b,to,w,**k): h_,w_=b.shape[:2]; s.lay(b,(w_/2,h_),to,w/w_,u=1,**k) # by its foot's middle, so wide
    def pokey(s,x,y,n='idle',face=1): fx,fy,fw,fh,ax,ay=HERO[n]; s.shade(x,y,24,5,.4); s.lay(pm(hs[fy:fy+fh,fx:fx+fw]),(ax,ay),(x,y),STD,u=1,flip=face<0)
    def grid(s): y,x=np.mgrid[0:s.a.shape[0],0:s.a.shape[1]].astype(np.float32); return x/s.Z+s.x0,y/s.Z+s.y0
    def col(s,rgb,m): m=np.clip(m,0,1)[...,None].astype(np.float32); s.a=np.dstack([np.array(rgb,np.float32)*m,m*255])+s.a*(1-m)
    def shade(s,x,y,rx,ry,k): X,Y=s.grid(); s.col((38,22,58),np.clip(1.25-np.hypot((X-x)/rx,(Y-y)/ry),0,1)*k*1.3)
    def box(s,x0,y0,x1,y1,tex=None,rgb=(120,78,52),ink=2.2,r=3,line=True,hi=.22):
        X,Y=s.grid(); d=np.minimum(np.minimum(X-x0,x1-X),np.minimum(Y-y0,y1-Y)); q=np.maximum(0,r-np.minimum(X-x0,x1-X)); q2=np.maximum(0,r-np.minimum(Y-y0,y1-Y)); d=np.where((q>0)&(q2>0),r-np.hypot(q,q2),d); aa=lambda v:np.clip(v*s.Z+.5,0,1)
        if line: s.col((38,22,24),aa(d+ink))
        c=np.array(rgb,np.float32)
        if tex is not None:
            t=cv2.remap(tex,np.abs(((X-x0)*.9+40)%(2*tex.shape[1]-4)-tex.shape[1]+2).astype(np.float32),((Y-y0)*1.9%tex.shape[0]).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)[...,:3]; g=t.mean(-1,keepdims=True)/128; c=c*(.55+.5*g)
        else: c=np.broadcast_to(c,s.a.shape[:2]+(3,))
        v=np.clip((Y-y0)/max(1,y1-y0),0,1)[...,None]; c=np.clip(c*(1+hi-1.7*hi*v),0,255); m=aa(d)[...,None]; s.a=np.dstack([c*m,m*255])+s.a*(1-m)
def room(s,wide=None):
    """her garden: the great web over all of it, arches and curtains far off in the mist; and the floor comes forward to us, with a carpet"""
    X,Y=s.grid(); k=1.0 if wide is None else 1.2 if not wide else .8; hx=1000; top=(F-196)-(470*k) # (the picture's far edge of the floor stands at F-196)
    b=WB.copy(); mx=((X-CX)/k+hx).astype(np.float32); my=((Y-top)/k).astype(np.float32)
    # (her long table and its chairs, painted there, go into the mist: the floor and the far trees come over them)
    fl=b[700:868,150:600].copy()
    hz=np.array((176,150,222),np.float32); yy,xx=np.mgrid[0:868,0:2048].astype(np.float32); m=poly(b.shape,[(560,440),(1400,440),(1440,300),(1790,300),(1830,868),(520,868)],1,38)[...,None]/255.
    far=cv2.GaussianBlur(b[...,:3],(0,0),46); mist=far*.16+hz*.84*(1.08-.22*np.clip((yy-430)/430,0,1))[...,None]; b[...,:3]=b[...,:3]*(1-m*.96)+mist*m*.96
    img=cv2.remap(b,mx,np.clip(my,0,867),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT_101)
    up=np.clip((top+30-Y)/60,0,1)[...,None]; dusk=np.array((44,38,78),np.float32); img[...,:3]=img[...,:3]*(1-up)+dusk*up
    s.a=np.dstack([img[...,:3],np.full(X.shape,255,np.float32)])
    # (the floor, stone by stone, wider as it comes nearer)
    hor=F-150; z=np.clip((Y-hor)/90,.02,None); gx=((X-CX)/(z+.6)/52); gy=5.4/(z+.6); row=np.floor(gy*2.2); u=gx+.5*(row%2); fu,fv=u-np.floor(u),gy*2.2-row;  j=np.sin(np.floor(u)*12.9+row*78.2)*43758.5; j=j-np.floor(j)
    e=np.minimum(np.minimum(fu,1-fu)*2.2,np.minimum(fv,1-fv)*2); base=np.array((138,118,172),np.float32)*(.84+.2*j)[...,None]*(1.06-.3*np.clip((Y-F)/420,0,1))[...,None]; base=base*(1-.45*np.clip(1-e/.09,0,1))[...,None]*(1+.1*np.clip(1-np.abs(e-.16)/.06,0,1))[...,None]
    m=np.clip((Y-(hor+18))/70,0,1)[...,None]; s.a[...,:3]=s.a[...,:3]*(1-m)+base*m
    # a carpet, seen lying: her own lace pattern on plum
    cy,rx,ry=(F+176,292,96) if wide is None else (F+(150 if not wide else 34),(250 if not wide else 330),(74 if not wide else 26)); d=np.hypot((X-CX)/rx,(Y-cy)/ry); aa=lambda v:np.clip(v*60+.5,0,1)
    s.col((52,24,58),aa(1.03-d)); s.col((122,52,104),aa(1-d)); s.col((214,170,206),aa(.018-np.abs(d-.9))); s.col((150,72,124),aa(.8-d))
    w=np.array(DOILY); M=np.float32([[2*rx*.74*s.Z/270,0,(CX-s.x0-rx*.74)*s.Z],[0,2*ry*.74*s.Z/274,(cy-s.y0-ry*.74)*s.Z]]); o=cv2.warpAffine(w,M,(s.a.shape[1],s.a.shape[0]),flags=cv2.INTER_LINEAR)*.5; s.a=o+s.a*(1-o[...,3:]/255)
    # (light where they play: she is dark, and has to stand out)
    s.col((236,206,246),np.clip(1-np.hypot((X-CX)/330,(Y-(F-250))/230),0,1)**1.3*.42)
def table(s,y):
    for x in (L+30,RR-40): s.box(x,y+14,x+11,y+(48 if y==TOPS[0] else 84),GR,(104,64,48),hi=.1)
    s.box(L,y,RR,y+13,GR,(176,112,72),r=5)
    for x in (L+44,RR-44): s.lay(CLOTH,(308,4),(x,y-1),.3,u=1,wide=.52)
def arm(s,x,y,her):
    """her arm to the pot over the end of a table: behind her head, and her hand behind the pot"""
    side=1 if x>her[0] else -1; hand=np.array((x+side*20,y-70.)); up=np.array((her[0]+side*40,her[1]-14.)); el=np.array(((up[0]*.42+hand[0]*.58)+side*16,min(up[1],hand[1])-34)); v=hand-el; t=np.degrees(np.arctan2(v[1],v[0])); f=v[0]<0; base=np.degrees(np.arctan2(-46,34)); s.lay(ARM,(166,62),el,np.hypot(*v)/62,(t-base) if not f else (t-(180-base)),flip=f); limb(s,up,el)
def pot(s,x,y,side): s.lay(POT,(89,70),(x,y-64),50/178,-26*side,flip=side>0,u=1)
def straight(pts,w=15):
    """a piece of leg A, straightened along a line, so that an arm can be laid from anywhere to anywhere"""
    (x0,y0),(x1,y1)=pts; l=np.hypot(x1-x0,y1-y0); n=int(l*U); h=int(w*U); t=np.linspace(0,1,n); v=np.linspace(-w/2,w/2,h); nx,ny=-(y1-y0)/l,(x1-x0)/l; T,V=np.meshgrid(t,v); return cv2.remap(LEG_A,((x0+(x1-x0)*T+nx*V)*U).astype(np.float32),((y0+(y1-y0)*T+ny*V)*U).astype(np.float32),cv2.INTER_LINEAR)
UP=straight(((64,44),(27,63)))
def caps(b):
    """round at both ends, like a knee"""
    h,w=b.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32); r_=h*.42; q=np.clip(x,r_*.9,w-r_*.9); return edge(b*np.clip(r_-np.hypot(x-q,(y-h/2))+.5,0,1)[...,None],trim=.2,ink=1,soft=2)
UP=caps(UP)
def limb(s,a,b,dim=1): v=np.array(b)-a; l=np.hypot(*v); s.lay(UP,(1,7.5),a,1.9,np.degrees(np.arctan2(v[1],v[0])),wide=l/(37*1.9),dim=dim)
def steam(s,x,y):
    X,Y=s.grid()
    for d in(-6,5): s.col((255,250,255),np.clip(1.6-np.abs(X-(x+d+4*np.sin((Y-y)*.3+d))),0,1)*np.clip((y-Y)/6,0,1)*np.clip((Y-y+26)/12,0,1)*.75)
def drops(s,x0,y0,x1,y1):
    X,Y=s.grid(); t=np.clip((Y-y0)/(y1-y0),0,1); cx=x0+(x1-x0)*(1-(1-t)**2); d=np.abs(X-cx); m=np.clip(2.4-d,0,1)*(Y>y0)*(Y<y1); s.col((92,44,28),np.clip(3.4-d,0,1)*(Y>y0)*(Y<y1)); s.col((206,122,62),m)
def cup(s,x,y,w=46,flip=False): s.put(CUP,(x,y+2),w,flip=flip)
def shelf(s,x0,x1,y,xs,w): s.box(x0,y,x1,y+8,GR,(140,92,70),r=3); [cup(s,x,y,w) for x in xs]
def thread(s,x,y): X,Y=s.grid(); s.col((250,246,255),np.clip(1.5-np.abs(X-x),0,1)*(Y<y)*.9)
def basket(s,x,y):
    """her sewing basket: two balls of her silk"""
    X,Y=s.grid(); aa=lambda v:np.clip(v*s.Z+.5,0,1)
    for dx,dy,r,c in((-15,-32,14,(238,232,246)),(12,-34,16,(196,150,214))):
        d=r-np.hypot(X-x-dx,Y-y-dy); s.col((44,26,48),aa(d+1.8)); s.col(c,aa(d)); s.col((120,96,150),aa(d)*(np.abs(np.sin((X-x-dx)*.55+(Y-y-dy)*.35))<.2)*.55); s.col((255,255,255),aa(d)*np.clip(1-np.hypot(X-x-dx+r*.35,Y-y-dy+r*.4)/(r*.5),0,1)*.6)
    u=(Y-(y-30))/30; hw=34-7*np.clip(u,0,1); d=np.minimum(hw-np.abs(X-x),np.minimum(Y-(y-30),y-Y)); s.col((44,26,30),aa(d+2)); c=np.array((186,128,78),np.float32)*(.86+.2*(((np.floor((X-x)/6)+np.floor((Y-y)/6))%2)))[...,None]; m=aa(d)[...,None]; s.a=np.dstack([c*m,m*255])+s.a*(1-m); d=np.minimum(37-np.abs(X-x),3.4-np.abs(Y-(y-30))); s.col((44,26,30),aa(d+1.8)); s.col((214,158,100),aa(d))
def view(kind,wide,W,H,Z):
    if wide: vw=1111; vh=vw*H/W; s=Scene(CX-vw/2,F+26-350/390*vh,vw,vh,Z)
    else: vw=544; vh=vw*H/W; s=Scene(CX-vw/2,F+40-.66*vh,vw,vh,Z)
    room(s,wide); fy=TOPS[2]-(46 if wide else 68)
    if kind!='end':
        if wide: shelf(s,X0+6,X0+122,TOPS[2]-78,[X0+20,X0+49],28); shelf(s,X1-108,X1-16,TOPS[2]-78,[],28)
        else: shelf(s,CX-116,CX+116,TOPS[2]-286,[CX-80,CX-40],36)
    if kind=='pours':
        her=(CX+14,fy+4); thread(s,her[0],her[1]-70); arm_at=(RR-14,TOPS[1]); queen(s,her[0],her[1],'busy',(.95,.75),behind=lambda:arm(s,*arm_at,her))
        for y in TOPS: table(s,y)
        pot(s,arm_at[0]+6,arm_at[1],1); cup(s,arm_at[0]-26,arm_at[1]); drops(s,arm_at[0]-19,arm_at[1]-54,arm_at[0]-28,arm_at[1]-24); cup(s,L+150,TOPS[2]); steam(s,L+150,TOPS[2]-30); s.pokey(L+62,TOPS[1],'run',-1)
    elif kind=='glad':
        her=(CX,fy); thread(s,her[0],her[1]-70); queen(s,*her,'glad',(.55,.5))
        for y in TOPS: table(s,y)
        s.put(ARMCHAIR,(RR-52,TOPS[1]+2),88); s.pokey(RR-52,TOPS[1]-22,'duck',-1)
    else:
        her=(CX,F-176); thread(s,her[0],her[1]-70)
        if wide: shelf(s,X0+6,X0+122,TOPS[2]-78,[X0+20+29*i for i in range(4)],28); shelf(s,X1-108,X1-16,TOPS[2]-78,[X1-91+29*i for i in range(3)],28)
        else: shelf(s,CX-140,CX+140,TOPS[2]-286,[CX+(i-3)*38 for i in range(7)],36)
        queen(s,*her,'true',(0,0)); tc=tall_chair(); s.shade(CX+150,F,44,7,.4); s.put(tc,(CX+150,F+2),86); s.shade(CX,F,60,8,.4)
        t=P(152,1142,204,184); q=P(176,936,226,202); s.box(CX-5,F-44,CX+5,F-4,GR,(120,72,50)); s.box(CX-24,F-7,CX+24,F,GR,(120,72,50)); s.box(CX-62,F-50,CX+62,F-40,GR,(176,112,72),r=5); c=CLOTH; s.lay(c,(308,4),(CX,F-51),126/617,u=1)
        s.put(POT,(CX,F-51),46); cup(s,CX+38,F-51,34); steam(s,CX+38,F-76)
        wx=CX-132; s.shade(wx,F,40,6,.4)
        for x in(wx-26,wx+20): s.box(x,F-(84 if x<wx else 30),x+7,F,GR,(150,98,62),hi=.1)
        for k in(-80,-64,-48): s.box(wx-22,F+k,wx-17+4,F+k+8,GR,(170,112,72))
        s.box(wx-30,F-32,wx+30,F-25,GR,(190,128,82),r=2); s.pokey(wx+2,F-30,'duck',1); cup(s,wx+28,F-52,30)
    if not wide: basket(s,CX-190,F+118); s.put(P(1900,1037,110,194),(CX+206,F+214),84)
    return s.out()
if __name__=='__main__':
    out=sys.argv[1]; os.makedirs(out,exist_ok=True); from concurrent.futures import ProcessPoolExecutor as E
    jobs=[(k,w,844 if w else 390,390 if w else 844,2 if w else 2) for k in('pours','glad','end') for w in(False,True)]
    with E(3) as e:
        for (k,w,*_),im in zip(jobs,e.map(view,*zip(*jobs))): im=im.resize((844*2,390*2) if w else (390*2,844*2),Image.LANCZOS).convert('RGB'); im.save(f"{out}/{k}-{'side' if w else 'up'}.png")
    S=Image.new('RGB',(2100,1500),(24,20,34)); 
    for i,k in enumerate(('pours','glad','end')): S.paste(Image.open(f'{out}/{k}-up.png').resize((416,900),Image.LANCZOS),(i*424,0)); S.paste(Image.open(f'{out}/{k}-side.png').resize((820,379),Image.LANCZOS),(1276,i*386) if 1 else 0)
    S.crop((0,0,2100,1160)).save(f'{out}/sheet.png')
