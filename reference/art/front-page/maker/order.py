"""order.py (ART-W6, 1-1): the pictures the painter follows, out of the roughs: reference/art/front-page/order/in-*.png"""
import sys; sys.argv=['x','.']
import poster as PO
from poster import *
O=S+'fp/order/'
def setup(w,h): PO.W,PO.H=w,h; PO.YY,PO.XX=np.mgrid[0:h*Z,0:w*Z].astype(np.float32)/Z
def sv(c,n): i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(O+n+'.png'); print(n,i.size); return i
def flat(w,h,col): setup(w,h); return np.zeros((h*Z,w*Z,3),np.float32)+np.array(col,np.float32)
BLUE,MAG=(.16,.32,1.),(1.,0,1.)
# 1 the two as one
c=flat(368,552,BLUE); PO.SC,PO.FIST,PO.CR,PO.CF=1.04,(308.,44.),None,0; two_and_him(c); lay_(c,PO.LATE); sv(c,'in-1-two')
# 2 the crocodile
c=flat(440,440,MAG); cr=load(T+'loud.png'); cr[...,:3]=cr[...,:3]**.66*np.array((1.10,1.06,.82)); w=sunlit(warp(cr,(690,120),(170,210),1.25,22,True),**{**SUN,'body':.30}); m=np.clip((396-PO.YY+4*np.sin(PO.XX/9))*Z*.3,0,1)[...,None]; lay_(c,w*m); f=1.25/.66; t=np.radians(22); ex,ey=(690-640)*1.25,(72-120)*1.25; eye(c,170+ex*np.cos(t)-ey*np.sin(t),210+ex*np.sin(t)+ey*np.cos(t),5.4*f,4.8*f,(-.38,-.45),.05); sv(c,'in-2-croc')
# 3, 4 the giants, whole colour, no mist (the page lays the mist)
for n,a,ab,to,k in(('in-7-dragon','drake-sit',(600,60),(300,70),.62),('in-8-stone','golem2',(366,300),(190,200),.52)):
    c=flat(400,400,MAG); q=load(F+a+'.png'); lay_(c,sunlit(warp(q,ab,to,k,17 if 'dragon' in n else 0),**SUN)); sv(c,n)
# 6 the valley, square: its middle is the upright page, its middle strip the sideways one
setup(560,520); Zz=Z; h0=PO.H
c=ramp([(0,(.95,.70,.52)),(.22,(.99,.82,.58)),(.48,(.99,.90,.66)),(.64,(.88,.86,.66)),(1,(.34,.46,.36))],520*Z); glow(c,150,250,300,210,(1.,.86,.52),.75,1.3); glow(c,150,250,30,30,(1.,.97,.82),1.,.16)
far=load(A+'backdrops/w1sunrise-far.webp'); far=size(far,900*Z,900*Z*far.shape[0]/far.shape[1]); yy=np.mgrid[0:far.shape[0]][:,None]/Z; far[...,3]*=np.clip((yy-95)/60,0,1); far[...,:3]=far[...,:3]*.6+np.array((.80,.74,.50))*.4; over(c,pm(far),-200*Z,150*Z); PO.general(c,128,290,.01,(.50,.36,.34)); fog(c,350,60,.7,(.97,.88,.62),3)
near=load(A+'backdrops/w1sunrise-near.webp'); near=size(near,820*Z,820*Z*near.shape[0]/near.shape[1])[:,::-1]; near[...,:3]=near[...,:3]*.66+np.array((.62,.62,.40))*.22; over(c,pm(near),-130*Z,200*Z); fog(c,410,40,.7,(.86,.86,.62),9); sv(c,'in-6-valley')
# 9 the two on the log, he holds up the letter
c=flat(460,420,BLUE); l=load(F+'log.png'); k=430/l.shape[1]; lw=warp(l,(l.shape[1]/2,0),(230,268),k); lay_(c,sunlit(lw,**{**SUN,'body':.2}))
arm,body,_,_=pokeyhang(); kk=.66; fw=warp(figure('A'),(600,800),(226,282),kk/2); aw=warp(arm,(two.K*375,two.K*254),(186,166),kk*1.18/2,4,True); u_=lambda X,Y:((X-1000)/495*460,(Y-550)/495*460); pm_=np.zeros((420*Z,460*Z),np.uint8); cv2.fillPoly(pm_,[np.round(np.array([u_(*q) for q in((1160,692),(1186,716),(1201,750),(1197,792),(1177,800),(1172,882),(1120,890),(1115,760))])*Z*8).astype(np.int32)],255,cv2.LINE_AA,3); fw=fw*(1-pm_[...,None]/255.); e0=np.array((104,40.)); m=np.zeros((420*Z,460*Z),np.uint8); q=np.array([(-25,-17),(25,-10),(20,22),(-30,15)])+e0; cv2.fillPoly(m,[np.round(q*Z*8).astype(np.int32)],255,cv2.LINE_AA,3); m=(m/255.)[...,None]; o=cv2.dilate(m[...,0],np.ones((7,7)))[...,None]
c[:]=c*(1-o)+np.array((.2,.12,.08))*o; c[:]=c*(1-m)+np.array((.99,.94,.82))*m; glow(c,102,43,5,5,(.8,.16,.22),1.,.4); lay_(c,sunlit(aw,**SUN)); d=blur(np.roll(np.roll(fw[...,3],10,1),14,0),12)*lw[...,3]*.5; c*=(1-d)[...,None]; lay_(c,sunlit(fw,**SUN)); sv(c,'in-9-log')
L=['in-1-two','in-2-croc','in-6-valley','in-7-dragon','in-8-stone','in-9-log']; o=Image.new('RGB',(1500,1100))
for i,n in enumerate(L): im=Image.open(O+n+'.png'); im.thumbnail((495,545)); o.paste(im,(i%3*500,i//3*550))
o.save(S+'l.png')
