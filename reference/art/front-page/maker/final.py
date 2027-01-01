"""final.py (ART-W6, 1-1): the painted pieces on the page, three screens. python3 final.py <out> two=<png> croc=<png> valley=<png> dragon=<png> stone=<png>   (a piece not named: the rough stands in)"""
import sys; ARG=sys.argv[1:]; sys.argv=['x','.']
import poster as PO, key as KEY
from poster import *
O=S+'fp/order/'; PICK={'two':O+'in-1-two.png','croc':O+'in-2-croc.png','valley':O+'in-6-valley.png','dragon':O+'in-7-dragon.png','stone':O+'in-8-stone.png'}; PICK.update(dict(a.split('=',1) for a in ARG if '=' in a)); NAME=next((a for a in ARG if '=' not in a),'final')
SIZE={'two':(1104,1656),'croc':(1320,1320),'dragon':(1200,1200),'stone':(1200,1200)}
def setup(w,h): PO.W,PO.H=w,h; PO.YY,PO.XX=np.mgrid[0:h*Z,0:w*Z].astype(np.float32)/Z
def cutp(n): a,_,_=KEY.key(Image.open(PICK[n])); W0=SIZE[n][0]; return cv2.resize(pm(a),(W0,round(a.shape[0]*W0/a.shape[1])),interpolation=cv2.INTER_AREA if a.shape[1]>W0 else cv2.INTER_CUBIC).clip(0,1)
P_={n:unpm(cutp(n)) for n in SIZE}
def cracks(p): # daylight must not come through between his stones
    al=p[...,3]>.5; cl=cv2.morphologyEx(al.astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))>0; cl&=np.mgrid[0:p.shape[0],0:p.shape[1]][0]>220; new=cl&~al; p[...,:3][new]=(.17,.15,.11); p[...,3]=np.maximum(p[...,3],blur(new.astype(np.float32),.8)*1.); return p
P_['stone']=cracks(P_['stone']); V=np.asarray(Image.open(PICK['valley']).convert('RGB')).astype(np.float32)/255
def far(c,n,ab,to,k,deg,mist,foot): # a giant in the mist: his own paint, softer and lighter the farther
    w=warp(P_[n],ab,to,k/3,deg); q=unpm(w); m=mist+(1-mist)*np.clip((PO.YY-foot[0])/(foot[1]-foot[0]),0,1)*.9; q[...,:3]=q[...,:3]*(1-m[...,None])+np.array((.95,.83,.60),np.float32)*m[...,None]; q[...,3]*=np.clip((foot[1]-PO.YY)/(foot[1]-foot[0]),0,1); lay_(c,blur(pm(q.clip(0,1).astype(np.float32)),1.5))
def page(w,h,v,dr,st,pair,croc,sg,hill):
    setup(w,h); k,ox,oy=v; vv=cv2.warpAffine(V,np.array([[k*Z*560/V.shape[1],0,ox*Z],[0,k*Z*520/V.shape[0],oy*Z]]),(w*Z,h*Z),flags=cv2.INTER_AREA if k*Z*560<V.shape[1] else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE); c=vv.clip(0,1).copy()
    if hill: general(c,*hill,(.50,.36,.34))
    far(c,'dragon',(900,210),dr[0],dr[1],dr[2],.52,dr[3]); far(c,'stone',(570,600),st[0],st[1],0,.46,st[2])
    fog(c,st[2][1]-20,46,.6,(.95,.88,.64),5)
    (fx,fy),kp,deg=pair; w2=warp(P_['two'],(924,132),(fx,fy),kp/3,deg); cw=warp(P_['croc'],(510,630),croc[0],croc[1]/3,croc[2]); drop(c,cw,0,5,7,.22); lay_(c,cw); drop(c,w2,3,4,5,.18); lay_(c,w2)
    return c,w2
def fist(c,w2,at,r): m=np.clip((r-np.hypot(PO.XX-at[0],PO.YY-at[1]))*.5,0,1)[...,None]; q=w2*m; drop(c,q,2,3,2.5,.45); lay_(c,q)
def save(c,n): i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(T+f'{NAME}-{n}.png'); return i
def up():
    F_=(298.,168.); c,w2=page(412,785,(1.52,-164,-40),((92,250),.47/.62*.95,0,(330,470)),((346,408),.37/.52,(470,585)),(F_,.90/1.04,0),((236,606),.64/1.25,0),None,(33,401,1.)); petals(c,[(238,476,5.4,20),(214,412,4.4,70),(96,426,3.4,10),(80,406,2.9,-50),(70,418,2.3,30),(116,400,3.8,40)]); dot(c)
    fe=load(A+'w3-36/fern.webp'); fe[...,:3]=fe[...,:3]*np.array((.34,.36,.30)); [put(c,fe,(120,200),(x,y),k,d,f,s_) for x,y,k,d,f,s_ in PO.FERN]; go2.grad(c,640,735,(.05,.09,.07),.92); canopy(c); sign(c,3.2); fist(c,w2,(F_[0],F_[1]-2),17); buttons(c); return save(c,'up')
def side():
    F_=(548.,136.); c,w2=page(844,390,(1.507,0,-190),((112,104),.50,0,(150,270)),((262,262),.60,(300,362)),(F_,.62/1.04,25),((434,364),.47/1.25,0),None,(193,247,.9)); petals(c,[(292,168,4.6,70),(246,158,4.2,20),(214,170,3.4,40)]); dot(c,-92,-172,True)
    fe=load(A+'w3-36/fern.webp'); fe[...,:3]=fe[...,:3]*np.array((.34,.36,.30)); [put(c,fe,(120,200),(x,y),k,d,f,s_) for x,y,k,d,f,s_ in((-4,404,.95,10,False,2.6),(130,430,.62,-4,True,2.2),(560,440,.62,-8,True,2.4),(850,400,.9,-12,True,2.8))]; m=(np.clip((PO.XX-470)/150,0,1)*.45*np.clip((PO.YY-170)/90,0,1))[...,None]; c[:]=c*(1-m)+np.array((.05,.09,.07))*m
    q=load(A+'w1-1113/w15-leafcurtain.webp'); q[...,:3]=q[...,:3]*np.array((.46,.50,.42)); [put(c,q,(316,0),(x,y),k,0,f,s_) for x,y,k,s_,f in((120,-196,.60,2.4,False),(420,-206,.60,2.4,True),(720,-190,.62,2.4,False))]
    t=load(T+'name.png'); [vine(c,[(x-4,-6),(x+2,6),(x,26)],3.6) for x in(570,740)]; w=sunlit(warp(t,(550,0),(665,-3),.2836,-3.),**{**SUN,'body':.0,'amt':.3}); drop(c,w,3,7,6,.38); lay_(c,w); fist(c,w2,(F_[0],F_[1]-1),13)
    u=np.asarray(Image.open(S+'fp/ui-844-a.png').convert('RGBA')).astype(np.float32)/255
    for x,y,X,Y in((739,35.6,31,29),(801,35.8,84,29)): r=26; R_=int((r+2)*4); t=u[int(y*4)-R_:int(y*4)+R_,int(x*4)-R_:int(x*4)+R_].copy(); yy,xx=np.mgrid[0:t.shape[0],0:t.shape[1]]; t[...,3]*=np.clip(r*4-np.hypot(xx-R_,yy-R_),0,1); lay_(c,warp(t,(R_,R_),(X,Y),.74/4))
    b=np.asarray(Image.open(S+'fp/start-412.png').convert('RGBA')).astype(np.float32)/255; t=b[int(596*4):int(688*4),int(38*4):int(374*4)]; w=warp(t,(168*4,0),(664,238),.80/4); drop(c,w,0,4,4,.4); lay_(c,w); t=u[int(232*4):int(326*4),int(428*4):int(826*4)]; lay_(c,warp(t,(199*4,0),(664,318),.72/4)); return save(c,'side')
if __name__=='__main__':
    a,b=up(),side(); o=Image.new('RGB',(1900,1180)); o.paste(a.resize((618,1178),1),(0,0)); o.paste(b.resize((1270,587),1),(626,0)); o.save(S+'l.png')
