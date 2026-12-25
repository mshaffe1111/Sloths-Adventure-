"""8-9's little ones: the jaguar cub of 3-9 ($0, nothing generated). Its collar divides head from body, so the heads come off clean and sit on other bodies: twelve poses from its own seven frames.
     python3 tools/art/w8/cubs.py <out folder> <still-side.png of the empty wood, graystill.cjs ... empty>
   python3 tools/art/w8/cubs.py --sheet     packs src/assets/w8/cubs.webp and cubs.json: every pose with a clean neck and once more with the worn ring (`…Worn`), and two faces
   writes one png a pose, poses.png (large) and poses-small.png (phone size, in the gray wood)"""
import sys, os, math
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
from scipy import ndimage
A='src/assets/w3-39/'; S='' if sys.argv[1]=='--sheet' else os.path.join(sys.argv[1],''); S and os.makedirs(S,exist_ok=True)
def collar(a):
    r,g,b,al=[a[...,i].astype(float) for i in range(4)]; mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b)
    gray=(al>120)&(mx-mn<26)&(mx>52)&(mx<205)&(b>=r-14)
    lab,n=ndimage.label(ndimage.binary_dilation(gray,iterations=1)); sz=ndimage.sum(np.ones(lab.shape),lab,range(1,n+1)); m=lab==1+int(np.argmax(sz)); return m
K=4
def disk(r): y,x=np.mgrid[-r:r+1,-r:r+1]; return x*x+y*y<=r*r
def patch(im,x,y,p,q,frm):
    c=im.getpixel(frm)[:3]+(255,); m=Image.new('L',im.size,0); ImageDraw.Draw(m).ellipse((x-p,y-q,x+p,y+q),fill=255); m=m.filter(ImageFilter.GaussianBlur(.9)); im.paste(Image.new('RGBA',im.size,c),(0,0),m)
def draw(im,f):
    b=Image.new('RGBA',(im.width*K,im.height*K)); f(ImageDraw.Draw(b)); im.alpha_composite(b.resize(im.size,Image.LANCZOS))
INK=(28,18,18,255)
def smile(im,x,y,w,frm):
    patch(im,x,y,w+1,4,frm); draw(im,lambda d:(d.arc(((x-w)*K,(y-7)*K,(x+.4)*K,(y+2.5)*K),35,165,fill=INK,width=int(1.9*K)),d.arc(((x-.4)*K,(y-7)*K,(x+w*.8)*K,(y+2.5)*K),15,145,fill=INK,width=int(1.9*K))))
CUT={'pounce':[[(178,143),(190,146),(206,146),(222,142),(236,140)],[(131,94),(127,80),(124,68),(121,56)]],'crouch':[[(193,105),(198,113),(206,116),(222,114),(240,110)],[(139,50),(132,41),(125,33),(120,26)]],'lie':[[(168,92),(184,96),(204,102),(222,104),(229,99),(236,92),(244,86),(262,82)]]}
def split(n):
    """the frame without its collar, in two: head and body, each its own picture on the frame's own canvas"""
    a=np.array(Image.open(A+f'cub-{n}.webp').convert('RGBA')).astype(float); m=collar(a); al=a[...,3]>90; wall=ndimage.binary_dilation(m,disk(2))
    if n in CUT:
        L=Image.new('L',(a.shape[1],a.shape[0]),0); [ImageDraw.Draw(L).line(q,fill=255,width=3) for q in CUT[n]]; wall|=np.array(L)>0
    lab,k=ndimage.label(al&~wall); z=ndimage.sum(np.ones(lab.shape),lab,range(1,k+1)); o=np.argsort(-z)[:2]; two=[lab==i+1 for i in o]; two.sort(key=lambda q:np.argwhere(q).mean(0)[0] - np.argwhere(q).mean(0)[1]*.6); H,B=two
    # (whiskers and what else hangs loose by the head go with it)
    idx=ndimage.distance_transform_edt(~(H|B),return_distances=False,return_indices=True); far=ndimage.distance_transform_edt(~m)>10; loose=(a[...,3]>8)&far&~H&~B; toH=H[idx[0],idx[1]]; H,B=H|(loose&toH),B|(loose&~toH); return a,m,H,B
def upscaleInk(on,shape,w):
    B4=ndimage.zoom(ndimage.gaussian_filter(on.astype(float),1.3),K,order=1)>.5; ink=B4&(ndimage.distance_transform_edt(B4)<w*K); f=lambda q:np.array(Image.fromarray((q*255).astype('uint8')).resize((shape[1],shape[0]),Image.LANCZOS)).astype(float)/255; return f(B4),f(ink)
def seam(n,shape):
    L=Image.new('L',(shape[1],shape[0]),0); [ImageDraw.Draw(L).line(q,fill=255,width=3) for q in CUT.get(n,[])]; return np.array(L)>0
def head(n):
    """the head with a drawn edge where the collar was"""
    a,m,H,B=split(n); e=a.copy(); e[...,3]=np.where(H,a[...,3],0); core=ndimage.binary_opening(H,disk(2)); near=ndimage.binary_dilation(m,disk(7))|ndimage.binary_dilation(seam(n,H.shape),disk(7))
    fill=a[...,:3]; lum=fill.max(-1); fur=core&(lum>150); idx=ndimage.distance_transform_edt(~fur,return_distances=False,return_indices=True); grown=ndimage.binary_dilation(core,disk(3)); add=grown&~core&near; e[...,:3][add]=fill[idx[0],idx[1]][add]; e[...,3][add]=255
    A4,I4=upscaleInk(ndimage.binary_opening(grown,disk(3)),core.shape,2.9); zone=np.clip(ndimage.gaussian_filter((near&grown).astype(float),.8)*1.5,0,1); k=(I4*zone)[...,None]; e[...,:3]=e[...,:3]*(1-k)+np.array([14,10,10])*k; e[...,3]=np.where(near,e[...,3]*(1-zone)+255*np.minimum(A4,1)*zone,e[...,3]); return Image.fromarray(e.clip(0,255).astype('uint8'))
def body(n,ring=False):
    """the body with fur where the collar was, up to under the chin; `ring`: worn short there"""
    a,m,H,B=split(n); band=ndimage.binary_opening(ndimage.binary_dilation(m,disk(3)),disk(5)); on=ndimage.binary_closing(B|band,disk(3)); on=ndimage.binary_opening(on,disk(3))|(B&(a[...,3]>120))
    # (the neck itself: it goes on up under the head, so no head floats when it is lifted or tilted; and no horn is left at the throat)
    if n in ('sit','stride','stand'):
        p=np.argwhere(band); l,q=p[p[:,1].argmin()],p[p[:,1].argmax()]; L=Image.new('L',(a.shape[1],a.shape[0]),0); mx,my=(l[1]+q[1])/2,(l[0]+q[0])/2; w=abs(q[1]-l[1])/2; g=Image.new('L',(a.shape[1]*2,a.shape[0]*2),0); ImageDraw.Draw(g).ellipse(((mx-w*.80)*2,(my-27)*2,(mx+w*.80)*2,(my+30)*2),fill=255); g=g.rotate(-math.degrees(math.atan2(q[0]-l[0],q[1]-l[1])),center=(mx*2,my*2)).resize(L.size); neck=np.array(g)>128; keep=ndimage.binary_opening(on,disk(11)); zone=ndimage.binary_dilation(m,disk(9)); on=np.where(zone,keep,on)|neck
    e=a.copy(); lum=a[...,:3].max(-1); clear=B&~ndimage.binary_dilation(m,disk(4)); fur=clear&(lum>165); idx=ndimage.distance_transform_edt(~fur,return_distances=False,return_indices=True)
    new=on&~clear; f=np.stack([ndimage.gaussian_filter(a[...,i][idx[0],idx[1]],1.4) for i in range(3)],-1); e[...,:3][new]=f[new]; e[...,3]=np.where(on,255,0); e[...,3]=np.where(clear,a[...,3],e[...,3])
    if ring:
        # (a narrow flattened band where the iron lay, darker than the fur round it: only a careful eye finds it)
        yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]; low=ndimage.binary_dilation(m,disk(1)); dist=ndimage.distance_transform_edt(low); mid=np.array([[(np.argwhere(low[:,x])[:,0].max() if low[:,x].any() else -1) for x in range(a.shape[1])]]); mid=mid[0].astype(float); X=np.flatnonzero(mid>0); X=X[4:-4]; Q=np.polyfit(X,mid[X],2); [Q:=np.polyfit(X[mid[X]<np.polyval(Q,X)+1.5],mid[X[mid[X]<np.polyval(Q,X)+1.5]],2) for _ in range(4)]; mid=np.where(ndimage.binary_dilation(mid>0,iterations=4),np.polyval(Q,np.arange(a.shape[1])),0); c=np.exp(-(((yy-(mid[None,:]-5))/3.6)**4))*(mid[None,:]>0)*on; c=ndimage.gaussian_filter(c,.7)[...,None]; e[...,:3]=e[...,:3]*(1-c*(1-np.array([.66,.60,.56])))
    A4,I4=upscaleInk(on,on.shape,3.0); zone=np.clip(ndimage.gaussian_filter(ndimage.binary_dilation(m,disk(6)).astype(float),1)*1.6,0,1); k=(I4*zone)[...,None]; e[...,:3]=e[...,:3]*(1-k)+np.array([14,10,10])*k; e[...,3]=e[...,3]*(1-zone)+255*A4*zone; return Image.fromarray(e.clip(0,255).astype('uint8'))
def nape(n):
    a,m,_,_=split(n); p=np.argwhere(m); return float(p[:,1].mean()),float(p[:,0].mean())
PAD=70
def pose(b,h,at=(0,0),tilt=0,size=1.0,ring=False,heads={},bodies={}):
    """head `h` on body `b`: moved by `at`, tilted (degrees, + to the left) about the neck"""
    if (b,ring) not in bodies: bodies[(b,ring)]=body(b,ring)
    B=bodies[(b,ring)]; Hd=heads[h][0]; hx,hy=heads[h][1]; bx,by=nape(b); c=Image.new('RGBA',(B.width+2*PAD,B.height+2*PAD)); c.alpha_composite(B,(PAD,PAD)); q=Image.new('RGBA',(c.width*2,c.height*2)); q.alpha_composite(Hd.resize((round(Hd.width*size*2),round(Hd.height*size*2)),Image.LANCZOS),(round((bx+PAD+at[0])*2-hx*size*2),round((by+PAD+at[1])*2-hy*size*2))); q=q.rotate(tilt,center=((bx+PAD+at[0])*2,(by+PAD+at[1])*2),resample=Image.BICUBIC).resize(c.size,Image.LANCZOS); c.alpha_composite(q); return c
s=head('sit'); patch(s,141,28,9,6,(130,36)); smile(s,165,71,8,(150,78)); w=head('stride'); patch(w,206,32,10,7,(192,42)); smile(w,235,82,9,(216,90)); r=head('pounce'); patch(r,179,86,8,6,(168,92)); smile(r,200,133,8,(188,124))
HEADS={'calm':(s,nape('sit')),'walk':(w,nape('stride')),'run':(r,nape('pounce')),'shut':(head('lie'),nape('lie'))}
P=lambda *a,**k: pose(*a,heads=HEADS,**k)
def flat(q,sx,sy): q=q.crop(q.getbbox()); return q.resize((round(q.width*sx),round(q.height*sy)),Image.LANCZOS)
def turn(q,t): q=q.crop(q.getbbox()); return q.rotate(t,resample=Image.BICUBIC,expand=True)
def poses(worn=False):
    P=lambda *a,**k: pose(*a,heads=HEADS,**{**k,'ring':worn or k.get('ring',False)})
    return {'waits':P('sit','calm',(-3,-2)),'waits, 3-9 cub':P('sit','calm',(-3,-2),ring=True),'hears something':P('sit','calm',(-4,-2),14),'leans, eyes shut':turn(P('sit','shut',(-15,-1),6,1.0),-10),'asleep':P('lie','shut',(0,0)),'ducks':flat(P('lie','calm',(13,25),-3,1.16),1.04,.9),'trodden: oof!':flat(P('lie','shut',(4,10),0,1.0),1.16,.62),'runs 1':P('pounce','run',(0,0)),'runs 2':P('crouch','walk',(4,4),0,.9),'runs 3':P('stride','walk',(-3,-2)),'stands':P('stand','walk',(-3,-2)),'carried':turn(P('sit','shut',(0,3),6,.95),28)}
POSES=poses()
# in the game: each pose's name, and how tall it stands beside Pokey's 89 (px)
GAME={'waits':('waits',52),'hears':('hears something',53),'leans':('leans, eyes shut',48),'asleep':('asleep',32),'ducks':('ducks',33),'trodden':('trodden: oof!',19),'leap':('runs 1',55),'stride':('runs 3',47),'stands':('stands',48),'carried':('carried',57)}; FINE=3
def sheet():
    import json
    cut=lambda q: q.crop(q.getbbox()); parts={}
    for worn in (False,True):
        A_=poses(worn)
        for n,(k,h) in GAME.items(): q=cut(A_[k]); parts[n+('Worn' if worn else '')]=(q,h)
    parts['face']=(cut(HEADS['calm'][0]),30); parts['faceShut']=(cut(HEADS['shut'][0]),30)
    W=2048; x=y=row=0; at={}; im=Image.new('RGBA',(W,4096))
    for n,(q,h) in sorted(parts.items(),key=lambda z:-z[1][1]):
        w=q.width*h/q.height; t=q.resize((round(w*FINE),round(h*FINE)),Image.LANCZOS)
        if x+t.width+4>W: x=0; y+=row+4; row=0
        im.paste(t,(x,y)); at[n]=[x,y,t.width,t.height,round(w,1),h]; x+=t.width+4; row=max(row,t.height)
    im=im.crop((0,0,W,y+row)); im.save('src/assets/w8/cubs.webp',quality=88,method=6,alpha_quality=95); open('src/assets/w8/cubs.json','w').write(json.dumps(at)+'\n'); print(im.size,os.path.getsize('src/assets/w8/cubs.webp'))
if __name__=='__main__' and sys.argv[1]=='--sheet': sheet()
elif __name__=='__main__':
    import json
    im=Image.new('RGB',(1760,1300),(92,104,134)); d=ImageDraw.Draw(im)
    for i,(k,q) in enumerate(POSES.items()): q=q.crop(q.getbbox()); q=q.resize((round(q.width*1.55),round(q.height*1.55)),Image.LANCZOS); x,y=(i%4)*440,(i//4)*430; im.paste(q,(x+(430-q.width)//2,y+410-q.height),q); d.text((x+8,y+6),k,fill='white')
    for k,q in POSES.items(): q.crop(q.getbbox()).save(S+'cub-'+k.split(':')[0].replace(', ','-').replace(' ','-')+'.png')
    im.save(S+'poses.png')
    # and at phone size, in the gray wood: the same picture's ground, a cub's height as in the still
    HGT={'waits':52,'waits, 3-9 cub':52,'hears something':52,'leans, eyes shut':47,'asleep':31,'ducks':33,'trodden: oof!':19,'runs 1':55,'runs 2':43,'runs 3':47,'stands':48,'carried':57}; bg=Image.open(sys.argv[2]).convert('RGB'); W=bg.crop((0,330,1688,620)); im=Image.new('RGB',(1688,290*2+6),(24,26,38)); names=list(POSES); s2=2*844/(1688/1.0)*1.41
    for row in (0,1):
        w=W.copy(); d=ImageDraw.Draw(w)
        for i,k in enumerate(names[row*6:row*6+6]): q=POSES[k]; q=q.crop(q.getbbox()); h=HGT[k]*1.40; q=q.resize((round(q.width*h/q.height),round(h)),Image.LANCZOS); x=150+i*270; e=Image.new('RGBA',w.size); ImageDraw.Draw(e).ellipse((x-34,232,x+34,243),fill=(12,14,26,90 if k!='carried' else 0)); w.paste(e,(0,0),e); w.paste(q,(x-q.width//2,round(240-h-(70 if k=='carried' else 0))),q); d.text((x-40,262),k,fill='white')
        im.paste(w,(0,row*296))
    im.save(S+'poses-small.png')
