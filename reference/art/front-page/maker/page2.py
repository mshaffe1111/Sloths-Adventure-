"""page2.py (ART-W6): the new player's page with the PICKED paintings: him (pr-s1), her (a pick, or the real one as she is)."""
import pick; from pick import *
import asis as AS
HIM,CLAW,EXT=him(); HER=her(); HA=dict(hand=(243,150),claws=[(170,70),(310,70),(310,150),(285,196),(235,192),(200,180),(170,170)])
PSUN={**SUN,'body':.17,'cool':(.62,.60,.64),'amt':.0,'wash':(1.02,.97,.88)}
def duo2(c,at,kp,dp,km,dm,g=(404,1128)): # at: where his arm goes behind the sign's lower edge
    R0=(675,EXT+262-104); g=(g[0],g[1]+EXT); t=np.radians(dp); f=lambda p:np.array(at)+np.array(((p[0]-R0[0])*np.cos(t)-(p[1]-R0[1])*np.sin(t),(p[0]-R0[0])*np.sin(t)+(p[1]-R0[1])*np.cos(t)))*kp; W1=lambda a:warp(a,R0,at,kp,dp); an=f(g); W2=lambda a:warp(a,HA['hand'],an,km,dm)
    w=sunlit(W1(HIM),**PSUN); me=sunlit(W2(HER),**{**PSUN,'wash':(1.05,.99,.90)})
    foot=w*W1(np.dstack([np.ones_like(HIM[...,:3]),reg(HIM.shape,[(350,g[1]+26),(470,g[1]+26),(470,1260+EXT),(350,1260+EXT)])]))[...,3:]; cl=me*W2(np.dstack([np.ones_like(HER[...,:3]),reg(HER.shape,HA['claws'],1.5)]))[...,3:]
    drop(c,w,3,4,5,.16); lay_(c,w); drop(c,me,3,3,4,.28); lay_(c,me); drop(c,foot,1,2,2,.35); lay_(c,foot); drop(c,cl,1,1,1.5,.35); lay_(c,cl); return f
def hook(c,to,k,deg): w=sunlit(warp(CLAW,(683,92),to,k,deg),**PSUN); drop(c,w,2,3,2,.5); lay_(c,w)
def up(name='p2-up'):
    FN.setup(412,785); c=ground(); duo2(c,(284,170),.236,0,.246,15); cw=warp(P_['croc'],(510,630),(322,646),.60/1.25/3,0); drop(c,cw,0,5,7,.22); lay_(c,cw); petals(c,[(150,470,4.6,20),(122,440,4.0,70),(96,426,3.4,10),(80,406,2.9,-50),(70,418,2.3,30)]); dot(c)
    fe=load(A+'w3-36/fern.webp'); fe[...,:3]=fe[...,:3]*np.array((.34,.36,.30)); [put(c,fe,(120,200),(x,y),k,d,f,s_) for x,y,k,d,f,s_ in((-52,800,1.15,4,False,2.8),(462,796,1.0,-8,True,2.8))]; go2.grad(c,640,735,(.05,.09,.07),.92); canopy(c); sign(c,3.2); AS.squirrel(c,86,54,36); hook(c,(289,62),.235,4); buttons(c); i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+name+'.png'); return i
if __name__=='__main__':
    i=up(); o=Image.new('RGB',(1900,1570)); o.paste(i.resize((824,1570),1),(0,0)); o.paste(i.crop((380,980,1180,2130)).resize((1060,1530),1),(835,0)); o.save(S+'l.png')
