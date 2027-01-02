"""namelog.py (ART-W6, 1-1): the title's name log redrawn sharp from our own title/slab.webp (440x103, drawn twice as high in the game): 1100 x 515, same outline. python3 namelog.py <out.webp>"""
from comp import *
from scipy import ndimage as nd
W,H=1100,515; a=load(A+'title/slab.webp'); r=np.random.default_rng(7); c0=a[70:,425:]; wh=(c0[...,:3].min(2)>.55)|(c0[...,3]<.6); yy0,xx0=np.mgrid[70:a.shape[0],425:a.shape[1]]; fixm=wh&(xx0<435)&(yy0<100); c0[fixm]=[.36,.28,.27,1.]; g=pm(a); U=cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1); al=blur(U[...,3],2.6); al=np.clip((al-.5)*3.2/ .9+.5,0,1); rgb=U[...,:3]/np.maximum(U[...,3:],.05); rgb=rgb.clip(0,1).astype(np.float32)
al=np.maximum(al,(nd.binary_fill_holes(al>.5)&(al<=.5)).astype(np.float32)); lab=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY); base=blur(lab,16); dk=np.clip((base-lab-.045)/.10,0,1); dk=blur(dk.astype(np.float32),1.1); ink=np.clip((dk-.22)/.34,0,1); l_,n_=nd.label(ink>.3); sz_=np.bincount(l_.ravel()); ink*=blur((sz_[l_]>34).astype(np.float32),1.2)*(l_>0)+(l_==0)*.9
fill=cv2.inpaint((rgb*255).astype(np.uint8),(cv2.dilate((ink>.15).astype(np.uint8),np.ones((5,5)))),5,cv2.INPAINT_TELEA).astype(np.float32)/255
for _ in range(4): fill=cv2.bilateralFilter(fill,11,.07,8)
fill=np.clip(fill+(fill-blur(fill,5))*.7,0,1)
moss=np.clip((fill[...,1]-fill[...,0]*.98)/.05,0,1)*(al>.5); moss=blur(moss.astype(np.float32),1.2); yy,xx=np.mgrid[0:H,0:W]
# the grain of the wood: fine strokes along the log; short dabs in the moss
gr=np.zeros((H,W),np.float32); gl=np.zeros((H,W),np.float32)
for i in range(430):
    x0=r.uniform(60,W-90); n=int(r.uniform(30,190)); y0=r.uniform(95,H-16); x=np.arange(0,n,6); ph=r.uniform(0,6); y=y0+np.sin((x0+x)/95.+y0/60.)*5+np.sin((x0+x)/31.+ph)*1.6; t=int(r.choice([1,1,2])); c=gr if i%5<3 else gl
    cv2.polylines(c,[np.round(np.stack([x0+x,y],1)*8).astype(np.int32)],False,float(r.uniform(.35,1)),t,cv2.LINE_AA,3)
end=xx<68+6*np.sin(yy/60.); w=(1-moss)*(1-end); fill=fill*(1-(gr*.20*w)[...,None])+(np.array([.86,.64,.47])-fill)*(gl*.20*w)[...,None]
md=np.zeros((H,W),np.float32); ml=md.copy()
for i in range(2600):
    x,y=r.uniform(90,1000),r.uniform(0,250); q=r.uniform(-.7,.7); L=r.uniform(4,10); cv2.line(md if i%2 else ml,(int(x*8),int(y*8)),(int((x+q*L)*8),int((y+L)*8)),1.,int(r.choice([1,2])),cv2.LINE_AA,3)
fill=fill*(1-(md*.24*moss)[...,None])+(np.array([.74,.78,.42])-fill)*(ml*.30*moss)[...,None]
ht=np.clip((yy-95)/(H-110),0,1); fill*=(1.07-.25*ht**2)[...,None]; top=np.clip(1-np.abs(yy-118)/26,0,1)*w; fill=fill+(np.array([1,.84,.62])-fill)*(top*.13)[...,None]
d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5); rim=np.clip((6.2-d)/1.6,0,1); k=np.clip(np.maximum(ink*.92,rim),0,1)[...,None]; out=fill*(1-k)+np.array([.11,.07,.06])*k
o=np.dstack([out.clip(0,1),al]).astype(np.float32); Image.fromarray((o*255).round().astype(np.uint8),'RGBA').save(sys.argv[1],quality=88,method=6,alpha_quality=95); print(os.path.getsize(sys.argv[1]))
