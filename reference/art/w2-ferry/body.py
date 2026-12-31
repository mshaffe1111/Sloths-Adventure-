from croc import *
from scipy.interpolate import PchipInterpolator as P
KY=1.45
SP=P([0,60,100,120,132,150,170,188,206,225,245,265,280,300,320,340,360,435],[68,68,68,67,62,51,41,31,22,15,12,13,16,25,34,40,40,40])
im=cut('crawl_013'); a=np.asarray(im).copy()
# the crown: a piece of its own
poly=np.array([(1060,85),(1120,40),(1340,75),(1345,225),(1300,228),(1290,190),(1230,172),(1165,180),(1125,185)],float)/5+(120,0)
m=np.zeros(a.shape[:2],np.uint8); cv2.fillPoly(m,[np.int32(poly*16)],255,cv2.LINE_8,4); rgb=a[...,:3].astype(int); sat=(rgb.max(-1)-rgb.min(-1)); cr=(m>0)&(sat>45)&(rgb.max(-1)>70); cr=nd.binary_dilation(cr,iterations=1)&(m>0); red=(rgb[...,0]-rgb[...,1]>35)&(rgb[...,0]>80); red[60:]=False; a[...,3]=np.where(red&~cr,0,a[...,3])
crown=a.copy(); crown[...,3]=np.where(cr,a[...,3],0); body=a.copy(); body[...,3]=np.where(m>0,0,a[...,3]); w=rgb.min(-1)>165; w[:,300:]=False; w[60:]=False; w=nd.binary_dilation(w,iterations=2)&(rgb.min(-1)>120); body[...,3]=np.where(w,0,body[...,3])
B=big(Image.fromarray(body)); CR=big(Image.fromarray(crown))
def warp(anch):  # anch: list of (world x, source x)
    wx,sx=zip(*anch); q=P(wx,sx,extrapolate=True)(X[0]).astype(np.float32); s=np.broadcast_to(q,X.shape); return s
JA,JB=(-24,233),(-24,217)
A=samp(B,sA:=warp([(-500,-28),(-455,2),(-400,40),(-330,86),(-262,124),(-215,146),(-150,176),(-90,208),JA,(40,272)]),0) if 0 else None
sA=warp([(-600,-90),(-455,2),(-330,86),(-262,130),(-200,158),(-112,197),JA,(20,258),(400,460)])
sB=warp([(-600,-90),(-100,172),JB,(60,258),(130,292),(180,320),(215,346),(245,369),(330,434),(400,488)])
def lay(s): return samp(B,s,SP(s)+Y/KY)
qa,qb=lay(sA),lay(sB)
# joined along the line where the two differ least
z0,z1=int((-36-X0)*Z),int((-12-X0)*Z); d=((qa[:,z0:z1]-qb[:,z0:z1])**2).sum(-1); d=cv2.GaussianBlur(d,(0,0),3)+40; E=d.copy()
for y in range(1,H): p=E[y-1]; E[y]+=np.minimum(np.minimum(np.r_[1e9,p[:-1]],p),np.r_[p[1:],1e9])
c=np.zeros(H,int); c[-1]=E[-1].argmin()
for y in range(H-2,-1,-1): l=max(0,c[y+1]-1); c[y]=l+E[y,l:c[y+1]+2].argmin()
t=np.clip((np.arange(W)[None]-(c+z0)[:,None])/(3.*Z)+.5,0,1)[...,None]; C=qa*(1-t)+qb*t
if __name__=='__main__':
    full=C.copy(); cs=sB; over(full,samp(CR,cs,SP(cs)+Y/KY)); o=out(full); o.save('/tmp/him.png'); bg=Image.new('RGB',(o.width,o.height),(110,140,150)); bg.paste(o,(0,0),o); bg.save('/tmp/him-bg.png'); print(o.size)
