"""poster2.py (ART-W6, 1-1): the moment on the small phone (360x640) and sideways (844x390)."""
import sys; sys.argv=['x','.']; import poster as PO, go2
from poster import *
T=PO.T
def setup(w,h):
    PO.W,PO.H=w,h; PO.YY,PO.XX=np.mgrid[0:h*Z,0:w*Z].astype(np.float32)/Z
def small(): # the same painting on 360x640, its foot cut shorter
    PO.SC,PO.CR=.84,(238,584,.60,24); c=moment(True); i=close(c,'small-raw',False); f=.874; i=i.resize((360*Z,int(785*f*Z)),1).crop((0,8*Z,360*Z,648*Z)); setup(360,640); c=np.asarray(i).astype(np.float32)/255; go2_=go2
    y=PO.YY[...,None]; m=np.clip((y-520)/70,0,1)*.9; c=c*(1-m)+np.array((.05,.09,.07))*m; c=c.astype(np.float32)
    rnd(c,309.4,35.4,25,292,25,.84); rnd(c,369.5,36.6,23,336,25,.84)
    b=np.asarray(Image.open(S+'fp/start-412.png').convert('RGBA')).astype(np.float32)/255; t=b[int(596*4):int(688*4),int(38*4):int(374*4)]; w=warp(t,(168*4,0),(180,515),.72/4); drop(c,w,0,4,4,.4); lay_(c,w)
    u=np.asarray(Image.open(S+'fp/ui-412-a.png').convert('RGBA')).astype(np.float32)/255; t=u[int(668*4):int(770*4),int(16*4):int(396*4)]; lay_(c,warp(t,(190*4,0),(180,579),.58/4))
    i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+'poster-small.png'); return i
def side():
    setup(844,390); W,H=844,390; c=ramp([(0,(.96,.68,.50)),(.25,(.99,.80,.56)),(.52,(.99,.88,.64)),(.72,(.88,.86,.66)),(1,(.30,.42,.32))],H*Z); sun=(70,188)
    sky=load(A+'backdrops/w1sun2-sky.webp'); sky=size(sky,1000*Z,1000*Z*sky.shape[0]/sky.shape[1]); over(c,pm(sky),-90*Z,-150*Z,.25)
    glow(c,*sun,420,230,(1.,.86,.52),.75,1.3); glow(c,*sun,34,34,(1.,.97,.82),1.,.16); glow(c,*sun,100,90,(1.,.93,.66),.6,1.6)
    far=load(A+'backdrops/w1sunrise-far.webp'); far=size(far,1000*Z,1000*Z*far.shape[0]/far.shape[1]); g=far.copy(); yy=np.mgrid[0:g.shape[0]][:,None]/Z; g[...,3]*=np.clip((yy-95)/60,0,1); g[...,:3]=g[...,:3]*.55+np.array((.80,.74,.50))*.45; over(c,pm(g),-60*Z,70*Z)
    general(c,96,216,.9,(.50,.36,.34)); fog(c,262,50,.7,(.97,.88,.62),3)
    dr=load(F+'drake-sit.png'); k=.42; giant(c,dr,(600,60),(118,104),k,17,False,(.56,.52,.42),.34,2.,(150,270)); eye(c,*PO.drake_eye((118,104),k,17),16.8*k,10*k,(.35,.2),.30)
    gl=load(F+'golem2.png'); k=.31; X,Y=262,262; giant(c,gl,(366,300),(X,Y),k,-3,False,(.47,.50,.40),.40,1.7,(300,362)); [eye(c,X+dx*k/.43,Y+dy*k/.43,44*k,23*k,(.42,.05),.34) for dx,dy in((-43,-18),(42.5,-22.5))]
    fog(c,310,40,.85,(.93,.88,.64),5); near=load(A+'backdrops/w1sunrise-near.webp'); near=size(near,980*Z,980*Z*near.shape[0]/near.shape[1])[:,::-1]; near[...,:3]=near[...,:3]*.60+np.array((.62,.62,.40))*.25; over(c,pm(near),-60*Z,110*Z); fog(c,330,34,.8,(.86,.86,.62),9)
    PO.SC,PO.RR,PO.RM_,PO.FIST=.62,38,38,(527.,149.); PO.HT,PO.AR=8,10; PO.CR=(434,364,.47,22)
    PO.CF=440; two_and_him(c)
    petals(c,[(292,168,4.6,70),(246,158,4.2,20),(204,160,3.6,-30),(168,168,3.0,40),(138,180,2.5,10)])
    dot(c,-92,-172,True)
    fe=load(A+'w3-36/fern.webp'); fe[...,:3]=fe[...,:3]*np.array((.34,.36,.30))
    for x,y,k,d,f,sf in((-4,404,.95,10,False,2.6),(130,430,.62,-4,True,2.2),(560,440,.62,-8,True,2.4),(850,400,.9,-12,True,2.8)): put(c,fe,(120,200),(x,y),k,d,f,sf)
    m=(np.clip((PO.XX-430)/170,0,1)*.50*np.clip((PO.YY-120)/90,0,1))[...,None]; c[:]=c*(1-m)+np.array((.05,.09,.07))*m; go2.grad(c,300,390,(.05,.09,.07),.75) if c.shape[1]==go2.W*Z else None
    q=load(A+'w1-1113/w15-leafcurtain.webp'); q[...,:3]=q[...,:3]*np.array((.46,.50,.42))
    for x,y,k,sf,f in((120,-196,.60,2.4,False),(420,-206,.60,2.4,True),(720,-190,.62,2.4,False)): put(c,q,(316,0),(x,y),k,0,f,sf)
    t=load(T+'name.png'); [vine(c,[(x-4,-6),(x+2,6),(x,26)],3.6) for x in(570,740)]; w=sunlit(warp(t,(550,0),(665,-3),.2836,-3.),**{**SUN,'body':.0,'amt':.3}); drop(c,w,3,7,6,.38); lay_(c,w); PO.hold(c)
    u=np.asarray(Image.open(S+'fp/ui-844-a.png').convert('RGBA')).astype(np.float32)/255
    for x,y,X,Y in((739,35.6,31,29),(801,35.8,84,29)): r=26; R_=int((r+2)*4); t=u[int(y*4)-R_:int(y*4)+R_,int(x*4)-R_:int(x*4)+R_].copy(); yy,xx=np.mgrid[0:t.shape[0],0:t.shape[1]]; t[...,3]*=np.clip(r*4-np.hypot(xx-R_,yy-R_),0,1); lay_(c,warp(t,(R_,R_),(X,Y),.74/4))
    b=np.asarray(Image.open(S+'fp/start-412.png').convert('RGBA')).astype(np.float32)/255; t=b[int(596*4):int(688*4),int(38*4):int(374*4)]; w=warp(t,(168*4,0),(664,238),.80/4); drop(c,w,0,4,4,.4); lay_(c,w)
    t=u[int(232*4):int(326*4),int(428*4):int(826*4)]; lay_(c,warp(t,(199*4,0),(664,318),.72/4))
    i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+'poster-side.png'); return i
if __name__=='__main__':
    a=small(); i=side(); o=Image.new('RGB',(1688,780+1290)); o.paste(i.resize((1688,780),1),(0,0)); o.paste(a.resize((720,1280),1),(0,785)); h=Image.open(T+'poster-H.png').convert('RGB'); o.paste(h.resize((671,1280),1),(725,785)); o.save(S+'l.png')
