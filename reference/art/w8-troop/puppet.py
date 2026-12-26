"""8-3's night monkey out of World 4's thirteen (w4-props.webp with what ENG-W6MUD laid under them): cut into head, body, arms, legs and eyes, laid along the toy's own joints. Nothing made new."""
import os,math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
A=os.environ['TROOP_IN']+'/'
SRC={n:Image.open(A+n+'.png').convert('RGBA') for n in ['capStartled','capFists','capPoint','capWorried','capSitBranch','capScreech','capEat']}
Z=4
def smooth(img,k):  # enlarged with a soft hand, its edge kept clean
    p=Image.new('RGBa',img.size); p=img.convert('RGBa').resize((img.width*k,img.height*k),Image.BICUBIC); return p.convert('RGBA')
def night(img,pale=False):
    a=np.asarray(img).astype(float); rgb=a[...,:3]; L=rgb@np.array([.3,.59,.11]); mx=rgb.max(-1); mn=rgb.min(-1); dark=np.clip((118-L)/30,0,1)[...,None]
    t=np.clip((L-24)/26,0,1)[...,None]; fur=np.array([198,196,210.] if pale else [116,108,136.]); ink=np.array([24,20,34.]); lit=(L-52)[...,None]*1.5
    f=ink*(1-t)+(fur+lit)*t; skin=rgb*np.array([.97,.93,1.0] if not pale else [.98,.96,1.02]); out=f*dark+skin*(1-dark); return Image.fromarray(np.dstack([np.clip(out,0,255),a[...,3]]).astype(np.uint8),'RGBA')
def cut(src,poly,pale=False,soft=.7):
    i=SRC[src]; m=Image.new('L',(i.width*Z,i.height*Z),0); ImageDraw.Draw(m).polygon([(x*Z,y*Z) for x,y in poly],fill=255); m=m.filter(ImageFilter.GaussianBlur(soft*Z/2)); s=smooth(i,Z); s.putalpha(ImageChops.multiply(s.split()[3],m)); return night(s,pale)
# polygons in the pose's own px
ARM=('capStartled',[(80,74),(92,80),(102,72),(112,60),(122,45),(131,34),(146,24),(150,14),(142,2),(133,4),(119,6),(117,24),(106,38),(95,50),(86,58)],(86,72),(136,14))
FORE=('capStartled',[(82,75),(92,82),(102,74),(112,62),(122,47),(129,36),(119,28),(106,38),(95,50),(86,58)],(88,72),(124,32))
HAND=('capStartled',[(119,33),(127,39),(133,34),(146,24),(150,14),(142,2),(133,4),(119,6),(117,24)],(125,33),(137,8))
LEG=('capStartled',[(59,116),(66,128),(76,134),(86,132),(85,140),(92,149),(102,148),(101,128),(97,116),(88,118),(78,108),(68,108)],(68,114),(95,146))
BODY=('capStartled',[(47,72),(56,66),(76,66),(83,75),(82,88),(75,102),(69,114),(58,118),(49,112),(42,102),(42,90),(46,79)])
BELLY=('capFists',[(42,60),(62,60),(66,72),(65,86),(59,100),(56,106),(50,104),(43,94),(39,82),(39,70)])
HEADS={'calm':('capFists',[(24,26),(30,12),(42,2),(52,-1),(64,1),(80,10),(88,24),(94,31),(94,42),(88,49),(85,57),(76,60),(64,61.5),(46,61.5),(36,57),(28,50),(24,40)],[(39.5,35),(57.5,35.5)],(56,33)),
       'joy':('capScreech',[(1,46),(6,40),(5,30),(10,14),(24,5),(44,-1),(60,4),(70,14),(75,26),(79,40),(77,54),(68,66),(56,70),(44,70),(34,68),(22,63),(8,59),(1,54)],[(39.5,33.5),(60.5,30)],(42,35)),
       'helpless':('capWorried',[(27,38),(30,29),(34,20),(46,8),(60,2),(72,-1),(82,6),(92,16),(98,28),(97,40),(105,48),(106,58),(99,65),(89,60),(80,64),(70,70),(57,71),(53,61),(42,56),(35,50),(28,44)],[(65,34),(84,33)],(66,33)),
       'giggle':('capWorried',[(27,38),(30,29),(34,20),(46,8),(60,2),(72,-1),(82,6),(92,16),(98,28),(96,39),(89,43),(86,56),(80,64),(70,70),(57,71),(53,61),(42,56),(35,50),(28,44)],[(65,34),(84,33)],(66,33))}
def eye(pale=False,look=(0,1),n=240):  # hers, as the game will draw it: it looks where he will fly. Lit from above, deep at the rim, a wide round pupil, awake
    yy,xx=np.mgrid[0:n,0:n]; r=n*.47; x=(xx-n/2)/r; y=(yy-n/2)/r; d=np.hypot(x,y); deep=np.array([196,84,14.]) if not pale else np.array([70,122,26.]); hi=np.array([255,190,72.]) if not pale else np.array([196,236,100.])
    px,py=look[0]*.33,look[1]*.33; q=np.hypot(x-px,y-py); g=np.clip(1.0-.55*d**2,0,1)*np.clip(1.15-.5*q,0,1); col=deep*(1-g[...,None])+hi*g[...,None]
    ang=np.arctan2(y-py,x-px); col*=(1+.05*np.sin(ang*23)*np.clip((q-.5)*3,0,1)*np.clip((1-d)*4,0,1))[...,None]
    pu=np.clip((.50-q)/.04,0,1)[...,None]; col=col*(1-pu)+np.array([22,14,24.])*pu; ring=np.clip((d-.86)/.07,0,1)[...,None]; col=col*(1-ring)+np.array([30,20,28.])*ring; al=np.clip((1-d)/.03,0,1)*255
    return Image.fromarray(np.dstack([np.clip(col,0,255),al]).astype(np.uint8),'RGBA')
def seg(canvas,img,sa,sb,da,db,wide=1.0,flip=False):
    """lay `img` (px at Z) so that its axis sa->sb falls on da->db (canvas px)"""
    sa=np.array(sa,float)*Z; sb=np.array(sb,float)*Z; da=np.array(da,float); db=np.array(db,float); u=sb-sa; ls=np.hypot(*u); u/=ls; v=np.array([-u[1],u[0]])*(-1 if flip else 1); U=db-da; ld=np.hypot(*U); U/=ld; V=np.array([-U[1],U[0]]); ky=ld/ls; kx=ky*wide if wide>0 else -wide
    M=np.outer(U,u)*ky+np.outer(V,v)*kx; I=np.linalg.inv(M); t=sa-I@da; w=img.convert('RGBa').transform(canvas.size,Image.AFFINE,(I[0,0],I[0,1],t[0],I[1,0],I[1,1],t[1]),Image.BICUBIC).convert('RGBA'); canvas.alpha_composite(w)
def monkey(R=5,head='calm',look=(0,1),spread=0,pale=False,laugh=0,arm=144,glint=(-.7,-.7),shut=False,limp=False):
    """her, hanging by her feet: feet at (0,0), hands `arm` below; R canvas px per game px. Canvas 260 x 260 game px, her feet at (130,40)"""
    W=260*R; c=Image.new('RGBA',(W,W),(0,0,0,0)); P=lambda x,y:((130+x)*R,(40+y)*R); a=cut(FORE[0],FORE[1],pale); f=cut(HAND[0],HAND[1],pale); l=cut(LEG[0],LEG[1],pale); b=cut(*BODY,pale); bl=cut(*BELLY,pale)
    for s in (-1,1):
        seg(c,l,LEG[2],LEG[3],P(s*9,36),P(s*9,-7),.82,flip=s>0)
    hands=[]
    for s in (-1,1):
        if laugh==2 or (laugh and s>0):
            seg(c,a,FORE[2],FORE[3],P(s*15,50),P(s*34,66),-.62*R/Z,flip=s<0); seg(c,a,FORE[2],FORE[3],P(s*34,68),P(s*15,67),-.55*R/Z,flip=s>0); continue
        hx_=s*(9+spread); seg(c,a,FORE[2],FORE[3],P(s*17,54),P(hx_+s*1.5,arm-8),-.62*R/Z,flip=s<0); hands.append((s,hx_))
    seg(c,b,(64,112),(66,68),P(0,17),P(0,66),1.02); seg(c,bl,(56,104),(53,62),P(0,26),P(0,66),.95)
    src,poly,eyes,mid=HEADS[head]; h=cut(src,poly,pale); k=.76*R/Z; hx,hy=P(0,82); ang=math.pi  # upside down
    w=h.convert('RGBa').transform(c.size,Image.AFFINE,(-1/k,0,mid[0]*Z+hx/k,0,-1/k,mid[1]*Z+hy/k),Image.BICUBIC).convert('RGBA'); c.alpha_composite(w)
    e=eye(pale,look)
    for (ex,ey) in eyes:
        x=hx-(ex-mid[0])*Z*k; y=hy-(ey-mid[1])*Z*k; x=hx+(x-hx)*1.22; rr=10.8*R
        if shut:
            q=ImageDraw.Draw(c); w=max(2,int(R*1.5)); x=hx+(x-hx)*.86; rr*=.84; q.ellipse((x-rr*.86,y-rr*.86,x+rr*.86,y+rr*.86),fill=(236,210,190,255) if not pale else (240,222,208,255)); q.arc((x-rr*.7,y-rr*.45,x+rr*.7,y+rr*.75),205,335,fill=(34,26,40,255),width=w); continue
        t=e.resize((int(rr*2),)*2,Image.LANCZOS); c.alpha_composite(t,(int(x-rr),int(y-rr))); q=ImageDraw.Draw(c)
        for u,w in ((.42,.21),(-.5,.1)):
            gx,gy=x+(look[0]*.33+glint[0]*u)*rr,y+(look[1]*.33+glint[1]*u)*rr; g=rr*w; q.ellipse((gx-g,gy-g,gx+g,gy+g),fill=(255,250,238,250 if w>.15 else 170))
    for s,x in hands: seg(c,f,HAND[2],HAND[3],P(x,arm-10),P(x-s*1.5,arm+8),-.62*R/Z,flip=s<0)
    return c
def rim(c,R,d=(-.6,-.8),col=(206,224,255),px=1.7,k=.85):
    """the moon's light along her edge on side d (canvas directions)"""
    a=c.split()[3]; s=ImageChops.offset(a,int(-d[0]*px*R),int(-d[1]*px*R)); e=ImageChops.subtract(a,s).filter(ImageFilter.GaussianBlur(R*.35)); e=ImageChops.multiply(e,a).point(lambda v:int(v*k)); o=c.copy(); o.alpha_composite(Image.merge('RGBA',(*[Image.new('L',c.size,q) for q in col],e))); return o
def pose(name,eyes,look=(1,0),pale=False,K=4,rr=10.5,shut=False,glint=(-.7,-.7)):
    """one of World 4's own poses as it is, at night, with her eyes; K canvas px per px of the pose"""
    c=night(smooth(SRC[name],K),pale); 
    for ex,ey in eyes:
        x,y,r=ex*K,ey*K,rr*K
        if shut:
            q=ImageDraw.Draw(c); q.ellipse((x-r*.8,y-r*.8,x+r*.8,y+r*.8),fill=(222,186,190,255) if not pale else (236,214,214,255)); q.arc((x-r*.7,y-r*.75,x+r*.7,y+r*.5),25,155,fill=(34,26,40,255),width=max(2,int(K*1.7))); continue
        t=eye(pale,look).resize((int(2*r),)*2,Image.LANCZOS); c.alpha_composite(t,(int(x-r),int(y-r))); q=ImageDraw.Draw(c)
        for u,w in ((.42,.21),(-.5,.1)): gx,gy=x+(look[0]*.33+glint[0]*u)*r,y+(look[1]*.33+glint[1]*u)*r; g=r*w; q.ellipse((gx-g,gy-g,gx+g,gy+g),fill=(255,250,238,250 if w>.15 else 170))
    return c
