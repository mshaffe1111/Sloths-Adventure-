// 7-9, "Everybody on his arm", as a small gray picture (SCOUT-W7, 12-23). No engine. World px, y DOWN. One hall, 560 wide, four floors 200 apart.
// Three stone sentries fall in behind Pokey, late and in step. A long piece of the Golem lies across each floor. It sinks a little for each one who
// stands on it, and answers with its own body: a finger lifts, a toe, a furrow goes smooth. It goes down a floor only when all four are on. Nothing on the page says so.
const c=document.getElementById('c'),x=c.getContext('2d'),HW=560,FH=200,RUN=285,HOP=640,MARCH=170,GAP=44,LAG=.7,DROP=130,SINK=9.5;
// each floor: what is plain floor, and the piece that lies across the rest. B's far end is open: past it there is only the shaft
const SOLID=[[[0,250],[540,560]],[[220,250],[540,560]],[[220,260],[520,560]],[[0,260],[520,560]]];
const PIECE=[{x0:250,x1:540,k:'arm'},{x0:30,x1:220,k:'foot'},{x0:260,x1:520,k:'brow'}];
let dust=[],W,H,S=1,DPR=1,t=0,last=0,P,G,Q,log,petals,won,camY=300,said='',saidT=0,who=0,back=[70,0],falls=0,stat;
function reset(){P={x:40,y:0,vy:0,f:1,walk:0,air:0,on:-1};G=[200,155,110].map((a,i)=>({x:a,y:0,f:-1,walk:0,in:0,hat:0,doze:0,i}));Q=PIECE.map((p,i)=>({...p,y:i*FH,fl:i,sag:0,n:0,t:0,go:0,done:0,f:[0,0,0,0]}));log=[];dust=[];won=0;
  petals=[[340,-120],[470,-120],[150,80],[60,80],[330,280],[470,280]].map(a=>({x:a[0],y:a[1],got:0}));back=[40,0];stat={wait:[0,0,0],near:[0,0,0]};said=''}
reset();
const say=(s,n,w)=>{said=s;saidT=n;who=w};
// everything that can be stood on: [from, to, height, piece]
function floors(){const o=[];SOLID.forEach((f,i)=>f.forEach(s=>o.push([s[0],s[1],i*FH,-1])));Q.forEach((q,i)=>o.push([q.x0,q.x1,q.y+q.sag,i]));o.push([0,30,1e4,-1]);return o}
function under(a,b,up=14){let g=[0,0,1e4,-1];for(const s of floors())if(a>=s[0]&&a<=s[1]&&s[2]>=b-up&&s[2]<g[2])g=s;return g}
function flick(){if(P.air||won)return;P.vy=-HOP;P.air=1;P.on=-1}
// a step up or down on to a piece that has sunk is walked, not jumped: only the picture is eased
const ease=(o,was)=>{if(Math.abs(o.y-was)>5&&Math.abs(o.y-was)<46)o.off=(o.off||0)+was-o.y};
function puff(q,k){for(const a of[q.x0+6,q.x1-6])for(let i=0;i<k;i++)dust.push({x:a+(Math.random()-.5)*26,y:q.y+q.sag+8+Math.random()*26,vx:(Math.random()-.5)*46,vy:10+Math.random()*30,t:.6+Math.random()*.4,r:2+Math.random()*3})}
function step(dt){t+=dt;saidT-=dt;if(won){won-=dt;if(won<=0)reset();}
  const d=won?0:I.dx;if(d){P.f=Math.sign(d);P.walk+=dt*11}
  P.x=Math.max(12,Math.min(HW-14,P.x+d*RUN*dt));
  if(P.on>=0&&!P.air){const q=Q[P.on];P.y=q.y+q.sag}
  const g=under(P.x,P.y,P.air?14:44),was=P.y;
  if(!P.air){if(g[2]>P.y+16){P.air=1;P.vy=0;P.on=-1}else{P.y=g[2];P.on=g[3];ease(P,was)}}
  P.off=(P.off||0)*Math.exp(-dt*13);for(const d of dust){d.t-=dt;d.x+=d.vx*dt;d.vy+=160*dt;d.y+=d.vy*dt}dust=dust.filter(d=>d.t>0);
  if(P.air){P.vy+=(P.vy<0?1900:2500)*dt;const y=P.y+P.vy*dt,h=under(P.x,P.y);if(P.vy>0&&y>=h[2]){P.y=h[2];P.vy=0;P.air=0;P.on=h[3]}else P.y=y;
    if(P.y>4*FH+260||(P.x<30&&P.y>back[1]+160)){P.x=back[0];P.y=back[1]-6;P.vy=0;P.air=1;falls++}}
  else if(P.x>40){const fl=Math.round(P.y/FH);back=fl===0?[200,0]:fl===1?[300,FH]:fl===2?[150,2*FH]:[300,3*FH]}
  // however he got down there without them, he is put back beside them: nobody is left behind, him neither
  const low=Math.max(...G.map(s=>s.y));if(!won&&!Q.some(q=>q.go)&&P.y>low+130){const b=[[200,0],[300,FH],[150,2*FH],[300,3*FH]][Math.min(3,Math.round(low/FH))];P.x=b[0];P.y=b[1]-6;P.vy=0;P.air=1;P.on=-1;falls++}
  for(const p of petals)if(!p.got&&Math.abs(p.x-P.x)<26&&Math.abs(p.y-(P.y-45))<52)p.got=t;
  // the sentries see where he WAS
  log.push([t,P.x]);while(log.length>1&&log[1][0]<=t-LAG)log.shift();const seen=log[0][1];
  for(const s of G){s.hat-=dt;if(!s.in&&Math.abs(P.y-s.y)<60&&P.x>s.x+30){s.in=1;s.hat=.9;s.wait=LAG}
    if(s.doze&&Math.abs(P.x-s.x)<34&&Math.abs(P.y-s.y)<60){s.doze=0;s.hat=.9;s.wait=.6}
    if(s.wait>0)s.wait-=dt}
  if(P.nap===1&&P.x>250&&P.y>FH+100&&!P.air){P.nap=2;G.slice().sort((a,b)=>a.x-b.x)[0].doze=1}   // the last in line has nodded off, standing up
  const act=G.filter(s=>s.in&&!s.doze&&!(s.wait>0)&&Math.abs(s.y-P.y)<150);
  for(const side of[-1,1]){const l=act.filter(s=>(s.x<seen?-1:1)===side).sort((a,b)=>side*(a.x-b.x));let edge=seen;
    for(const s of l){const to=edge+side*GAP,m=to-s.x;s.go=Math.abs(m)>5&&Math.sign(m)===-side;edge=s.x;
      if(s.go){s.f=-side;const nx=s.x-side*Math.min(MARCH*dt,Math.abs(m)),q=under(nx-side*12,s.y,44);if(Math.abs(q[2]-s.y)<44)s.x=nx;else s.go=0}edge=side<0?Math.min(edge,s.x):Math.max(edge,s.x)}}
  for(const s of G){const q=under(s.x,s.y,44),was=s.y;s.on=q[3];s.y=q[2]>s.y+44?s.y+Math.min(600*dt,q[2]-s.y):q[2];ease(s,was);s.off=(s.off||0)*Math.exp(-dt*13)}
  Q.forEach((q,i)=>{const his=P.on===i&&!P.air,k=G.filter(s=>s.on===i).length;if(k+(his?1:0)!==q.n&&!q.done&&!q.go)puff(q,5);q.n=k+(his?1:0);q.f=q.f.map((v,j)=>v+((q.done&&q.k!=='brow'?0:q.go||q.done||j<q.n?1:0)-v)*Math.min(1,dt*(q.done?4:11)));if(q.done)return;
    if(q.go){q.y+=DROP*Math.min(1,(t-q.go)*2)*dt;const e=(i+1)*FH;if(q.y+q.sag>=e){q.y=e;q.go=0;q.done=1;q.sag=0;q.land=t;puff(q,14);
        if(i===1)P.nap=1;if(i===2){won=6.5;say('GOOD.',5.5,1)}}}
    else{q.sag+=((q.n*SINK)-q.sag)*Math.min(1,dt*8);if(his&&q.n<4)stat.wait[i]+=dt;q.t=q.n===4?q.t+dt:0;if(q.t>.55)q.go=t}})}
// ---- drawing
const sx=a=>W/2+(a-HW/2)*S,sy=b=>Y0+b*S;let Y0=0;
const el=(a,b,r,s,f,o)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,r,s,0,0,7);x.fill();if(o){x.strokeStyle=o;x.lineWidth=1.6;x.stroke()}};
const rr=(a,b,w,h,r,f,o)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,r);x.fill();if(o){x.strokeStyle=o;x.lineWidth=2;x.stroke()}};
const ln=(p,w,f)=>{x.strokeStyle=f;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1]));x.stroke()};
function pokey(){const f=P.f,br='#b3763f',dk='#8a5a34',w=P.air?6:Math.sin(P.walk)*7;x.save();x.translate(P.x,P.y+(P.off||0));
  ln([[-7,-18],[-8+w,-3]],10,dk);ln([[7,-18],[8-w,-3]],10,dk);el(0,-33,18,23,br);el(f*3,-31,11,15,'#ecd2a4');ln([[-f*2,-44],[f*15,-26-w*.5]],10,dk);
  el(0,-64,20,18,br);el(f*3,-62,14,12,'#f3e2bf');for(const s of[-6,6]){el(f*3+s,-63,5.5,4,'#6d4526');el(f*4+s,-63,2.2,2.6,'#120b06')}el(f*4,-57,3,2.2,'#120b06');
  x.globalAlpha=.3;el(-f*20,-72,11,11,'#ffe08a');x.globalAlpha=1;el(-f*20,-72,4,4,'#fff1b8');x.restore()}
function sentry(s){const st='#939ba8',ed='#3a3f49',w=s.go?Math.sin(t*9)*7:0,h=s.hat>0?Math.sin(Math.min(1,(.9-s.hat)*3.4,s.hat*3.4)*Math.PI/2)*20:0;x.save();x.translate(s.x,s.y+(s.off||0)+(s.go?-Math.abs(Math.cos(t*9))*2:0));
  ln([[-7,-16],[-7+w,-4]],10,ed);ln([[7,-16],[7-w,-4]],10,ed);ln([[-7,-16],[-7+w,-4]],7,st);ln([[7,-16],[7-w,-4]],7,st);rr(-16,-58,32,44,7,st,ed);rr(-14,-84,28,27,7,'#a6aebb',ed);
  if(s.doze){ln([[s.f*2-8,-71],[s.f*2-2,-71]],2.4,'#23262d');ln([[s.f*2+3,-71],[s.f*2+9,-71]],2.4,'#23262d')}else for(const q of[-5,6])el(s.f*3+q,-71,2.6,3.2,'#23262d');
  if(h>2)ln([[s.f*14,-50],[s.f*22,-70],[s.f*13,-88-h*.6]],6,ed);rr(-17,-90-h,34,7,3,'#6d7582',ed);rr(-11,-106-h,22,17,4,'#6d7582',ed);
  if(s.doze)for(let i=0;i<3;i++){const u=(t*.5+i/3)%1;x.globalAlpha=1-u;x.fillStyle='#d9d2ff';x.font=`700 ${11+u*9}px system-ui`;x.fillText('z',14+u*20,-104-u*34)}x.restore()}
function piece(q){const y=q.y+q.sag,w=q.x1-q.x0,sh=!q.done&&!q.go&&q.t>0?Math.sin(t*70)*1.6:0,f='#707989',e='#343943';x.save();x.translate(q.x0+sh,y);
  // four fingers, four toes: down they hang over the edge, up they stand behind whoever is on him. All four up, and the hand closes a little round them
  const digit=(a,len,wd,u,j)=>{const hang=1-u,close=q.go||q.t>.1?Math.min(1,(q.t||.55)*3):0;x.save();x.translate(a,u>.5?6:16);x.rotate(-close*.16*u);
    if(u>.02){const h=len*1.15*u;rr(-wd/2,-h,wd,h+14,wd/2,'#8f99a9',e);ln([[-wd/2+4,-h*.45],[wd/2-4,-h*.45]],2.4,e)}if(hang>.02)rr(-wd/2,8-8*hang,wd,len*hang+16,wd/2,'#8f99a9',e);x.restore()};
  if(q.k!=='brow'){const arm=q.k==='arm',n=w-88,wd=arm?20:19,st=arm?22:20.5;for(let i=0;i<4;i++)if(q.f[i]>.5)digit(n+11+i*st,arm?38:31,wd,q.f[i],i);
    rr(0,0,w,46,18,f,e);rr(n-2,0,90,40,15,'#7d8696',e);for(let i=0;i<4;i++)if(q.f[i]<=.5)digit(n+11+i*st,arm?38:31,wd,q.f[i],i);if(arm)ln([[66,6],[66,40]],3,e);else ln([[38,8],[38,40]],3,e)}
  else{rr(0,0,w,84,16,f,e);const o=q.done?Math.min(1,(t-q.land-.7)*2):0;
    // four furrows, the top one first: each goes smooth for one more on his forehead
    for(let i=0;i<4;i++){const m=(1-q.f[i])*6.5;x.strokeStyle=e;x.lineWidth=3.4-q.f[i]*1.6;x.globalAlpha=1-q.f[i]*.55;x.beginPath();for(let a=-86;a<=86;a+=4){const y=15+i*10.5+Math.sin(a*.11+i*.7)*m;a>-86?x.lineTo(w/2+a,y):x.moveTo(w/2+a,y)}x.stroke();x.globalAlpha=1}
    for(const k of[-1,1]){const a=w/2+k*52;if(o>0){el(a,64,26,14*o,'#23262d');el(a,64,12*Math.min(1,o),10*o,'#ffd98a')}else ln([[a-24,62],[a,67],[a+24,62]],4,e)}}
  x.fillStyle='#a9b1bd';x.fillRect(10,0,w-20,5);x.restore()}
function draw(){x.setTransform(DPR,0,0,DPR,0,0);const all=H/S>=3*FH+215;const ty=all?Math.min(190,(H/S-3*FH)*.72):H/S*.62-(P.on>=0||!P.air?P.y:Math.max(P.y,back[1])) ;camY+=(ty-camY)*(all?1:.08);Y0=camY*S;
  x.fillStyle='#20242c';x.fillRect(0,0,W,H);x.save();x.translate(sx(0),sy(0));x.scale(S,S);
  x.fillStyle='#2c313b';x.fillRect(0,-140,HW,4*FH+300);for(let i=0;i<4;i++)for(let k=0;k<7;k++){x.fillStyle=(i+k)%2?'#303641':'#2e333e';x.fillRect(k*80+(i%2?0:-40),i*FH-130,78,FH-4)}
  x.fillStyle='#454b57';x.fillRect(-1200,-900,1200,3000);x.fillRect(HW,-900,1200,3000);
  // somebody very big, not there yet: only his outline on the wall
  x.strokeStyle='#3b4250';x.lineWidth=5;x.beginPath();x.roundRect(120,3*FH-150,320,150,40);x.moveTo(60,3*FH);x.lineTo(60,3*FH-90);x.moveTo(500,3*FH);x.lineTo(500,3*FH-90);x.stroke();
  SOLID.forEach((f,i)=>f.forEach(s=>{rr(s[0]-4,i*FH,s[1]-s[0]+8,i===3?420:40,4,'#565d6d');x.fillStyle='#a3abba';x.fillRect(s[0],i*FH,s[1]-s[0],5)}));x.fillStyle='#454b57';x.fillRect(-6,-140,6,1400);x.fillRect(HW,-140,6,1400);
  x.fillStyle='#565d6d';x.beginPath();x.moveTo(0,FH+92);x.lineTo(0,FH+66);x.lineTo(44,FH+66);x.fill();if(!Q[1].done&&!Q[1].go)ln([[36,FH+66],[36,FH+50]],8,'#565d6d');
  Q.forEach(piece);
  for(const d of dust){x.globalAlpha=Math.min(1,d.t*2)*.7;el(d.x,d.y,d.r,d.r,'#b9c0cb')}x.globalAlpha=1;
  for(const p of petals){if(p.got){const u=(t-p.got)*2;if(u<1){x.globalAlpha=1-u;el(p.x,p.y-u*30,8+u*8,8+u*8,'#ff9ec4');x.globalAlpha=1}}else{const b=Math.sin(t*2+p.x)*3;for(let i=0;i<5;i++)el(p.x+Math.cos(i*1.257)*6,p.y+b+Math.sin(i*1.257)*6,4.6,4.6,'#ff9ec4');el(p.x,p.y+b,3.4,3.4,'#ffe9a0')}}
  G.slice().sort((a,b)=>a.x-b.x).forEach(sentry);pokey();x.restore();
  if(saidT>0&&said){const f=Math.max(18,26*S);x.font=`700 ${f}px system-ui,sans-serif`;x.textAlign='center';const w=x.measureText(said).width+30,a=sx(390),b=sy(3*FH)-150*S;rr(a-w/2,b-f-14,w,f+18,13,'#fffdf2');x.beginPath();x.moveTo(a-9,b+3);x.lineTo(a+9,b+3);x.lineTo(a,b+16);x.fill();x.fillStyle='#22252c';x.fillText(said,a,b-6)}}
function size(){DPR=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*DPR;c.height=H*DPR;S=Math.min(W/HW,Math.max(H/(4*FH+90),H/430));if(W/HW<S)S=W/HW}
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
