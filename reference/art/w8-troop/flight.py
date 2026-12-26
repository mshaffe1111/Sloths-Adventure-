import os,json,math,base64,io,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from puppet import *
T=os.path.dirname(os.path.abspath(__file__))+'/'; O=os.environ['TROOP_OUT']+'/'
FAR=Image.open(A+'w8-far.webp').convert('RGBA'); MOON=(818,317); MR=228.5
CR=Image.open(A+'crowns.webp').convert('RGBA'); CJ=json.load(open(A+'crowns.json'))['crowns']
def crown(im,name,X,S,x,y,flip=False,big=1.0,dim=1.0):  # ART-W6's crown, its top's middle at (x,y) of the world
    b=CJ[name]['box']; c=CR.crop((b[0],b[1],b[0]+b[2],b[1]+b[3])); kk=S/1.6*big; c=c.resize((int(b[2]*kk),int(b[3]*kk)),Image.LANCZOS); c=c.transpose(Image.FLIP_LEFT_RIGHT) if flip else c
    if dim!=1: r,g,bb,a=c.split(); c=Image.merge('RGBA',[q.point(lambda v:int(v*dim)) for q in (r,g,bb)]+[a])
    px,py=X(x,y); im.alpha_composite(c,(max(0,int(px-c.width/2)),int(py)),(max(0,-int(px-c.width/2)),0)) if py<im.height and px+c.width/2>0 and px-c.width/2<im.width else None
KIT=Image.open(A+'kit.webp').convert('RGBA')
WOOD={'up':[('mangrove',6280,3650,False,1.3,.45),('fig',5930,3690,True,1.4,.45),('ceiba',6640,3700,False,1.3,.45),('fig',6300,3800,False,1.7,.5),('ceiba',5960,3860,True,1.7,.5),('ceiba',6620,3860,False,1.7,.5),('ceiba',6080,3600,False,1.35,.62),('fig',6500,3640,True,1.3,.62),('mangrove',5950,3745,False,1.35,.85),('ceiba',6330,3730,True,1.3,.85),('bush',6620,3790,False,1.4,.9),('fig',6080,3905,False,1.4,1.0),('mangrove',6480,3900,True,1.4,1.0)],
      'side':[('ceiba',5700,3470,False,1.5,.45),('fig',6150,3475,True,1.5,.45),('ceiba',6500,3480,False,1.5,.45),('fig',6980,3470,False,1.5,.45),('mangrove',7260,3460,False,1.4,.45),('fig',5560,3430,False,1.2,.7),('ceiba',5960,3445,False,1.3,.7),('mangrove',6330,3450,True,1.2,.7),('fig',6640,3440,True,1.2,.7),('bush',5720,3500,False,1.2,.95),('ceiba',6150,3515,True,1.2,.95),('mangrove',6520,3510,False,1.2,.95),('ceiba',6860,3520,False,1.2,.95),('fig',7180,3500,False,1.2,.95)]}
def bough(im,X,S,x0,x1,y):  # the kit's log, laid end to end: its top on the toy's own floor
    log=KIT.crop((848,612,1428,816)); top=60; k=S*.9; n=0; x=x0-6
    while x<x1: l=log.resize((int(log.width*k),int(log.height*k)),Image.LANCZOS); px,py=X(x,y); im.alpha_composite(l,(int(px),int(py-top*k-2))) if px<im.width else None; x+=log.width*.9-14

HERO=Image.open(A+'hd.png').convert('RGBA')
def still(shape,at,D=3,out=None):
    q=min(json.load(open(T+f'{shape}-shots.json')),key=lambda q:abs(q['t']-at)); v=q['view']; S=v['zoom']*D; W,H=round(v['w']*S),round(v['h']*S); X=lambda x,y:((x-v['x'])*S,(y-v['y'])*S)
    # the sky: World 8's own far picture, laid so that its moon is the moon he flies across
    k=q['moon']['r']/MR*S; ox,oy=X(q['moon']['x']-MOON[0]*k/S,q['moon']['y']-MOON[1]*k/S); im=FAR.convert('RGB').transform((W,H),Image.AFFINE,(1/k,0,-ox/k,0,1/k,-oy/k),Image.BICUBIC).convert('RGBA'); print(shape,W,H,'sky from',round(ox),round(oy),'to',round(ox+FAR.width*k),round(oy+FAR.height*k))
    for n_,x,y,f,big,dim in WOOD[shape]: crown(im,n_,X,S,x,y,f,big,dim)
    for f in q['floors']:
        if f['x']>q['moon']['x']:
            bough(im,X,S,f['x'],f['x']+f['w'],f['y']); K=4; o=pose('capScreech',[(39.5,33.5),(60.5,30)],look=(.95,-.3),K=K,glint=(.7,-.7)); o=o.transpose(Image.FLIP_LEFT_RIGHT); o=rim(o,K,(-.5,-.85)); w=int(o.width*S*.74/K); o=o.resize((w,int(o.height*w/o.width)),Image.LANCZOS); px,py=X(6382+700+34,f['y']); im.alpha_composite(o,(int(px-w/2),int(py-o.height+3*S)))
    # the four and him
    a=q['a']; n=q['n']; x=q['p']['x']; y=q['p']['y']-86; t=q['t']; links=[]
    for i in range(n-1,-1,-1):
        b=a-(n-1-i)*.16+.12*math.sin(t*5+i); x-=math.sin(b)*112; y-=math.cos(b)*112; links.append((x,y,b,i))
    faces=['joy','calm','joy','calm']; R=max(2,math.ceil(.75*S))
    R=4
    for x,y,b,i in reversed(links):
        # looking where they fly
        d=(.96,.28); c,s_=math.cos(b),math.sin(b); look=(d[0]*c-d[1]*s_,d[0]*s_+d[1]*c); g=(-.7*c+.7*s_,-.7*s_-.7*c)
        m=monkey(R,faces[i%4],look=look,glint=g,spread=38 if i==n-1 else 0,arm=146); L=(-.35,-.94); m=rim(m,R,(L[0]*c-L[1]*s_,L[0]*s_+L[1]*c)); kk=.75*S/R; px,py=X(x,y)
        # canvas -> picture: turned by b about her feet
        co,si=math.cos(b),math.sin(b); fx,fy=130*R,40*R; w=m.convert('RGBa').transform((W,H),Image.AFFINE,(co/kk,-si/kk,fx-(co*px-si*py)/kk,si/kk,co/kk,fy-(si*px+co*py)/kk),Image.BICUBIC).convert('RGBA'); im.alpha_composite(w)
    # him: held by both hands (our own hanging picture, reference/art/hf1113/climbcut/c2-hangdangle-s2.png); his paws where hers are
    h=HERO; kk=S*89.1/353*1.06; b=q['a']+.12*math.sin(t*5+n-1); hx,hy=q['p']['x'],q['p']['y']-86; hx+=math.sin(b)*0; px,py=X(hx,hy); co,si=math.cos(b),math.sin(b); fx,fy=163,18
    w=h.convert('RGBa').transform((W,H),Image.AFFINE,(co/kk,-si/kk,fx-(co*px-si*py)/kk,si/kk,co/kk,fy-(si*px+co*py)/kk),Image.BICUBIC).convert('RGBA'); im.alpha_composite(w)
    im.convert('RGB').save(out or O+f'{shape}.jpg',quality=92); return im
if __name__=='__main__': still('up',17.63); still('side',17.77)
