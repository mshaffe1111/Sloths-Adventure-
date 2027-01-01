from up import *
import up
up.ALL[:]='venom crocus cat eagle queentea-cup reaver-stands golem monarch-her drake-sit sq-laugh cel-lp.salute_a'.split()
from PIL import ImageDraw, ImageFont
import glob
def grad(c,y0,y1,col,o): y=np.mgrid[0:c.shape[0]][:,None,None]/Z; m=np.clip((y-y0)/(y1-y0),0,1)*o; c[:]=c*(1-m)+np.array(col)*m
def mist(c,y,h,o,col=(.80,.84,.72),seed=1):
    r=np.random.default_rng(seed); n=cv2.resize(r.random((6,10)).astype(np.float32),(c.shape[1],c.shape[0]),interpolation=cv2.INTER_CUBIC); yy=np.mgrid[0:c.shape[0]][:,None]/Z; m=np.clip(1-((yy-y)/h)**2,0,1)**1.5*(.45+.75*n)*o; c[:]=c*(1-m[...,None])+np.array(col)*m[...,None]
# name, height, middle, foot, turned, depth: back to front
P=[('drake-sit',226,20,450,0,.55),('golem',200,212,446,0,.45),('eagle',None,0,0,0,.4),('sq-laugh',46,126,378,0,.3),('reaver-stands',212,362,462,1,.35),('cel-lp.salute_a',104,290,436,0,.45),('monarch-her',88,322,256,0,.5),
   ('queentea-cup',112,62,508,0,.15),('cat',142,352,520,1,.15),('GROUND',),('LOG',),('crocus',76,92,598,0,0),('venom',112,384,588,1,0)]
def front(c,met):
    # the log, Pokey, Dot, Meeca
    lw,lh=236,236*217/475; lx,ly=100,490; shade(c,lx+lw/2+8,ly+lh-3,lw*1.05,22,.6); lg=light(load(F+'log.png'),.5,.2); over(c,pm(size(lg,lw*Z,lh*Z)),lx*Z,ly*Z)
    for n,hh,cx,foot,fl in(('pokey',118,172,513,0),('meeca',112,246,513,0),('dot',36,209,418,0)):
        a,x,y,wd=fig(n,hh,cx,foot,fl,0,met,rim=.45); 
        if n!='dot': shade(c,cx+4,foot-1,wd*.8,9,.45)
        over(c,a,x*Z,y*Z)
def make(met,out,ui=True):
    c=np.zeros((H*Z,W*Z,3),np.float32); w='w1sunrise'; far=strip(w+'-far',1000*Z); near=strip(w+'-near',1000*Z); near2=strip(w+'-near',760*Z)[:,::-1]; sky=strip(w+'-sky',1400*Z)
    top=far[2,20:900,:3].mean(0); c[:]=(.985,.56,.58); grad(c,0,118,top,1); over(c,pm(far),-95*Z,118*Z)
    # the General far off on his hill, before the light
    hx,hy=42,224; X=np.arange(W*Z)/Z; yy=np.mgrid[0:H*Z,0:W*Z][0]/Z; r=np.random.default_rng(3); ridge=hy+np.abs(X-hx)**1.25*.20+np.interp(X,np.arange(0,W+12,12),r.normal(0,1.6,W//12+2)); ridge=np.where(np.abs(X-hx)<9,hy,ridge); m=np.clip((yy-ridge[None])*Z/2,0,1)*np.clip(1-(yy-hy-4)/46,0,1)
    c[:]=c*(1-m[...,None]*.85)+np.array([.55,.47,.40])*m[...,None]*.85
    g=load(F+'cel-gn.ready_a.png'); gh=36; g=size(pm(g),gh*g.shape[1]/g.shape[0]*Z,gh*Z); gg=g.copy(); gg[...,:3]=np.array([.30,.20,.22])*g[...,3:]*.8+g[...,:3]*.2; over(c,gg,(hx-18)*Z,(hy-gh+1)*Z)
    mist(c,330,70,.5,(.86,.86,.68)); n2=near2.copy(); n2[...,:3]=n2[...,:3]*.72+np.array([.30,.42,.34])*.28; over(c,pm(n2),-250*Z,128*Z); mist(c,440,40,.35,(.66,.76,.62),2)
    gt=None
    for q in P:
        if q[0]=='GROUND':
            over(c,pm(near),-120*Z,300*Z); over(c,pm(near),-330*Z,135*Z); mist(c,520,26,.16,(.70,.76,.58),5); continue
        if q[0]=='LOG': front(c,met); continue
        n,hh,cx,foot,fl,dep=q
        if n=='eagle': hh=42; cx,foot=222,446-200+13
        a,x,y,wd=fig(n,hh,cx,foot,fl,dep)if n in met else fig(n,hh,cx,foot,fl,dep,met)
        if n in met: a,x,y,wd=fig(n,hh,cx,foot,fl,dep,met)
        if n not in('monarch-her','eagle'): shade(c,cx+6,foot-2,wd*.95,16,.55)
        else: pass
        over(c,a,x*Z,y*Z)
        if n=='golem': mist(c,452,22,.25,(.60,.70,.56),7)
    grad(c,575,690,(.03,.06,.05),.86); save=(c.clip(0,1)*255).round().astype(np.uint8); im=Image.fromarray(save)
    if ui:
        d=ImageDraw.Draw(im); s=Image.open(A+'title/slab.webp').convert('RGBA'); sw=384; sl=s.resize((sw*Z,118*Z),Image.LANCZOS); im.paste(sl,(14*Z,44*Z),sl); f=lambda k:ImageFont.truetype(glob.glob('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')[0],k*Z)
        d.text((206*Z,98*Z),'SLOTHS',font=f(46),anchor='mm',fill=(255,208,72),stroke_width=7,stroke_fill=(92,52,20)); d.text((206*Z,136*Z),'RAINFOREST ADVENTURES',font=f(15),anchor='mm',fill=(240,170,70),stroke_width=3,stroke_fill=(80,45,20))
        b=s.resize((330*Z,62*Z),Image.LANCZOS); im.paste(b,(41*Z,612*Z),b); d.text((206*Z,646*Z),'CONTINUE',font=f(20),anchor='mm',fill=(255,240,205),stroke_width=4,stroke_fill=(70,40,18))
        for k,t in enumerate(('World Map','Story','Satchel','How to Play')): x=(58+k*99)*Z; d.ellipse((x-25*Z,690*Z,x+25*Z,740*Z),fill=(74,96,52),outline=(170,130,70),width=6); d.text((x,757*Z),t,font=f(11),anchor='mm',fill=(245,235,210))
    im.save(S+'fp/'+out+'.png'); return im
if __name__=='__main__':
    a=make(ALL,'all'); b=make(ALL[:3],'three'); s=Image.new('RGB',(W*Z*2+30,H*Z)); s.paste(a,(0,0)); s.paste(b,(W*Z+30,0)); s.resize((1660,1560),Image.LANCZOS).save(S+'l.png')
