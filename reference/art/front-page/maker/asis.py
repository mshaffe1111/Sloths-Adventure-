"""asis.py (ART-W6): the moment with the two REAL drawings of ours, whole, as they are; only turned, sized and lit."""
import sys; ARG=sys.argv[1:]; sys.argv=['x','.']
import final as FN, poster as PO, group as GR
from final import *
D='/home/user/Sloths-Adventure-/reference/art/front-page/order/'
def white(n): # off its white ground
    a=np.asarray(Image.open(n).convert('RGB')).astype(np.float32)/255; bg=a.min(2)>.93; lb,_=nd.label(bg); e=np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])); m=~np.isin(lb,e[e>0]); l2,_=nd.label(m); m=nd.binary_fill_holes(l2==(np.bincount(l2.ravel())[1:].argmax()+1)); m=nd.binary_opening(m,iterations=2); al=np.clip((blur(nd.binary_erosion(m,iterations=3).astype(np.float32),2.2)-.3)/.4,0,1); ix=nd.distance_transform_edt(~nd.binary_erosion(m,iterations=5),return_distances=False,return_indices=True); q=a[ix[0],ix[1]]; w=nd.binary_erosion(m,iterations=5)[...,None]; return np.dstack([np.where(w,a,q),al]).astype(np.float32)
def ready(p,n,cloth,c_): # fur strokes in the fur only, soft round form, our line
    h=hsv(p); f=((h[0]>12)&(h[0]<44)&(h[1]>.24)&(h[2]>.32)).astype(np.float32)*p[...,3]; f=blur(f,2); two.fur(p,f,3,n,c=c_,amt=.09); two.form(p,p[...,3],60,.22); return p
PK=ready(white(D+'real-pokey-one-arm-up.png'),3200,0,(190,300)); MK=ready(white(D+'real-meeca-flying-arms-up.png'),3200,0,(270,300))
SOFT={**SUN,'body':.27,'cool':(.58,.60,.66),'amt':.36}
def squirrel(c,x,y,h,flip=False): from_=GR.drawn(load(F+'squirrel2.png')); ys,xs=np.nonzero(from_[...,3]>.3); w=warp(from_,((xs.min()+xs.max())/2,ys.max()),(x,y),h/(ys.max()-ys.min()),0,flip); w=sunlit(w,**SOFT); drop(c,w,2,2,2,.35); lay_(c,w)
def reg(sh,p,s_=2.): m=np.zeros(sh[:2],np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)],255,cv2.LINE_AA); return blur(m.astype(np.float32)/255,s_)
def part_(a,m): q=a.copy(); q[...,3]*=m; return q
def duo(c,fst,ks,dp,km,dm,lit=SUN): # he; she; his foot before her palm; her claws before his ankle; his claws before the log (the caller lays them last)
    g=(352,925); t=np.radians(dp); an=np.array(fst)+np.array(((g[0]-655)*np.cos(t)-(g[1]-135)*np.sin(t),(g[0]-655)*np.sin(t)+(g[1]-135)*np.cos(t)))*ks; W1=lambda a:warp(a,(655,135),fst,ks,dp); W2=lambda a:warp(a,(160,300),an,km,dm)
    w=sunlit(W1(PK),**lit); l2={**lit,'wash':(1.13,1.04,.92)}; me=sunlit(W2(MK),**l2)
    foot=w*W1(np.dstack([np.ones_like(PK[...,:3]),reg(PK.shape,[(300,944),(420,930),(430,1020),(300,1020)])]))[...,3:]; claws=me*W2(np.dstack([np.ones_like(MK[...,:3]),reg(MK.shape,[(40,225),(215,225),(222,330),(180,330),(150,292),(110,330),(40,325)],1.5)]))[...,3:]; hand=w*W1(np.dstack([np.ones_like(PK[...,:3]),reg(PK.shape,[(570,60),(760,60),(760,180),(700,182),(570,176)],3.)]))[...,3:]
    drop(c,w,3,4,5,.18); lay_(c,w); drop(c,me,3,3,4,.30); lay_(c,me); drop(c,foot,1,2,2,.35); lay_(c,foot); drop(c,claws,1,1,1.5,.35); lay_(c,claws); return hand,an
def up(name='asis-up'):
    F_=(316.,181.); FN.setup(412,785); c=ground(); hand,an=duo(c,F_,.272,8,.252,27,SOFT); cw=warp(P_['croc'],(510,630),(304,632),.62/1.25/3,0); drop(c,cw,0,5,7,.22); lay_(c,cw); petals(c,[(150,470,4.6,20),(122,440,4.0,70),(96,426,3.4,10),(80,406,2.9,-50),(70,418,2.3,30)]); dot(c)
    fe=load(A+'w3-36/fern.webp'); fe[...,:3]=fe[...,:3]*np.array((.34,.36,.30)); [put(c,fe,(120,200),(x,y),k,d,f,s_) for x,y,k,d,f,s_ in((-52,800,1.15,4,False,2.8),(462,796,1.0,-8,True,2.8))]; go2.grad(c,640,735,(.05,.09,.07),.92); canopy(c); sign(c,3.2); squirrel(c,86,54,36); drop(c,hand,2,3,2.5,.45); lay_(c,hand); buttons(c); i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+name+'.png'); return i
def side(name='asis-side'):
    F_=(547.,149.); FN.setup(844,390); k,ox,oy=1.507,-60,-196; c=cv2.warpAffine(V,np.array([[k*Z*560/V.shape[1],0,ox*Z],[0,k*Z*520/V.shape[0],oy*Z]]),(844*Z,390*Z),borderMode=cv2.BORDER_REPLICATE).clip(0,1); general(c,132,241,.9,(.50,.36,.34)); far(c,'dragon',(900,210),(112,104),.50,0,.52,(150,270)); far(c,'stone',(570,600),(270,258),.58,0,.46,(296,356)); fog(c,336,46,.6,(.95,.88,.64),5)
    hand,an=duo(c,F_,.192,46,.180,27,SOFT); cw=warp(P_['croc'],(510,630),(428,384),.58/1.25/3,0); drop(c,cw,0,4,6,.22); lay_(c,cw); petals(c,[(330,196,4.4,70),(292,172,4.2,20),(246,166,3.6,-30),(206,178,3.0,40),(172,196,2.5,10)]); dot(c,-130,-172,True)
    fe=load(A+'w3-36/fern.webp'); fe[...,:3]=fe[...,:3]*np.array((.34,.36,.30)); [put(c,fe,(120,200),(x,y),k,d,f,s_) for x,y,k,d,f,s_ in((-4,404,.95,10,False,2.6),(130,430,.62,-4,True,2.2),(570,446,.62,-8,True,2.4),(850,400,.9,-12,True,2.8))]; m=(np.clip((PO.XX-480)/150,0,1)*.45*np.clip((PO.YY-170)/90,0,1))[...,None]; c[:]=c*(1-m)+np.array((.05,.09,.07))*m
    q=load(A+'w1-1113/w15-leafcurtain.webp'); q[...,:3]=q[...,:3]*np.array((.46,.50,.42)); [put(c,q,(316,0),(x,y),k,0,f,s_) for x,y,k,s_,f in((120,-196,.60,2.4,False),(420,-206,.60,2.4,True),(720,-190,.62,2.4,False))]
    t=load(T+'name.png'); [vine(c,[(x-4,-6),(x+2,6),(x,26)],3.6) for x in(570,740)]; w=sunlit(warp(t,(550,0),(665,-3),.2836,-3.),**{**SUN,'body':.0,'amt':.3}); drop(c,w,3,7,6,.38); lay_(c,w); squirrel(c,560,34,32); drop(c,hand,2,3,2.5,.45); lay_(c,hand)
    u=np.asarray(Image.open(S+'fp/ui-844-a.png').convert('RGBA')).astype(np.float32)/255
    for x,y,X,Y in((739,35.6,31,29),(801,35.8,84,29)): r=26; R_=int((r+2)*4); t=u[int(y*4)-R_:int(y*4)+R_,int(x*4)-R_:int(x*4)+R_].copy(); yy,xx=np.mgrid[0:t.shape[0],0:t.shape[1]]; t[...,3]*=np.clip(r*4-np.hypot(xx-R_,yy-R_),0,1); lay_(c,warp(t,(R_,R_),(X,Y),.74/4))
    b=np.asarray(Image.open(S+'fp/start-412.png').convert('RGBA')).astype(np.float32)/255; t=b[int(596*4):int(688*4),int(38*4):int(374*4)]; w=warp(t,(168*4,0),(664,238),.80/4); drop(c,w,0,4,4,.4); lay_(c,w); t=u[int(232*4):int(326*4),int(428*4):int(826*4)]; lay_(c,warp(t,(199*4,0),(664,318),.72/4)); i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+name+'.png'); return i
if __name__=='__main__':
    i,j=up(),side(); o=Image.new('RGB',(1900,1180)); o.paste(i.resize((618,1178),1),(0,0)); o.paste(j.resize((1270,587),1),(626,0)); o.save(S+'l.png')
