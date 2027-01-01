"""group.py (ART-W6, 1-1): the group photograph for those who played on, second go: the two large in front, the others behind them softer and busy with each other, one evening sun on all. (The two themselves are a stand-in until they are painted anew.)"""
import sys; sys.argv=['x','.']
import poster as PO
from poster import *
FOGC=np.array((.95,.83,.60),np.float32)
def friend(c,n,h,cx,foot,flip=False,dep=0.,deg=0,pic=None,soft=0,amt=1.,low=None,fly=False,ref=None): # dep 0 = beside the two, 1 = lost in the mist
    a=load(F+n+'.png') if pic is None else pic; ys,xs=np.nonzero((a if ref is None else ref)[...,3]>.3); ab=((xs.min()+xs.max())/2,ys.max()); k=h/(ys.max()-ys.min()); w=warp(a,ab,(cx,foot),k,deg,flip); wd=(xs.max()-xs.min())*k
    w=sunlit(w,**{**SUN,'body':.50*amt,'amt':.42+.3*dep},wide=1+dep); q=unpm(w); q[...,:3]=q[...,:3]*(1-.62*dep)+FOGC*(.62*dep); q[...,:3]=(q[...,:3]-.6)*(1-.25*dep)+.6
    if low: f=np.clip((YY-low[0])/(low[1]-low[0]),0,1)[...,None]; q[...,3:]*=1-f
    z=pm(q.clip(0,1).astype(np.float32)); z=blur(z,soft+1.6*dep) if soft+dep>.05 else z
    if dep<.5 and not fly: yy,xx=YY,XX; m=(np.clip(1-((xx-cx-6)/(wd*.52))**2-((yy-foot+1)/(6+h*.03))**2,0,1)**.8*.5*(1-dep)); c*=(1-m)[...,None]
    lay_(c,z); return w
def drawn(a): # the squirrel in our own hand: three flat tones a colour, our fur strokes, our thick line, inside lines too
    b=cv2.resize(pm(a),None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC).clip(0,1); al=np.clip((blur((b[...,3]>.5).astype(np.float32),6)-.5)*3+.5,0,1); q=unpm(b); u=(q[...,:3]*255).astype(np.uint8)
    for _ in range(5): u=cv2.bilateralFilter(u,15,46,11)
    x=u.astype(np.float32)/255; l=lum(x); e=np.clip((blur(l,7)-l-.035)/.05,0,1)*(al>.6); hsv_=cv2.cvtColor(x,cv2.COLOR_RGB2HSV); cream=((hsv_[...,1]<.36)&(l>.60)).astype(np.float32); cream=blur(cream,2.5); red=((hsv_[...,0]<14)|(hsv_[...,0]>340))&(hsv_[...,1]>.42)&(l<.62); red=blur(red.astype(np.float32),1.5)
    t=np.clip((blur(l,4)-.34)/.46,0,1); t=np.floor(t*3.2)/3; t=blur(t.astype(np.float32),2.2)[...,None]; fur_=np.array((.60,.27,.10))*(1-t)+np.array((.95,.57,.24))*t; cr=np.array((.86,.68,.46))*(1-t)+np.array((1.,.93,.78))*t; c=fur_*(1-cream[...,None])+cr*cream[...,None]; c=c*(1-red[...,None]*.85)+x*red[...,None]*.85; o=np.dstack([c,al]).astype(np.float32); o=cv2.copyMakeBorder(o,30,30,30,30,cv2.BORDER_CONSTANT,value=(0,0,0,0)); e=cv2.copyMakeBorder(e.astype(np.float32),30,30,30,30,cv2.BORDER_CONSTANT,value=0)
    two.fur(o,o[...,3]*(1-cv2.copyMakeBorder(cream,30,30,30,30,cv2.BORDER_CONSTANT,value=0)),5,1500,amt=.16); two.form(o,o[...,3],46,.34); o[...,:3]=o[...,:3]*(1-e[...,None]*.85)+np.array((.20,.10,.06))*e[...,None]*.85; two.line(o,6.5); return o
def board(c): # his own Continue, the doors, the row below
    K=.80; go2.ui(c,[((38,596,336,92),(206-168*K,606,K))],'412-b'); K=.82; go2.ui(c,[((16,668,380,102),(206-190*K,671,K))],'412-a'); K=.55
    go2.ui(c,[((20,457,201,52),(18,755,K)),((98,425,216,30),(147,761,K)),((228,457,164,52),(284,755,K))],'412-a')
def photo():
    c=ground(giants=False,gen=False)
    friend(c,'golem2',300,214,514,dep=.54,low=(380,500))
    friend(c,'drake-sit',262,-24,508,dep=.50,deg=5,low=(430,512)); fog(c,470,50,.55,(.95,.88,.64),5)
    friend(c,'eagle3',42,232,226,dep=.34,fly=True); friend(c,'monarch2',68,66,262,dep=.30,fly=True)
    friend(c,'pell2',92,24,436,dep=.20)
    for w_,o_,col in((2.0,.5,(.3,.2,.14)),(1.0,.9,(.98,.93,.80))): cv2_=np.zeros((H*Z,W*Z),np.uint8); cv2.line(cv2_,(int(382*Z),int(140*Z)),(int(382*Z),int(300*Z)),255,max(1,int(w_)),cv2.LINE_AA); m=cv2_[...,None]/255.*o_; c[:]=c*(1-m)+np.array(col)*m
    sp=dict(h=104,cx=382,foot=384,flip=True,dep=.10,fly=True); friend(c,'queentea-bow',**sp)
    friend(c,'gv',172,304,446,dep=.16,low=(420,446)); q=load(F+'queentea-bow.png'); q0=q.copy(); m=np.zeros(q.shape[:2],np.uint8); cv2.fillPoly(m,[np.array([(392,150),(450,138),(500,138),(580,185),(580,268),(500,268),(452,232),(392,240)])],255); q[...,3]*=blur(m.astype(np.float32)/255,1.2); friend(c,'',pic=q,ref=q0,**sp)
    friend(c,'otter2',142,62,540,dep=.10)
    near=load(A+'backdrops/w1sunrise-near.webp'); near=size(near,820*Z,820*Z*near.shape[0]/near.shape[1])[:,::-1]; near[...,:3]=near[...,:3]*.60+np.array((.62,.62,.40))*.20; near[...,3]*=np.clip((np.mgrid[0:near.shape[0]][:,None]/Z-90)/40,0,1); over(c,pm(near),-330*Z,392*Z); fog(c,520,40,.45,(.80,.82,.58),9)
    friend(c,'cat2',134,402,560,flip=True,dep=.03)
    # the log, the two on it
    l=load(F+'log.png'); k=372/l.shape[1]; lw=warp(l,(l.shape[1]/2,0),(204,490),k); lw=sunlit(lw,**{**SUN,'body':.30}); drop(c,lw,3,6,8,.45); lay_(c,lw)
    pair(c,lw)
    pass
    friend(c,'heart-bloom2',44,348,520,amt=.5)
    friend(c,'j-stone_sentry',38,40,520); friend(c,'venom',78,380,610,amt=.8); friend(c,'crocus2',60,52,612,amt=.8)
    return c
def figure2(c,lw): # pose A with the letter, as the painter gets it (order.py), at the size of this page
    SC_,cx,sy=.82,186,522; f=figure('A'); arm,_,_,_=pokeyhang(); T2=lambda x,y:(cx+(x-226)*SC_/.66*.66,sy+(y-282)*SC_/.66*.66); kk=.66*SC_
    fw=warp(f,(600,800),(cx,sy),kk/2); u_=lambda X,Y:T2((X-1000)/495*460,(Y-550)/495*460); m=np.zeros((H*Z,W*Z),np.uint8); cv2.fillPoly(m,[np.round(np.array([u_(*q) for q in((1160,692),(1186,716),(1201,750),(1197,792),(1177,800),(1172,882),(1120,890),(1115,760))])*Z*8).astype(np.int32)],255,cv2.LINE_AA,3); fw=fw*(1-m[...,None]/255.)
    aw=warp(arm,(two.K*375,two.K*254),T2(186,166),kk*1.18/2,4,True); e=np.array([T2(104+x,40+y) for x,y in((-25,-17),(25,-10),(20,22),(-30,15))]); m=np.zeros((H*Z,W*Z),np.uint8); cv2.fillPoly(m,[np.round(e*Z*8).astype(np.int32)],255,cv2.LINE_AA,3); m=(m/255.)[...,None]; o=cv2.dilate(m[...,0],np.ones((5,5)))[...,None]; c[:]=c*(1-o)+np.array((.2,.12,.08))*o; c[:]=c*(1-m)+np.array((.97,.90,.74))*m*(1.05-.16*np.clip((YY-e[:,1].min())/(np.ptp(e[:,1])),0,1))[...,None]
    folds(c,e,m)
    hs=blur(np.roll(np.roll(aw[...,3],-int(2.5*Z),1),int(1.5*Z),0),5)*m[...,0]*.45; c*=(1-hs)[...,None]
    lay_(c,sunlit(aw,**SUN)); d=blur(np.roll(np.roll(fw[...,3],12,1),16,0),12)*lw[...,3]*.5; c*=(1-d)[...,None]; lay_(c,sunlit(fw,**SUN))
    d=load(T+'dotfly.png')[:,::-1]; lay_(c,sunlit(warp(d.copy(),(d.shape[1]/2,d.shape[0]/2),T2(150,6),.26,8),**{**SUN,'body':.15})); return fw
SITP=SITM=None
def pair(c,lw): # the painted two, each on the log, feet over its edge
    global SITP,SITM
    if SITP is None:
        import sit; SITP,SITM=sit.sitp(),sit.sitm()
    L={**SUN,'body':.16,'cool':(.62,.60,.64),'amt':0.,'wash':(1.03,.97,.87)}; kp,km=.258,.226
    me=warp(SITM,(600,820),(292,500),km); hm=warp(SITP,(620,806),(168,500),kp)
    for w in(me,hm): d=blur(np.roll(np.roll(w[...,3],12,1),16,0),12)*lw[...,3]*.5; c*=(1-d)[...,None]
    lay_(c,sunlit(hm,**L)); d=blur(np.roll(me[...,3],-6,1),8)*hm[...,3]*.35; c*=(1-d)[...,None]; lay_(c,sunlit(me,**{**L,'wash':(1.02,.99,.93)}))
    d=load(T+'dotfly.png'); lay_(c,sunlit(warp(d.copy(),(d.shape[1]/2,d.shape[0]/2),(40,292),.24,-6),**{**SUN,'body':.15}))
if __name__=='__main__':
    c=photo(); go2.grad(c,590,700,(.045,.08,.06),.93); canopy(c); sign(c,0); friend(c,'',36,86,60,pic=drawn(load(F+'squirrel2.png')),fly=True); board(c); rnd(c,309.4,35.4,25,338,30,.86); rnd(c,369.5,36.6,23,386,30,.86); i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+'group.png'); i.resize((824,1570),1).save(S+'l.png')
