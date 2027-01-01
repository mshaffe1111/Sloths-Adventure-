"""three.py (ART-W6, 1-1): the three proposals for Pokey and Meeca in the finished picture and in a new player's, upright 412x785. python3 three.py"""
import sys, json; sys.argv=['three.py','/tmp/claude-0/s/955264230877/scratchpad/fp/front']
from comp import *
import go2, two
from go2 import END,shade,fig,H,W
src=open('worlds.py').read(); NS={'__name__':'w'}; exec(src[:src.index("ALL='drake")],NS); WASH=NS['WASH']
U=np.asarray(Image.open(S+'fp/ui-412-a.png').convert('RGBA')).astype(np.float32)/255
def dabs(c,x0,x1,y,Z,seed,tall=7,col=((.30,.40,.16),(.44,.54,.20),(.62,.68,.28)),wash=(1,1,1)): # a cushion of moss over what stands there, its upper edge in tufts
    r=np.random.default_rng(seed); h,w=c.shape[:2]; t=np.zeros((h,w,4),np.float32)
    top=lambda x: tall*(.55+.45*np.sin((x-x0)/(x1-x0)*np.pi))*(.8+.3*np.sin(x*.9+seed)+.2*np.sin(x*2.3))
    xs=np.linspace(x0,x1,int((x1-x0)*1.5)); up=np.array([(x,y-top(x)) for x in xs]); dn=np.array([(x,y+3.2+1.6*np.sin(x*.7+seed)) for x in xs]); m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.round(np.vstack([up,dn[::-1]])*Z*8).astype(np.int32)],255,cv2.LINE_AA,3)
    for x in xs[1:-1]: p0=(x,y-top(x)+2); a=r.normal(0,.5); L=r.uniform(2.,4.6); cv2.line(m,tuple(np.round(np.array(p0)*Z*8).astype(int).tolist()),tuple(np.round((np.array(p0)+[a*L,-L])*Z*8).astype(int).tolist()),255,max(1,int(.9*Z)),cv2.LINE_AA,3)
    m=m.astype(np.float32)/255; ink=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*int(.45*Z)+1,)*2)); q=np.zeros((h,w,3),np.float32)+np.array(col[1]); yy=np.mgrid[0:h,0:w][0]/Z; q*=(1.16-.42*np.clip((yy-y+tall)/(tall+4),0,1))[...,None]
    d=np.zeros((h,w),np.float32); l=d.copy()
    for _ in range(int((x1-x0)*9)): x=r.uniform(x0,x1); yy_=r.uniform(y-top(x),y+3); L=r.uniform(1.6,3.4); a=r.normal(0,.45); cv2.line(d if r.random()<.45 else l,(int(x*Z*8),int(yy_*Z*8)),(int((x+a*L)*Z*8),int((yy_-L)*Z*8)),1.,max(1,int(.45*Z)),cv2.LINE_AA,3)
    q=q*(1-d[...,None]*.5)+np.array(col[0])*d[...,None]*.5; q=q*(1-l[...,None]*.6)+np.array(col[2])*l[...,None]*.6; q=q*m[...,None]+np.array((.12,.13,.06))*(1-m[...,None]); q*=np.array(wash); k=ink[...,None]; c[:]=c*(1-k)+q*k
def grade(a,wash,rim,amt,bounce,cool): # the picture's light on the two: its color, its bright edge at the sun's side, a cool far side, the log's warm light from below
    h,w=a.shape[:2]; al=a[...,3]; yy,xx=np.mgrid[0:h,0:w]; bb=np.nonzero(al>.5); x0,x1,y0,y1=bb[1].min(),bb[1].max(),bb[0].min(),bb[0].max(); t=np.clip((xx-x0)/(x1-x0)*.6+(yy-y0)/(y1-y0)*.45,0,1)[...,None]; c=a[...,:3]*np.array(wash); c=c*(1-.55*t*(1-np.array(cool)))
    s=blur(al,2.); k=max(2,int(h*.008)); edge=np.clip(al-np.roll(np.roll(s,k,1),int(k*.8),0),0,1); edge=blur(edge.astype(np.float32),1.1)*al; c=c+(np.array(rim)-c)*(np.clip(edge*1.25,0,1)*amt)[...,None]
    u=(np.clip((yy-y0)/(y1-y0)-.72,0,1)/.28)[...,None]; c=c+(np.array(bounce)-c)*u*.13; return np.dstack([c.clip(0,1),al]).astype(np.float32)
POSE={n:load(S+f'fp/two/pose-{n}.png') for n in 'ABC'}
def heroes(c,Z,n,L,end,finished):
    a=grade(POSE[n],**L); K=two.K
    # where in the pose the foot or seat is (px of the pose), how big (units a px), where it stands
    if n=='A': ax,ay,k,X,Y=690,806,.372/2,212,516
    elif n=='B': ax,ay,k,X,Y=392,790,.450/2,206,517
    else: ax,ay,k,X,Y=340,790,.448/2,200,517
    h,w=a.shape[:2]; b=size(pm(a),w*k*Z,h*k*Z); x,y=X-ax*k,Y-ay*k; yy,xx=np.mgrid[0:c.shape[0],0:c.shape[1]]/Z
    # their shadow on the log and on who stands behind them: away from the sun
    al=b[...,3]; can=np.zeros(c.shape[:2],np.float32); q=np.dstack([al]*4); tmp=np.zeros(c.shape,np.float32); over(tmp,np.dstack([al,al,al,al]),x*Z,y*Z); can=tmp[...,0]; sh=blur(np.roll(np.roll(can,int(5*Z),1),int(4*Z),0),3.2*Z); c*=(1-sh*.26*(yy<Y+(60 if n=='A' else 2)))[...,None]
    for cx,wd,o in(((168,104,.62),(262,86,.62)) if n=='A' else ((172,84,.60),(246,76,.60)) if n=='B' else ((168,74,.60),(232,74,.60))): m=np.clip(1-((xx-cx-5)/(wd/2))**2-((yy-Y-1)/6.5)**2,0,1)**.7*o; c*=(1-m[...,None]*np.array([.85,.9,.9]))
    over(c,b,x*Z,y*Z); mw=L['wash']
    if n=='A': # they sit: moss under the seat left and right, their legs hang before the log
        dabs(c,108,128,Y+1,Z,3,6,wash=mw); dabs(c,284,306,Y+1,Z,5,6,wash=mw)
    else:
        for i,(p,q_) in enumerate(((140,166),(176,200),(206,226),(238,268)) if n=='B' else ((138,160),(174,196),(198,216),(232,256))): dabs(c,p,q_,Y+1.5,Z,11+i,4.6,wash=mw)
    # Dot
    D=np.asarray(load(F+'dot.png'))[:,::-1] if n!='C' else load(S+'fp/two/dotfly.png')[:,::-1]; hh,dx,dy=(34,166,366) if n=='A' else (34,172,361) if n=='B' else (40,262,372)
    d=grade(D.copy(),**L); wd=hh*d.shape[1]/d.shape[0]; over(c,pm(size(d,wd*Z,hh*Z)),(dx-wd/2)*Z,(dy-hh)*Z)
LIGHT={'sun':dict(wash=(1.03,.97,.86),rim=(1.,.86,.52),amt=.85,bounce=(.80,.50,.30),cool=(.74,.76,.92)),'w1':dict(wash=(.99,1.0,.95),rim=(1.,.98,.86),amt=.62,bounce=(.60,.56,.30),cool=(.78,.86,.94))}
def finished(n):
    def hero(c,met):
        lw,lh=276,276*217/475; lx,ly=72,490; shade(c,lx+lw/2+8,ly+lh-3,lw*1.05,24,.6); over(c,pm(size(light(load(F+'log.png'),.5,.2),lw*go2.Z,lh*go2.Z)),lx*go2.Z,ly*go2.Z)
        yy,xx=np.mgrid[0:c.shape[0],0:c.shape[1]]/go2.Z; d=((xx-206)/125)**2+((yy-430)/95)**2; m=np.clip(1-d,0,1)[...,None]**1.3*.30; c[:]=c*(1-m)+np.array([1.,.90,.66])*m
        heroes(c,go2.Z,n,LIGHT['sun'],True,True)
        fig(c,'heart-bloom2',52,322,514,0,0,met,.5,.3); d=np.hypot(xx-292,yy-392); m=np.clip(1-d/30,0,1)[...,None]**2*.6; c[:]=c*(1-m)+np.array([1.,.95,.55])*m; fig(c,'flicker',21,296,400,0,0,met,.3,.2)
    go2.hero=hero; return go2.make(END,f'two/page-{n}-finished')
def fresh(n):
    J=json.loads(json.dumps(NS['J'])); J['up']=[p for p in J['up'] if p['name'] not in('meeca','dot')]; NS['J'].update(J); s=src[src.index('def one('):src.index("ALL='drake")]
    s=s.replace("        if p['name']=='GROUND':","        if p['name']=='pokey': HERO(c,Z); continue\n        if p['name']=='GROUND':",1).replace("    return c if side else c[140*Z:620*Z]","    return c").replace("W,H=(490,390) if side else (412,620)","W,H=412,785")
    NS['HERO']=lambda c,Z: heroes(c,Z,n,LIGHT['w1'],False,False); exec(s,NS); c=NS['one'](1,[],3); go2.grad(c,588,700,(.035,.065,.055),.88); K=.83; ui=go2.ui
    ui(c,[((17.6,62,376.8,204),(206-188.4*K,8,K))],'412-a'); ui(c,[((282,8,116,58),(308,3,.84))],'412-a'); K=.80; ui(c,[((38,596,336,92),(206-168*K,601,K))],'412-b'); K=.88; ui(c,[((16,668,380,102),(206-190*K,664,K))],'412-a'); K=.57; ui(c,[((20,457,201,52),(18,753,K)),((98,425,216,30),(145,759,K)),((228,457,164,52),(284,753,K))],'412-a')
    i=Image.fromarray((c.clip(0,1)*255).round().astype(np.uint8)); i.save(S+f'fp/two/page-{n}-new.png'); return i
if __name__=='__main__':
    import re; t=open(S+'fr/src/game/storyCelData.ts').read(); a,x,y,w,h=map(int,re.search(r"'pk\.dot_fly': \{ a: (\d+), x: (\d+), y: (\d+), w: (\d+), h: (\d+)",t).groups()); q=Image.open(A+f'characters/cels-{a}.webp').convert('RGBA').crop((x,y,x+w,y+h)); q.crop(q.getbbox()).save(S+'fp/two/dotfly.png')
    P={n:(finished(n),fresh(n)) for n in 'ABC'}; s=Image.new('RGB',(3*640+40,2*640+20))
    for k,n in enumerate('ABC'):
        for j in(0,1): i=P[n][j].crop((150,960,1110,1860)).resize((640,600),1); s.paste(i,(k*660,j*620))
    s.save(S+'l.png')
