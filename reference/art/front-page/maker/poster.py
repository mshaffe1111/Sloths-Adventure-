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
def meecaone():
    a=big('meecaone'); sh=a.shape; face=a[int((185+20)*K),int((190+20)*K),:3].copy()
    mix(a,stroke(sh,P(cur((199,166),(212,172),(228,172))),8,2.),face) # her mouth: open, she has something to say
    m=poly(sh,P(np.vstack([cur((196,166),(212,164),(231,160)),cur((231,160),(228,180),(213,190),(200,182),(196,166))])),.8); mix(a,cv2.dilate(m,np.ones((7,7))),(.17,.09,.07)); mix(a,m,(.45,.16,.16)); mix(a,poly(sh,P(cur((203,182),(212,177),(224,180),(214,189),(203,182))),.8),(.86,.48,.48))
    mix(a,stroke(sh,P(cur((166,110),(178,101),(194,104))),7,2.),face*1.02); mix(a,stroke(sh,P([(166,103),(180,98),(196,106)]),4.),(.22,.14,.10)) # her brow
    arm=part(a,poly(sh,P([(186,212),(226,200),(246,178),(262,158),(284,134),(306,124),(324,142),(300,176),(290,200),(262,228),(230,254),(206,262),(196,240)]),.8)); bod=part(a,1-poly(sh,P([(190,213),(226,201),(238,186),(262,158),(280,128),(300,112),(345,120),(345,160),(310,190),(298,214),(268,244),(234,268),(207,270),(199,246)]),.8)); claws=part(a,poly(sh,P([(92,14),(132,14),(132,42),(120,43),(104,41),(92,44)]),.6))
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
def eye(c,x,y,rx,ry,look,lid=.25): # a lit eye in the mist
    glow(c,x,y,rx*2.6,rx*2.3,(1.,.84,.40),.42,2.); e=np.clip((1-((XX-x)/rx)**2-((YY-y)/ry)**2)*ry*Z*.5,0,1)*np.clip((YY-(y-ry+2*ry*lid))*Z,0,1); c[:]=c*(1-e[...,None])+np.array((1.,.88,.50))*e[...,None]; p=np.clip((1-((XX-x-look[0]*rx)/(ry*.55))**2-((YY-y-look[1]*ry)/(ry*.62))**2)*ry*Z*.3,0,1)*e; c[:]=c*(1-p[...,None])+np.array((.14,.10,.08))*p[...,None]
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
CR=(212,616,.66,20)
DE=(120,241)
SUN=dict(wash=(1.02,.95,.83),rim=(1.,.76,.38),amt=.42,cool=(.50,.58,.74),body=.50)
def ground(dr_=((140,262),.56,17),de=None,gl_=((338,420),.43),ge=((295,402),(380.5,397.5)),low=(470,590)):
    fogc=(.97,.84,.60); c=ramp([(0,(.93,.62,.50)),(.20,(.98,.74,.52)),(.42,(.99,.86,.62)),(.60,(.88,.86,.66)),(1,(.22,.34,.28))]); sun=(66,372)
    sky=load(A+'backdrops/w1sun2-sky.webp'); sky=size(sky,900*Z,900*Z*sky.shape[0]/sky.shape[1]); over(c,pm(sky),-470*Z,-30*Z,.75)
    glow(c,*sun,330,280,(1.,.86,.52),.75,1.3); glow(c,*sun,46,46,(1.,.97,.82),1.,.16); glow(c,*sun,120,110,(1.,.93,.66),.6,1.6)
    far=load(A+'backdrops/w1sunrise-far.webp'); far=size(far,900*Z,900*Z*far.shape[0]/far.shape[1]); g=far.copy(); yy=np.mgrid[0:g.shape[0]][:,None]/Z; g[...,3]*=np.clip((yy-95)/60,0,1); g[...,:3]=g[...,:3]*.55+np.array((.80,.74,.50))*.45; over(c,pm(g),-300*Z,290*Z)
    general(c,62,432,1.0,(.50,.36,.34)); fog(c,500,80,.75,(.97,.88,.62),3)
    # two giants: one leans in from the left over them, one sits like a hill at the right
    dr=load(F+'drake-sit.png'); giant(c,dr,(600,60),*dr_,False,(.56,.52,.42),.34,2.2,(330,470)); eye(c,*(de or DE),9.4,5.6,(.45,.25),.34)
    gl=load(F+'golem2.png'); giant(c,gl,(366,300),*gl_,-3,False,(.47,.50,.40),.40,1.9,low); [eye(c,x,y,20,10.5,(-.42,.10),.34) for x,y in ge]
    fog(c,560,70,.85,(.93,.88,.64),5); fog(c,430,60,.35,(.99,.90,.66),8)
    near=load(A+'backdrops/w1sunrise-near.webp'); near=size(near,820*Z,820*Z*near.shape[0]/near.shape[1])[:,::-1]; near[...,:3]=near[...,:3]*.60+np.array((.62,.62,.40))*.25; over(c,pm(near),-330*Z,330*Z); fog(c,585,46,.8,(.86,.86,.62),9)
    # shafts of light from the sun's side through the crowns
    sh=np.zeros((H*Z,W*Z),np.float32)
    for a,w_,o in((-38,16,.5),(-24,26,.8),(-10,14,.5),(4,30,.7),(18,18,.45)):
        t=np.radians(a+38); d=np.abs((XX-sun[0]+60)*np.sin(t)-(YY-sun[1]+190)*np.cos(t)); sh+=np.clip(1-d/w_,0,1)*o*((XX-sun[0]+60)*np.cos(t)+(YY-sun[1]+190)*np.sin(t)>0)
    sh=blur(sh,10)*np.clip((YY-150)/120,0,1)*np.clip((640-YY)/220,0,1); c[:]=c+(np.array((1.,.93,.68))-c)*(sh*.24).clip(0,1)[...,None]
    return c
def dot(c,dx=0,dy=0):
    # Dot, late, with the letter
    d=load(T+'dotfly.png')[:,::-1]; dw=sunlit(warp(d.copy(),(d.shape[1]/2,d.shape[0]/2),(360+dx,262+dy),.30,8),**{**SUN,'body':.15}); lay_(c,dw); e=(np.array([(348,284),(372,289),(369,305),(345,300)],float)+[dx,dy]); m=np.zeros((H*Z,W*Z),np.uint8); cv2.fillPoly(m,[np.round(e*Z*8).astype(np.int32)],255,cv2.LINE_AA,3); m=m/255.; o=cv2.dilate(m,np.ones((5,5)))[...,None]; c[:]=c*(1-o)+np.array((.20,.12,.08))*o; c[:]=c*(1-m[...,None])+np.array((.99,.94,.82))*m[...,None]
    fl=np.zeros((H*Z,W*Z),np.uint8); cv2.polylines(fl,[np.round((np.array([(348,284),(359,296),(372,289)])+[dx,dy])*Z*8).astype(np.int32)],False,255,3,cv2.LINE_AA,3); fl=fl[...,None]/255.; c[:]=c*(1-fl*.8)+np.array((.35,.22,.16))*fl*.8; glow(c,358.5+dx,295.5+dy,2.6,2.6,(.80,.16,.22),1.,.4)
def moment():
    c=ground()
    # he, by one arm from the name's own vine; she by his foot
    arm,body,near_,far_=pokeyhang(); k=.50/2; R=11; fist=np.array((300.,178.)); pv=(two.K*(20+215),two.K*(20+175)); FI=np.array((312,-51.))
    rot=lambda v,dg:(np.cos(np.radians(dg))*v[0]-np.sin(np.radians(dg))*v[1],np.sin(np.radians(dg))*v[0]+np.cos(np.radians(dg))*v[1]); T_=lambda x,y:tuple(fist+np.array(rot(((x-FI[0])*.50,(y-FI[1])*.50),R)))
    q=lambda x,y:(two.K*(x+20),two.K*(y+20))
    vine(c,[(294,110),(297,145),tuple(fist+(2,0)),(314,200),(311,222),(318,240)],5.0,(.30,.40,.15)); 
    wa=warp(arm,q(140+215,175+59),T_(215,175),k*1.30,R); wb=warp(body,q(146,300),T_(146,300),k,R); wf=warp(far_,q(125,312),T_(182,362),k*1.38,R-7); wn=warp(near_,q(80,305),T_(104,356),k*1.38,R+5)
    bod,mar,claw=meecaone(); km=.47/2; grab=np.array(T_(104,356))+np.array(rot(((88-80)*1.38*.5,(385-305)*1.38*.5),R+5)); Rm=15; M_=lambda x,y:tuple(grab+np.array(rot(((x-110)*.47,(y-34)*.47),Rm)))
    mb=warp(bod,q(110,34),tuple(grab),km,Rm); ma=warp(mar,q(200,236),M_(188,238),km,Rm+44); mc_=warp(claw,q(110,34),tuple(grab),km,Rm)
    po=sunlit(merge(wa,wf,wb),**SUN); leg=sunlit(wn,**SUN); me=sunlit(merge(ma,mb),**{**SUN,'wash':(1.16,1.07,.94)}); cl=sunlit(mc_,**{**SUN,'body':0.})
    lay_(c,po); drop(c,me,4,3,4,.30*1); lay_(c,me); lay_(c,leg); lay_(c,cl)
    # the crocodile out of the mist, crown on, mouth open, hoping
    cr=load(T+'loud.png'); cr[...,:3]=cr[...,:3]**.66*np.array((1.10,1.06,.82)); w=warp(cr,(690,120),(CR[0],CR[1]),CR[2],CR[3],True); w=w*np.clip((735-YY)/60,0,1)[...,None]; cw=sunlit(w,**{**SUN,'body':.30}); drop(c,cw,-3,5,6,.3); lay_(c,cw); XE=(690-640)*CR[2],(72-120)*CR[2]; t=np.radians(CR[3]); eye(c,CR[0]+XE[0]*np.cos(t)-XE[1]*np.sin(t),CR[1]+XE[0]*np.sin(t)+XE[1]*np.cos(t),5.4,4.8,(-.38,-.45),.05)
    fog(c,640,34,.55,(.72,.78,.58),12)
    dot(c)
    for i,(x,y,r,a) in enumerate([(232,452,5.6,20),(150,418,5.0,-30),(118,398,4.4,40),(182,388,4.8,70),(92,424,3.4,10),(78,404,2.9,-50),(70,418,2.3,30),(140,470,5.2,-10)]): petal(c,x,y,r,a)
    return close(c,'poster-H')
def petals(c,L):
    for x,y,r,a in L: petal(c,x,y,r,a)
def figure(n): return np.asarray(Image.open(T+f'pose-{n}.png').convert('RGBA')).astype(np.float32)/255
def crown(): # the log has a crown
    c=ground(((118,232),.52,17),(86,212.5),((316,346),.43),((273,328),(358.5,323.5)),(400,520)); k=.60
    cr=load(F+'crocus2.png'); cr[...,:3]=cr[...,:3]**.86*np.array((1.06,1.02,.84)); w=warp(cr,(380,80),(203,530),k,-2); w=w*np.clip((668-YY)/46,0,1)[...,None]; w=sunlit(w,**{**SUN,'body':.24}); drop(c,w,0,8,8,.30); lay_(c,w)
    f=figure('W'); fw=warp(f,(600,800),(150,536),.292); q=sunlit(fw,**SUN); d=blur(np.roll(np.roll(fw[...,3],12,1),15,0),12)*w[...,3]*.5; c*=(1-d)[...,None]; lay_(c,q); eye(c,331.6,536.4,5.2,4.2,(-.35,-.35),.10)
    return c
def quiet(): # the two, and the whole story behind them
    c=ground(((118,232),.52,17),(86,212.5),((330,306),.45),((285,287),(374.5,282.5)),(420,540))
    l=load(F+'log.png'); k=430/l.shape[1]; w=warp(l,(l.shape[1]/2,0),(206,574),k); w=sunlit(w,**{**SUN,'body':.2}); drop(c,w,0,6,8,.3); lay_(c,w)
    f=figure('B'); fw=warp(f,(400,798),(200,606),.43); d=blur(np.roll(np.roll(fw[...,3],26,1),8,0),12)*w[...,3]*.5; c*=(1-d)[...,None]; lay_(c,sunlit(fw,**SUN)); return c
def close(c,name):
    fe=load(A+'w3-36/fern.webp'); fe[...,:3]=fe[...,:3]*np.array((.34,.36,.30))
    for x,y,k,d,f,sf in((-26,782,1.18,8,False,2.8),(440,776,1.14,-12,True,2.8)): put(c,fe,(120,200),(x,y),k,d,f,sf)
    go2.grad(c,640,735,(.05,.09,.07),.92); canopy(c); sign(c,3.2); buttons(c); i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+name+'.png'); return i
if __name__=='__main__':
    for n in sys.argv[2:] or ['H']:
        i=moment() if n=='H' else None
        if n=='K': c=crown(); dot(c,4,-22); petals(c,[(60,470,4.6,20),(96,448,3.6,-30),(40,440,3.2,40),(74,420,2.6,10),(58,404,2.2,60)]); i=close(c,'poster-K')
        if n=='Q': c=quiet(); dot(c,4,-22); petals(c,[(90,500,5.2,20),(62,470,4.4,-30),(96,448,3.6,-30),(40,440,3.2,40),(74,420,2.6,10),(58,404,2.2,60)]); i=close(c,'poster-Q')
        i.resize((824,1570),1).save(S+'l.png')
