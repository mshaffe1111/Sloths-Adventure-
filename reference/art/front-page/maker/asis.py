"""asis.py (ART-W6): the moment with the two REAL drawings of ours, whole, as they are; only turned, sized and lit."""
import sys; ARG=sys.argv[1:]; sys.argv=['x','.']
import final as FN, poster as PO
from final import *
D='/home/user/Sloths-Adventure-/reference/art/front-page/order/'
def white(n): # off its white ground
    a=np.asarray(Image.open(n).convert('RGB')).astype(np.float32)/255; bg=a.min(2)>.93; lb,_=nd.label(bg); e=np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])); m=~np.isin(lb,e[e>0]); l2,_=nd.label(m); m=nd.binary_fill_holes(l2==(np.bincount(l2.ravel())[1:].argmax()+1)); m=nd.binary_opening(m,iterations=2); al=np.clip((blur(nd.binary_erosion(m,iterations=3).astype(np.float32),2.2)-.3)/.4,0,1); ix=nd.distance_transform_edt(~nd.binary_erosion(m,iterations=5),return_distances=False,return_indices=True); q=a[ix[0],ix[1]]; w=nd.binary_erosion(m,iterations=5)[...,None]; return np.dstack([np.where(w,a,q),al]).astype(np.float32)
def ready(p,n,cloth,c_): # fur strokes in the fur only, soft round form, our line
    h=hsv(p); f=((h[0]>12)&(h[0]<44)&(h[1]>.24)&(h[2]>.32)).astype(np.float32)*p[...,3]; f=blur(f,2); two.fur(p,f,3,n,c=c_,amt=.09); two.form(p,p[...,3],60,.22); return p
PK=ready(white(D+'real-pokey-one-arm-up.png'),3200,0,(190,300)); MK=ready(white(D+'real-meeca-flying-arms-up.png'),3200,0,(270,300))
def reg(sh,p,s_=2.): m=np.zeros(sh[:2],np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)],255,cv2.LINE_AA); return blur(m.astype(np.float32)/255,s_)
def part_(a,m): q=a.copy(); q[...,3]*=m; return q
def duo(c,fst,ks,dp,km,dm,lit=SUN): # he; she; his foot before her palm; her claws before his ankle; his claws before the log (the caller lays them last)
    g=(352,925); t=np.radians(dp); an=np.array(fst)+np.array(((g[0]-655)*np.cos(t)-(g[1]-135)*np.sin(t),(g[0]-655)*np.sin(t)+(g[1]-135)*np.cos(t)))*ks; W1=lambda a:warp(a,(655,135),fst,ks,dp); W2=lambda a:warp(a,(160,300),an,km,dm)
    w=sunlit(W1(PK),**lit); l2={**lit,'wash':(1.13,1.04,.92)}; me=sunlit(W2(MK),**l2)
    foot=w*W1(np.dstack([np.ones_like(PK[...,:3]),reg(PK.shape,[(300,944),(420,930),(430,1020),(300,1020)])]))[...,3:]; claws=me*W2(np.dstack([np.ones_like(MK[...,:3]),reg(MK.shape,[(40,225),(215,225),(222,330),(180,330),(150,292),(110,330),(40,325)],1.5)]))[...,3:]; hand=w*W1(np.dstack([np.ones_like(PK[...,:3]),reg(PK.shape,[(570,60),(760,60),(760,180),(700,182),(570,176)],3.)]))[...,3:]
    drop(c,w,3,4,5,.18); lay_(c,w); drop(c,me,3,3,4,.30); lay_(c,me); drop(c,foot,1,2,2,.35); lay_(c,foot); drop(c,claws,1,1,1.5,.35); lay_(c,claws); return hand,an
def up(name='asis-up'):
    F_=(304.,164.); FN.setup(412,785); c=ground(); hand,an=duo(c,F_,.283,6,.262,27); cw=warp(P_['croc'],(510,630),(304,632),.62/1.25/3,0); drop(c,cw,0,5,7,.22); lay_(c,cw); petals(c,[(150,470,4.6,20),(122,440,4.0,70),(96,426,3.4,10),(80,406,2.9,-50),(70,418,2.3,30)]); dot(c)
    fe=load(A+'w3-36/fern.webp'); fe[...,:3]=fe[...,:3]*np.array((.34,.36,.30)); [put(c,fe,(120,200),(x,y),k,d,f,s_) for x,y,k,d,f,s_ in((-52,800,1.15,4,False,2.8),(462,796,1.0,-8,True,2.8))]; go2.grad(c,640,735,(.05,.09,.07),.92); canopy(c); sign(c,3.2); drop(c,hand,2,3,2.5,.45); lay_(c,hand); buttons(c); i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+name+'.png'); return i
if __name__=='__main__':
    i=up(); o=Image.new('RGB',(1900,1570)); o.paste(i.resize((824,1570),1),(0,0)); o.paste(i.crop((180,480,1236,2000)).resize((1060,1526),1),(835,0)); o.save(S+'l.png')
