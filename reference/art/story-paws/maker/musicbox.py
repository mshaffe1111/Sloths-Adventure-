"""The music box: from Matt's own sheet 04 (reference/animation-sheets/story), everything under the chin; the head stays the repainted one"""
import numpy as np,cv2
from PIL import Image
from scipy import ndimage as nd
SH='/home/user/Sloths-Adventure-/reference/animation-sheets/story/04_pokey-lullaby-music-box.jpg'
J={'pk.box_sit_dream':((560,290,160,210),1.63,(35,27),[(-5,135),(38,133),(60,152),(95,163),(130,164),(149,160),(162,143),(166,133.5),(190,131),(193,100),(260,100),(260,370),(-5,370)]),
 'pk.box_sit_smile':((50,290,160,210),1.63,(37,28),[(-5,140),(40,136),(62,152),(95,163),(130,162),(160,149),(178,133),(280,125),(280,370),(-5,370)]),
 'pk.box_sit_wind':((300,285,180,215),1.65,(39,20),[(-5,142),(40,138),(62,152),(95,165),(130,164),(165,150),(180,136),(290,130),(290,380),(-5,380)])}
def figure(box,s,p,w,h):
    sh=np.asarray(Image.open(SH).convert('RGB')); x,y,bw,bh=box; c=sh[y-15:y+bh+15,x-15:x+bw+25]; F=4
    b=cv2.resize(c,None,fx=s*F,fy=s*F,interpolation=cv2.INTER_CUBIC)
    for _ in range(3): b=cv2.bilateralFilter(b,13,16,9)
    b=b.astype(np.float32); bg=np.median(b[:30,:30].reshape(-1,3),0); d=np.abs(cv2.GaussianBlur(b,(0,0),2)-bg).max(2); m=d<15; l,n=nd.label(m); ed=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0}; out=np.isin(l,list(ed)); al=nd.binary_opening(~out,iterations=8); al=nd.binary_erosion(al,iterations=3); lb,k=nd.label(al); al=lb==(1+np.argmax(nd.sum(al,lb,range(1,k+1)))); al=cv2.GaussianBlur(al.astype(np.float32),(0,0),F*.45)
    sharp=b+.7*(b-cv2.GaussianBlur(b,(0,0),F*1.1)); q=np.dstack([sharp.clip(0,255)/255,al])[p[1]*F:(p[1]+h)*F,p[0]*F:(p[0]+w)*F]; P=np.zeros((h*F,w*F,4),np.float32); P[:q.shape[0],:q.shape[1]]=q; P[...,:3]*=P[...,3:]; return cv2.resize(P,(w,h),interpolation=cv2.INTER_AREA)
def put(pages,C):
    for k,(box,s,p,poly) in J.items():
        a,X,Y,w,h=C[k]; f=figure(box,s,p,w,h); c=pages[a][Y:Y+h,X:X+w]; o=c.copy(); o[...,:3]*=o[...,3:]; al=f[...,3]; u=np.where(al[...,None]>.01,f[...,:3]/np.maximum(al[...,None],.01),0)
        z=(slice(190,300),slice(15,70)); g=(al[z]>.95)&(c[z][...,3]>.95); A,Bc=u[z][g],c[z][...,:3][g]; u=((u-A.mean(0))*np.clip(Bc.std(0)/A.std(0),.95,1.3)+Bc.mean(0)).clip(0,1); f=np.dstack([u*al[...,None],al])
        m=np.zeros((h*4,w*4),np.uint8); cv2.fillPoly(m,[(np.array(poly)*4).astype(np.int32)],255); m=cv2.GaussianBlur(cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255,(0,0),1.2)[...,None]
        n=o*(1-m)+f*m; al=n[...,3:]; c[:]=np.where(m>0,np.concatenate([np.where(al>.004,n[...,:3]/np.maximum(al,.004),c[...,:3]),al],2),c)
if __name__=='__main__':
    from r1 import load; from brush import frames
    C=frames('data.ts'); pg=load(lambda a:f'cels-{a}.webp'); put(pg,C); o=Image.new('RGB',(1900,860),(20,24,22)); x=0
    for k in J: a,X,Y,w,h=C[k]; c=pg[a][Y:Y+h,X:X+w]; c=c[...,:3]*c[...,3:]+np.array((.47,.65,.75))*(1-c[...,3:]); t=Image.fromarray((c*255).clip(0,255).astype(np.uint8)).resize((int(w*2.3),int(h*2.3)),1); o.paste(t,(x,0)); x+=t.width+8
    o.save('/tmp/claude-0/s/955264230877/scratchpad/l.png')
