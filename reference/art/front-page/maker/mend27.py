"""mend27.py (ART-W6, after READ-1): the cat's face clean, the chick out from under the eagle's beak, as two pictures. Writes fig/cat3.png, fig/eagle4.png, fig/chick.png"""
import sys; sys.argv=['x','.']
import group as G
from group import *
from hands import draw
INK=np.array((.055,.06,.11),np.float32)
def sv(a,n): Image.fromarray((a.clip(0,1)*255).round().astype(np.uint8),'RGBA').save(F+n)
def up3(a): return unpm(cv2.resize(pm(a),None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC).clip(0,1)).astype(np.float32)
# the cat, three times as large so that the new lines are fine
a=up3(load(F+'cat2.png')); m,put_,xx,yy=draw(a); S3=lambda q:[(x*3,y*3) for x,y in q]
def heal(q): # a pale streak filled from the fur beside it
    k=(m(S3(q),0,1.2)>.3)&(a[...,3]>.9); u=(a[...,:3]*255).astype(np.uint8); y0,y1,x0,x1=np.nonzero(k)[0].min()-30,np.nonzero(k)[0].max()+30,np.nonzero(k)[1].min()-30,np.nonzero(k)[1].max()+30; y0=max(y0,0); w=cv2.inpaint(u[y0:y1,x0:x1],k[y0:y1,x0:x1].astype(np.uint8)*255,7,cv2.INPAINT_TELEA); a[y0:y1,x0:x1,:3][k[y0:y1,x0:x1]]=w[k[y0:y1,x0:x1]].astype(np.float32)/255
for q in([(361,48),(370,52),(374,74),(369,74)],[(390,57),(402,58),(432,84),(430,90),(412,79),(392,64)],[(295,58),(301,58),(308,90),(304,92)]): heal(q)
ring=np.hypot((xx/3-365)/25.5,(yy/3-138)/26.5); k=(((xx/3)<345)&((yy/3)>134)&((yy/3)<153)).astype(np.float32); inn=np.clip((.93-ring)*25*3*.5,0,1)*k; rim=np.clip((1.06-ring)*25*3*.5,0,1)*k; put_(rim*(a[...,3]>.5),INK); put_(inn,(.755,.96,.55))
heal([(384,166),(431,164),(439,168),(440,193),(430,189),(414,194),(396,187),(384,180)])
nose=np.vstack([two.cur(*S3([(398,173),(411,167),(425,171)])),two.cur(*S3([(425,171),(430,175),(415,188)])),two.cur(*S3([(415,188),(409,190),(398,178)]))]); n=m(nose); put_(cv2.dilate(n,np.ones((11,11))),INK); put_(n,(.93,.56,.58)); put_(m(S3([(403,172),(413,170),(414,174),(405,176)]))*.7,(1.,.82,.80))
for p in([(412,189),(412,194),(410,199)],):  put_(m(two.cur(*S3(p)),9),INK)
sv(a,'cat3.png')
e=load(F+'eagle3.png'); H_,W_=e.shape[:2]; m,put_,xx,yy=draw(e); eggs=np.vstack([two.cur((582,20),(600,-14),(640,22)),two.cur((640,22),(700,40),(694,110)),two.cur((694,110),(690,186),(640,190)),two.cur((640,190),(584,186),(580,120)),two.cur((580,120),(576,80),(590,52)),[(580,48)]]); ch=e.copy(); ch[...,3]*=m(eggs,0,.5); d=(lum(ch[...,:3])<.30)&(xx>684)&(yy>95); ch[...,3][d]=0; ys,xs=np.nonzero(ch[...,3]>.3); X0,Y0=xs.min(),ys.min(); ell=lambda rx,ry: np.clip((1-np.hypot((xx-X0-60.5)/rx,(yy-Y0-117)/ry))*rx,0,1); low=yy>Y0+72; ch[...,3]*=np.where(low,ell(50,62),1); m2,put2,_,_=draw(ch); put2(np.where(yy>Y0+104,np.clip(ell(50,62)-ell(46,58),0,1),0),INK); ys,xs=np.nonzero(ch[...,3]>.3); sv(ch[ys.min():ys.max()+1,xs.min():xs.max()+1],'chick.png')
z=[(556,64),(581,92),(566,101),(583,128),(566,138),(580,166),(562,172),(566,192)]; cut=m([(900,-10),(900,300)]+[(566,300)]+z[::-1]+[(572,40),(574,-10)],0,.4); e[...,3]*=1-cut; edge=m(z,5)*(e[...,3]>.02); put_(edge*.9,INK); jaw=[(418,154),(440,146),(466,139),(500,131),(528,120),(541,115),(550,119),(556,131),(561,133),(567,120),(566,104),(558,90),(547,80),(536,70),(520,58)]; off=m([(412,200)]+jaw+[(640,50),(640,220),(412,220)],0,.4); e[...,3]*=1-off; put_(m(jaw,4)*(e[...,3]>.05),INK)
ys,xs=np.nonzero(e[...,3]>.3); sv(e[:,:xs.max()+2],'eagle4.png')
def on(a,w): q=pm(a); q=q[...,:3]+.78*(1-q[...,3:]); i=Image.fromarray((q.clip(0,1)*255).astype(np.uint8)); return i.resize((w,round(i.height*w/i.width)),1)
o=Image.new('RGB',(1700,900)); o.paste(on(load(F+'cat3.png')[:690,700:],760),(0,0)); o.paste(on(load(F+'eagle4.png'),620),(770,0)); o.paste(on(load(F+'chick.png'),250),(1420,0)); o.save(S+'l.png')
