import go2; from go2 import *
W,H=844,390
P=[('drake-sit',198,82,270,0,.62),('golem2',172,254,264,0,.62),('eagle3',36,264,100,0,.5),('otter2',188,402,274,1,.44),('pell2',76,142,276,0,.34),('monarch2',74,350,92,0,.45),('j-stone_sentry',42,180,202,0,.42),('gv',128,335,276,1,.16),('queen2',106,66,322,0,.14),('cat2',126,412,330,1,.12),('GROUND',),('LOG',),('squirrel2',38,154,313,0,0),('crocus2',70,98,386,0,0),('venom',94,446,384,1,0)]
def make(met,out,ui_=True):
    c=np.zeros((H*Z,W*Z,3),np.float32); w='w1sunrise'; far=strip(w+'-far',1060*Z); near=strip(w+'-near',1000*Z); near2=strip(w+'-near',860*Z)[:,::-1]; sky=strip('w1sun2-sky',1060*Z)
    c[:]=np.array([.99,.80,.60]); [over(c,pm(sky),ox*Z,-150*Z) for ox in(240-1060,240)]
    f=far.copy(); yy=np.mgrid[0:f.shape[0]][:,None]/Z; f[...,3]*=np.clip((yy-2)/46,0,1)**1.2; over(c,pm(f),-96*Z,10*Z)
    hx,hy=62,96; X=np.arange(W*Z)/Z; yy=np.mgrid[0:H*Z,0:W*Z][0]/Z; ridge=hy+(np.sqrt((X-hx)**2+90)-9.5)*.5; m=(np.clip((yy-ridge[None])*Z/2,0,1)*np.clip(1-(yy-hy-4)/46,0,1))[...,None]*.8; c[:]=c*(1-m)+np.array([.62,.50,.42])*m
    if 'end' not in met: g=load(F+'cel-gn.ready_a.png'); gh=30; g=size(pm(g),gh*g.shape[1]/g.shape[0]*Z,gh*Z); gg=g.copy(); gg[...,:3]=np.array([.36,.24,.25])*g[...,3:]*.8+g[...,:3]*.2; over(c,gg,(hx-16)*Z,(hy-gh+1)*Z)
    mist(c,190,60,.5,(.90,.87,.70)); n2=near2.copy(); n2[...,:3]=n2[...,:3]*.66+np.array([.40,.50,.40])*.34; over(c,pm(n2),-6*Z,-90*Z); mist(c,262,36,.40,(.70,.78,.63),2)
    for i,q in enumerate(P):
        if q[0]=='GROUND': over(c,pm(near),-150*Z,-60*Z); mist(c,330,22,.16,(.70,.76,.58),5); continue
        if q[0]=='LOG': hero(c,met); continue
        n,hh,cx,foot,fl,dep=q
        if n in LATE and n not in met: continue
        fly=n in('j-stone_sentry','monarch2','eagle3','squirrel2')
        if not fly: shade(c,cx+6,foot-2,hh*.8 if n!='queen2' else 142,14,.45)
        wd,on=fig(c,n,hh,cx,foot,fl,dep,met)
        if not on and not fly: puff(c,cx,foot-4,wd*1.15,30,.75,(.38,.46,.38) if dep<.3 else(.52,.62,.52),i)
        if n=='golem2': mist(c,266,20,.25,(.62,.72,.57),7)
    x=np.mgrid[0:H*Z,0:W*Z][1]/Z; m=(np.clip((x-470)/90,0,1)*np.clip((yy-150)/240,0,1)*.62)[...,None]; c[:]=c*(1-m)+np.array([.03,.06,.05])*m
    if ui_:
        K=1.02; ui(c,[((74.7,30,288.6,158),(523,0,K))],'844-a',); ui(c,[((458,148,334,100),(506,158,1))],'844-b'); ui(c,[((420,240,412,92),(478,256,.86))],'844-a'); K=.60; ui(c,[((40,324,360,56),(566,346,K))],'844-a'); ui(c,[((700,6,136,62),(4,2,.84))],'844-a')
    im=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); im.save(S+'fp/'+out+'.png'); return im
def hero(c,met):
    lw,lh=222,222*217/475; lx,ly=139,293; shade(c,lx+lw/2+8,ly+lh-3,lw*1.05,20,.6); over(c,pm(size(light(load(F+'log.png'),.5,.2),lw*Z,lh*Z)),lx*Z,ly*Z)
    yy,xx=np.mgrid[0:c.shape[0],0:c.shape[1]]; d=((xx/Z-250)/120)**2+((yy/Z-245)/85)**2; m=np.clip(1-d,0,1)[...,None]**1.3*.34; c[:]=c*(1-m)+np.array([1.,.90,.66])*m
    for n,hh,cx,foot,fl in(('pokey',130,210,313,0),('meeca',123,290,313,0),('dot',31,213,193,1)):
        if n!='dot': shade(c,cx+5,foot-1,hh*.55,9,.5)
        fig(c,n,hh,cx,foot,fl,0,met,.75,.7)
    fig(c,'heart-bloom2' if 'end' in met else 'heart-bud2',42 if 'end' in met else 41,339,316,0,0,met,.5,.3)
    if 'flicker' in met: d=np.hypot(xx/Z-250,yy/Z-188); m=np.clip(1-d/32,0,1)[...,None]**2*.75; c[:]=c*(1-m)+np.array([1.,.95,.55])*m; fig(c,'flicker',19,253,196,0,0,met,.3,.2)
if __name__=='__main__':
    a=make(END,'side-all'); b=make(FIRST,'side-three'); s=Image.new('RGB',(W*2,H*4+20)); s.paste(a.resize((W*2,H*2),1),(0,0)); s.paste(b.resize((W*2,H*2),1),(0,H*2+20)); s.save(S+'l.png')
