"""The strokes and the places. Finger 1 lands on the left half of the glass, 2 on the right; px of the page, ms."""
import math
def sw(i,dx,dy,ms,t0=0,x0=0,y0=0):
    n=max(2,round(ms/17)); return [[t0+ms*k/n,'move',i,x0+dx*k/n,y0+dy*k/n] for k in range(1,n+1)]
def ln(px,deg,sign): return px*math.sin(math.radians(deg)),sign*px*math.cos(math.radians(deg))
D=lambda i,t=0:[t,'down',i,0,0]; U=lambda i,t:[t,'up',i]
RUN=[D(1),[20,'move',1,22,0],[40,'move',1,44,0]]
def lean(px,deg,sign,i=2):
    dx,dy=ln(px,deg,sign); return [D(i)]+sw(i,dx,dy,120)+[U(i,130)]
S=[ # name, what is meant (up, down, tap, none), the moment the answer is counted from (ms), events
 ('press and hold 0.6 s, right','none',0,[D(2),U(2,600)]),('press and hold 0.6 s, left','none',0,[D(1),U(1,600)]),
 ('tap 0.12 s, right','tap',0,[D(2),U(2,120)]),('tap 0.12 s, left','tap',0,[D(1),U(1,120)]),('tap 0.2 s, right','tap',0,[D(2),U(2,200)]),
 ('up: clean, 64 px in 0.05 s, right','up',0,[D(2)]+sw(2,0,-64,50)+[U(2,200)]),
 ('up: 40 px in 0.12 s, lifted, right','up',0,[D(2)]+sw(2,0,-40,120)+[U(2,130)]),('up: 40 px in 0.12 s, lifted, left','up',0,[D(1)]+sw(1,0,-40,120)+[U(1,130)]),
 ('up: 24 px in 0.12 s, right','up',0,[D(2)]+sw(2,0,-24,120)+[U(2,130)]),('up: 60 px in 0.5 s, right','up',0,[D(2)]+sw(2,0,-60,500)+[U(2,510)]),
 ('up, short: 30 px straight','up',0,lean(30,0,-1)),('up, short: 30 px leaning 35 deg right','up',0,lean(30,35,-1)),('up, short: 30 px leaning 35 deg left','up',0,lean(30,-35,-1)),('up: 45 px leaning 45 deg right','up',0,lean(45,45,-1)),
 ('sloppy landing: slips 18 px down, then lies 0.5 s','none',0,[D(2)]+sw(2,0,18,60)+[U(2,560)]),('sloppy landing: slips 18 px down, then up 40 px','up',150,[D(2)]+sw(2,0,18,60)+sw(2,0,-40,120,150,0,18)+[U(2,290)]),('sloppy landing: slips 18 px down, lifts at 0.15 s','none',0,[D(2)]+sw(2,0,18,60)+[U(2,150)]),
 ('resting 0.6 s, then up 40 px','up',600,[D(2)]+sw(2,0,-40,120,600)+[U(2,740)]),('resting 0.6 s, then down 40 px','down',600,[D(2)]+sw(2,0,40,120,600)+[U(2,740)]),('resting, sinks 20 px in 1 s, lies on','none',0,[D(2)]+sw(2,0,20,1000,200)+[U(2,1500)]),
 ('first steers, second up 40 px','up',300,RUN+[D(2,300)]+sw(2,0,-40,120,300)+[U(2,430),U(1,900)]),('first steers, second down 40 px','down',300,RUN+[D(2,300)]+sw(2,0,40,120,300)+[U(2,430),U(1,900)]),('first steers, second down 60 px, held 0.3 s','down',300,RUN+[D(2,300)]+sw(2,0,60,120,300)+[U(2,720),U(1,900)]),('first steers, second taps','tap',300,RUN+[D(2,300),U(2,420),U(1,900)]),
 ('the steering thumb itself up 40 px','up',300,RUN+sw(1,0,-40,120,300,44)+[U(1,900)]),('the steering thumb itself down 40 px','down',300,RUN+sw(1,0,40,120,300,44)+[U(1,900)]),
 ('down: 24 px in 0.12 s, right','down',0,[D(2)]+sw(2,0,24,120)+[U(2,130)]),('down: 40 px in 0.12 s, lifted, right','down',0,[D(2)]+sw(2,0,40,120)+[U(2,130)]),('down: 40 px in 0.12 s, lifted, left','down',0,[D(1)]+sw(1,0,40,120)+[U(1,130)]),
 ('down: 60 px in 0.12 s, lifted, right','down',0,[D(2)]+sw(2,0,60,120)+[U(2,130)]),('down: 60 px in 0.12 s, lifted, left','down',0,[D(1)]+sw(1,0,60,120)+[U(1,130)]),('down: 40 px, held 0.4 s, right','down',0,[D(2)]+sw(2,0,40,120)+[U(2,520)]),('down: 60 px in 0.5 s, right','down',0,[D(2)]+sw(2,0,60,500)+[U(2,510)]),('down: 45 px leaning 35 deg right','down',0,lean(45,35,1)),
]
Z="e.claw=null;p.hanging=false;p.clawStill=p.clawTurn=undefined;p.climbing=p.isVineSwinging=false;p.swim=undefined;p.vx=p.vy=0;p.hp=5;p.invincibleTimer=9;"
FLICK={'ev':[[0,'down',2,0,0],[17,'move',2,0,-30],[34,'move',2,0,-64],[170,'up',2]],'after':300}
PULL={'ev':[[0,'down',2,0,0],[17,'move',2,0,45],[34,'move',2,0,90],[500,'up',2]],'after':600}
HEAD="const q=e.pieces.find(z=>z.kind==='head'),b=q.ball,f=q.row.path[7];Object.assign(b,{k:7,x:XX,y:f.y-64,dir:1,vx:60,vy:0,air:false,asleep:false,stun:0,ended:false,edge:false,bed:false,turn:0});q.shown=true;q.met=-1;q.over=false;q.on='on';q.who=0;p.x=b.x;p.y=b.y-64;p.vx=0;p.vy=0;p.grounded=true;p.hp=5;return 1"
PLACES={ # level, what, how he gets there, is he there?
 'ground':('1-4','ground',[{'js':Z+"p.x=140;p.y=10886"},{'w':350}],lambda s:s['g']),
 'vine':('1-4','vine',[{'js':Z+"p.x=1161;p.y=6450;p.grounded=false"},{'w':34},FLICK,{'w':300},{'js':"p.y=6370;p.vy=0"},{'w':200}],lambda s:s['c'] and 6350<s['y']<6390),
 'rope':('3-5','rope',[{'js':Z+"p.x=7400;p.y=760"},{'w':250},FLICK,{'w':400}],lambda s:s['h']),
 'cloth':('5-6','before the cloth',[{'js':Z+"p.x=2620;p.y=1050"},{'w':400}],lambda s:s['g']),
 'head':('7-4','riding the head',[{'js':HEAD.replace('XX','6300')},{'w':300}],lambda s:s['g']),
 'gap':('8-7','hanging in a gap',[{'js':Z+"const r=e.pieces.find(z=>z.kind==='sleepwalk').run;r.hangs=null;r.skip=-1;p.x=665;p.y=715;p.vy=60;p.grounded=false"},{'w':900}],lambda s:s['g'] and s['y']>745),
 'boss':('4-10','the fight',[{'js':Z+"p.x=850;p.y=558"},{'w':350}],lambda s:s['g']),
 'root':('6-1','hanging from a root',[{'js':Z+"p.x=27310;p.y=1308;p.grounded=true"},{'w':300},PULL,{'w':200}],lambda s:s['h']),
 'water':('6-1','swimming',[{'js':Z+"p.x=8953;p.y=1640;p.vy=20;p.grounded=false"},{'w':1500}],lambda s:s['w']),
}
CLUB=[n for n,m,_,_ in S if m=='down']+['press and hold 0.6 s, right','sloppy landing: slips 18 px down, then lies 0.5 s','resting, sinks 20 px in 1 s, lies on','tap 0.12 s, right']
