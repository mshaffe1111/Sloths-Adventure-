"""two.py (ART-W6, 1-1): Pokey and Meeca for the front page, three proposals out of the story's own paint (storyCelData: hug.stand_close, hug.hug_a, pk.chair_wait) and the title's Pokey. Everything at 2 px for one of the sheet's."""
from comp import *
from scipy import ndimage as nd
import colorsys
T=S+'fp/two/'; K=2
def cur(*p):
    from scipy.interpolate import splprep,splev
    t,_=splprep(np.array(p,float).T,s=0,k=min(3,len(p)-1)); return np.array(splev(np.linspace(0,1,60),t)).T
def poly(sh,p,s=1.2): m=np.zeros(sh[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(p)*K*8).astype(np.int32)],255,cv2.LINE_AA,3); return blur(m.astype(np.float32)/255,s)
def stroke(sh,p,w,s=.5): m=np.zeros(sh[:2],np.uint8); cv2.polylines(m,[np.round(np.array(p)*K*8).astype(np.int32)],False,255,max(1,int(round(w*K))),cv2.LINE_AA,3); return blur(m.astype(np.float32)/255,s)
def mix(a,m,c): a[...,:3]=a[...,:3]*(1-m[...,None])+np.array(c,np.float32)*m[...,None]
def lum(c): return c@np.array([.30,.55,.15],np.float32)
def along(u,it):
    for _ in range(it):
        l=blur(cv2.cvtColor(u[...,:3].astype(np.float32),cv2.COLOR_RGB2GRAY),1.5); e=cv2.cornerEigenValsAndVecs(l,11,3); tx,ty=e[...,4],e[...,5]; h,w=l.shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); acc=u*1.
        for k in(-2.,-1.,1.,2.): acc+=cv2.remap(u,xx+tx*k,yy+ty*k,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        u=(acc/5).astype(np.float32)
    return u
def snap(u,it,s):
    k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))
    for _ in range(it): l=cv2.Laplacian(blur(u.mean(2),s),cv2.CV_32F)[...,None]; t=np.clip(np.abs(l)*700,0,1)*.6; u=(u*(1-t)+np.where(l<0,cv2.dilate(u,k),cv2.erode(u,k))*t).astype(np.float32)
    return u
def big(n): # the sheet's picture twice as big, its steps gone, its edges firm
    a=pm(load(T+n+'.png')); a=cv2.copyMakeBorder(a,20,20,20,20,cv2.BORDER_CONSTANT,value=(0,0,0,0)); u=cv2.resize(a,(a.shape[1]*K,a.shape[0]*K),interpolation=cv2.INTER_CUBIC).clip(0,1).astype(np.float32); u=snap(along(u,3),3,2.).clip(0,1); al=np.clip((u[...,3]-.5)*1.7+.5,0,1); c=u[...,:3]/np.maximum(u[...,3:],.05); i=nd.distance_transform_edt(al<.55,return_distances=False,return_indices=True); return np.dstack([c[i[0],i[1]].clip(0,1),al]).astype(np.float32)
def P(pts): return [(x+20,y+20) for x,y in pts]
def hsv(a): q=cv2.cvtColor(a[...,:3].astype(np.float32),cv2.COLOR_RGB2HSV); return q[...,0],q[...,1],q[...,2]
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def dye(a,m,to,ref,g=1.): l=lum(a[...,:3]); t=(np.clip(l/ref,0,1.7)**g)[...,None]*np.array(to,np.float32); mix(a,np.clip(m,0,1),0); a[...,:3]+=t*np.clip(m,0,1)[...,None]; a[...,:3]=a[...,:3].clip(0,1)
MFUR,MPINK,MGREEN=(.655,.515,.395),(.80,.40,.54),(.34,.62,.53)
PFUR=(.80,.535,.285)
def orange(a): h,s,v=hsv(a); return ss(8,14,h)*(1-ss(38,46,h))*ss(.34,.46,s)*ss(.10,.2,v)
def her(a,m): # the brown, the pink and the green she has in the game
    h,s,v=hsv(a); o=orange(a); pink=(ss(295,310,h)+(h<12)*ss(.25,.4,s)*0)*(1-ss(352,358,h))*ss(.22,.36,s); teal=ss(150,162,h)*(1-ss(195,205,h))*ss(.2,.35,s); dye(a,m*o,MFUR,.56); dye(a,m*pink*(1-o),MPINK,.60); dye(a,m*teal,MGREEN,.70)
def fur(a,mask,seed,n,down=(0,1),amt=.10,c=None): # short hairs, the way the fur lies: down and outward
    h,w=mask.shape; r=np.random.default_rng(seed); ys,xs=np.nonzero(mask>.6); 
    if not len(ys): return
    cx,cy=(xs.mean(),ys.mean()) if c is None else (c[0]*K,c[1]*K); D=np.zeros((h,w),np.float32); L=D.copy(); W=max(np.ptp(xs),1)
    for i in r.integers(0,len(ys),n):
        x,y=xs[i],ys[i]; dx=(x-cx)/W*1.5+r.normal(0,.16); dy=1.; q=r.uniform(9,20); m_=np.hypot(dx,dy); bend=r.normal(0,.12); p=np.array([(x,y),(x+dx/m_*q*.5+bend*q*.5,y+dy/m_*q*.5),(x+dx/m_*q,y+dy/m_*q)]); cv2.polylines(D if i%5<3 else L,[np.round(p*8).astype(np.int32)],False,float(r.uniform(.4,1)),1,cv2.LINE_AA,3)
    D,L=blur(D,.6)*mask,blur(L,.6)*mask; a[...,:3]=a[...,:3]*(1-(D*amt*1.5)[...,None]); a[...,:3]=a[...,:3]+(np.array([1,.93,.80])-a[...,:3])*(L*amt)[...,None]
def form(a,mask,r,k=.30): # the round of a limb or a head: from the left above
    d=cv2.distanceTransform((mask>.5).astype(np.uint8),cv2.DIST_L2,5)/K; z=np.sqrt(np.clip(1-(1-np.clip(d/r,0,1))**2,0,1))*r; z=blur(z.astype(np.float32),K*2.2); gx=cv2.Sobel(z,cv2.CV_32F,1,0,ksize=5)/128*K; gy=cv2.Sobel(z,cv2.CV_32F,0,1,ksize=5)/128*K; l=blur(-(gx*.66+gy*.60),K*1.5); m=blur(mask.astype(np.float32),1.)
    s=np.clip(-l,0,1)*k*m; a[...,:3]*=(1-s[...,None]*np.array([.85,1.,.95])); u=np.clip(l,0,1)*k*.55*m; a[...,:3]=a[...,:3]+(np.array([1.,.90,.68])-a[...,:3])*u[...,None]
def line(a,w=2.6,col=(.19,.10,.07)): d=cv2.distanceTransform((a[...,3]>.5).astype(np.uint8),cv2.DIST_L2,5)/K; mix(a,(1-ss(w-.6,w+.5,d)).astype(np.float32),col)
def lay(b,t): o=t[...,3:]+b[...,3:]*(1-t[...,3:]); return np.dstack([(t[...,:3]*t[...,3:]+b[...,:3]*b[...,3:]*(1-t[...,3:]))/np.maximum(o,1e-4),o]).astype(np.float32)
def part(a,m): r=a.copy(); r[...,3]*=m; return r
def move(a,size_,k=1.,deg=0.,about=(0,0),to=(0,0),flip=False):
    c,s=np.cos(np.radians(deg))*k,np.sin(np.radians(deg))*k; M=np.array([[c*(-1 if flip else 1),-s,0],[s*(-1 if flip else 1),c,0]],np.float64); ab=np.array(about,float)*K; M[:,2]=np.array(to,float)*K-M[:,:2]@ab; q=cv2.warpAffine(pm(a),M,size_,flags=cv2.INTER_CUBIC,borderValue=0).clip(0,1); q[...,:3]/=np.maximum(q[...,3:],1e-3); return q.clip(0,1).astype(np.float32)
def paws(a,m,f=.62): mix(a,np.clip(m,0,1)*orange(a),0) if False else None; o=orange(a)*np.clip(m,0,1); a[...,:3]*=(1-o[...,None]*(1-np.array([f*1.08,f*.98,f*.95],np.float32)))
def patch(a,pts,col,when=.92,s_=1.2): # where the sheet had lost its paint: this color, and whole
    sh=a.shape; m=poly(sh,P(pts),s_); g=np.clip((when-a[...,3])/.25,0,1)*m; h,s,v=hsv(a); bl=ss(178,192,h)*(1-ss(290,306,h))*ss(.03,.09,s)*ss(.35,.5,v)*m; mix(a,np.clip(np.maximum(blur(g.astype(np.float32),1.2)*1.3,bl),0,1),col); a[...,3]=np.maximum(a[...,3],m)
def soften(a): a[...,:3]=a[...,:3].clip(0,1)
def shoe(): w=big('pk.chair_wait'); return part(w,poly(w.shape,P([(122,333),(135,336),(147,327),(165,326),(182,344),(184,358),(168,368),(140,366),(119,353),(119,342)]),.8)), part(w,poly(w.shape,P([(171,318),(196,322),(200,316),(213,318),(229,340),(228,352),(208,358),(184,350),(172,340)]),.8))
def B():
    a=big('hug.stand_close'); sh=a.shape; M=poly(sh,P([(224,68),(224,100),(219,120),(206,130),(200,142),(206,158),(217,168),(212,200),(207,262),(206,320),(203,382),(338,384),(352,300),(345,230),(336,202),(320,200),(312,188),(311,158),(324,148),(332,120),(328,76),(290,44),(250,38),(226,58)]),1.); H=1-M
    dye(a,H*orange(a),PFUR,.60,.92); her(a,M); paws(a,H*(poly(sh,P([(50,330),(210,330),(215,385),(50,385)]),14)+poly(sh,P([(15,278),(62,272),(62,330),(15,330)]),5)+poly(sh,P([(312,150),(342,150),(342,205),(312,205)]),3)))
    # the crescent of her hidden eye beside his cheek: her brown patch
    mix(a,poly(sh,P([(223,100),(230,108),(229,118),(221,125),(215,123),(220,112)]),1.),(.40,.29,.22)); mix(a,stroke(sh,P(cur((223,96),(222,108),(216,122),(206,131))),2.6),(.19,.10,.07))
    # his wraps as the game has them, cream; her cuffs pink with a gray edge instead of wraps
    h,s,v=hsv(a); w=(s<.16)*ss(.55,.75,v); mix(a,poly(sh,P([(12,226),(66,232),(62,280),(18,296)]),1.)*w*.55,(.98,.86,.70))
    b=poly(sh,P([(307,249),(346,256),(344,300),(306,283)]),1.); q=b*ss(.35,.55,lum(a[...,:3])); mix(a,q,(.66,.40,.50)); [mix(a,stroke(sh,P(p),4.2)*b,(.47,.50,.46)) for p in (cur((306,253),(326,254),(346,260)),cur((304,281),(324,294),(344,299)))]; [mix(a,stroke(sh,P(p),1.5)*b,(.17,.10,.10)) for p in (cur((306,257),(326,258),(346,264)),cur((304,277),(324,290),(344,295)))]
    # her own sneakers
    n,f=shoe(); a[...,3]*=1-poly(sh,P([(203,345),(222,342),(262,350),(268,372),(203,374)]),.8)*M; a[...,3]*=1-poly(sh,P([(274,352),(292,346),(326,346),(334,378),(274,380)]),.8)*M
    for s_,to in((n,(236,372)),(n,(304,379))): a=lay(a,move(s_,(sh[1],sh[0]),1.03,0,(152+20,367+20),(to[0]+20,to[1]+20),True))
    a[...,:3]=a[...,:3]; f1=orange(a)*H; fm=np.clip(f1,0,1); hm=M*((hsv(a)[0]>14)&(hsv(a)[0]<40)&(hsv(a)[1]>.28)&(hsv(a)[2]>.42))
    for m,r_,c,se in((poly(sh,P([(78,20),(200,10),(224,80),(200,130),(150,142),(95,120)]),2)*fm,34,(150,80),1),(poly(sh,P([(70,140),(200,140),(206,300),(140,320),(60,310)]),2)*fm,40,(130,150),2),(poly(sh,P([(18,120),(98,120),(70,235),(14,235)]),2)*fm,18,(70,140),3),(poly(sh,P([(55,300),(205,300),(205,360),(55,372)]),2)*fm,20,(125,300),4),(hm,16,(262,120),5)): fur(a,np.clip(m,0,1),se,1500 if se<5 else 1700,c=(c[0]+20,c[1]+20))
    form(a,poly(sh,P([(78,20),(200,10),(224,80),(200,130),(150,142),(85,120)]),1),40,.34); form(a,a[...,3]*H*(1-poly(sh,P([(78,0),(224,0),(224,80),(200,132),(150,142),(85,120)]),1)),34,.30); form(a,a[...,3]*M,30,.32)
    # the shadow of his head on her, and of her on his arm
    mix(a,poly(sh,P([(222,70),(236,80),(238,112),(222,128),(212,126)]),7)*M*.30,(.16,.07,.08)); line(a,2.3); return a
def C():
    a=big('hug.hug_a'); sh=a.shape
    patch(a,[(214,216),(236,212),(248,206),(254,190),(256,160),(262,164),(264,184),(262,226),(276,230),(277,240),(250,256),(214,262)],MPINK); patch(a,[(165,262),(216,263),(250,257),(278,244),(280,252),(250,266),(200,272),(165,266)],(.60,.47,.43),.99); patch(a,[(168,270),(210,274),(250,268),(279,254),(283,290),(276,302),(240,312),(218,314),(180,312),(169,300)],MGREEN,.9); patch(a,[(222,318),(276,306),(282,350),(246,350)],MFUR,.9); patch(a,[(232,40),(262,56),(282,82),(287,104),(278,100),(262,76),(240,54)],MFUR,.9); patch(a,[(232,150),(262,158),(256,196),(246,208),(234,208)],MFUR,.9)
    M=poly(sh,P([(166,66),(200,36),(260,36),(292,96),(284,142),(262,160),(268,176),(262,186),(262,226),(282,232),(290,300),(290,385),(160,385),(166,300),(163,246),(210,232),(214,218),(236,200),(228,182),(200,190),(160,206),(128,200),(96,192),(66,172),(70,160),(92,158),(140,166),(170,166),(176,152),(160,134),(154,126),(166,100)]),1.); H=1-M
    h,s,v=hsv(a); blue=M*ss(185,200,h)*(1-ss(262,275,h))*ss(.05,.14,s); mix(a,blue*.9,(.62,.47,.44)); pur=M*ss(262,280,h)*(1-ss(335,342,h))*(s<.35); mix(a,pur*.5,(.66,.50,.46)); dye(a,H*orange(a),PFUR,.56,.95); paws(a,H*(poly(sh,P([(10,335),(165,335),(165,385),(10,385)]),14)+poly(sh,P([(198,186),(240,180),(236,230),(200,232)]),4)+poly(sh,P([(262,172),(292,172),(292,232),(262,232)]),3)))
    h,s,v=hsv(a); pink=M*(ss(325,338,h)+(h<8))*ss(.25,.38,s)*(v>.45); dye(a,pink*.55,MPINK,.60)
    for m in(poly(sh,P([(40,98),(60,76),(92,76),(94,96),(70,106),(58,122),(58,134),(44,128)]),3),poly(sh,P([(118,62),(134,58),(156,66),(162,96),(150,100),(120,86)]),3)): mix(a,m*orange(a)*.75,(.36,.23,.15)); 
    w=(hsv(a)[1]<.16)*ss(.5,.72,hsv(a)[2]); mix(a,poly(sh,P([(163,206),(196,196),(212,226),(174,242)]),1.)*w*.55,(.98,.86,.70))
    b=poly(sh,P([(100,159),(134,166),(130,200),(95,191)]),1.); mix(a,b*ss(.3,.5,lum(a[...,:3])),(.66,.40,.50)); [mix(a,stroke(sh,P(p),4)*b,(.47,.50,.46)) for p in(cur((103,160),(99,176),(97,192)),cur((132,166),(130,184),(127,200)))]; [mix(a,stroke(sh,P(p),1.5)*b,(.17,.10,.10)) for p in(cur((107,160),(103,176),(101,193)),cur((128,165),(126,184),(123,199)))]
    n,f=shoe(); a[...,3]*=1-poly(sh,P([(160,350),(182,338),(222,346),(224,372),(160,374)]),.8)*M; a[...,3]*=1-poly(sh,P([(230,358),(250,342),(288,342),(290,384),(230,384)]),.8)*M
    for to in((192,371),(260,380)): a=lay(a,move(n,(sh[1],sh[0]),1.0,0,(172,387),(to[0]+20,to[1]+20),True))
    fm=orange(a)*H; hm=M*((hsv(a)[0]>12)&(hsv(a)[0]<42)&(hsv(a)[1]>.22)&(hsv(a)[2]>.38)); head=poly(sh,P([(14,90),(60,20),(120,15),(162,70),(160,110),(130,145),(70,152),(25,135)]),1)
    fur(a,np.clip(fm*head,0,1),1,1500,c=(110,90)); fur(a,np.clip(fm*(1-head),0,1),2,3600,c=(110,190)); fur(a,np.clip(hm,0,1),3,1700,c=(240,110)); form(a,head*a[...,3],40,.34); form(a,a[...,3]*H*(1-head),30,.30); form(a,a[...,3]*M,28,.32); mix(a,poly(sh,P([(163,66),(178,76),(180,112),(162,124),(154,124)]),7)*M*.28,(.16,.07,.08)); line(a,2.3); return a
def A(worried=False):
    W,Hh=(620*K,560*K); cv=lambda q,**k: move(q,(W,Hh),**k); w=big('pk.chair_wait'); sh=w.shape
    # Meeca off her chair
    me=part(w,poly(sh,P([(104,26),(122,16),(146,16),(150,26),(178,42),(199,80),(192,112),(176,133),(190,158),(212,196),(217,226),(208,243),(224,268),(220,296),(214,317),(230,340),(229,351),(206,359),(184,352),(184,362),(162,369),(138,366),(118,353),(119,326),(121,298),(111,291),(84,281),(63,262),(59,235),(54,205),(60,168),(80,138),(64,104),(58,80),(74,52)]),.8))
    me[...,3]*=1-poly(sh,P([(165,300),(172,296),(173,330),(170,342),(164,330)]),.8)
    s2=me.shape; face=me[int((118+20)*K),int((150+20)*K),:3].copy(); (None if worried else [mix(me,stroke(s2,P(cur((134,123),(146,112),(160,108),(173,102))),7,2.),face),mix(me,stroke(s2,P(cur((132,108),(144,118),(160,117),(175,104))),2.4),(.17,.10,.08)),mix(me,stroke(s2,P(cur((130,106),(132,108),(133,110))),2.4),(.17,.10,.08))]); patch(me,[(104,222),(118,216),(122,256),(104,256)],(.60,.42,.50),.95); fc=poly(s2,P([(88,100),(92,76),(112,58),(150,50),(180,54),(192,72),(190,112),(170,130),(140,134),(104,122)]),2.); cuff=poly(s2,P([(104,216),(126,216),(124,262),(102,258)]),1.)+poly(s2,P([(176,202),(196,202),(216,226),(210,246),(200,236),(182,218)]),1.); dye(me,np.clip(cuff,0,1)*(1-orange(me)),(.72,.45,.54),.50); hm=((hsv(me)[0]>14)&(hsv(me)[0]<42)&(hsv(me)[1]>.26)&(hsv(me)[2]>.40)).astype(np.float32)*me[...,3]*(1-fc)*(1-cuff.clip(0,1)); fur(me,hm,4,2600,c=(160,100)); form(me,me[...,3],30,.30); line(me,2.2)
    dig=part(w,poly(sh,P([(128,188),(169,182),(168,212),(160,217),(130,219)]),.5))
    # Pokey: his own picture to the hips, legs that bend at the knee
    p=big('pokey'); ps=p.shape; body=part(p,poly(ps,P([(40,0),(215,0),(262,85),(240,160),(228,210),(276,300),(276,380),(236,384),(226,345),(222,352),(190,368),(148,379),(120,378),(68,362),(66,385),(40,400),(8,350),(10,290),(30,240),(70,190),(50,140),(48,90)]),.8))
    legs=[]
    for pts,top in(([(68,366),(74,350),(92,341),(112,342),(126,352),(131,368),(128,392),(127,418),(131,432),(124,447),(96,454),(70,451),(62,434),(68,416),(66,392)],cur((68,366),(74,350),(92,341),(112,342),(126,352),(131,368))),([(148,372),(154,358),(172,350),(196,350),(212,360),(216,374),(208,398),(210,410),(236,428),(228,440),(200,445),(152,438),(147,410)],cur((148,372),(154,358),(172,350),(196,350),(212,360),(216,374)))):
        q=p.copy(); m=poly(ps,P(pts),.9); low=(np.mgrid[0:ps[0],0:ps[1]][0]<(388+20)*K)*m; l=lum(q[...,:3]); flat=np.array([.60,.375,.20],np.float32)*(1.04-.22*np.clip((np.mgrid[0:ps[0],0:ps[1]][1]/K-20-pts[0][0])/70,0,1))[...,None]; w=(1-ss((372+20)*K,(394+20)*K,np.mgrid[0:ps[0],0:ps[1]][0].astype(np.float32)))[...,None]; q[...,:3]=q[...,:3]*(1-w)+flat*w; q[...,3]=m; form(q,m,24,.30); fur(q,m*(hsv(q)[1]>.5),9,900); line(q,2.3); legs.append(q)
    c=np.zeros((Hh,W,4),np.float32); seat=400
    X=150; o=lambda x,y:(x+20,y+20); ppos=lambda x,y:(X+x-20,seat-372+y)
    f=lambda c,q,ab,to,**k: lay(c,cv(q,about=o(*ab),to=to,**k))
    hd=poly(ps,P([(40,0),(215,0),(262,85),(246,150),(222,164),(190,176),(150,182),(110,178),(84,170),(50,150),(46,90)]),2.2); bd=body.copy()
    for m,r_,cc,n in((hd*orange(p),44,(140,90),1700),((1-hd)*orange(p),30,(150,190),2600)): fur(bd,np.clip(m*bd[...,3],0,1),7,n,c=(cc[0]+20,cc[1]+20),amt=.11)
    form(bd,hd*bd[...,3],46,.30); form(bd,(1-hd)*bd[...,3],34,.26); line(bd,2.2); low=part(bd,1-hd*.0); top_=part(bd,hd); under=low.copy(); under[...,3]*=1-poly(ps,P([(30,0),(270,0),(270,150),(225,160),(150,168),(84,160),(40,150)]),2.)
    c=f(c,under,(140,372),ppos(140,372)); c=f(c,top_,(145,176),ppos(148,180),deg=8)
    cs=np.zeros((Hh,W),np.float32)
    for q,ab,to in((legs[1],(182,360),ppos(194,352)),(legs[0],(98,352),ppos(112,348))):
        L=cv(q,about=o(*ab),to=to,k=.93); d=np.roll(blur(L[...,3],8),(6,6),(0,1)); c[...,:3]*=(1-.34*d*(L[...,3]<.5))[...,None]; c=lay(c,L)
    mm=np.zeros_like(c); k=.368/.331; mx=X+300; base=seat+6; put_=lambda q,ab,to,fl: move(q,(W,Hh),k,0,o(*ab),to,fl)
    mm=lay(mm,put_(me,(140,284),(mx+(14 if worried else 0),base),not worried));
    if not worried: d0=(148.5,202); white=mm*1.; z=poly((Hh,W),[(mx+(140-x)*k,base+(y-284)*k) for x,y in [(128,189),(168,183),(167,211),(160,216),(130,218)]],.8); mix(mm,z,(.95,.92,.86)); D=move(dig,(W,Hh),k*.98,7,o(*d0),(mx+(140-d0[0])*k,base+(d0[1]-284)*k)); ink=D[...,3]*(1-ss(.35,.6,lum(D[...,:3]))); mix(mm,ink*z,(.13,.10,.09))
    sd=blur(mm[...,3],9); sd=np.roll(sd,(8,-10),(0,1)); c[...,:3]*=(1-.40*sd*(mm[...,3]<.5))[...,None]; c=lay(c,mm); return c
if __name__=='__main__':
    R={'A':A(),'B':B(),'C':C(),'W':A(True)}
    for n,a in R.items(): i=Image.fromarray((a.clip(0,1)*255).round().astype(np.uint8),'RGBA'); i.save(T+f'pose-{n}.png'); print(n,i.size,i.getbbox())
    s=Image.new('RGB',(2000,900),(150,170,150)); x=0
    for n in R: i=Image.open(T+f'pose-{n}.png'); i=i.crop(i.getbbox()); i.thumbnail((700,890)); s.paste(i,(x,0),i); x+=i.width+10
    s.save(S+'l.png')
