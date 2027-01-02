"""bake.py (ART-W6, 1-1): every figure of the front page's group as one piece, lit from the upper left, twice: calm for every world (the folder itself), and the sunrise of the finished game (sunrise/); no haze, no mist, no shadow. python3 bake.py <src/assets/front>   (after prep.py, prep2.py, prep3.py)"""
from comp import *
import json
OUT=sys.argv[1]; os.makedirs(OUT+'/sunrise',exist_ok=True); p=load(A+'title/clip-pokey-idle.webp'); m=load(A+'title/clip-meeca-idle.webp')
q=p[0:453,4*276:5*276]; Image.fromarray((q*255).round().astype(np.uint8),'RGBA').save(F+'pokeyidle.png')
# name: picture, height on a 412 wide phone, sharpness, light, rim
T={'drake':('drake-sit',214,3,1,.55),'golem':('golem2',180,3,1,.55),'eagle':('eagle3',40,3,1,.55),'squirrel':('squirrel2',42,3,.8,.55),'otter':('otter2',206,3,1,.55),'pell':('pell2',86,3,1,.5),'monarch':('monarch2',84,3,1,.55),'queen':('queen2',112,3,1,.55),'cat':('cat2',138,3,1,.55),
 'croc':('crocus2',76,3,1,.55),'snake':('venom',106,3,1,.55),'pokey':('pokeyidle',150,3,0,0),'meeca':('meeca',142,3,0,0),'dot':('dot',35,3,.75,.7),'general':('cel-gn.ready_a',36,3,0,0),'flicker':('flicker',21,3,.3,.2),'sentry':('j-stone_sentry',48,3,.8,.5),'bud':('heart-bud2',50,3,.5,.3),'bloom':('heart-bloom2',52,3,.5,.3),'grandpa':('gv',144,3,1,.55),'snail':('snail',12,3,.4,.2)}
TURN=('otter','cat','snake','grandpa','dot')  # baked already turned, for the light to stay on the left: never mirror a piece in code
cast={}; tot={}
for n,(f,h,s,k,rim) in T.items():
    a=load(F+f+'.png')
    if f=='pokeyidle': bb=Image.fromarray((a*255).astype(np.uint8),'RGBA').getbbox(); a=a[bb[1]:bb[3],bb[0]:bb[2]]
    a=a[:,::-1].copy() if n in TURN else a
    w=h*a.shape[1]/a.shape[0]; a=size(pm(a),w*s,h*s); a[...,:3]/=np.maximum(a[...,3:],1e-3); a=a.clip(0,1).astype(np.float32); b0=a
    for sub,a in(('',light(b0,.5*k,.16*(rim>0),WARM=np.array([1.05,1.04,1.0]),COOL=np.array([.74,.79,.90]),RIM=(1.,.97,.90)) if k else b0),('/sunrise',light(b0,k,rim) if k else b0)):
        a=cv2.copyMakeBorder(a,2,2,2,2,cv2.BORDER_CONSTANT,value=(0,0,0,0)); i=Image.fromarray((a.clip(0,1)*255).round().astype(np.uint8),'RGBA'); i.save(f'{OUT}{sub}/{n}.webp',quality=82 if s<3 or n not in('pokey','meeca') else 88,method=6,alpha_quality=90); tot[sub]=tot.get(sub,0)+os.path.getsize(f'{OUT}{sub}/{n}.webp'); cast[n]={'w':i.width,'h':i.height,'ax':round(i.width/2,1),'ay':i.height-2}
json.dump(cast,open(OUT+'/cast.json','w'),indent=0); print('all',tot)
g=lambda n,h,x,y,t=0,far=0.,**k:dict(name=n,x=x,y=y,h=h,far=far,**k)
U=[g('general',34,30,203,until='end'),g('drake',214,14,444,0,.62),g('golem',180,202,442,0,.62),g('eagle',40,206,271,0,.5),g('otter',206,362,456,1,.44),g('pell',86,97,442,0,.34,late=1),g('monarch',84,318,246,0,.45),g('sentry',48,124,377,0,.42,late=1),g('grandpa',144,292,452,1,.16,late=1),g('queen',112,44,508,0,.14),g('cat',138,374,524,1,.12),
 {'name':'GROUND'},{'name':'LOG','x':210,'y':616,'w':276},g('pokey',150,164,514),g('meeca',142,258,514),g('dot',35,168,376,1),g('bud',50,317,515,until='end'),g('bloom',52,317,515,late=1),g('flicker',21,217,379,late=1),g('squirrel',42,98,512),g('croc',70,70,607,shape=.2),g('snake',106,388,593,1)]
V=[g('general',30,62,97,until='end'),g('drake',198,82,270,0,.62),g('golem',172,254,264,0,.62),g('eagle',36,264,100,0,.5),g('otter',188,402,274,0,.44),g('pell',76,142,276,0,.34,late=1),g('monarch',74,350,92,0,.45),g('sentry',42,180,202,0,.42,late=1),g('grandpa',128,335,276,0,.16,late=1),g('queen',106,66,322,0,.14),g('cat',126,412,330,0,.12),
 {'name':'GROUND'},{'name':'LOG','x':250,'y':394,'w':222},g('pokey',130,210,313),g('meeca',123,290,313),g('dot',31,213,193),g('bud',41,339,316,until='end'),g('bloom',42,339,316,late=1),g('flicker',19,253,196,late=1),g('squirrel',38,154,313),g('croc',64,84,389,shape=.2),g('snake',94,446,384)]
json.dump({'unit':'up: px on a phone 412 x 785, side: px in the left 490 x 390 of a phone 844 x 390; x middle, y foot, h height; order back to front; far 0 near .. 1 far; the pieces that face left are baked so, never mirror one (the light); late: has no dark shape before he comes; shape: depth for the tone of his dark shape only; until end: gone after 10-10','up':U,'side':V,'snail':{'note':'on the face of the log, drawn right after it, 12 high (11 sideways), standing still; the place for World 1 to 10','up':[[round(206+12.4*i,1),555+[0,1,1,0,-1,-1,0,1,1,0][i]] for i in range(10)],'side':[[round(190+14*i,1),351+[0,1,1,0,-1,-1,0,1,1,0][i]] for i in range(10)]}},open(OUT+'/places.json','w'),indent=1)
