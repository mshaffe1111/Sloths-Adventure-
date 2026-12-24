import urllib.request,re,sys,random,json,time
C=int(sys.argv[1]);LV=sys.argv[2];LIM=float(sys.argv[3]);seed=int(sys.argv[4]);pad=C in(5451,5452);side=C in(5451,5452,5454);R=random.Random(seed);wall=float(sys.argv[5]) if len(sys.argv)>5 else 270
def post(b,p=''):return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{C}/{p}',b.encode()),timeout=110).read().decode()
post('1','shots');post(f"(window.__play('{LV}'),1)",'ev');post('W5500')
LOOK="""(()=>{const e=window.__engine();if(!e)return '{"end":1}';const q=e.player,P=e.platforms;const f=q.y;
const solid=P.filter(p=>p.width>0&&p.x<q.x+420&&p.x+p.width>q.x-10&&!p.gone&&!p.broken);
const under=solid.filter(p=>p.x<=q.x+14&&p.x+p.width>=q.x-14&&Math.abs(p.y-f)<26).sort((a,b)=>(b.x+b.width)-(a.x+a.width))[0];
let edge=under?under.x+under.width:q.x;for(let i=0;i<6;i++){const n=solid.find(p=>p.x<=edge+6&&p.x+p.width>edge+4&&Math.abs(p.y-f)<40);if(n)edge=n.x+n.width;else break}
const wall=solid.filter(p=>p.x>q.x&&p.x<q.x+90&&p.y<f-30&&p.y+p.height>f-50&&p.height>20).map(p=>p.x-q.x).sort((a,b)=>a-b)[0];
const foe=(e.enemies||[]).filter(n=>!n.defeated&&n.x>q.x-20&&n.x<q.x+170&&Math.abs(n.y-f)<90).map(n=>n.x-q.x).sort((a,b)=>a-b)[0];
return JSON.stringify({x:q.x,y:q.y,g:!!q.grounded,c:!!(q.climbing||q.isVineSwinging||q.hanging),hp:q.hp,lv:e.lives,edge:edge-q.x,wall:wall??999,foe:foe??999,ex:e.currentStage.exitTotemX,done:!!e.exitTotemReached,ap:(()=>{const b=document.querySelector('.fr-x');if(!b)return null;const r=b.getBoundingClientRect();return r.width?[Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]:null})()})})()"""
s0=time.time();fl=ok=0;miss=[];push=pok=0;pm=[];run=0;best=0;stuck=0;hearts=None;lost=0;rthumb=False;T=0;bx=0
def P(d):
  a,b=(('200,271','275,271') if d>0 else ('220,271','145,271')) if pad else ((('150,280','210,280') if d>0 else ('210,280','150,280')) if side else (('80,640','140,640') if d>0 else ('140,640','80,640')))
  return f'D1,{a} M1,{b},{R.randint(70,180)}'
def st(r):return [x for x in re.findall(r'\[(.*?)\]',r)]
def flick(hold):
  global rthumb
  if pad:return f'D2,{792+R.randint(-14,14)},{347+R.randint(-12,12)} W{hold} U2'
  x,y=(660+R.randint(-40,40),270+R.randint(-20,20)) if side else (300+R.randint(-25,25),690+R.randint(-25,25));up=R.randint(52,95);pre=R.choice((0,0,60,250))
  return f'D2,{x},{y} '+(f'W{pre} ' if pre else '')+f'M2,{x+R.randint(-10,10)},{y-up},{R.randint(50,140)} W{max(20,hold-60)} U2'
q=json.loads(json.loads(post(LOOK,'ev')));hearts=q['hp']
while T<LIM and time.time()-s0<wall:
  q=json.loads(json.loads(post(LOOK,'ev')))
  if q.get('end') or q['done']:break
  if q['ap']:
    post(f"U1 W400 D7,{q['ap'][0]},{q['ap'][1]} W60 U7 W700");run=0;T+=1;continue
  if q['hp']<hearts:lost+=hearts-q['hp']
  hearts=q['hp'];bx=max(bx,q['x'])
  if not run:
    r=post(P(1)+' W60');T+=.25;run=1;push+=1
    if 'R' in st(r)[-1]:pok+=1
    elif not q['c']:pm.append((round(q['x']),round(q['y']),st(r)[-1]))
    continue
  if q['x']>best+6:best=q['x'];stuck=0
  else:stuck+=1
  if stuck>45:   # look about: back a little, jump, on again
    d=R.choice((-1,-1,1));post('U1 W80 '+P(d)+f' W{R.randint(200,900)} '+flick(R.randint(100,300))+f' W{R.randint(100,400)} U1 W60');T+=1.3;run=0;stuck=R.randint(10,38);best=q['x'] if R.random()<.5 else best;continue
  j=q['g'] and (q['edge']<R.randint(14,40) or q['wall']<R.randint(30,60) or q['foe']<R.randint(70,115))
  if j or (q['c'] and stuck%8==7) or (not q['g'] and not q['c'] and stuck>6 and R.random()<.2):
    r=post(flick(R.randint(120,320))+' W30');T+=.35;fl+=1
    if any('J' in x for x in st(r)) or q['c']:ok+=1
    else:miss.append((round(q['x']),round(q['y']),r.strip()[-150:]))
  else:post('W66');T+=.07
q=json.loads(json.loads(post(LOOK,'ev')));post('U1 W100')
print(C,LV,'seed',seed,'| game s',round(T),'| reached x',round(bx),'of door',round(q.get('ex') or 0),'| at the door',q.get('done') or q.get('end'),'| hearts lost',lost,'lives',q.get('lv'),'| flicks',ok,'/',fl,'| pushes',pok,'/',push,'|',miss[:4],pm[:4],flush=True)
