"""worlds.py (ART-W6, 1-1): the group in its calm light on the ten worlds' own skies and grounds: one wash, one mist, one dark tone for each world (WASH, in worlds.json for the page). python3 worlds.py <src/assets/front>"""
from comp import *
import json
W,H=412,600; B=sys.argv[1]+'/'; J=json.load(open(B+'places.json')); BD=A+'backdrops/'
# wash: everybody times this; fog: what the far ones sink into; glow: the mist that stands behind the group, and how much; sink: how much of the fog lies on everybody
WASH={1:dict(wash=(.98,1.0,.94),fog=(.78,.86,.78),glow=(.92,.93,.80),o=.50,sink=0),2:dict(wash=(1.0,.97,.90),fog=(.90,.82,.66),glow=(1.0,.92,.74),o=.5,sink=0),3:dict(wash=(.60,.82,.82),fog=(.22,.42,.42),glow=(.46,.74,.70),o=.62,sink=.10),4:dict(wash=(.92,.97,1.0),fog=(.76,.82,.82),glow=(.90,.95,.94),o=.4,sink=.03),5:dict(wash=(1.0,.92,.94),fog=(.92,.76,.76),glow=(1.0,.90,.84),o=.45,sink=.03),
 6:dict(wash=(.86,.91,.84),fog=(.50,.58,.54),glow=(.78,.84,.76),o=.50,sink=.05),7:dict(wash=(.88,.93,.88),fog=(.56,.66,.62),glow=(.82,.90,.84),o=.5,sink=.04),8:dict(wash=(.58,.65,.95),fog=(.24,.30,.56),glow=(.50,.60,.90),o=.62,sink=.10),9:dict(wash=(1.0,.80,.68),fog=(.62,.34,.24),glow=(1.0,.66,.36),o=.52,sink=.05),10:dict(wash=(.66,.72,.90),fog=(.32,.35,.48),glow=(.62,.67,.82),o=.62,sink=.08)}
def strip(n,w): a=load(BD+n+'.webp'); k=w/a.shape[1]; return size(a,w,a.shape[0]*k)
def top(a): r=(a[...,3]>.5).mean(1); q=np.nonzero(r>.72)[0]; return q[0] if len(q) else int(a.shape[0]*.6)
def noise(h,w,s): return cv2.resize(np.random.default_rng(s).random((8,10)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
def one(n,met,Z=2):
    q=WASH[n]; wash,fog,glow=[np.array(q[k],np.float32) for k in('wash','fog','glow')]; w=f'w{n}'; c=np.zeros((H*Z,W*Z,3),np.float32); yy,xx=np.mgrid[0:H*Z,0:W*Z]/Z
    sky=strip(w+'-sky',1100*Z); far=strip(w+'-far',1000*Z); near=strip(w+'-near',1000*Z); nb=strip(w+'-near',800*Z)[:,::-1]; c[:]=far[4,:,:3].mean(0)
    sh=sky.shape[0]/Z; over(c,pm(sky),-320*Z,(180-sh)*Z); f=far.copy(); f[...,3]*=np.clip(np.mgrid[0:f.shape[0]][:,None]/Z/60,0,1); over(c,pm(f),-250*Z,110*Z)
    b=np.clip(1-((xx-322)/120)**2-((yy-206)/78)**2,0,1)**.9*q['o']*.85; c[:]=c*(1-b[...,None])+glow*b[...,None]; m=(np.clip(1-((xx-206)/300)**2-((yy-330)/165)**2,0,1)**.8*(.75+.4*noise(H*Z,W*Z,n))*q['o']).clip(0,1)[...,None]; c[:]=c*(1-m)+glow*m
    nb[...,:3]=nb[...,:3]*.62+fog*.38; over(c,pm(nb),-210*Z,(446-top(nb)/Z)*Z); m=(np.clip(1-((yy-452)/34)**2,0,1)*.42)[...,None]; c[:]=c*(1-m)+(glow*.6+fog*.4)*m
    near_t=fog*.22; far_t=fog*.58
    for i,p in enumerate(J['up']):
        if p['name']=='GROUND':
            g=near; y0=524-top(g)/Z; c[int(min(H,y0+g.shape[0]/Z-3)*Z):]=g[-8,:,:3].mean(0); over(c,pm(g),-330*Z,y0*Z); continue
        a=size(load(F+'log.png'),p['w']*Z,p['w']*217/475*Z) if p['name']=='LOG' else load(B+p['name']+'.webp'); h=p.get('h',p.get('w',0)*217/475); wd=h*a.shape[1]/a.shape[0]; shown=p['name'] in met or p['name'] in('LOG','pokey','meeca','dot','squirrel')
        if p['name']=='bud' : shown='end' not in met
        if p['name']=='general': shown=False; 
        if (p['name']=='general') or ((p.get('late') or p.get('until')) and not shown and not(p['name']=='bloom' and 'end' in met)): continue
        a=size(pm(a),wd*Z,h*Z); a[...,:3]/=np.maximum(a[...,3:],1e-3); a=a.clip(0,1).astype(np.float32); d=p.get('far',0); fly=p['name'] in('eagle','monarch','dot','flicker','sentry','bud','bloom')
        if not fly: m=(np.clip(1-((xx-p['x']-5)/(wd*.5))**2-((yy-p['y']+2)/8)**2,0,1)**.8*.42)[...,None]; c[:]=c*(1-m)
        if shown or p['name']=='bloom': t=.45 if p['name'] in('pokey','meeca','dot','squirrel') else 1.; a[...,:3]=a[...,:3]*(1-t+t*wash); s=q['sink']*t; a[...,:3]=a[...,:3]*(1-s)+fog*s; a[...,:3]=a[...,:3]*(1-d*.40)+fog*d*.40
        else: a=cv2.copyMakeBorder(a,10,10,10,10,cv2.BORDER_CONSTANT,value=(0,0,0,0)); a=np.dstack([np.broadcast_to(near_t*(1-d)+far_t*d,a[...,:3].shape),blur(a[...,3],1.1+d)*.97]).astype(np.float32)
        pad=10/Z if a.shape[0]>h*Z+4 else 0; over(c,pm(a),(p['x']-wd/2-pad)*Z,(p['y']-h-pad)*Z)
        if not shown and not fly and p['name']!='bloom': m=(np.clip(1-((xx-p['x'])/(wd*.58))**2-((yy-p['y']+4)/17)**2,0,1)*.55)[...,None]; c[:]=c*(1-m)+(glow*.45+fog*.55)*m
    return c[140*Z:]
ALL='drake golem eagle otter pell monarch sentry grandpa queen cat croc snake flicker end'.split()
for name,met in(('colour',ALL),('dark',['snake'])):
    s=np.ones((2*920+20,5*824+80,3),np.float32)
    for n in WASH: r,k=divmod(n-1,5); s[r*940:r*940+920,k*844:k*844+824]=one(n,met)
    i=Image.fromarray((s.clip(0,1)*255).astype(np.uint8)); i.save(f'worlds-{name}.png'); i.resize((2000,int(2000*i.height/i.width)),1).save(S+f'l-{name}.png')
json.dump({str(k):v for k,v in WASH.items()},open('worlds.json','w'),indent=0)
