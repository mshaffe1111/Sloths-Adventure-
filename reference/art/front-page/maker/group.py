"""group.py (ART-W6, 1-1): the group photograph for those who played on, second go: the two large in front, the others behind them softer and busy with each other, one evening sun on all. (The two themselves are a stand-in until they are painted anew.)"""
import sys; sys.argv=['x','.']
from PIL import ImageDraw
import poster as PO
from poster import *
FOGC=np.array((.95,.83,.60),np.float32)
CL={}; MET=None # None: everybody; else the names of those he has met
WHO={'venom':1,'crocus2':2,'cat3':3,'eagle4':4,'chick':4,'otter2':6,'golem2':7,'monarch2':8,'drake-sit':9,'queentea-bow':5,'gv':11,'pell2':11,'j-stone_sentry':7}
def here(n): return MET is None or WHO.get(n,0)<=MET
def clean(n,a): # the old paint brought to the new: broad planes, warm dark line, an even edge, shadows lifted
    if n and n in CL: return CL[n]
    f=max(1,round(900/max(a.shape[:2]))); b=cv2.resize(pm(a),None,fx=f,fy=f,interpolation=cv2.INTER_CUBIC).clip(0,1); al=np.clip((blur(b[...,3],1.1*f)-.5)*2.6+.5,0,1); q=unpm(b); solid=q[...,3]>.9; ix=nd.distance_transform_edt(~solid,return_distances=False,return_indices=True); u=(q[...,:3][ix[0],ix[1]]*255).astype(np.uint8)
    for _ in range(3): u=cv2.bilateralFilter(u,9,34,7)
    x=u.astype(np.float32)/255; l=lum(x)[...,None]; x=x**.84; x=l**.84+(x-l**.84)*1.14; d=np.clip((.24-l)/.16,0,1); x=x*(1-d)+np.array((.25,.11,.06),np.float32)*(.55+1.9*l)*d; x=x*np.array((1.06,1.0,.90),np.float32); o=np.dstack([x.clip(0,1),al]).astype(np.float32); o=cv2.resize(pm(o),(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA); o=unpm(o).astype(np.float32)
    if n=='drake-sit': o[...,:3]=(o[...,:3]*np.array((.80,1.06,.86),np.float32)).clip(0,1) # green beside the gray giant
    if n=='golem2': o[...,:3]=(o[...,:3]*np.array((1.07,1.0,.95),np.float32)).clip(0,1)
    if n=='golem2': # the grass on his head, twice more: the eagle sits behind it
        t=pm(o[0:37,346:456].copy())
        for f_,x_,y_,k_ in((1,421,4,.95),(0,441,14,.80)):
            s=cv2.resize(t[:,::-1] if f_ else t,None,fx=k_,fy=k_,interpolation=cv2.INTER_AREA); hh,ww=s.shape[:2]; b=pm(o[y_:y_+hh,x_:x_+ww].copy()); o[y_:y_+hh,x_:x_+ww]=unpm(s+b*(1-s[...,3:]))
    if n: CL[n]=o
    return o
def friend(c,n,h,cx,foot,flip=False,dep=0.,deg=0,pic=None,soft=0,amt=1.,low=None,fly=False,ref=None): # dep 0 = beside the two, 1 = lost in the mist
    if n and not here(n): # not met yet: only the two giants, far off in the mist; nobody else, and no grey shapes
        if n not in('golem2','drake-sit'): return None
        dep,amt=.80,.3
    a=clean(n,load(F+n+'.png')) if pic is None else pic; ys,xs=np.nonzero((a if ref is None else ref)[...,3]>.3); ab=((xs.min()+xs.max())/2,ys.max()); k=h/(ys.max()-ys.min()); w=warp(a,ab,(cx,foot),k,deg,flip); wd=(xs.max()-xs.min())*k
    w=sunlit(w,**{**SUN,'body':.20*amt,'cool':(.62,.62,.66),'amt':.16+.3*dep},wide=1+dep); q=unpm(w); q[...,:3]=q[...,:3]*(1-.62*dep)+FOGC*(.62*dep); q[...,:3]=(q[...,:3]-.6)*(1-.25*dep)+.6
    if low: f=np.clip((PO.YY-low[0])/(low[1]-low[0]),0,1)[...,None]; q[...,3:]*=1-f
    z=pm(q.clip(0,1).astype(np.float32)); z=blur(z,soft+1.6*dep) if soft+dep>.05 else z
    if dep<.5 and not fly: yy,xx=PO.YY,PO.XX; m=(np.clip(1-((xx-cx-6)/(wd*.52))**2-((yy-foot+1)/(6+h*.03))**2,0,1)**.8*.5*(1-dep)); c*=(1-m)[...,None]
    lay_(c,z); return w
def drawn(a): # the squirrel in our own hand: three flat tones a colour, our fur strokes, our thick line, inside lines too
    b=cv2.resize(pm(a),None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC).clip(0,1); al=np.clip((blur((b[...,3]>.5).astype(np.float32),6)-.5)*3+.5,0,1); q=unpm(b); u=(q[...,:3]*255).astype(np.uint8)
    for _ in range(5): u=cv2.bilateralFilter(u,15,46,11)
    x=u.astype(np.float32)/255; l=lum(x); e=np.clip((blur(l,7)-l-.035)/.05,0,1)*(al>.6); hsv_=cv2.cvtColor(x,cv2.COLOR_RGB2HSV); cream=((hsv_[...,1]<.36)&(l>.60)).astype(np.float32); cream=blur(cream,2.5); red=((hsv_[...,0]<14)|(hsv_[...,0]>340))&(hsv_[...,1]>.42)&(l<.62); red=blur(red.astype(np.float32),1.5)
    t=np.clip((blur(l,4)-.34)/.46,0,1); t=np.floor(t*3.2)/3; t=blur(t.astype(np.float32),2.2)[...,None]; fur_=np.array((.60,.27,.10))*(1-t)+np.array((.95,.57,.24))*t; cr=np.array((.86,.68,.46))*(1-t)+np.array((1.,.93,.78))*t; c=fur_*(1-cream[...,None])+cr*cream[...,None]; c=c*(1-red[...,None]*.85)+x*red[...,None]*.85; o=np.dstack([c,al]).astype(np.float32); o=cv2.copyMakeBorder(o,30,30,30,30,cv2.BORDER_CONSTANT,value=(0,0,0,0)); e=cv2.copyMakeBorder(e.astype(np.float32),30,30,30,30,cv2.BORDER_CONSTANT,value=0)
    two.fur(o,o[...,3]*(1-cv2.copyMakeBorder(cream,30,30,30,30,cv2.BORDER_CONSTANT,value=0)),5,1500,amt=.16); two.form(o,o[...,3],46,.34); o[...,:3]=o[...,:3]*(1-e[...,None]*.85)+np.array((.20,.10,.06))*e[...,None]*.85; two.line(o,6.5); return o
def pot_(): # her teapot, whole: 360 x 260, the handle's middle at (300,130), the spout's tip at (22,92)
    p=np.zeros((260,360,4),np.float32); yy,xx=np.mgrid[0:260,0:360].astype(np.float32); INK=np.array((.25,.11,.06),np.float32); C=two.cur
    def area(m,c): p[...,:3]=p[...,:3]*(1-m[...,None])+np.array(c,np.float32)*m[...,None]; p[...,3]=np.maximum(p[...,3],m)
    def pl(q,w=0): z=np.zeros((260,360),np.uint8); q=np.round(np.array(q)*8).astype(np.int32); (cv2.polylines(z,[q],False,255,w,cv2.LINE_AA,3) if w else cv2.fillPoly(z,[q],255,cv2.LINE_AA,3)); return z.astype(np.float32)/255
    h=np.vstack([C((236,104),(318,92),(312,142)),C((312,142),(300,190),(230,184))]); area(pl(h,34),INK); area(pl(h,17),(.97,.91,.80))
    s=np.vstack([C((112,186),(62,180),(44,112)),C((44,112),(38,92),(14,86)),C((30,70),(70,70),(84,104)),C((84,104),(98,128),(124,122))]); area(cv2.dilate(pl(s),np.ones((15,15))),INK); area(pl(s),(.96,.90,.79))
    e=lambda x,y,a_,b_:np.clip((1-np.sqrt(((xx-x)/a_)**2+((yy-y)/b_)**2))*min(a_,b_),0,1)
    area(pl([(128,206),(224,206),(214,236),(138,236)]),INK); area(pl([(140,206),(212,206),(205,228),(147,228)]),(.93,.86,.74)); area(e(176,142,88,80),INK); area(e(176,142,80,72),(.98,.93,.83)); sh=e(176,142,80,72)*np.clip((xx-176)/80+(yy-142)/90,0,1)*.45; area(sh,(.80,.66,.55)); p[...,3]=np.maximum(p[...,3],0)
    area(e(176,72,56,22),INK); area(e(176,72,48,14.5),(.97,.91,.80)); area(e(176,44,17,16),INK); area(e(176,44,10.5,9.5),(.36,.52,.78))
    for x,y in((150,140),(196,128),(182,172)): # three small blue flowers, as on her cup
        for k in range(5): t=k*1.257; area(e(x+11*np.cos(t),y+11*np.sin(t),8,8),(.36,.52,.78))
        area(e(x,y,5.5,5.5),(.98,.78,.36))
    return p.clip(0,1)
QN=None
def queen_(): # the spider without her old pot: taken off along its own outline, the leg behind it drawn closed, the paw left whole
    global QN
    if QN is None:
        from hands import draw
        a=clean('queentea-bow',load(F+'queentea-bow.png')).copy(); m,put_,xx,yy=draw(a); P3=lambda q:[(380+x/3,110+y/3) for x,y in q]; ink=(.22,.09,.045)
        pot=P3([(326,340),(350,338),(362,306),(372,300),(394,308),(412,316),(434,322),(442,298),(418,284),(412,270),(424,262),(462,266),(474,230),(500,230),(526,284),(548,346),(588,328),(612,342),(566,426),(530,436),(470,458),(430,456),(366,420),(345,372),(326,362)])
        a[...,3]*=1-np.clip(m(pot,0,.4)*1.6,0,1); leg=P3([(322,330),(352,334),(392,312),(410,312),(421,384),(442,458),(440,474),(384,444),(336,404)]); b=np.zeros_like(a); mb,pb,_,_=draw(b); k=mb(leg); pb(k,(.36,.235,.175)); pb(k*np.clip((xx-(380+385/3))/16,0,1)*.45,(.22,.13,.09)); pb(mb(P3([(360,350),(384,345),(398,392),(380,400)]),0,2.)*.5,(.46,.31,.235)); pb(mb(two.cur(*P3([(408,300),(420,384),(442,458)])),3),ink)
        hh=np.random.default_rng(4); [pb(mb(two.cur((x,y),(x+2,y+4),(x+1,y+8)),2)*k*.45,(.50,.35,.26) if hh.random()>.5 else (.24,.145,.10)) for x,y in zip(hh.uniform(490,522,34),hh.uniform(212,256,34))]
        a[...,3]*=1-np.clip(m(P3([(426,284),(452,284),(452,326),(430,326)]),0,.3)*(lum(a[...,:3])>.38)*2,0,1)
        a[...,3][(xx>548)&(yy>200)&(yy<305)]=0
        q=pm(a); w=pm(b); QN=unpm(q+w*(1-q[...,3:])).astype(np.float32)
    return QN.copy()
def tea(c,at,h,deg,cup,him,th=(0,0)): # th: the thread's lean and where it leaves the leaves
     # the spider on her thread leans from behind him; only the arm with the pot comes before him; the tea runs
    if not here('queentea-bow'): return him()
    a=queen_(); ys,xs=np.nonzero(a[...,3]>.3); k=h/np.ptp(ys); mid=((xs.min()+xs.max())/2,(ys.min()+ys.max())/2); t=np.radians(deg); f=lambda x,y:(at[0]+k*(-(x-mid[0])*np.cos(t)-(y-mid[1])*np.sin(t)),at[1]+k*(-(x-mid[0])*np.sin(t)+(y-mid[1])*np.cos(t)))
    top=f(322,ys.min()+12); z=np.zeros(c.shape[:2],np.uint8); cv2.line(z,(int((top[0]+th[0]*(top[1]-th[1]))*Z),int(th[1]*Z)),(int(top[0]*Z),int(top[1]*Z)+4),255,4,cv2.LINE_AA); m=z[...,None]/255.*.62; c[:]=c*(1-m)+np.array((.50,.36,.27))*m; z=np.zeros(c.shape[:2],np.uint8); cv2.line(z,(int((top[0]+th[0]*(top[1]-th[1]))*Z),int(th[1]*Z)),(int(top[0]*Z),int(top[1]*Z)),255,1,cv2.LINE_AA); m=z[...,None]/255.*.9; c[:]=c*(1-m)+np.array((.99,.95,.85))*m
    L={**SUN,'body':.20,'cool':(.62,.62,.66),'amt':.2}; w=sunlit(warp(a,mid,at,k,deg,True),**L); drop(c,w,2,3,4,.25); lay_(c,w); him()
    q=a.copy(); m=np.zeros(a.shape[:2],np.uint8); cv2.fillPoly(m,[np.array([(440,150),(470,140),(500,138),(540,150),(540,205),(528,218),(513,211),(501,225),(490,221),(462,192)])],255); q[...,3]*=blur(m.astype(np.float32)/255,1.0); w=sunlit(warp(q,mid,at,k,deg,True),**L)
    r=h/84; hx,hy=at[0]-(37.)*r,at[1]+20*r; pw=warp(pot_(),(300,130),(hx,hy),.128*r,-16); pw=sunlit(pw,**{**L,'body':.12}); tp=np.radians(-16); dx,dy=(22-300)*.128*r,(86-130)*.128*r; sp=(hx+dx*np.cos(tp)-dy*np.sin(tp),hy+dx*np.sin(tp)+dy*np.cos(tp))
    if here('gv'):
        p=two.cur(sp,(sp[0]-2.6*r,sp[1]+2.2*r),cup)
        for w_,col in((1.35,(.42,.20,.08)),(.75,(.84,.52,.22))): z=np.zeros(c.shape[:2],np.uint8); cv2.polylines(z,[np.round(p*Z*8).astype(np.int32)],False,255,max(1,int(w_*Z)),cv2.LINE_AA,3); m=z[...,None]/255.; c[:]=c*(1-m)+np.array(col)*m
    drop(c,pw,1,2,2,.3); lay_(c,pw); lay_(c,w)
def board(c): # his own Continue, the doors, the row below
    K=.80; b_=np.asarray(Image.open(S+'fp/ui-412-b.png').convert('RGBA')).astype(np.float32)/255; w=warp(b_[int(592*4):int(692*4),int(34*4):int(378*4)],(172*4,16),(206,606),K/4); drop(c,w,0,4,4,.4); lay_(c,w); K=.82; go2.ui(c,[((16,668,380,102),(206-190*K,671,K))],'412-a'); quiet(c,206,767,412)
def quiet(c,cx,y,w,fs=1.): # the quiet row at the foot, as on FRONT's page: version, updates, refresh; no gold
    from PIL import ImageFont; f=ImageFont.truetype(S+'fp/row.ttf',int(11.5*Z*w/412*fs)); i=Image.new('L',(PO.W*Z,PO.H*Z)); d=ImageDraw.Draw(i)
    for t,x in(('0.10.35  Jan 1',-.37),('Check for updates',.015),('Refresh game',.355)): d.text(((cx+x*w)*Z,y*Z),t,font=f,fill=235,anchor='mm')
    for x in(-.2,.2): d.line([((cx+x*w)*Z,(y-13)*Z),((cx+x*w)*Z,(y+13)*Z)],fill=70,width=2)
    m=(np.asarray(i).astype(np.float32)/255)[...,None]; c[:]=c*(1-m)+np.array((.95,.91,.80))*m
def hill(c,v0,y,x): # the General's hill stands before the dragon
    hm=((lum(v0)<.70)&(v0[...,0]-v0[...,2]>.10)&(PO.YY>y)&(PO.YY<y+128)).astype(np.float32); hm=blur(hm,1.2)*np.clip((y+113-PO.YY)/60,0,1)*np.clip((x-PO.XX)/60,0,1); c[:]=c*(1-hm[...,None])+v0*hm[...,None]
def photo():
    import ground2 as G2; PO.W,PO.H=412,785; PO.YY,PO.XX=np.mgrid[0:785*Z,0:412*Z].astype(np.float32)/Z; c=G2.valley(412,785,-114,122,640,600); v0=c.copy()
    friend(c,'eagle4',42,205,226,dep=.28,fly=True); friend(c,'golem2',300,188,506,dep=.50,low=(376,417),fly=True)
    friend(c,'drake-sit',262,-30,508,dep=.36,deg=5,low=(388,440),fly=True); fog(c,478,50,.55,(.95,.88,.64),5)
    hill(c,v0,392,215)
    (G2.post(c,24,400,1.0,(.48,.33,.27)) if MET is not None else None)
    friend(c,'chick',34,143,233,dep=.24,fly=True); friend(c,'monarch2',68,58,262,dep=.22,fly=True)
    friend(c,'pell2',92,24,436,dep=.16,low=(428,437),fly=True)
    tea(c,(400,296),76,-24,(326.5,333.6),lambda:friend(c,'gv',162,300,432,dep=.10,low=(404,432),fly=True),(.1,64))
    friend(c,'otter2',142,62,540,dep=.07); fog(c,548,30,.35,(.86,.86,.64),9)
    friend(c,'cat3',134,414,541,flip=True,dep=.03)
    # the log, the two on it
    l=load(F+'log.png'); k=372/l.shape[1]; lw=warp(l,(l.shape[1]/2,0),(204,477),k); lw=sunlit(lw,**{**SUN,'body':.30}); drop(c,lw,3,6,8,.45); lay_(c,lw)
    pair(c,lw)
    pass
    friend(c,('heart-bloom2' if MET is None else 'heart-bud2'),29,342,513,amt=.5)
    friend(c,'j-stone_sentry',38,40,508); friend(c,'venom',78,380,610,amt=.8); king2(c,(52.8,603.7),0.1346,0,655)
    return c
def figure2(c,lw): # pose A with the letter, as the painter gets it (order.py), at the size of this page
    SC_,cx,sy=.82,186,522; f=figure('A'); arm,_,_,_=pokeyhang(); T2=lambda x,y:(cx+(x-226)*SC_/.66*.66,sy+(y-282)*SC_/.66*.66); kk=.66*SC_
    fw=warp(f,(600,800),(cx,sy),kk/2); u_=lambda X,Y:T2((X-1000)/495*460,(Y-550)/495*460); m=np.zeros((PO.H*Z,PO.W*Z),np.uint8); cv2.fillPoly(m,[np.round(np.array([u_(*q) for q in((1160,692),(1186,716),(1201,750),(1197,792),(1177,800),(1172,882),(1120,890),(1115,760))])*Z*8).astype(np.int32)],255,cv2.LINE_AA,3); fw=fw*(1-m[...,None]/255.)
    aw=warp(arm,(two.K*375,two.K*254),T2(186,166),kk*1.18/2,4,True); e=np.array([T2(104+x,40+y) for x,y in((-25,-17),(25,-10),(20,22),(-30,15))]); m=np.zeros((PO.H*Z,PO.W*Z),np.uint8); cv2.fillPoly(m,[np.round(e*Z*8).astype(np.int32)],255,cv2.LINE_AA,3); m=(m/255.)[...,None]; o=cv2.dilate(m[...,0],np.ones((5,5)))[...,None]; c[:]=c*(1-o)+np.array((.2,.12,.08))*o; c[:]=c*(1-m)+np.array((.97,.90,.74))*m*(1.05-.16*np.clip((PO.YY-e[:,1].min())/(np.ptp(e[:,1])),0,1))[...,None]
    folds(c,e,m)
    hs=blur(np.roll(np.roll(aw[...,3],-int(2.5*Z),1),int(1.5*Z),0),5)*m[...,0]*.45; c*=(1-hs)[...,None]
    lay_(c,sunlit(aw,**SUN)); d=blur(np.roll(np.roll(fw[...,3],12,1),16,0),12)*lw[...,3]*.5; c*=(1-d)[...,None]; lay_(c,sunlit(fw,**SUN))
    d=load(T+'dotfly.png')[:,::-1]; lay_(c,sunlit(warp(d.copy(),(d.shape[1]/2,d.shape[0]/2),T2(150,6),.26,8),**{**SUN,'body':.15})); return fw
SITP=SITM=None
KG=None
def king2(c,to,k,deg=0,low=None):
    global KG
    if not here('crocus2'): return
    if KG is None: import page2 as P2; KG=P2.KING[:,::-1].copy()
    w=sunlit(warp(KG,(456,600),to,k,deg),**{**SUN,'body':.17,'cool':(.62,.60,.64),'amt':0.,'wash':(1.04,.99,.86)})
    if low is not None: # he comes out of the pool: darker toward it, cut by the near edge of a ring
        cx,cy,rx,ry=to[0]-8,low-9,47,7.5; u=np.clip(1-((PO.XX-cx)/rx)**2,0,1); front=cy+ry*np.sqrt(u); t=np.clip((PO.YY-low+44)/40,0,1)[...,None]*.62; w[...,:3]=w[...,:3]*(1-t)+np.array((.16,.25,.17),np.float32)*w[...,3:]*t; w=w*np.clip((front-PO.YY)*Z*.8,0,1)[...,None]
    drop(c,w,2,3,4,.25 if low is None else .0); lay_(c,w)
    if low is not None:
        for a_,b_,o_,lw_ in((rx,ry,.75,1.5),(rx+11,ry+3.6,.42,1.2)): d=np.abs(np.sqrt(((PO.XX-cx)/a_)**2+((PO.YY-cy)/b_)**2)-1)*b_*.9; m=np.clip(lw_*.5-d+.4,0,1)*o_*np.where(PO.YY>cy-1,1,np.clip(1-w[...,3]*1.,0,1)); c[:]=c*(1-m[...,None])+np.array((.86,.92,.74))*m[...,None]
def pair(c,lw,ap=(158,508),am=(303,510),s_=1.,dt=(336,226)): # the painted two, each on the log, feet over its edge
    global SITP,SITM
    if SITP is None:
        import sit,neck; SITP,SITM=sit.sitp(),neck.neck(sit.sitm())[0]
    L={**SUN,'body':.16,'cool':(.62,.60,.64),'amt':0.,'wash':(1.03,.97,.87)}; kp,km=.258,.226
    me=warp(SITM,(600,820),am,km*s_); hm=warp(SITP,(620,806),ap,kp*s_)
    for w in(me,hm): d=blur(np.roll(np.roll(w[...,3],12,1),16,0),12)*lw[...,3]*.5; c*=(1-d)[...,None]
    lay_(c,sunlit(hm,**L)); d=blur(np.roll(me[...,3],-6,1),8)*hm[...,3]*.35; c*=(1-d)[...,None]; lay_(c,sunlit(me,**{**L,'wash':(1.02,.99,.93)}))
    if dt is None: return
    d=load(T+'dotfly.png'); lay_(c,sunlit(warp(d.copy(),(d.shape[1]/2,d.shape[0]/2),dt,.24*s_,-6),**{**SUN,'body':.15}))
def photo_side(): # 844x390: the same family, wider; the name and the board stand at the right as on FRONT's page
    import ground2 as G2; PO.W,PO.H=844,390; PO.YY,PO.XX=np.mgrid[0:390*Z,0:844*Z].astype(np.float32)/Z; c=G2.valley(844,390,-204,-186,1050,765); v0=c.copy()
    friend(c,'eagle4',34,243,93,dep=.34,fly=True); friend(c,'golem2',228,232,306,dep=.50,low=(212,241),fly=True); friend(c,'drake-sit',232,32,318,dep=.38,deg=4,low=(172,204),fly=True); fog(c,286,34,.5,(.93,.88,.66),5)
    hill(c,v0,160,215); (G2.post(c,20,171,.95,(.48,.33,.27)) if MET is not None else None)
    friend(c,'chick',26,186,99,dep=.24,fly=True); friend(c,'monarch2',56,352,92,dep=.26,fly=True)
    friend(c,'pell2',76,24,300,dep=.14,low=(293,301),fly=True); tea(c,(470,142),70,-24,(404.5,180),lambda:friend(c,'gv',150,382,268,dep=.08,low=(246,268),fly=True))
    friend(c,'otter2',122,66,346,dep=.08); friend(c,'cat3',124,428,342,flip=True,dep=.03)
    l=load(F+'log.png'); k=330/l.shape[1]; lw=sunlit(warp(l,(l.shape[1]/2,0),(238,289),k),**{**SUN,'body':.30}); drop(c,lw,3,5,7,.4); lay_(c,lw); pair(c,lw,(198,314.5),(320,316.3),.84,(322,118))
    friend(c,('heart-bloom2' if MET is None else 'heart-bud2'),29,358,315,amt=.5); friend(c,'venom',66,428,384,amt=.8); king2(c,(40,394),.118,36,None); friend(c,'j-stone_sentry',33,120,309); return c
def ui_side(c): # as on FRONT's page at 844x390
    q=load(A+'w1-1113/w15-leafcurtain.webp'); q[...,:3]=q[...,:3]*np.array((.46,.50,.42)); [put(c,q,(316,0),(x,y),k,0,f,s_) for x,y,k,s_,f in((120,-224,.60,2.4,False),(420,-240,.60,2.4,True),(720,-204,.62,2.4,False))]
    t=load(T+'name.png'); [vine(c,[(x-4,-6),(x+2,6),(x,26)],3.6) for x in(570,740)]; w=sunlit(warp(t,(550,0),(665,2),.2836,0.),**{**SUN,'body':.0,'amt':.3}); drop(c,w,3,7,6,.38); lay_(c,w)
    u=np.asarray(Image.open(S+'fp/ui-844-a.png').convert('RGBA')).astype(np.float32)/255
    for x,y,X,Y in((739,35.6,31,29),(801,35.8,84,29)): r=26; R_=int((r+2)*4); t=u[int(y*4)-R_:int(y*4)+R_,int(x*4)-R_:int(x*4)+R_].copy(); yy,xx=np.mgrid[0:t.shape[0],0:t.shape[1]]; t[...,3]*=np.clip(r*4-np.hypot(xx-R_,yy-R_),0,1); lay_(c,warp(t,(R_,R_),(X,Y),.74/4))
    b=np.asarray(Image.open(S+'fp/ui-412-b.png').convert('RGBA')).astype(np.float32)/255; t=b[int(596*4):int(688*4),int(38*4):int(374*4)]; w=warp(t,(168*4,0),(664,190),.80/4); drop(c,w,0,4,4,.4); lay_(c,w); t=u[int(232*4):int(326*4),int(428*4):int(826*4)]; 
    i=Image.new('L',(PO.W*Z,PO.H*Z)); ImageDraw.Draw(i).rounded_rectangle([492*Z,342*Z,838*Z,386*Z],12*Z,fill=255); m=blur(np.asarray(i).astype(np.float32)/255,1)[...,None]*.62; c[:]=c*(1-m)+np.array((.07,.13,.09))*m # her dark strip under the doors
    lay_(c,warp(t,(199*4,0),(664,266),.74/4)); quiet(c,663,364,346,1.24)
def whole(out,met=None,side=False):
    global MET
    MET=met
    if side: c=photo_side(); ui_side(c)
    else: c=photo(); go2.grad(c,628,728,(.05,.09,.07),.93); canopy(c); sign(c,0); friend(c,'',36,86,60,pic=drawn(load(F+'squirrel2.png')),fly=True); board(c); rnd(c,309.4,35.4,25,338,30,.86); rnd(c,369.5,36.6,23,386,30,.86)
    i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+out+'.png'); return i
if __name__=='__main__':
    for a in (sys.argv[1:] if sys.argv[1:]!=['.'] else ['all','side']): pass
    whole('group'); whole('group-side',None,True)
