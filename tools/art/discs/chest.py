"""chest.py (ART-W6, 1-1): the save chest redrawn at 384 px from our own src/assets/icons/save.webp (96 px; its original take is not kept). python3 chest.py <out.webp>"""
from comp import *
from scipy import ndimage as nd
N=768; ss=lambda a,b,x: np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
a=load(A+'icons/save.webp'); g=pm(a); U=cv2.resize(g,(192,192),interpolation=cv2.INTER_CUBIC); 
def along(u,it): # smooth ALONG the lines, so that the small picture's steps go
    for _ in range(it):
        l=blur(cv2.cvtColor(u[...,:3].astype(np.float32),cv2.COLOR_RGB2GRAY),1.5); e=cv2.cornerEigenValsAndVecs(l,13,3); tx,ty=e[...,4],e[...,5]; h,w=l.shape; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); acc=u*1.
        for k in(-3.,-1.5,1.5,3.): acc+=cv2.remap(u,xx+tx*k,yy+ty*k,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        u=(acc/5).astype(np.float32)
    return u
def snap(u,it,s): # a shock filter: every edge steeper, no halo beside it
    K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))
    for _ in range(it): l=cv2.Laplacian(blur(u.mean(2),s),cv2.CV_32F)[...,None]; t=np.clip(np.abs(l)*900,0,1); u=(u*(1-t*.7)+np.where(l<0,cv2.dilate(u,K),cv2.erode(u,K))*t*.7).astype(np.float32)
    return u
U=cv2.resize(g,(N,N),interpolation=cv2.INTER_CUBIC).clip(0,1).astype(np.float32); U=along(U,5); U=snap(U,7,3.); U=along(U,2).clip(0,1)
al=ss(.36,.64,U[...,3]); rgb=(U[...,:3]/np.maximum(U[...,3:],.06)).clip(0,1); inv=nd.distance_transform_edt(al<.6,return_distances=False,return_indices=True); rgb=rgb[inv[0],inv[1]]
for _ in range(3): rgb=cv2.bilateralFilter(rgb.astype(np.float32),13,.07,9)
lum=rgb.mean(2); rgb=rgb*(1-.55*ss(.22,.10,lum)[...,None]) # the lines black again
yy,xx=np.mgrid[0:N,0:N]; r=np.random.default_rng(4); wood=(rgb[...,0]>rgb[...,1]*1.35)&(rgb[...,0]<.62)&(lum>.14)&(lum<.45); wood=blur(wood.astype(np.float32),2.5); gr=np.zeros((N,N),np.float32); gl=gr.copy()
for i in range(520):
    x0,y0=r.uniform(20,N-30),r.uniform(90,N-40); L=r.uniform(20,90); right=x0>300; sl=(-.20 if right else .42); cv2.line(gr if i%2 else gl,(int(x0*8),int(y0*8)),(int((x0+L)*8),int((y0+L*sl)*8)),float(r.uniform(.4,1)),int(r.choice([1,2])),cv2.LINE_AA,3)
rgb=rgb*(1-.20*(gr*wood)[...,None]); rgb=rgb+(np.array([.82,.55,.36])-rgb)*(.16*gl*wood)[...,None]
d=cv2.distanceTransform((al>.5).astype(np.uint8),cv2.DIST_L2,5); k=(1-ss(15,18,d))[...,None]; rgb=rgb*(1-k)+np.array([.10,.055,.04])*k
o=np.dstack([rgb.clip(0,1),al]).astype(np.float32); o=pm(o); o=cv2.resize(o,(384,384),interpolation=cv2.INTER_AREA); o[...,:3]/=np.maximum(o[...,3:],1e-3); Image.fromarray((o.clip(0,1)*255).round().astype(np.uint8),'RGBA').save(sys.argv[1],quality=90,method=6); print(os.path.getsize(sys.argv[1]))
