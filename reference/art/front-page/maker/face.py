"""face.py (ART-W6): her face for the moment: the painter's fg-s2, with a sloth's paw with three long claws. Writes tries/her.webp"""
from two import *
TR=S+'tries/'; U=3
a=np.asarray(Image.open(TR+'fg-s2.webp').convert('RGB')).astype(np.float32)/255; H0,W0=a.shape[:2]; a=cv2.resize(a,(W0*U,H0*U),interpolation=cv2.INTER_CUBIC).clip(0,1); yy,xx=np.mgrid[0:H0*U,0:W0*U].astype(np.float32)/U
def mx(m,c): a[:]=a*(1-m[...,None])+np.array(c,np.float32)*m[...,None]
def el(x,y,rx,ry,s=1.): return np.clip((1-np.sqrt(((xx-x)/rx)**2+((yy-y)/ry)**2))*min(rx,ry)*U/s,0,1)
def pl(p,s=.9): m=np.zeros(a.shape[:2],np.uint8); cv2.fillPoly(m,[np.round(np.array(p)*U*8).astype(np.int32)],255,cv2.LINE_AA,3); return blur(m.astype(np.float32)/255,s)
def ln(p,w0,w1,c): # a stroke, thin at both ends
    q=np.array(p); n=len(q); z=np.zeros(a.shape[:2],np.uint8)
    for i in range(n-1): t=i/(n-1); w=w1+(w0-w1)*np.sin(np.pi*t)**.7; cv2.line(z,tuple(np.round(q[i]*U*8).astype(int).tolist()),tuple(np.round(q[i+1]*U*8).astype(int).tolist()),255,max(1,int(round(w*U))),cv2.LINE_AA,3)
    mx(blur(z.astype(np.float32)/255,.9),c)
INK=(.22,.09,.035); at=lambda x,y: np.median(a[int(y*U)-6:int(y*U)+6,int(x*U)-6:int(x*U)+6].reshape(-1,3),0)
# her open paw: three long claws
fur,dark=at(862,600),at(880,625); white=(1,1,1); mx(pl([(893,505),(1000,505),(1000,650),(884,650),(884,622),(900,600),(902,560),(893,535)],.8),white)
P_=np.vstack([cur((846,549),(868,526),(898,536)),cur((898,536),(926,552),(922,588)),cur((922,588),(916,628),(872,642)),[(858,640)]]); 
def claw(x,y,L,d,w): t=np.radians(d); f=np.array([np.cos(t),np.sin(t)]); n=np.array([-f[1],f[0]]); b=np.array([x,y]); tip=b+f*L+n*L*.20; return np.vstack([cur(b-n*w,b-n*w*1.15+f*L*.62,tip),cur(tip,b+n*w*1.2+f*L*.50,b+n*w),cur(b+n*w,b-f*w*.9,b-n*w)])
C_=[claw(903,547,76,-15,8.6),claw(917,575,82,4,9.),claw(906,605,74,25,8.6)]
for q in C_: mx(cv2.dilate(pl(q,.7),np.ones((int(8*U),)*2)),INK)
m=pl(P_,.7); mx(cv2.dilate(m,np.ones((int(8*U),)*2))*np.clip((xx-np.interp(yy,[549,553,587,620,643,660],[800,845,839.5,848,861,870]))*U,0,1),INK); mx(m*np.clip((xx-np.interp(yy,[549,553,587,620,643,660],[800,845,839.5,848,861,870]))*U,0,1),fur); mx(m*np.clip((yy-596)/40,0,1)*np.clip((xx-np.interp(yy,[549,553,587,620,643,660],[800,845,839.5,848,861,870]))*U,0,1)*.75,np.array(fur)*.80)
for q in C_: k=pl(q,.7); mx(cv2.dilate(k,np.ones((3*U,3*U))),INK); mx(k,(1.,.905,.74)); mx(k*np.clip((yy-np.array(q)[:,1].mean()+1)/10,0,1)*.45,(.86,.70,.52))
ln(cur((880,566),(872,580),(880,596)),3.4,2.,INK)
o=Image.fromarray((cv2.resize(a,(W0,H0),interpolation=cv2.INTER_AREA).clip(0,1)*255).round().astype(np.uint8)); o.save(TR+'her.webp',lossless=True)
s=Image.new('RGB',(1700,1000),'white'); s.paste(o.crop((420,130,790,530)).resize((925,1000),1),(0,0)); s.paste(o.crop((770,480,1024,680)).resize((762,600),1),(935,0)); r=Image.open('/home/user/Sloths-Adventure-/reference/art/front-page/order/real-meeca-jump-open-mouth.png').convert('RGB').crop((250,30,800,480)); r.thumbnail((480,390)); s.paste(r,(935,605)); t=o.copy(); t.thumbnail((270,390)); s.paste(t,(1420,605)); s.save(S+'l.png')
