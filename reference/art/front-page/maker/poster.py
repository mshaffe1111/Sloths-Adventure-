"""poster.py (ART-W6, 1-1): the new player's page as ONE painting, out of our own paint. H: the moment (he hangs from the name, she from his foot, the crocodile hopes)."""
import two, go2
from two import *
import comp; A=comp.A if isinstance(getattr(comp,'A',None),str) else go2.A
W,H,Z=412,785,3
def ramp(stops,h=H*Z): # a sky
    y=np.linspace(0,1,h); return np.stack([np.interp(y,[s for s,_ in stops],[c[i] for _,c in stops]) for i in range(3)],1)[:,None].repeat(W*Z,1).astype(np.float32)
YY,XX=np.mgrid[0:H*Z,0:W*Z].astype(np.float32)/Z
def glow(c,x,y,rx,ry,col,o,p=1.5): m=(np.clip(1-((XX-x)/rx)**2-((YY-y)/ry)**2,0,1)**p*o)[...,None]; c[:]=c*(1-m)+np.array(col,np.float32)*m
def noise(sd,gx,gy): return cv2.resize(np.random.default_rng(sd).random((gy,gx)).astype(np.float32),(W*Z,H*Z),interpolation=cv2.INTER_CUBIC)
def fog(c,y,h,o,col,sd): m=(np.clip(1-((YY-y)/h)**2,0,1)**1.3*(.35+.9*noise(sd,8,26))*o).clip(0,1)[...,None]; c[:]=c*(1-m)+np.array(col,np.float32)*m
def put(c,a,ab,to,k,deg=0,flip=False,soft=0,o=1.): # px ab of the picture at unit `to`; k units a px
    if k*Z<.55: f_=max(k*Z*1.25,.02); f_=max(round(a.shape[1]*f_),8)/a.shape[1]; a=unpm(cv2.resize(pm(a),(round(a.shape[1]*f_),round(a.shape[0]*f_)),interpolation=cv2.INTER_AREA)); ab=(ab[0]*f_,ab[1]*f_); k=k/f_ # small things: made small first, so that no edge is jagged
    q=cv2.copyMakeBorder(pm(a),30,30,30,30,cv2.BORDER_CONSTANT,value=(0,0,0,0)); s=k*Z; co,si=np.cos(np.radians(deg))*s,np.sin(np.radians(deg))*s; f=-1 if flip else 1; M=np.array([[co*f,-si,0],[si*f,co,0]],np.float64); M[:,2]=np.array(to,float)*Z-M[:,:2]@(np.array(ab,float)+30); w=cv2.warpAffine(q,M,(W*Z,H*Z),flags=cv2.INTER_AREA if s<.8 else cv2.INTER_CUBIC,borderValue=0).clip(0,1)
    if soft: w=blur(w,soft)
    c[:]=w[...,:3]*o+c*(1-w[...,3:]*o); return w
def warp(a,ab,to,k,deg=0,flip=False): c=np.zeros((H*Z,W*Z,3),np.float32); return put(c,a,ab,to,k,deg,flip)
def merge(*L): # several warped layers as one figure
    o=np.zeros((H*Z,W*Z,4),np.float32)
    for l in L: o=l+o*(1-l[...,3:])
    return o
def unpm(w): r=w.copy(); r[...,:3]/=np.maximum(w[...,3:],1e-3); return r.clip(0,1)
def sunlit(w,wash,rim,amt,cool,side=(-1,-.35),body=.34,wide=1.): # one sun on one figure, as it stands in the picture: round, a bright edge toward it, a cool side away from it
    a=unpm(w); al=a[...,3]; ys,xs=np.nonzero(al>.5); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; s=np.s_[max(0,y0-20):y1+20,max(0,x0-20):x1+20]; q=a[s]; l=q[...,3]; d=cv2.distanceTransform((l>.5).astype(np.uint8),cv2.DIST_L2,5); r=34*Z/3*2; z=np.sqrt(np.clip(1-(1-np.clip(d/r,0,1))**2,0,1))*r; z=blur(z,5); gx=cv2.Sobel(z,cv2.CV_32F,1,0,ksize=5)/128; gy=cv2.Sobel(z,cv2.CV_32F,0,1,ksize=5)/128; t=blur((gx*-side[0]+gy*-side[1]).astype(np.float32),4)
    c=q[...,:3]*np.array(wash); c=c*(1-(np.clip(-t,0,1)*body*1.5)[...,None]*(1-np.array(cool))*2); u=np.clip(t,0,1)*body; c=c+(np.array(rim)*1.0-c)*u[...,None]*.8
    b=blur(l,2.2); k=int(4.2*wide); e=np.clip(l-np.roll(np.roll(b,int(-side[0]*k),1),int(-side[1]*k),0),0,1); e=blur(e.astype(np.float32),1.1)*l; c=c+(np.array(rim)-c)*np.clip(e*1.3,0,1)[...,None]*amt; a[s]=np.dstack([c.clip(0,1),l]); return pm(a)
def drop(c,w,dx,dy,s,o): c*=(1-blur(np.roll(np.roll(w[...,3],int(dx*Z),1),int(dy*Z),0),s*Z)*o)[...,None]
def lay_(c,w): c[:]=w[...,:3]+c*(1-w[...,3:])
# ---- the two
def pokeyhang():
    p=big('pokey'); ps=p.shape; ch=big('cheer20'); cs=ch.shape
    arm=part(ch,poly(cs,P([(140+x,y) for x,y in [(261,66),(270,57),(300,54),(318,68),(318,142),(305,182),(276,208),(240,236),(214,252),(206,232),(236,208),(247,182),(256,146),(260,108)]]),.8))
    body=part(p,poly(ps,P([(40,0),(215,0),(262,85),(240,160),(222,176),(226,214),(229,300),(226,340),(208,362),(176,374),(146,378),(112,372),(68,360),(66,385),(40,400),(8,350),(10,290),(30,240),(70,190),(50,140),(48,90)]),.8))
    v=big('vine0'); vs=v.shape; near=part(v,poly(vs,P([(50,300),(112,300),(112,330),(104,380),(103,398),(96,434),(86,432),(70,405),(58,388),(52,340)]),.8)); far=part(v,poly(vs,P([(108,322),(122,318),(140,308),(152,296),(147,328),(132,372),(132,398),(122,426),(112,420),(104,390),(102,370)]),.8))
    for a,pts,cc,n in((arm,None,(330,150),700),(body,None,(140,200),4200),(near,None,(80,300),900),(far,None,(120,300),600)):
        m=orange(a)*a[...,3]; fur(a,np.clip(m,0,1),n,n,c=(cc[0]+20,cc[1]+20),amt=.10)
    hd=poly(ps,P([(40,0),(215,0),(262,85),(246,150),(222,164),(190,176),(150,182),(110,178),(84,170),(50,150),(46,90)]),2.2); form(body,hd*body[...,3],46,.26); form(body,(1-hd)*body[...,3],34,.22)
    return arm,body,near,far
def sleepy(): # his face to us, half asleep, content: the hug's own head, eyes opened a little
    U=3; a=np.asarray(Image.open(T+'pose-B.png').convert('RGBA')).astype(np.float32)/255; a=cv2.resize(pm(a),None,fx=U,fy=U,interpolation=cv2.INTER_CUBIC).clip(0,1); a=unpm(a); sh=a.shape[:2]
    def M(p,s_=.9): m=np.zeros(sh,np.uint8); cv2.fillPoly(m,[np.round(np.array(p,float)*U*8).astype(np.int32)],255,cv2.LINE_AA,3); return blur(m.astype(np.float32)/255,s_)
    def E(x,y,rx,ry): yy,xx=np.mgrid[0:sh[0],0:sh[1]]/U; return np.clip((1-((xx-x)/rx)**2-((yy-y)/ry)**2)*min(rx,ry)*U*.5,0,1).astype(np.float32)
    def mx(m,col): a[...,:3]=a[...,:3]*(1-m[...,None])+np.array(col,np.float32)*m[...,None]
    def ln(p,w,col): z=np.zeros(sh,np.uint8); cv2.polylines(z,[np.round(two.cur(*p)*U*8).astype(np.int32)],False,255,int(w*U),cv2.LINE_AA,3); mx(blur(z.astype(np.float32)/255,.9),col)
    for x,y,rx,ry,tl,lid,px in((316,207,25,19,8,.02,5),(446,233,19,18,10,.02,-2)):
        patch=a[int((y-16 if x<400 else y-12)*U),int(x*U),:3].copy(); mx(blur(E(x,y+1,rx+9,ry*.9),3),patch)
        t=np.radians(tl); yy,xx=np.mgrid[0:sh[0],0:sh[1]]/U; low=np.clip(((yy-y)*np.cos(t)-(xx-x)*np.sin(t)+1)*U*.7,0,1).astype(np.float32)
        e=E(x,y-2,rx,ry)*low; mx(np.clip(E(x,y-2,rx+2.6,ry+2.6)*low,0,1),(.15,.08,.05)); mx(e,(.97,.94,.88)); mx(E(x+px,y+3,rx*.50,ry*.80)*e,(.20,.11,.06)); mx(E(x+px,y+4,rx*.30,ry*.52)*e,(.07,.04,.03)); mx(E(x+px-4,y+3.6,3.2,2.8)*e,(1,1,1))
        c_,s_=np.cos(t),np.sin(t); ln([(x-(rx+5)*c_,y-(rx+5)*s_+2.5),(x-2*s_,y-5),(x+(rx+5)*c_,y+(rx+5)*s_+1.5)],4.6,(.14,.07,.04))
    m=M([(193,200),(194,235),(203,253),(214,259),(221,270),(222,282),(250,296),(285,311),(330,321),(380,325),(420,315),(455,291),(477,250),(481,215),(481,178),(467,140),(449,113),(451,98),(434,82),(407,74),(395,60),(375,64),(358,71),(300,70),(253,94),(213,133),(195,170)]); a[...,3]*=m; return a,U
def reach(a,D): # her near arm, longer by D: the hand stays itself, the sleeve of fur between stretches
    sh=a.shape; m=poly(sh,P([(76,262),(80,200),(82,110),(82,70),(92,38),(92,10),(134,10),(134,40),(138,70),(140,110),(142,200),(136,240),(124,272),(104,280),(86,274)]),.8); q=part(a,m); pad=int((D+10)*two.K); q=cv2.copyMakeBorder(pm(q),pad,0,0,0,cv2.BORDER_CONSTANT,value=(0,0,0,0)); yy,xx=np.mgrid[0:q.shape[0],0:q.shape[1]].astype(np.float32); y=(yy-pad)/two.K-20; top,bot=108.,258.; src=np.where(y<top-D,y+D,np.where(y<bot,top+(y-(top-D))*(bot-top)/(bot-top+D),y)); o=cv2.remap(q,xx,((src+20)*two.K+pad).astype(np.float32),cv2.INTER_CUBIC,borderValue=0).clip(0,1)
    b=a.copy(); b[...,3]*=1-poly(sh,P([(86,4),(137,4),(137,44),(126,52),(100,58),(86,52)]),.8); return b,unpm(o),pad
def meecaone():
    a=big('meecaone'); sh=a.shape; face=a[int((185+20)*K),int((190+20)*K),:3].copy()
    mix(a,stroke(sh,P(cur((199,166),(212,172),(228,172))),8,2.),face) # her mouth: open, she has something to say
    m=poly(sh,P(np.vstack([cur((196,166),(212,164),(231,160)),cur((231,160),(228,180),(213,190),(200,182),(196,166))])),.8); mix(a,cv2.dilate(m,np.ones((7,7))),(.17,.09,.07)); mix(a,m,(.45,.16,.16)); mix(a,poly(sh,P(cur((203,182),(212,177),(224,180),(214,189),(203,182))),.8),(.86,.48,.48))
    mix(a,stroke(sh,P(cur((166,110),(178,101),(194,104))),7,2.),face*1.02); mix(a,stroke(sh,P([(166,103),(180,98),(196,106)]),4.),(.22,.14,.10)) # her brow
    arm=part(a,poly(sh,P([(186,212),(226,200),(246,178),(262,158),(284,134),(306,124),(324,142),(300,176),(290,200),(262,228),(230,254),(206,262),(196,240)]),.8)); bod=part(a,1-poly(sh,P([(190,213),(226,201),(236,191),(249,171),(257,150),(274,122),(300,108),(345,120),(345,160),(310,190),(298,214),(268,244),(234,268),(207,270),(199,246)]),.8)); claws=part(a,poly(sh,P([(92,14),(132,14),(132,42),(120,43),(104,41),(92,44)]),.6))
    for q,n in((bod,2600),(arm,500)): h,s,v=hsv(q); m=((h>14)&(h<42)&(s>.28)&(v>.35)).astype(np.float32)*q[...,3]*(1-poly(sh,P([(140,95),(222,90),(236,180),(200,200),(140,190)]),3)); fur(q,m,n,n,c=(130+20,180),amt=.11); form(q,q[...,3],30,.24)
    return bod,arm,claws
def leafy(c,x,y,L,deg,col,sd,soft,n=9,wide=.20): # a big near leaf, dark, out of focus
    t=np.zeros((H*Z,W*Z,4),np.float32); a=np.radians(deg); d=np.array([np.cos(a),np.sin(a)]); nrm=np.array([-d[1],d[0]]); r=np.random.default_rng(sd)
    for s in(-1,1):
        for i in range(n):
            u=.14+.80*i/n; b=np.array([x,y])+d*L*u+nrm*(-.10*L*np.sin(u*np.pi)); ln=L*.42*np.sin(np.pi*min(1,u*.95+.10))+4; dr=d*.72+nrm*s*.78; w_=L*.045; tip=b+dr*ln; mid=b+dr*ln*.5; pr=np.array([-dr[1],dr[0]])
            pts=np.vstack([two.cur(b,mid+pr*w_,tip),two.cur(tip,mid-pr*w_,b)]); m=np.zeros((H*Z,W*Z),np.uint8); cv2.fillPoly(m,[np.round(pts*Z*8).astype(np.int32)],255,cv2.LINE_AA,3); m=m[...,None]/255.; k=r.uniform(.8,1.25); t[...,:3]=t[...,:3]*(1-m)+np.array(col)*k*m; t[...,3:]=np.maximum(t[...,3:],m)
    if soft: t=blur(t,soft)
    c[:]=t[...,:3]+c*(1-t[...,3:])
def vine(c,pts,w,col=(.26,.40,.16),leaves=(),sd=1):
    q=two.cur(*pts); m=lambda wd:(lambda z:(cv2.polylines(z,[np.round(q*Z*8).astype(np.int32)],False,255,int(wd*Z),cv2.LINE_AA,3),z.astype(np.float32)/255)[1])(np.zeros((H*Z,W*Z),np.uint8))
    a,b=m(w+1.9),m(w); c[:]=c*(1-a[...,None])+np.array((.10,.09,.05))*a[...,None]; sw=(.5+.5*np.sin((YY*1.05+XX*.9)*1.15))[...,None]; c[:]=c*(1-b[...,None])+(np.array(col)*(.88+.24*sw))*b[...,None]
def petal(c,x,y,r,deg,o=1.):
    a=np.radians(deg); d=np.array([np.cos(a),np.sin(a)]); n=np.array([-d[1],d[0]]); p=np.array([x,y]); pts=np.vstack([two.cur(p-d*r,p+n*r*.62,p+d*r),two.cur(p+d*r,p-n*r*.42,p-d*r)]); m=np.zeros((H*Z,W*Z),np.uint8); cv2.fillPoly(m,[np.round(pts*Z*8).astype(np.int32)],255,cv2.LINE_AA,3); m=blur(m.astype(np.float32)/255,.7)*o; ink=blur(cv2.dilate(m,np.ones((3,3))),.5); c[:]=c*(1-ink[...,None]*.75)+np.array((.45,.12,.25))*ink[...,None]*.75; c[:]=c*(1-m[...,None])+np.array((.98,.55,.66))*m[...,None]; h=m*np.clip(1-((XX-x+r*.3)/(r*.5))**2-((YY-y+r*.3)/(r*.5))**2,0,1); c[:]=c+(1-c)*h[...,None]*.5
def far_land(c,sun,tower,fogc):
    go=lambda n,w:(lambda a:size(a,w*Z,a.shape[0]*w*Z/a.shape[1]))(load(A+'backdrops/'+n+'.webp'))
    return go
def giant(c,a,ab,to,k,deg,flip,col,keep,soft,fade,eyes=()): # somebody in the mist: his own paint, mostly fog, his foot lost in it, his eyes lit
    w=warp(a,ab,to,k,deg,flip); q=unpm(w); l=lum(q[...,:3])[...,None]; q[...,:3]=np.array(col)*(1-keep)+(q[...,:3]*.35+np.array(col)*l*1.5)*keep; q[...,3]*=np.clip((fade[1]-YY)/(fade[1]-fade[0]),0,1); z=blur(pm(q.astype(np.float32)),soft); lay_(c,z)
def drake_eye(at,k,deg): t=np.radians(deg); return at[0]+k*(-64*np.cos(t)+17*np.sin(t)),at[1]+k*(-64*np.sin(t)-17*np.cos(t))
def golem_eyes(at,k): return [(at[0]-100*k,at[1]-42*k),(at[0]+98.8*k,at[1]-52.3*k)]
def eye(c,x,y,rx,ry,look,lid=.25): # a lit eye in the mist
    glow(c,x,y,rx*2.6,rx*2.3,(1.,.84,.46),.24,2.); e=np.clip((1-((XX-x)/rx)**2-((YY-y)/ry)**2)*ry*Z*.5,0,1)*np.clip((YY-(y-ry+2*ry*lid))*Z,0,1); c[:]=c*(1-e[...,None])+np.array((.95,.83,.55))*e[...,None]; p=np.clip((1-((XX-x-look[0]*rx)/(ry*.55))**2-((YY-y-look[1]*ry)/(ry*.62))**2)*ry*Z*.3,0,1)*e; c[:]=c*(1-p[...,None])+np.array((.14,.10,.08))*p[...,None]
def general(c,x,y,s,col): # his hill, his tower, he himself: very small and far
    X=XX; ridge=y+(np.sqrt((X-x)**2+60)-7.7)*.42+np.interp(X[0],np.arange(0,W+9,9),np.random.default_rng(2).normal(0,1.1,W//9+2))[None]; m=(np.clip((YY-ridge)*Z/2,0,1)*np.clip(1-(YY-y-8)/70,0,1))[...,None]*.92; c[:]=c*(1-m)+np.array(col)*m
    t=np.zeros((H*Z,W*Z),np.uint8); q=lambda *p: cv2.fillPoly(t,[np.round(np.array([(x+a*s,y+b*s) for a,b in p])*Z*8).astype(np.int32)],255,cv2.LINE_AA,3); q((4,2),(5,-30),(14,-30),(15,2)); q((3,-29),(3,-36),(6,-36),(6,-33),(8,-33),(8,-36),(11,-36),(11,-33),(13,-33),(13,-36),(16,-36),(16,-29)); m=blur(t.astype(np.float32)/255,.8)[...,None]*.95; c[:]=c*(1-m)+np.array(col)*.72*m; glow(c,x+9.5*s,y-20*s,3.2*s,3.6*s,(1.,.86,.42),1.,.5)
    g=load(F+'cel-gn.ready_a.png'); g[...,:3]=np.array(col)*.62; put(c,g,(300,565),(x-7*s,y+1),.040*s,0,False,.6)
def canopy(c): # the leaves the name hangs from: our own curtain, dark, out of focus, over the top edge
    q=load(A+'w1-1113/w15-leafcurtain.webp'); q[...,:3]=q[...,:3]*np.array((.46,.50,.42))
    for x,y,k,sf,f in((110,-172,.62,2.6,False),(330,-176,.60,2.6,True),(206,-214,.66,1.6,False)): put(c,q,(316,0),(x,y+12),k,0,f,sf)
def sign(c,deg,at=(206,16),k=.302):
    t=load(T+'name.png'); q=load(F+'../two/name.png')
    for x in(116,312): vine(c,[(x-6,-6),(x+3,16),(x,at[1]+34+(x-206)*np.tan(np.radians(deg)))],4.2)
    w=warp(t,(550,0),at,k,deg); w=sunlit(w,**{**SUN,'body':.0,'amt':.6}); drop(c,w,3,8,6,.38); lay_(c,w)
def rnd(c,x,y,r,X,Y,k): # a round button out of the real page
    u=np.asarray(Image.open(S+'fp/ui-412-a.png').convert('RGBA')).astype(np.float32)/255; R_=int((r+2)*4); t=u[int(y*4)-R_:int(y*4)+R_,int(x*4)-R_:int(x*4)+R_].copy(); yy,xx=np.mgrid[0:t.shape[0],0:t.shape[1]]; t[...,3]*=np.clip(r*4-np.hypot(xx-R_,yy-R_),0,1); w=warp(t,(R_,R_),(X,Y),k/4); lay_(c,w)
def buttons(c,start=True):
    rnd(c,309.4,35.4,25,338,30,.86); rnd(c,369.5,36.6,23,386,30,.86); K=.64; go2.ui(c,[((16,668,380,102),(206-190*K,720,K))],'412-a')
    b=np.asarray(Image.open(S+'fp/start-412.png').convert('RGBA')).astype(np.float32)/255; K=.78; t=b[int(596*4):int(688*4),int(38*4):int(374*4)]; w=warp(t,(168*4,0),(206,645),K/4); drop(c,w,0,4,4,.4); lay_(c,w)
CR=(236,610,.64,22)
DE=(120,241)
SC,RR,RM_,FIST=.90,13,24,(298.,168.); CF=735; HT,ME,AR=-4,.50,24
SUN=dict(wash=(1.02,.95,.83),rim=(1.,.76,.38),amt=.42,cool=(.50,.58,.74),body=.50)
def ground(dr_=((96,252),.47,17),de=None,gl_=((346,408),.37),ge=None,low=(470,590),giants=True,gen=True):
    fogc=(.97,.84,.60); c=ramp([(0,(.93,.62,.50)),(.20,(.98,.74,.52)),(.42,(.99,.86,.62)),(.60,(.88,.86,.66)),(1,(.22,.34,.28))]); sun=(66,372)
    sky=load(A+'backdrops/w1sun2-sky.webp'); sky=size(sky,900*Z,900*Z*sky.shape[0]/sky.shape[1]); over(c,pm(sky),-470*Z,-30*Z,.28)
    glow(c,*sun,330,280,(1.,.86,.52),.75,1.3); glow(c,*sun,46,46,(1.,.97,.82),1.,.16); glow(c,*sun,120,110,(1.,.93,.66),.6,1.6)
    far=load(A+'backdrops/w1sunrise-far.webp'); far=size(far,900*Z,900*Z*far.shape[0]/far.shape[1]); g=far.copy(); yy=np.mgrid[0:g.shape[0]][:,None]/Z; g[...,3]*=np.clip((yy-95)/60,0,1); g[...,:3]=g[...,:3]*.55+np.array((.80,.74,.50))*.45; over(c,pm(g),-300*Z,290*Z)
    (general(c,62,432,1.0,(.50,.36,.34)) if gen else None); fog(c,500,80,.75,(.97,.88,.62),3)
    # two giants: one leans in from the left over them, one sits like a hill at the right
    if giants:
        dr=load(F+'drake-sit.png'); giant(c,dr,(600,60),*dr_,False,(.64,.58,.44),.28,2.4,(330,470)); eye(c,*drake_eye(*dr_),16.8*dr_[1],10*dr_[1],(.35,.20),.30)
        gl=load(F+'golem2.png'); giant(c,gl,(366,300),*gl_,-3,False,(.55,.56,.44),.36,2.1,low); [eye(c,x,y,44*gl_[1],23*gl_[1],(-.42,.10),.36) for x,y in(ge or golem_eyes(*gl_))]
    fog(c,560,70,.85,(.93,.88,.64),5); fog(c,430,60,.35,(.99,.90,.66),8)
    near=load(A+'backdrops/w1sunrise-near.webp'); near=size(near,820*Z,820*Z*near.shape[0]/near.shape[1])[:,::-1]; near[...,:3]=near[...,:3]*.60+np.array((.62,.62,.40))*.25; over(c,pm(near),-330*Z,330*Z); fog(c,585,46,.8,(.86,.86,.62),9)
    # shafts of light from the sun's side through the crowns
    sh=np.zeros((H*Z,W*Z),np.float32)
    for a,w_,o in((-38,16,.5),(-24,26,.8),(-10,14,.5),(4,30,.7),(18,18,.45)):
        t=np.radians(a+38); d=np.abs((XX-sun[0]+60)*np.sin(t)-(YY-sun[1]+190)*np.cos(t)); sh+=np.clip(1-d/w_,0,1)*o*((XX-sun[0]+60)*np.cos(t)+(YY-sun[1]+190)*np.sin(t)>0)
    sh=blur(sh,10)*np.clip((YY-150)/120,0,1)*np.clip((640-YY)/220,0,1); c[:]=c+(np.array((1.,.93,.68))-c)*(sh*.24).clip(0,1)[...,None]
    return c
def folds(c,e,m): # the letter: a flap with its shadow, the folds, a seal
    pt=lambda a,b: (e[0]*(1-a)+e[1]*a)*(1-b)+(e[3]*(1-a)+e[2]*a)*b
    flap=np.zeros((H*Z,W*Z),np.uint8); cv2.fillPoly(flap,[np.round(np.array([pt(0,0),pt(1,0),pt(.5,.60)])*Z*8).astype(np.int32)],255,cv2.LINE_AA,3); f=flap/255.; sh=np.clip(blur(np.roll(f,int(1.2*Z),0),2.4)-f,0,1)*m[...,0]; c*=(1-sh*.42)[...,None]; c[:]=c+(np.array((1.,.96,.84))-c)*(f*m[...,0]*.55)[...,None]
    for a,b in((pt(0,0),pt(.5,.6)),(pt(1,0),pt(.5,.6)),(pt(0,1),pt(.36,.50)),(pt(1,1),pt(.64,.50))): z=np.zeros((H*Z,W*Z),np.uint8); cv2.line(z,tuple(np.round(a*Z*8).astype(int).tolist()),tuple(np.round(b*Z*8).astype(int).tolist()),255,2,cv2.LINE_AA,3); z=z[...,None]/255.*.7; c[:]=c*(1-z)+np.array((.42,.27,.17))*z
    sx,sy_=pt(.5,.58); glow(c,sx,sy_,3.6,3.6,(.45,.06,.10),1.,.25); glow(c,sx,sy_,3.0,3.0,(.82,.16,.22),1.,.3); glow(c,sx-1,sy_-1,1.1,1.1,(1.,.62,.58),.9,.7)
def dot(c,dx=0,dy=0,right=False):
    # Dot, late, with the letter
    d=load(T+'dotfly.png')[:,::(1 if right else -1)]; dw=sunlit(warp(d.copy(),(d.shape[1]/2,d.shape[0]/2),(360+dx,262+dy),.30,8),**{**SUN,'body':.15}); lay_(c,dw); e=(np.array([(348,284),(372,289),(369,305),(345,300)],float)+[dx+(7 if right else -2),dy-5.5]); m=np.zeros((H*Z,W*Z),np.uint8); cv2.fillPoly(m,[np.round(e*Z*8).astype(np.int32)],255,cv2.LINE_AA,3); m=m/255.; o=cv2.dilate(m,np.ones((5,5)))[...,None]; c[:]=c*(1-o)+np.array((.20,.12,.08))*o; c[:]=c*(1-m[...,None])+np.array((.99,.94,.82))*m[...,None]
    folds(c,e,m[...,None])
LATE=None
def ss_(a,b): return np.clip((YY-a)/(b-a),0,1)
def two_and_him(c):
    arm,body,near_,far_=pokeyhang(); k=.50*SC/2; R=RR; fist=np.array(FIST); FI=np.array((312,-51.)); ps=body.shape
    rot=lambda v,dg:(np.cos(np.radians(dg))*v[0]-np.sin(np.radians(dg))*v[1],np.sin(np.radians(dg))*v[0]+np.cos(np.radians(dg))*v[1]); T_=lambda x,y:tuple(fist+np.array(rot(((x-FI[0])*.50*SC,(y-FI[1])*.50*SC),R)))
    q=lambda x,y:(two.K*(x+20),two.K*(y+20)); body[...,3]*=1-poly(ps,P([(20,-20),(290,-20),(290,120),(232,160),(190,172),(150,176),(110,172),(84,160),(20,140)]),1.)
    wa=warp(arm,q(140+215,175+59),T_(215,172),k*1.30,R); wb=warp(body,q(146,300),T_(146,300),k,R); wf=warp(far_,q(128,318),T_(178,344),k*1.42,R-26); wn=warp(near_,q(80,305),T_(104,356),k*1.38,R+3)
    hd,U=sleepy(); wh=warp(hd,(338*U,300*U),T_(152,170),.50*SC*.745/U,HT)
    bod,mar,claw=meecaone(); bod,lon,pad=reach(bod,46); km=ME*SC/2; f=ME; grab=np.array(T_(104,356))+np.array(rot(((74-80)*1.38*.5*SC,(376-305)*1.38*.5*SC),R+3)); Rm=RM_; M_=lambda x,y:tuple(grab+np.array(rot(((x-110)*f*SC,(y-34+46)*f*SC),Rm)))
    mb=warp(bod,q(110,200),M_(110,200),km,Rm); ma=warp(mar,q(200,236),M_(188,238),km,Rm+AR); ml=warp(lon,(two.K*130,two.K*220+pad),M_(110,200),km,Rm)
    w2={**SUN,'wash':(1.16,1.07,.94)}; po=sunlit(merge(wa,wf,wb),**SUN); globals().__setitem__('LATE',sunlit(wa,**SUN)*(1-ss_(fist[1]+12*SC,fist[1]+17*SC))[...,None]); leg=sunlit(wn,**SUN); he=sunlit(wh,**SUN); me=sunlit(merge(ma,mb),**w2); lo=sunlit(ml,**{**w2,'body':.25})
    lay_(c,po); d=blur(np.roll(wh[...,3],int(5*SC*Z),0),3*SC*Z)*po[...,3]*.42; c*=(1-d)[...,None]; lay_(c,he); drop(c,me,4,3,4,.30); lay_(c,me); drop(c,leg,2,2,3,.30); lay_(c,leg); d=blur(np.roll(np.roll(ml[...,3],int(4*SC*Z),1),int(2*Z),0),2.5*SC*Z)*np.maximum(me[...,3],leg[...,3])*.38; c*=(1-d)[...,None]; lay_(c,lo)
    # the crocodile out of the mist, crown on, mouth open, hoping
    if CR is None: return
    cr=load(T+'loud.png'); cr[...,:3]=cr[...,:3]**.66*np.array((1.10,1.06,.82)); w=warp(cr,(690,120),(CR[0],CR[1]),CR[2],CR[3],True); w=w*np.clip((CF-YY)/60,0,1)[...,None]; cw=sunlit(w,**{**SUN,'body':.30}); drop(c,cw,-3,5,6,.3); lay_(c,cw); XE=(690-640)*CR[2],(72-120)*CR[2]; t=np.radians(CR[3]); eye(c,CR[0]+XE[0]*np.cos(t)-XE[1]*np.sin(t),CR[1]+XE[0]*np.sin(t)+XE[1]*np.cos(t),5.4*CR[2]/.66,4.8*CR[2]/.66,(-.38,-.45),.05)
def moment(raw=False):
    c=ground(); two_and_him(c)
    fog(c,640,34,.55,(.72,.78,.58),12)
    dot(c)
    for i,(x,y,r,a) in enumerate([(238,476,5.4,20),(214,412,4.4,70),(96,426,3.4,10),(80,406,2.9,-50),(70,418,2.3,30),(116,400,3.8,40)]): petal(c,x,y,r,a)
    return c if raw else close(c,'poster-H')
def petals(c,L):
    for x,y,r,a in L: petal(c,x,y,r,a)
def figure(n): return np.asarray(Image.open(T+f'pose-{n}.png').convert('RGBA')).astype(np.float32)/255
def crown(): # the log has a crown
    c=ground(((118,232),.52,17),None,((316,346),.43),None,(400,520)); k=.60
    cr=load(F+'crocus2.png'); cr[...,:3]=cr[...,:3]**.86*np.array((1.06,1.02,.84)); w=warp(cr,(380,80),(203,530),k,-2); w=w*np.clip((668-YY)/46,0,1)[...,None]; w=sunlit(w,**{**SUN,'body':.24}); drop(c,w,0,8,8,.30); lay_(c,w)
    f=figure('W'); fw=warp(f,(600,800),(150,536),.292); q=sunlit(fw,**SUN); d=blur(np.roll(np.roll(fw[...,3],12,1),15,0),12)*w[...,3]*.5; c*=(1-d)[...,None]; lay_(c,q); eye(c,331.6,536.4,5.2,4.2,(-.35,-.35),.10)
    return c
def quiet(): # the two, and the whole story behind them
    c=ground(((118,232),.52,17),None,((330,306),.45),None,(420,540))
    l=load(F+'log.png'); k=430/l.shape[1]; w=warp(l,(l.shape[1]/2,0),(206,574),k); w=sunlit(w,**{**SUN,'body':.2}); drop(c,w,0,6,8,.3); lay_(c,w)
    f=figure('B'); fw=warp(f,(400,798),(200,606),.43); d=blur(np.roll(np.roll(fw[...,3],26,1),8,0),12)*w[...,3]*.5; c*=(1-d)[...,None]; lay_(c,sunlit(fw,**SUN)); return c
FERN=((-52,800,1.15,4,False,2.8),(440,776,1.14,-12,True,2.8))
def hold(c): # his fist over the sign's lower edge
    if LATE is not None: drop(c,LATE,2,3,2.5,.45); lay_(c,LATE)
def close(c,name,ui=True):
    fe=load(A+'w3-36/fern.webp'); fe[...,:3]=fe[...,:3]*np.array((.34,.36,.30))
    for x,y,k,d,f,sf in FERN: put(c,fe,(120,200),(x,y),k,d,f,sf)
    go2.grad(c,640,735,(.05,.09,.07),.92); canopy(c); sign(c,3.2); hold(c); (buttons(c) if ui else None); i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+name+'.png'); return i
if __name__=='__main__':
    for n in sys.argv[2:] or ['H']:
        i=moment() if n=='H' else None
        if n=='K': c=crown(); dot(c,4,-22); petals(c,[(60,470,4.6,20),(96,448,3.6,-30),(40,440,3.2,40),(74,420,2.6,10),(58,404,2.2,60)]); i=close(c,'poster-K')
        if n=='Q': c=quiet(); dot(c,4,-22); petals(c,[(90,500,5.2,20),(62,470,4.4,-30),(96,448,3.6,-30),(40,440,3.2,40),(74,420,2.6,10),(58,404,2.2,60)]); i=close(c,'poster-Q')
        i.resize((824,1570),1).save(S+'l.png')
