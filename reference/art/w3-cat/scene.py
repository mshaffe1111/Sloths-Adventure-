"""the cat beside Pokey in World 3's own dark: python3 scene.py <out.png>. The hall is the Prowler's lair and the cave's near wall, the mushrooms are World 3's caps (kits/w3caps.webp), all ours"""
import sys,math; from cat import *
A_=R+'src/assets/'; load=lambda f:Image.open(A_+f).convert('RGBA')
hs=load('hero/hero-standard.webp')
def pok(box,h=79,flip=False):
    f=1918/900; q=hs.crop(tuple(int(v*f) for v in box)); a=np.asarray(q).copy(); lb,n=nd.label(a[...,3]>30); k=np.bincount(lb.ravel())[1:].argmax()+1; a[...,3]=np.where(lb==k,a[...,3],0); q=Image.fromarray(a); q=q.crop(q.getbbox()); q=q.resize((round(q.width*h*2/q.height),h*2),Image.LANCZOS); return q.transpose(0) if flip else q
IDLE=(326,224,392,324); RUN=(560,524,632,617)
CAPS=load('kits/w3caps.webp')
def shroom(w,h,lit):
    """a cap w units wide, h high, 2 dots a unit: the painted cap and its stem; asleep it is the same in blue gray, no glow"""
    cap=CAPS.crop((0,202,360,300)); stem=CAPS.crop((975,204,1090,512))
    k=w*2/335; cap=cap.resize((round(cap.width*k),round(cap.height*k*1.25)),1); sw=round(w*.17*2); st=stem.resize((round(sw*1.25),max(8,round(h*2-cap.height*.42))),1); H=round(h*2+cap.height*.3); im=Image.new('RGBA',(cap.width,H)); im.alpha_composite(st,((im.width-st.width)//2,H-st.height))
    a=np.asarray(cap).astype(np.float32).copy(); im.alpha_composite(Image.fromarray(a.astype(np.uint8)),(0,0))
    if not lit:
        a=np.asarray(im).astype(np.float32).copy(); l=a[...,:3].max(-1); r=a[...,:3]; haze=(r[...,1]>150)&(a[...,3]<250); a[...,3]=np.where(a[...,3]<235,0,a[...,3]); g=l[...,None]*np.array([.36,.41,.56]); a[...,:3]=np.clip(g*.9+8,0,255); im=Image.fromarray(a.astype(np.uint8))
    return im
def glow(c,x,y,r,rgb,k):
    w,h=c.size; yy,xx=np.mgrid[0:h,0:w]; d=np.clip(1-np.hypot(xx-x,yy-y)/r,0,1)**1.7*k; a=np.asarray(c).astype(np.float32).copy(); a[...,:3]=255-(255-a[...,:3])*(1-d[...,None]*np.array(rgb,np.float32)/255); return Image.fromarray(np.clip(a,0,255).astype(np.uint8))
def hall(w,h,ground,x0=0,dark=.55):
    """w by h units, 2 dots a unit; the floor at `ground`. The lair's own floor line lies on ours, its own mushrooms are asleep (only what he may follow may glow), and under it World 3's rock with its moss"""
    l=load('lairs/prowler-lair.webp').convert('RGB'); F=.815; k=max(w*2/l.width,ground*2/(F*l.height)); l=l.resize((round(l.width*k),round(l.height*k)),1); y0=round(l.height*F)-ground*2; x0=min(round(x0*(l.width-w*2)),l.width-w*2)
    b=np.asarray(l.crop((x0,y0,x0+w*2,y0+h*2))).astype(np.float32); m=b.max(-1,keepdims=True); sat=(m-b.min(-1,keepdims=True))/np.maximum(m,1); q=np.clip((sat-.18)/.3,0,1)*np.clip((m-60)/60,0,1); g=b.mean(-1,keepdims=True); b=b*(1-q*.8)+(g*.62*np.array([.8,.95,1.25]))*q*.8; b=b*(1-dark)+np.array([24,30,62])*dark
    r=np.asarray(load('ground/w3.webp').convert('RGB').crop((0,0,2048,2000))).astype(np.float32); H=(h-ground)*2; r=np.tile(r,(1,2,1))[:H,300:300+w*2]; d=np.linspace(.62,.22,H)[:,None,None]; b[ground*2:]=(r*.75+r.mean(-1,keepdims=True)*.25)*d*np.array([.72,.86,1.12]); b[ground*2:ground*2+26]*=np.linspace(.55,1,26)[:,None,None]
    c=Image.fromarray(np.clip(b,0,255).astype(np.uint8)).convert('RGBA'); lip=load('ground/w3.webp').crop((0,2076,1530,2185)); a=np.asarray(lip).astype(np.float32).copy(); a[...,:3]*=.8; lip=Image.fromarray(a.astype(np.uint8))
    for x in range(-90,w*2,1530): c.alpha_composite(lip.crop((max(0,-x),0,1530,109)),(max(0,x),ground*2-26))
    return c
def put(c,q,x,y): c.alpha_composite(q,(round(x*2-q.width/2),round(y*2-q.height))) 
def bead(c,x,y): 
    c=glow(c,x*2,y*2,250,(150,215,90),.75); from PIL import ImageDraw; D=ImageDraw.Draw(c); D.ellipse((x*2-21,y*2-21,x*2+21,y*2+21),fill=(216,255,154),outline=(20,24,46),width=5); D.ellipse((x*2-13,y*2-15,x*2-3,y*2-5),fill='white'); return c
def scene(w,h,ground,mush,who,poks,light,x0=0,dark=.55):
    c=hall(w,h,ground,x0,dark)
    for x,wd,hi,lit in mush:
        if lit: c=glow(c,x*2,(ground-hi)*2,460,(70,205,200),.42)
    for x,wd,hi,lit in mush: put(c,shroom(wd,hi,lit),x,ground)
    if light: c=bead(c,*light)
    p=Page(w,h); 
    for a,kw in who: cat(p,*a,**kw)
    m=p.out(2); c.alpha_composite(m)
    for (box,flip,x,y) in poks: q=pok(box,flip=flip); c.alpha_composite(q,(round(x*2-q.width/2),round(y*2-q.height+4)))
    return c
if __name__=='__main__':
    up=scene(620,1000,640,[(120,156,92,True),(470,156,190,False)],[(('bows',330,640,(1,-.7)),dict(turn=-6,wide=1,open=1,dy=-9))],[(IDLE,False,60,640)],(455,434),x0=.2)
    side=scene(960,444,330,[(130,156,92,True),(520,156,190,True),(800,200,110,False)],[(('sits',370,330,(.2,.6)),dict(open=.86,turn=4))],[(RUN,False,130,330)],None,x0=0,dark=.4)
    side2=scene(960,444,330,[(130,156,92,False),(620,156,92,False)],[(('leaps',470,250,(.9,.9)),dict(wide=1,turn=-4))],[(IDLE,False,190,330)],(730,320),x0=.5)
    # his eyes at a phone's size: 0.63 css px a unit
    e=Page(1840,250); L=[((1,.1),.88,.8,None),((-.2,-.9),1,.9,None),((.9,.8),1,1,None),((.4,.1),.5,.3,None),((.5,.3),.9,.8,0),((0,0),0,0,None)]
    for i,(lk,o,wd,far) in reversed(list(enumerate(L))): cat(e,'sits',170+i*300,235,lk,o,wd,far=far)
    st=e.out(1); W=Image.new('RGB',(1840,1000+250),(24,30,52)); W.paste(up.convert('RGB').resize((620,1000),1),(0,0)); W.paste(side.convert('RGB').resize((1210,560),1),(630,0))
    s2=side2.convert('RGB').resize((1210,560),1).crop((0,80,1210,510)); W.paste(s2,(630,570)); W.paste(st,(0,1000),st); W.save(sys.argv[1],quality=88)
    e.out(2.4).crop((100,0,2300,600)).convert('RGBA').save(sys.argv[2])
