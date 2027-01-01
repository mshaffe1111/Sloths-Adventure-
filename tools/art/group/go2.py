from comp import *
from PIL import ImageDraw
import json
W,H=412,785; G='venom crocus2 cat2 eagle3 queen2 otter2 golem2 monarch2 drake-sit '.split(); FIRST=G[:3]; END=G+['pell2','j-stone_sentry','gv','flicker','end']
def grad(c,y0,y1,col,o): y=np.mgrid[0:c.shape[0]][:,None,None]/Z; m=np.clip((y-y0)/(y1-y0),0,1)*o; c[:]=c*(1-m)+np.array(col)*m
def noise(c,seed,gx,gy): r=np.random.default_rng(seed); return cv2.resize(r.random((gy,gx)).astype(np.float32),(c.shape[1],c.shape[0]),interpolation=cv2.INTER_CUBIC)
def mist(c,y,h,o,col,seed=1): n=noise(c,seed,9,7); yy=np.mgrid[0:c.shape[0]][:,None]/Z; m=(np.clip(1-((yy-y)/h)**2,0,1)**1.5*(.45+.75*n)*o).clip(0,1); c[:]=c*(1-m[...,None])+np.array(col)*m[...,None]
def puff(c,cx,y,w,h,o,col,seed): # a wisp that lies before somebody's feet
    yy,xx=np.mgrid[0:c.shape[0],0:c.shape[1]]; n=noise(c,seed,26,60); d=((xx/Z-cx)/(w/2))**2+((yy/Z-y)/(h/2))**2; m=(np.clip(1-d,0,1)**1.1*(.55+.7*n)*o).clip(0,1); c[:]=c*(1-m[...,None])+np.array(col)*m[...,None]
def shade(c,cx,y,w,h,o=.5): yy,xx=np.mgrid[0:c.shape[0],0:c.shape[1]]; d=((xx/Z-cx)/(w/2))**2+((yy/Z-y)/(h/2))**2; m=np.clip(1-d,0,1)**.8*o; c*=(1-m[...,None]*np.array([.9,.8,.75]))
def strip(n,w): a=load(A+'backdrops/'+n+'.webp'); k=w/a.shape[1]; return size(a,w,a.shape[0]*k)
FAR=np.array([.90,.80,.64])
def fig(c,n,hh,cx,foot,flip,dep,met,k=1.,rim=.55,fog=True):
    a=load(F+n+'.png'); a=a[:,::-1] if flip else a; w=hh*a.shape[1]/a.shape[0]; a=size(pm(a),w*Z,hh*Z); q=a.copy(); q[...,:3]/=np.maximum(a[...,3:],1e-3); q=q.clip(0,1).astype(np.float32); on=n not in G or n in met
    if on: q=light(q,k,rim); q[...,:3]=(q[...,:3]-.5)*(1-dep*.2)+.5; q=haze(q,FAR,dep*.30)
    else:
        col=np.array([.085,.155,.150])*(1-dep)+np.array([.47,.58,.50])*dep; pad=12; q=cv2.copyMakeBorder(q,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=(0,0,0,0)); cx-=0; al=blur(q[...,3],2.0+dep*2.2); q=np.dstack([np.broadcast_to(col.astype(np.float32),q[...,:3].shape),al*.96]); hh+=pad/Z; w+=2*pad/Z; q=q.astype(np.float32).clip(0,1)
    over(c,pm(q.astype(np.float32)),(cx-w/2)*Z,(foot-hh)*Z); return w,on
def ui(im,P,w0=412):
    u=Image.open(S+f'fp/ui-{w0}.png').convert('RGBA'); b=np.asarray(u).astype(np.float32)/255
    for (x,y,w,h),(X,Y,k) in P:
        t=pm(b[int(y*4):int((y+h)*4),int(x*4):int((x+w)*4)]); t=size(t,w*k*Z,h*k*Z); over(im,t,X*Z,Y*Z)
# height, middle, foot, turned, depth: back to front. (friend, False): there only once he has come; he has no dark shape before
P=[('drake-sit',214,14,444,0,.62),('golem2',180,202,442,0,.62),('eagle3',40,206,271,0,.5),('otter2',206,362,456,1,.44),('pell2',86,97,442,0,.34),('monarch2',84,318,246,0,.45),
   ('j-stone_sentry',48,124,377,0,.42),('gv',144,292,452,1,.16),('queen2',112,44,508,0,.14),('cat2',138,374,524,1,.12),('GROUND',),('LOG',),('squirrel2',42,97,512,0,0),('crocus2',76,90,600,0,0),('venom',106,388,593,1,0)]
LATE=('pell2','j-stone_sentry','gv','flicker')
def make(met,out):
    c=np.zeros((H*Z,W*Z,3),np.float32); w='w1sunrise'; far=strip(w+'-far',1000*Z); near=strip(w+'-near',1000*Z); near2=strip(w+'-near',760*Z)[:,::-1]; sky=strip('w1sun2-sky',860*Z); sw=sky.shape[1]
    c[:]=sky[3,sw//2,:3]; c[:]=np.array([.99,.80,.60]); 
    for ox in(200-860,200): over(c,pm(sky),ox*Z,-34*Z)
    f=far.copy(); yy=np.mgrid[0:f.shape[0]][:,None]/Z; f[...,3]*=np.clip((yy-2)/46,0,1)**1.2; over(c,pm(f),-95*Z,116*Z)
    hx,hy=30,203; X=np.arange(W*Z)/Z; yy=np.mgrid[0:H*Z,0:W*Z][0]/Z; r=np.random.default_rng(3); ridge=hy+np.abs(X-hx)**1.25*.20+np.interp(X,np.arange(0,W+12,12),r.normal(0,1.6,W//12+2)); ridge=hy+(np.sqrt((X-hx)**2+90)-9.5)*.52+(ridge-hy-np.abs(X-hx)**1.25*.20)*np.clip(np.abs(X-hx)/14-.6,0,1); m=(np.clip((yy-ridge[None])*Z/2,0,1)*np.clip(1-(yy-hy-4)/46,0,1))[...,None]*.8; c[:]=c*(1-m)+np.array([.62,.50,.42])*m
    if 'end' not in met:
     g=load(F+'cel-gn.ready_a.png'); gh=34; g=size(pm(g),gh*g.shape[1]/g.shape[0]*Z,gh*Z); gg=g.copy(); gg[...,:3]=np.array([.36,.24,.25])*g[...,3:]*.8+g[...,:3]*.2; over(c,gg,(hx-18)*Z,(hy-gh+1)*Z)
    mist(c,318,70,.55,(.90,.87,.70)); n2=near2.copy(); n2[...,:3]=n2[...,:3]*.66+np.array([.40,.50,.40])*.34; over(c,pm(n2),-250*Z,128*Z); mist(c,440,44,.40,(.70,.78,.63),2)
    for i,q in enumerate(P):
        if q[0]=='GROUND': over(c,pm(near),-120*Z,300*Z); over(c,pm(near),-330*Z,135*Z); mist(c,520,26,.16,(.70,.76,.58),5); continue
        if q[0]=='LOG': hero(c,met); continue
        n,hh,cx,foot,fl,dep=q
        if n in LATE and n not in met: continue
        fly=n in('j-stone_sentry','monarch2','eagle3','squirrel2')
        if not fly: shade(c,cx+6,foot-2,hh*.8 if n!='queen2' else 150,16,.45)
        wd,on=fig(c,n,hh,cx,foot,fl,dep,met)
        if not on and not fly: puff(c,cx,foot-4,wd*1.15,34,.75,(.38,.46,.38) if dep<.3 else(.52,.62,.52),i)
        if n=='golem2': mist(c,446,22,.25,(.62,.72,.57),7)
    grad(c,588,700,(.035,.065,.055),.88)
    K=.83; ui(c,[((17.6,62,376.8,204),(206-188.4*K,8+0,K))],'412-a'); ui(c,[((282,8,116,58),(308,3,.84))],'412-a')
    K=.80; ui(c,[((38,596,336,92),(206-168*K,601,K))],'412-b'); K=.88; ui(c,[((16,668,380,102),(206-190*K,664,K))],'412-a')
    K=.57; ui(c,[((20,457,201,52),(18,753,K)),((98,425,216,30),(145,759,K)),((228,457,164,52),(284,753,K))],'412-a')
    im=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); im.save(S+'fp/'+out+'.png'); return im
def hero(c,met):
    lw,lh=276,276*217/475; lx,ly=72,490; shade(c,lx+lw/2+8,ly+lh-3,lw*1.05,24,.6); over(c,pm(size(light(load(F+'log.png'),.5,.2),lw*Z,lh*Z)),lx*Z,ly*Z)
    yy,xx=np.mgrid[0:c.shape[0],0:c.shape[1]]; d=((xx/Z-212)/125)**2+((yy/Z-430)/95)**2; m=np.clip(1-d,0,1)[...,None]**1.3*.34; c[:]=c*(1-m)+np.array([1.,.90,.66])*m  # the light falls on the two of them
    for n,hh,cx,foot,fl in(('pokey',150,164,514,0),('meeca',142,258,514,0),('dot',35,168,376,1)):
        if n!='dot': shade(c,cx+5,foot-1,hh*.55,10,.5)
        fig(c,n,hh,cx,foot,fl,0,met,.75,.7)
    extras(c,met)
def extras(c,met): # the heartbloom at the log's right end, Flicker by Meeca's shoulder
    yy,xx=np.mgrid[0:c.shape[0],0:c.shape[1]]; fig(c,'heart-bloom2' if 'end' in met else 'heart-bud2',60 if 'end' in met else 58,324,514,0,0,met,.5,.3)
    if 'flicker' in met: d=np.hypot(xx/Z-214,yy/Z-371); m=np.clip(1-d/34,0,1)[...,None]**2*.75; c[:]=c*(1-m)+np.array([1.,.95,.55])*m; fig(c,'flicker',21,217,379,0,0,met,.3,.2)
if __name__=='__main__':
    a=make(END,'all'); b=make(FIRST,'three'); s=Image.new('RGB',(W*Z*2+30,H*Z)); s.paste(a,(0,0)); s.paste(b,(W*Z+30,0)); s.resize((1660,1560),Image.LANCZOS).save(S+'l.png')