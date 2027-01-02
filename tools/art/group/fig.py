import re, json, sys
from PIL import Image, ImageDraw
A='/tmp/claude-0/s/955264230877/scratchpad/fr/src/assets/'; G='/tmp/claude-0/s/955264230877/scratchpad/fr/src/game/'; O='/tmp/claude-0/s/955264230877/scratchpad/fp/fig/'
def sh(p): return Image.open(A+p).convert('RGBA')
F={}
def put(n,im): bb=im.getbbox(); im=im.crop(bb); im.save(O+n+'.png'); F[n]=im
t=open(G+'venomSmallSheet.ts').read(); s=sh('enemies/venom-small.webp')
for n,x,y,w,h in re.findall(r'(\w+): ?\{ ?x: ?(\d+), y: ?(\d+), w: ?(\d+), h: ?(\d+)',t): put('venom-'+n,s.crop((int(x),int(y),int(x)+int(w),int(y)+int(h))))
def small(n,p,**k):
    s=sh(p)
    for q,(x,y,w,h) in k.items(): put(n+'-'+q,s.crop((x,y,x+w,y+h)))
small('crocus','w2-ferry/crocus-small.webp',calm=(0,0,733,272),loud=(773,0,793,313),laughs=(1606,0,689,288))
small('cat','w3-310/cat-small.webp',sits=(0,0,451,394),after=(1101,0,459,367))
small('queen','w5-510/queen-small.webp',calm=(0,0,671,428),polite=(675,0,621,428),after=(1300,0,693,426))
small('queentea','w5-510/queen-tea.webp',cup=(650,0,644,398),bow=(0,0,644,398),wave=(1300,0,644,398))
small('reaver','w6/reaver-small.webp',stands=(0,0,247,452),after=(1012,0,519,404))
put('golem',sh('w7/golem-small.webp')); small('monarch','w8/monarch-small.webp',her=(0,0,620,400)); put('drake-sit',sh('story/drake/drake-sit.webp')); put('drake-cup',sh('story/drake/drake-cup.webp'))
put('eagle-sheet',sh('w4-410/her-small.webp'))
c=open(G+'storyCelData.ts').read(); P={}
for n,a,x,y,w,h in re.findall(r"'([a-z]+\.\w+)': \{ a: (\d+), x: (\d+), y: (\d+), w: (\d+), h: (\d+)",c):
    if n.split('.')[0] in('gr','lp','po','tc','gn','pk','mc','mx','gv') and n in('gr.wave','gr.stand_hands','gr.laugh','lp.salute_a','lp.stand_worry','po.carry_stand','tc.hat_stand','tc.scroll','gn.ready_a','pk.hips','pk.laugh','pk.cheer_fist','mc.idle','mx.stand','gv.stand','gr.water','lp.hopeful','pk.hum','pk.sing_joy'):
        s=P.setdefault(a,sh(f'characters/cels-{a}.webp')); x,y,w,h=map(int,(x,y,w,h)); put('cel-'+n,s.crop((x,y,x+w,y+h)))
N=list(F); S=Image.new('RGB',(2000,290*((len(N)+6)//7)),(120,140,150)); d=ImageDraw.Draw(S)
for i,n in enumerate(N): im=F[n].copy(); im.thumbnail((280,262)); X,Y=i%7*285,i//7*290; S.paste(im,(X,Y+14),im); d.text((X,Y),f'{n} {F[n].size}',fill='white')
S.save('/tmp/claude-0/s/955264230877/scratchpad/l.png'); print(len(N),S.size)
