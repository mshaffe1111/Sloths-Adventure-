// 7-9, "Hold hands": THE ORDER, as a small gray picture (SCOUT-W7, 12-23). No engine. World px, y DOWN. Two floors, FH apart.
// Three pieces of the Golem lie in a row over a pit. A piece goes down when all four are on it, as in w7-four-page. Down there it reaches out to the
// RIGHT for a hand to hold. The only hand there at first is on the far wall. No hand, and it closes on air, twice, and carries them back up.
// So the far one first, then the middle one, then the near one. Nothing on the page says so.
// THE SECOND ROOM (the lead, 12-23): both walls hold out a hand. The two ends go first, in either order, and the middle one takes two hands at once.
// The way is ONE line: along the top floor to the right (s = x), then down the ramp and back to the left below (s = 2*END - x).
// In the second room there is a ramp on the left as well, and the way below it is s = 2*LEFT - x.
const c=document.getElementById('c'),x=c.getContext('2d'),FH=230,END=870,RUN=285,HOP=640,MARCH=170,GAP=44,LAG=.6,SINK=9.5,LEFT=-150;
const PIECE=[[100,270],[270,440],[440,610]],WALL=610,RAMP=660;
let room=0,W,H,S=1,DPR=1,t=0,last=0,P,G,Q,log,petals,dust=[],won=0,cx=200,cy=100,falls=0,stat;
function reset(to=0){room=to;P={s:-120,h:0,vy:0,f:1,walk:0,air:0,on:-1,off:0,fall:0};G=[20,-25,-70].map((s,i)=>({s,f:-1,in:0,hat:0,i,wait:0,off:0}));
  Q=PIECE.map(p=>({x0:p[0],x1:p[1],y:0,sag:0,n:0,t:0,st:'up',c:0,f:[0,0,0,0],reach:0,grab:[0,0],lid:1}));log=[];won=0;dust=[];
  petals=[[185,-128,0],[355,-128,0],[525,-128,0],[770,-120,0],[545,FH-125,1],[375,FH-125,1]].map(a=>({x:a[0],y:a[1],got:0}));stat={wrong:0,order:''}}
reset();
const X=s=>s>END?2*END-s:s<LEFT?2*LEFT-s:s,low=s=>s>END||s<LEFT,ramp=v=>v>=END?0:v<=RAMP?FH:FH*(END-v)/(END-RAMP),RAMPL=60,rampL=v=>v<=LEFT?0:v>=RAMPL?FH:FH*(v-LEFT)/(RAMPL-LEFT);
const idx=v=>PIECE.findIndex(p=>v>=p[0]&&v<=p[1]);
// how high the way is at s; null: nothing there
function way(s){const v=X(s);if(!low(s)){const i=idx(v);return i>=0&&Q[i].st!=='down'?Q[i].y+Q[i].sag:0}if(v>=WALL)return ramp(v);const i=idx(v);if(i<0)return room?rampL(v):FH;return Q[i].st==='down'?FH:null}
const pieceAt=s=>{if(low(s))return -1;const i=idx(X(s));return i>=0&&Q[i].st!=='down'?i:-1};
const PY=()=>P.fall?P.fy:(way(P.s)??FH)+P.h;
function flick(){if(P.air||won||P.fall)return;P.vy=-HOP;P.air=1}
function puff(a,b,k){for(let i=0;i<k;i++)dust.push({x:a+(Math.random()-.5)*26,y:b+Math.random()*24,vx:(Math.random()-.5)*46,vy:10+Math.random()*30,t:.6+Math.random()*.4,r:2+Math.random()*3})}
// a hand to hold for piece i, down there on its right: the wall's own, or the next piece once that one is down
// which sides piece i reaches out on, and whether somebody is there
const sides=i=>!room?[1]:i===0?[-1]:i===2?[1]:[-1,1];
const there=(i,d)=>{const j=i+d;return j<0?room===1:j>2?true:Q[j].st==='down'};
const held=i=>sides(i).every(d=>there(i,d));
function step(dt){t+=dt;for(const d of dust){d.t-=dt;d.x+=d.vx*dt;d.vy+=160*dt;d.y+=d.vy*dt}dust=dust.filter(d=>d.t>0);if(won){won-=dt;if(won<=0){const w=stat.wrong;reset(1-room);return}}
  if(P.fall){P.fv+=2500*dt;P.fy+=P.fv*dt;P.fall-=dt;if(P.fall<=0){P.fall=0;const a=G.map(s=>s.s).sort((p,q)=>p-q);P.s=G.some(s=>s.s>END)?2*END-WALL-20:G.some(s=>s.s<LEFT)?2*LEFT-80:Math.max(LEFT+14,a[0]-10);P.h=-8;P.vy=0;P.air=1;falls++}}
  else{const d=won?0:I.dx,was=way(P.s);if(d){P.f=Math.sign(d);P.walk+=dt*11;let n=P.s+(low(P.s)?-d:d)*RUN*dt;
      // the ramp only leads up: from the top floor he can't go down it, and nobody has to
      if(!low(P.s))n=Math.max(room?LEFT:LEFT+14,Math.min(END,n));else if(P.s<LEFT)n=Math.max(2*LEFT-WALL,n);n=Math.min(room?2*END-100:2*END-LEFT-14,n);const i=pieceAt(P.s);if(i>=0&&(Q[i].st==='go'||Q[i].st==='reach'||Q[i].st==='back'))n=Math.max(Q[i].x0+16,Math.min(Q[i].x1-16,n));
      P.s=n}
    const now=way(P.s);if(now===null&&!P.air){P.fall=.9;P.fy=FH;P.fv=0}else if(now!==null&&was!==null&&!P.air&&Math.abs(now-was)>5)P.off+=was-now;
    if(P.air){P.vy+=(P.vy<0?1900:2500)*dt;P.h+=P.vy*dt;if(P.h>=0&&P.vy>0){P.h=0;P.vy=0;P.air=0;if(way(P.s)===null){P.fall=.9;P.fy=FH;P.fv=300}}}}
  P.off*=Math.exp(-dt*13);const px=X(P.s),py=PY();for(const p of petals)if(!p.got&&Math.abs(p.x-px)<26&&Math.abs(p.y-(py-45))<52)p.got=t;
  // the three see where he WAS, along the way, and stop one behind the other
  log.push([t,P.s]);while(log.length>1&&log[1][0]<=t-LAG)log.shift();const seen=log[0][1];
  for(const s of G){s.hat-=dt;if(!s.in&&P.s>s.s+26){s.in=1;s.hat=.9;s.wait=LAG}if(s.wait>0)s.wait-=dt}
  if(!P.fall)for(const side of[-1,1]){const l=G.filter(s=>s.in&&!(s.wait>0)&&(s.s<seen?-1:1)===side).sort((a,b)=>side*(a.s-b.s));let edge=seen;
    for(const s of l){const m=edge+side*GAP-s.s;s.go=Math.abs(m)>5&&Math.sign(m)===-side;if(s.go){let n=s.s-side*Math.min(MARCH*dt,Math.abs(m));const i=pieceAt(s.s);if(i>=0&&Q[i].st!=='up')n=Math.max(Q[i].x0+14,Math.min(Q[i].x1-14,n));
        s.f=low(s.s)?side:-side;const w=way(n-side*12),h=way(s.s);if(w!==null&&!(s.s<=END&&n>END)&&!(s.s>=LEFT&&n<LEFT)){if(h!==null&&Math.abs(w-h)>5&&Math.abs(way(n)-h)>5)s.off+=h-(way(n)??h);s.s=n}else s.go=0}edge=side<0?Math.min(edge,s.s):Math.max(edge,s.s)}}
  for(const s of G)s.off*=Math.exp(-dt*13);
  Q.forEach((q,i)=>{const his=!P.fall&&pieceAt(P.s)===i,k=G.filter(s=>pieceAt(s.s)===i).length,n=k+(his&&(!P.air||q.st!=='up')?1:0);if(n!==q.n&&q.st==='up'){puff(q.x0+8,q.y+q.sag+8,4);puff(q.x1-8,q.y+q.sag+8,4)}q.n=n;
    q.f=q.f.map((v,j)=>v+((q.st==='down'?0:q.st!=='up'||j<n?1:0)-v)*Math.min(1,dt*11));
    if(q.st==='up'){q.sag+=(n*SINK-q.sag)*Math.min(1,dt*8);q.t=n===4?q.t+dt:0;if(q.t>.5){q.st='go';q.c=0}}
    else if(q.st==='go'){q.c+=dt;q.y+=230*Math.min(1,q.c*2.4)*dt;q.reach=Math.min(1,Math.max(0,q.c*1.3-.35));if(q.y+q.sag>=FH-6){q.y=FH-6-q.sag;q.st='reach';q.c=0;puff(q.x0+8,FH+10,5);puff(q.x1-8,FH+10,5)}}
    else if(q.st==='reach'){q.c+=dt;const air=q.c<.35?q.c/.35:q.c<.6?1-(q.c-.35)*4:q.c<.95?(q.c-.6)/.35:Math.max(0,1-(q.c-.95)*4);q.grab=[-1,1].map(d=>there(i,d)?Math.min(1,q.c*4):air);if(held(i)){if(q.c>.45){q.st='down';q.y=FH;q.sag=0;q.lid=0;q.c=0;stat.order+='ABC'[i];puff(q.x0+8,FH+8,8);puff(q.x1-8,FH+8,12);
          const E2=room&&i<2?LEFT:END;for(const s of G)if(s.s>=q.x0&&s.s<=q.x1&&!low(s.s)){s.s=2*E2-s.s;s.off=0}if(!low(P.s)&&P.s>=q.x0&&P.s<=q.x1){P.s=2*E2-P.s;P.off=0}log=[[t,P.s]]}}
      else{if(q.c>1.35){q.st='back';q.c=0;stat.wrong++}}}
    else if(q.st==='back'){q.c+=dt;q.reach=Math.max(0,q.reach-dt*2.5);q.grab=[0,0];q.y-=260*Math.min(1,q.c*2.2)*dt;if(q.y<=0){q.y=0;q.st='up';q.t=-1.2}}
    else{q.c+=dt;q.lid=q.c<1.4?0:Math.min(1,(q.c-1.4)*2)}});
  if(!won&&!room&&low(P.s)&&X(P.s)<-40&&G.every(s=>low(s.s)&&X(s.s)<104)){won=3;for(const s of G)s.hat=1.4}
  // the second room is done when he holds hands with himself from wall to wall
  if(!won&&room&&Q.every(q=>q.st==='down')){won=6.5;for(const s of G)s.hat=1.4}}
// ---- drawing
const el=(a,b,r,s,f,o)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,r,s,0,0,7);x.fill();if(o){x.strokeStyle=o;x.lineWidth=1.6;x.stroke()}};
const rr=(a,b,w,h,r,f,o)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,r);x.fill();if(o){x.strokeStyle=o;x.lineWidth=2;x.stroke()}};
const ln=(p,w,f)=>{x.strokeStyle=f;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1]));x.stroke()};
function pokey(){const f=P.f,br='#b3763f',dk='#8a5a34',w=P.air?6:Math.sin(P.walk)*7;x.save();x.translate(X(P.s),PY()+P.off);
  ln([[-7,-18],[-8+w,-3]],10,dk);ln([[7,-18],[8-w,-3]],10,dk);el(0,-33,18,23,br);el(f*3,-31,11,15,'#ecd2a4');ln([[-f*2,-44],[f*15,-26-w*.5]],10,dk);
  el(0,-64,20,18,br);el(f*3,-62,14,12,'#f3e2bf');for(const s of[-6,6]){el(f*3+s,-63,5.5,4,'#6d4526');el(f*4+s,-63,2.2,2.6,'#120b06')}el(f*4,-57,3,2.2,'#120b06');
  x.globalAlpha=.3;el(-f*20,-72,11,11,'#ffe08a');x.globalAlpha=1;el(-f*20,-72,4,4,'#fff1b8');x.restore()}
function sentry(s){const st='#939ba8',ed='#3a3f49',w=s.go?Math.sin(t*9)*7:0,h=s.hat>0?Math.sin(Math.min(1,(.9-s.hat)*3.4,s.hat*3.4)*Math.PI/2)*20:0;x.save();x.translate(X(s.s),(way(s.s)??FH)+s.off+(s.go?-Math.abs(Math.cos(t*9))*2:0));
  ln([[-7,-16],[-7+w,-4]],10,ed);ln([[7,-16],[7-w,-4]],10,ed);ln([[-7,-16],[-7+w,-4]],7,st);ln([[7,-16],[7-w,-4]],7,st);rr(-16,-58,32,44,7,st,ed);rr(-14,-84,28,27,7,'#a6aebb',ed);
  if(0){ln([[s.f*2-8,-71],[s.f*2-2,-71]],2.4,'#23262d');ln([[s.f*2+3,-71],[s.f*2+9,-71]],2.4,'#23262d')}else for(const q of[-5,6])el(s.f*3+q,-71,2.6,3.2,'#23262d');
  if(h>2)ln([[s.f*14,-50],[s.f*22,-70],[s.f*13,-88-h*.6]],6,ed);rr(-17,-90-h,34,7,3,'#6d7582',ed);rr(-11,-106-h,22,17,4,'#6d7582',ed);
  if(0)for(let i=0;i<3;i++){const u=(t*.5+i/3)%1;x.globalAlpha=1-u;x.fillStyle='#d9d2ff';x.font=`700 ${11+u*9}px system-ui`;x.fillText('z',14+u*20,-104-u*34)}x.restore()}

// a hand: four fingers. `out` 0..1 how far it reaches to the side `d`, `g` 0..1 how far it is closed
function palm(a,b,d,out,g,col='#8f99a9'){const e='#343943';const k=1+.3*Math.min(1,out*1.2);x.save();x.translate(a,b);x.scale(d*k,k);ln([[-26,0],[out*30,0]],27,e);ln([[-26,0],[out*30,0]],22,'#7d8696');for(let i=0;i<4;i++){const y=-14+i*9.4,l=26*(.45+.55*out);x.save();x.translate(out*30+4,y);x.rotate((i-1.5)*.13*(1-g));ln([[0,0],[l*(1-g*.55),0],[l*(1-g*1.05),g*7]],10,e);ln([[0,0],[l*(1-g*.55),0],[l*(1-g*1.05),g*7]],6.6,col);x.restore()}x.restore()}
function piece(q,i){const y=q.y+q.sag,w=q.x1-q.x0,sh=q.st==='up'&&q.t>.05?Math.sin(t*70)*1.6:0,f=['#6b7484','#737d8e','#7b8596'][i],e='#343943';x.save();x.translate(q.x0+sh,y);
  // four fingers over its right edge: one comes up for each who gets on. Going down they stretch out sideways instead
  const up=1-q.reach;if(q.st!=='down')for(let k=0;k<4;k++){const u=q.f[k]*up,X0=w-78+k*19;if(u>.5)rr(X0,-30*u+4,16,34*u+12,8,'#8f99a9',e)}
  rr(2,0,w-4,46,16,f,e);const ch=[()=>{for(let k=0;k<3;k++)ln([[18+k*15,14],[18+k*15,40]],3,e)},()=>{el(w/2-20,24,15,13,'rgba(28,32,40,.28)');ln([[w/2-34,24],[w/2-6,24]],3,e)},()=>{x.strokeStyle=e;x.lineWidth=3;x.strokeRect(w/2-46,12,34,24);el(w/2-29,24,5,5,e)}][i];ch();x.fillStyle='#a9b1bd';x.fillRect(10,0,w-20,5);
  if(q.st!=='down')for(let k=0;k<4;k++){const u=q.f[k];if(u<=.5&&up>.5)rr(w-78+k*19,14-u*8,16,(34)*(1-u)+14,8,'#8f99a9',e)}
  x.restore();
  // its hands, reaching out; and, once he lies there, the one held out for the next
  for(const d of [-1,1]){const j=i+d,X0=d>0?q.x1-2:q.x0+2,mine=sides(i).includes(d);if(q.st==='down'){if(mine)palm(X0,y+23,d,.35,1);else if(j<0||j>2){if(!room)palm(X0,FH+23,d,.5+.12*Math.sin(t*3),0)}else if(Q[j].st!=='down')palm(X0,FH+23,d,.55+.12*Math.sin(t*3),Q[j].st==='reach'?Q[j].grab[d>0?0:1]:0)}
    else if(mine&&q.reach>.02)palm(X0+sh,y+23,d,q.reach,q.grab[d>0?1:0])}
  if(q.st==='down'&&q.c<.5){x.globalAlpha=1-q.c*2;x.strokeStyle='#ffd98a';x.lineWidth=5;x.beginPath();for(const d of sides(i)){x.moveTo((d>0?q.x1+14:q.x0-14)+20+q.c*70,FH+22);x.arc(d>0?q.x1+14:q.x0-14,FH+22,20+q.c*70,0,7)}x.stroke();x.globalAlpha=1}}
function draw(){x.setTransform(DPR,0,0,DPR,0,0);const vw=W/S,wide=vw>=END-LEFT+40,px=X(P.s),look=Q.find((q,i)=>(q.st==='go'||q.st==='reach')&&!held(i)),tx=wide?(END+LEFT)/2:won&&room?355:look?(room?355:WALL+52-vw/2):Math.max(LEFT+vw/2-20,Math.min(END+20-vw/2,px+(low(P.s)?-1:1)*60)),ty=FH*.5-20;cx+=(tx-cx)*(look?.14:.07);cy=ty;
  x.fillStyle='#20242c';x.fillRect(0,0,W,H);x.save();x.translate(W/2-cx*S,H*.46-cy*S);x.scale(S,S);
  x.fillStyle='#2c313b';x.fillRect(LEFT,-190,END-LEFT,FH+260);for(let i=0;i<4;i++)for(let k=0;k<14;k++){x.fillStyle=(i+k)%2?'#303641':'#2e333e';x.fillRect(LEFT+k*80+(i%2?0:-40),-190+i*112,78,110)}x.fillStyle='#171a21';x.fillRect(100,FH+46,510,700);
  // where he belongs: his outline on the wall behind
  x.strokeStyle='#424a59';x.lineWidth=4;for(const p of PIECE){x.beginPath();x.roundRect(p[0]+5,FH+3,p[1]-p[0]-10,42,14);x.stroke()}
  x.fillStyle='#454b57';x.fillRect(LEFT-1500,-1500,1500,4000);x.fillRect(END,-1500,1500,4000);
  // the ramp, the floors
  x.fillStyle='#4c5361';x.beginPath();x.moveTo(WALL,FH);x.lineTo(RAMP,FH);x.lineTo(END,0);x.lineTo(END,FH+900);x.lineTo(WALL,FH+900);x.fill();ln([[WALL,FH+2],[RAMP,FH+2],[END,2]],5,'#a3abba');for(let k=1;k<9;k++){const v=RAMP+k*(END-RAMP)/9;ln([[v,ramp(v)+5],[v,ramp(v)+17]],2.4,'#3a404c')}
  rr(LEFT-20,0,120-LEFT,38,4,'#565d6d');x.fillStyle='#a3abba';x.fillRect(LEFT,0,100-LEFT,5);rr(WALL,0,END-WALL+20,30,4,'#565d6d');x.fillStyle='#a3abba';x.fillRect(WALL,0,END-WALL,5);
  if(room){x.fillStyle='#4c5361';x.beginPath();x.moveTo(100,FH);x.lineTo(RAMPL,FH);x.lineTo(LEFT,0);x.lineTo(LEFT,FH+900);x.lineTo(100,FH+900);x.fill();ln([[100,FH+2],[RAMPL,FH+2],[LEFT,2]],5,'#a3abba');for(let k=1;k<9;k++){const v=LEFT+k*(RAMPL-LEFT)/9;ln([[v,rampL(v)+5],[v,rampL(v)+17]],2.4,'#3a404c')}}
  else{rr(LEFT-20,FH,120-LEFT,900,4,'#565d6d');x.fillStyle='#a3abba';x.fillRect(LEFT,FH,100-LEFT,5)}
  // the way out, below on the left, with the light on
  if(!room){x.fillStyle='#3a3f4a';x.beginPath();x.roundRect(LEFT+8,FH-112,66,112,[33,33,0,0]);x.fill();x.fillStyle='#ffd577';x.beginPath();x.roundRect(LEFT+16,FH-103,50,103,[25,25,0,0]);x.fill()}
  Q.forEach((q,i)=>{if(q.st==='down'&&q.lid>0){x.globalAlpha=q.lid;rr(q.x0+(1-q.lid)*20,0,(q.x1-q.x0)-(1-q.lid)*40,20,4,'#565d6d');x.fillStyle='#a3abba';x.fillRect(q.x0+(1-q.lid)*20,0,(q.x1-q.x0)-(1-q.lid)*40,4);x.globalAlpha=1}});
  // the hands that are there from the beginning: on the far wall, and in the second room on both
  if(Q[2].st!=='down')palm(WALL-2,FH+23,-1,.6+.12*Math.sin(t*3),Q[2].st==='reach'?Q[2].grab[1]:0);if(room&&Q[0].st!=='down')palm(102,FH+23,1,.6+.12*Math.sin(t*3),Q[0].st==='reach'?Q[0].grab[0]:0);
  Q.forEach(piece);for(const d of dust){x.globalAlpha=Math.min(1,d.t*2)*.7;el(d.x,d.y,d.r,d.r,'#b9c0cb')}x.globalAlpha=1;
  for(const p of petals){if(p.got){const u=(t-p.got)*2;if(u<1){x.globalAlpha=1-u;el(p.x,p.y-u*30,8+u*8,8+u*8,'#ff9ec4');x.globalAlpha=1}}else{const b=Math.sin(t*2+p.x)*3;for(let i=0;i<5;i++)el(p.x+Math.cos(i*1.257)*6,p.y+b+Math.sin(i*1.257)*6,4.6,4.6,'#ff9ec4');el(p.x,p.y+b,3.4,3.4,'#ffe9a0')}}
  G.slice().sort((a,b)=>X(a.s)-X(b.s)).forEach(sentry);pokey();x.restore()}
function size(){DPR=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*DPR;c.height=H*DPR;S=Math.min(W/600,H/470);if(W>H)S=Math.min(H/470,W/(END-LEFT+40))}
new ResizeObserver(size).observe(c);size();
// ---- hands: drag to walk, flick up to hop
const K={};const I={T:new Map(),dx:0,read(){let a=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0);for(const v of I.T.values()){const p=v.x-v.ox;if(Math.abs(p)>12){a=Math.sign(p);if(Math.abs(p)>46)v.ox=v.x-46*a}}I.dx=a}};
c.addEventListener('pointerdown',e=>{I.T.set(e.pointerId,{x:e.offsetX,y:e.offsetY,ox:e.offsetX,oy:e.offsetY});try{c.setPointerCapture(e.pointerId)}catch{}});
c.addEventListener('pointermove',e=>{const v=I.T.get(e.pointerId);if(!v)return;const r=c.getBoundingClientRect();v.x=e.clientX-r.left;v.y=e.clientY-r.top;const b=v.y-v.oy;if(b<-30&&!v.up&&-b>Math.abs(v.x-v.ox)*.8){v.up=1;flick()}if(b>-8)v.up=0;if(b>0)v.oy=v.y});
const lift=e=>I.T.delete(e.pointerId);c.addEventListener('pointerup',lift);c.addEventListener('pointercancel',lift);c.addEventListener('contextmenu',e=>e.preventDefault());
c.addEventListener('keydown',e=>{if(!/^(Arrow\w+| )$/.test(e.key))return;e.preventDefault();if(!e.repeat){K[e.key]=1;if(e.key==='ArrowUp'||e.key===' ')flick()}});c.addEventListener('keyup',e=>{K[e.key]=0});c.addEventListener('blur',()=>{for(const k in K)K[k]=0});
function tick(dt){I.read();step(dt)}
function loop(m){let dt=Math.min(.1,(m-last)/1000||0);last=m;while(dt>0){tick(Math.min(1/60,dt));dt-=1/60}draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
