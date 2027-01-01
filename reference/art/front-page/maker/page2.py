"""page2.py (ART-W6): the new player's page with the PICKED paintings: him (pr-s1), her (a pick, or the real one as she is)."""
import pick; from pick import *
import asis as AS
HIM,CLAW,EXT=him(); KING=king(); HER=her(); HA=dict(hand=(243,150),claws=[(170,70),(310,70),(310,150),(285,196),(235,192),(200,180),(170,170)])
PSUN={**SUN,'body':.17,'cool':(.62,.60,.64),'amt':.0,'wash':(1.02,.97,.88)}
def duo2(c,at,kp,dp,km,dm,g=(410,1168)): # at: where his arm goes behind the sign's lower edge
    R0=(675,EXT+262-104); g=(g[0],g[1]+EXT); t=np.radians(dp); f=lambda p:np.array(at)+np.array(((p[0]-R0[0])*np.cos(t)-(p[1]-R0[1])*np.sin(t),(p[0]-R0[0])*np.sin(t)+(p[1]-R0[1])*np.cos(t)))*kp; W1=lambda a:warp(a,R0,at,kp,dp); an=f(g); W2=lambda a:warp(a,HA['hand'],an,km,dm)
    w=sunlit(W1(HIM),**PSUN); me=sunlit(W2(HER),**{**PSUN,'wash':(1.05,.99,.90)})
    foot=w*W1(np.dstack([np.ones_like(HIM[...,:3]),reg(HIM.shape,[(350,g[1]+26),(470,g[1]+26),(470,1260+EXT),(350,1260+EXT)])]))[...,3:]; cl=me*W2(np.dstack([np.ones_like(HER[...,:3]),reg(HER.shape,HA['claws'],1.5)]))[...,3:]
    drop(c,w,3,4,5,.16); lay_(c,w); drop(c,me,3,3,4,.28); lay_(c,me); drop(c,cl,1,1,1.5,.30); return f
def croc2(c,to,k,deg=0,low=None): # the king out of the water, rings round him
    w=sunlit(warp(KING,(450,600),to,k,deg),**{**PSUN,'wash':(1.04,.99,.86)}); lay_(c,w*(1 if low is None else np.clip((low-PO.YY)*.6,0,1)[...,None]))
def hook(c,to,k,deg): w=sunlit(warp(CLAW,(683,92),to,k,deg),**PSUN); drop(c,w,2,3,2,.5); lay_(c,w)
def up(name='p2-up'):
    FN.setup(412,785); c=ground(); duo2(c,(284,170),.236,0,.246,15); croc2(c,(346,664),.172); petals(c,[(150,470,4.6,20),(122,440,4.0,70),(96,426,3.4,10),(80,406,2.9,-50),(70,418,2.3,30)]); dot(c)
    fe=load(A+'w3-36/fern.webp'); fe[...,:3]=fe[...,:3]*np.array((.34,.36,.30)); [put(c,fe,(120,200),(x,y),k,d,f,s_) for x,y,k,d,f,s_ in((-52,800,1.15,4,False,2.8),(486,822,1.0,-8,True,2.8))]; go2.grad(c,640,735,(.05,.09,.07),.92); canopy(c); sign(c,3.2); AS.squirrel(c,86,54,36); hook(c,(289,62),.235,4); buttons(c); i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+name+'.png'); return i
def side(name='p2-side'):
    FN.setup(844,390); k,ox,oy=1.507,-60,-196; c=cv2.warpAffine(V,np.array([[k*Z*560/V.shape[1],0,ox*Z],[0,k*Z*520/V.shape[0],oy*Z]]),(844*Z,390*Z),borderMode=cv2.BORDER_REPLICATE).clip(0,1); general(c,108,238,.9,(.50,.36,.34)); far(c,'dragon',(900,210),(112,104),.50,0,.52,(150,270)); far(c,'stone',(570,600),(232,258),.58,0,.46,(296,356)); fog(c,336,46,.6,(.95,.88,.64),5)
    duo2(c,(542,150),.182,50,.172,40); croc2(c,(458,410),.135); petals(c,[(330,196,4.4,70),(292,172,4.2,20),(246,166,3.6,-30),(206,178,3.0,40),(172,196,2.5,10)]); dot(c,-130,-172,True)
    fe=load(A+'w3-36/fern.webp'); fe[...,:3]=fe[...,:3]*np.array((.34,.36,.30)); [put(c,fe,(120,200),(x,y),k,d,f,s_) for x,y,k,d,f,s_ in((-4,404,.95,10,False,2.6),(130,430,.62,-4,True,2.2),(570,446,.62,-8,True,2.4),(850,400,.9,-12,True,2.8))]; m=(np.clip((PO.XX-480)/150,0,1)*.45*np.clip((PO.YY-170)/90,0,1))[...,None]; c[:]=c*(1-m)+np.array((.05,.09,.07))*m
    q=load(A+'w1-1113/w15-leafcurtain.webp'); q[...,:3]=q[...,:3]*np.array((.46,.50,.42)); [put(c,q,(316,0),(x,y),k,0,f,s_) for x,y,k,s_,f in((120,-196,.60,2.4,False),(420,-206,.60,2.4,True),(720,-190,.62,2.4,False))]
    t=load(T+'name.png'); [vine(c,[(x-4,-6),(x+2,6),(x,26)],3.6) for x in(570,740)]; w=sunlit(warp(t,(550,0),(665,-3),.2836,-3.),**{**SUN,'body':.0,'amt':.3}); drop(c,w,3,7,6,.38); lay_(c,w); AS.squirrel(c,640,35,30,True); hook(c,(566,38),.19,20)
    u=np.asarray(Image.open(S+'fp/ui-844-a.png').convert('RGBA')).astype(np.float32)/255
    for x,y,X,Y in((739,35.6,31,29),(801,35.8,84,29)): r=26; R_=int((r+2)*4); t=u[int(y*4)-R_:int(y*4)+R_,int(x*4)-R_:int(x*4)+R_].copy(); yy,xx=np.mgrid[0:t.shape[0],0:t.shape[1]]; t[...,3]*=np.clip(r*4-np.hypot(xx-R_,yy-R_),0,1); lay_(c,warp(t,(R_,R_),(X,Y),.74/4))
    b=np.asarray(Image.open(S+'fp/start-412.png').convert('RGBA')).astype(np.float32)/255; t=b[int(596*4):int(688*4),int(38*4):int(374*4)]; w=warp(t,(168*4,0),(664,238),.80/4); drop(c,w,0,4,4,.4); lay_(c,w); t=u[int(232*4):int(326*4),int(428*4):int(826*4)]; lay_(c,warp(t,(199*4,0),(664,318),.72/4)); i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+name+'.png'); return i
def small(name='p2-small'): # 360x640: the same, sign and board closer
    FN.setup(412,785); c=ground(); duo2(c,(284,168),.208,0,.214,15); croc2(c,(346,616),.165); petals(c,[(150,450,4.6,20),(122,430,4.0,70),(96,420,3.4,10),(80,404,2.9,-50)]); dot(c,0,-14)
    fe=load(A+'w3-36/fern.webp'); fe[...,:3]=fe[...,:3]*np.array((.34,.36,.30)); [put(c,fe,(120,200),(x,y),k,d,f,s_) for x,y,k,d,f,s_ in((-52,764,1.15,4,False,2.8),(486,790,1.0,-8,True,2.8))]; go2.grad(c,600,690,(.05,.09,.07),.92); canopy(c); sign(c,3.2); AS.squirrel(c,86,54,36); hook(c,(289,62),.235,4); f=.874; i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)).resize((360*Z,int(785*f*Z)),1).crop((0,8*Z,360*Z,648*Z)); FN.setup(360,640); c=np.asarray(i).astype(np.float32)/255; c=c.copy()
    rnd(c,309.4,35.4,25,292,25,.84); rnd(c,369.5,36.6,23,336,25,.84); b=np.asarray(Image.open(S+'fp/start-412.png').convert('RGBA')).astype(np.float32)/255; t=b[int(596*4):int(688*4),int(38*4):int(374*4)]; w=warp(t,(168*4,0),(180,519),.70/4); drop(c,w,0,4,4,.4); lay_(c,w); u=np.asarray(Image.open(S+'fp/ui-412-a.png').convert('RGBA')).astype(np.float32)/255; t=u[int(668*4):int(770*4),int(16*4):int(396*4)]; lay_(c,warp(t,(190*4,0),(180,582),.56/4)); i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+name+'.png'); return i
if __name__=='__main__':
    i,j,k_=up(),side(),small(); o=Image.new('RGB',(1900,1570)); o.paste(k_.resize((540,960),1),(626,595)); o.paste(i.crop((560,1080,960,1380)).resize((700,525),1),(1180,595)); o.paste(i.crop((130,60,700,520)).resize((560,452),1),(1180,1118)); o.paste(i.resize((618,1178),1),(0,0)); o.paste(j.resize((1270,587),1),(626,0)); o.save(S+'l.png')
