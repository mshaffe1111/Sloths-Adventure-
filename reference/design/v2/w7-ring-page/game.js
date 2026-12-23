// 7-8, "The temple's walking", as a small gray picture (SCOUT-W7, 12-23). No engine. Storeys 1 to 3 of DIRECT-54's plan, with its numbers.
// He treads on a face; one breath; that ring is loose. Now when he walks right the ring rolls left under him: he stays where he is, and the storey
// comes past. Light falls through the door of the storey above. When his own dark door meets the light the ring sticks by itself, and he can go up.
// Round the tower is measured in px: C once round. A thing on ring i is at its own place plus off[i]. `out`: the door he comes out of.
// No hole lies within 220 of a light: a hop on a rolling ring carries 180, and a child hops the moment the ring comes loose.
// `out`'s light falls on the storey below. The top storey's light comes through the roof and never moves.
const c=document.getElementById('c'),x=c.getContext('2d'),R=160,C=2*Math.PI*R,SH=210,LIP=35,RUN=285,HOP=640,HOP2=541;
const RING=[
  {out:null,door:[496],face:[-274],hole:[],petal:[]},
  {out:0,door:[430],face:[129],hole:[[-522,-364],[200,360]],petal:[]},
  {out:-141,door:[506],face:[-270],hole:[[228,452],[-435,-335]],petal:[-240,-300,-480]}],ROOF=4;
let B=2,W,H,S=1,DPR=1,t=0,last=0,P,G,camY=0,said='',saidT=0,won=0,dust=[],falls=0,stat;
const wrap=a=>{a=((a+C/2)%C+C)%C-C/2;return a};
function reset(){P={u:-144,y:0,vy:0,f:-1,two:0,stun:0,walk:0,air:0,s:0,go:0};G=RING.map((r,i)=>({...r,i,off:0,v:0,st:'sleep',t:0,on:0,got:r.petal.map(()=>0),jolt:0}));won=0;said='';dust=[];stat={rolled:[0,0,0],asks:[0,0,0]};camY=0}
reset();
const say=(s,n)=>{said=s;saidT=n};
const at=(i,p)=>wrap(p+G[i].off-P.u);                                 // how far round from him a thing on ring i is
const light=i=>i===2?ROOF:G[i+1].out+G[i+1].off;                     // where in the world the light falls on storey i
const lit=i=>G[i].door.some(d=>Math.abs(wrap(d+G[i].off-light(i)))<9);
const hole=i=>G[i].hole.some(h=>{const m=(h[0]+h[1])/2,w=(h[1]-h[0])/2;return Math.abs(at(i,m))<w-6});
function flick(){if(P.go||won||P.fell||P.stun>.2)return;if(P.air){if(!P.two){P.two=1;P.vy=-HOP2}return}const L=wrap(light(P.s)-P.u);if(lit(P.s)&&Math.abs(L)<38){P.go=.9;P.gx=L;return}P.vy=-HOP;P.air=1;P.two=0}
function step(dt){t+=dt;saidT-=dt;for(const d of dust){d.t-=dt;d.x+=d.vx*dt;d.vy+=300*dt;d.y+=d.vy*dt}dust=dust.filter(d=>d.t>0);
  if(won){won-=dt;if(won<=0)reset();return}
  if(P.go){const was=P.go;P.go-=dt;P.u+=P.gx*dt/.3*(was>.6?1:0);if(was>.45&&P.go<=.45){P.s++;P.y=0;if(P.s===3){P.s=2;P.top=1}}if(P.go<=0){P.go=0;if(P.top){won=6;say('VERY.',5)}}return}
  P.stun=Math.max(0,P.stun-dt);const g=G[P.s],d=P.stun?0:I.dx,loose=g.st==='loose';if(d){P.f=Math.sign(d);P.walk+=dt*11}
  // on a loose ring his feet turn the ring; on a sleeping one they carry him. He lets go, and it stops at once
  if(loose){g.v+=(-d*RUN-g.v)*Math.min(1,dt*(P.air?7:d?9:16));const was=g.door.map(q=>wrap(q+g.off-light(P.s)));g.off=wrap(g.off+g.v*dt);
    if(Math.abs(g.v)>60&&Math.random()<dt*26)dust.push({x:(Math.random()<.5?-1:1)*(R+LIP-Math.random()*14),y:-P.s*SH+6,vx:g.v*.15,vy:-20,t:.7,r:2+Math.random()*2.4});
    // the door meets the light: it sticks by itself, with a clunk
    g.door.forEach((q,k)=>{const now=wrap(q+g.off-light(P.s));if(Math.abs(now)<60&&(Math.abs(now)<3||now*was[k]<0)){g.off=wrap(g.off-now);g.v=0;g.st='sleep';g.jolt=.35;P.stun=.5;for(let j=0;j<12;j++)dust.push({x:(Math.random()-.5)*2*(R+LIP),y:-P.s*SH+4,vx:(Math.random()-.5)*60,vy:10,t:.7,r:2+Math.random()*2.6})}})}
  else if(d)P.u=wrap(P.u+d*RUN*dt);
  for(const q of G){q.jolt=Math.max(0,q.jolt-dt);if(q.st==='breath'){q.t+=dt;if(q.t>=B){q.st='loose';for(let k=0;k<10;k++)dust.push({x:(Math.random()-.5)*2*(R+LIP),y:-q.i*SH+4,vx:(Math.random()-.5)*50,vy:10,t:.7,r:2+Math.random()*2.6})}}}
  if(P.air){P.vy+=(P.vy<0?1900:2500)*dt;P.y+=P.vy*dt;if(P.y>=0&&P.vy>0){if(P.s>0&&hole(P.s)&&P.y<60)P.fell=1;
      if(P.fell){if(P.y>=SH){G[P.s].st='sleep';G[P.s].v=0;P.s--;P.y=0;P.vy=0;P.air=0;P.fell=0;falls++;const q=G[P.s];   // the storey below is awake still, and its light has moved; it swings its floor under him
            if(P.s>0)for(const h of q.hole){const m=at(P.s,(h[0]+h[1])/2),w=(h[1]-h[0])/2+26;if(Math.abs(m)<w)q.off=wrap(q.off+(m<0?-w-m:w-m))}if(!lit(P.s))q.st='loose'}}
      else{P.y=0;P.vy=0;P.air=0}}}
  else if(P.s>0&&hole(P.s)){P.air=1;P.vy=0;P.fell=1}
  if(!P.go)g.petal.forEach((q,k)=>{if(!g.got[k]&&Math.abs(at(P.s,q))<26&&P.y>-110)g.got[k]=t});
  if(!P.air&&P.s===g.i){const on=g.face.some(f=>Math.abs(at(P.s,f))<44);if(on&&!g.on&&g.st==='sleep'&&!lit(P.s)){g.st='breath';g.t=0;stat.asks[P.s]++}g.on=on}}
// ---- drawing: round is only in the picture. a = px round from the front; z = how much it faces us
const px=(a,r=R)=>r*Math.sin(a/R),front=a=>Math.abs(a)<C/4;
const el=(a,b,r,s,f,o)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,r,s,0,0,7);x.fill();if(o){x.strokeStyle=o;x.lineWidth=1.6;x.stroke()}};
const rr=(a,b,w,h,r,f,o)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,r);x.fill();if(o){x.strokeStyle=o;x.lineWidth=2;x.stroke()}};
const ln=(p,w,f)=>{x.strokeStyle=f;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1]));x.stroke()};
// an arch on the wall from a0 to a1 round, bent with it
function arch(a0,a1,y,h,f,o,r=R){const q=[];for(let k=0;k<=8;k++)q.push(Math.max(-C/4,Math.min(C/4,a0+(a1-a0)*k/8)));if(q[8]-q[0]<1)return;x.fillStyle=f;x.beginPath();x.moveTo(px(q[0],r),y);q.forEach((v,k)=>x.lineTo(px(v,r),y-h+18*Math.pow(Math.abs(k-4)/4,2.4)));x.lineTo(px(q[8],r),y);x.closePath();x.fill();if(o){x.strokeStyle=o;x.lineWidth=2.4;x.stroke()}}
function pokey(a,b,o={}){const f=P.f,br='#b3763f',dk='#8a5a34',w=P.air?6:Math.sin(P.walk)*7;x.save();x.translate(a,b);if(o.k)x.scale(o.k,o.k);x.rotate(o.lean||0);
  if(o.back){ln([[-7,-18],[-8+w,-3]],10,dk);ln([[7,-18],[8-w,-3]],10,dk);el(0,-33,18,23,br);el(0,-64,20,18,br);x.restore();return}
  ln([[-7,-18],[-8+w,-3]],10,dk);ln([[7,-18],[8-w,-3]],10,dk);el(0,-33,18,23,br);el(f*3,-31,11,15,'#ecd2a4');ln([[-f*2,-44],[f*15,-26-w*.5]],10,dk);
  el(0,-64,20,18,br);el(f*3,-62,14,12,'#f3e2bf');for(const s of[-6,6]){el(f*3+s,-63,5.5,4,'#6d4526');el(f*4+s,-63,2.2,2.6,'#120b06')}el(f*4,-57,3,2.2,'#120b06');x.globalAlpha=.3;el(-f*20,-72,11,11,'#ffe08a');x.globalAlpha=1;el(-f*20,-72,4,4,'#fff1b8');x.restore()}
const shade=['#5a6170','#626a7a','#5a6170'];
function storey(i){const g=G[i],y=-i*SH,shk=g.st==='loose'?Math.sin(t*46+i)*(Math.abs(g.v)>40?1.2:.4):Math.sin(t*70)*g.jolt*7;x.save();x.translate(0,y+shk);
  const wg=x.createLinearGradient(-R,0,R,0);wg.addColorStop(0,'#2e333d');wg.addColorStop(.3,shade[i]);wg.addColorStop(.62,shade[i]);wg.addColorStop(1,'#292e37');x.fillStyle=wg;x.fillRect(-R,-SH+22,2*R,SH-20);
  // its blocks go round with it: that is how you see which ring is turning
  x.strokeStyle='rgba(28,32,40,.55)';x.lineWidth=2;for(let r=0;r<4;r++){const yy=-r*47;x.beginPath();x.moveTo(-R,yy-47);x.lineTo(R,yy-47);x.stroke();for(let k=0;k<14;k++){const a=wrap(k*C/14+(r%2)*C/28+g.off-P.u);if(front(a)){x.beginPath();x.moveTo(px(a),yy);x.lineTo(px(a),yy-47);x.stroke()}}}
  // the friends on it, carved: three on every ring, never the same three
  for(let k=0;k<3;k++){const a=wrap((k+.5)*C/3+30*i+g.off-P.u);if(Math.abs(a)>C/4-8)continue;const z=Math.cos(a/R),X=px(a),n=i*3+k;x.save();x.translate(X,-128);x.scale(z,1);el(0,16,30,26,'rgba(28,32,40,.42)');el(0,-12,21,19,'rgba(28,32,40,.42)');for(const s of[-1,1]){if(n%3===0)el(s*16,-28,8,8,'rgba(28,32,40,.42)');else if(n%3===1){x.fillStyle='rgba(28,32,40,.42)';x.beginPath();x.moveTo(s*6,-26);x.lineTo(s*16,-46);x.lineTo(s*20,-20);x.fill()}else ln([[s*8,-26],[s*18,-44]],6,'rgba(28,32,40,.42)');el(s*7,-13,3,3,'#8a93a4')}x.restore()}
  // the light through the door above: a beam down the wall. His own door goes by behind it, dark, and lights up when it stands in it
  const La=wrap(light(i)-P.u),ok=lit(i);
  if(g.out!==null){const a=wrap(g.out+g.off-P.u),here=i===P.s;if(Math.abs(a)<C/4+40){arch(a-38,a+38,0,124,'#3a3f4a');arch(a-29,a+29,0,113,here?'#59606e':'#ffd577','#1d2027');if(here&&Math.abs(a)<C/4-10)ln([[px(a-14),-56],[px(a),-52],[px(a+14),-56]],3,'#3a3f49')}}
  for(const d of g.door){const a=wrap(d+g.off-P.u);if(Math.abs(a)<C/4+40){arch(a-42,a+42,0,132,'#3a3f4a');arch(a-32,a+32,0,120,ok?'#ffd577':'#15181e','#1d2027');if(ok)for(let k=0;k<4;k++){const w=30-k*3;arch(a-w,a+w,-k*21,16,['#c99b45','#d9ab52','#e8bb60','#f4ca70'][k])}}}
  if(Math.abs(La)<C/4+30){const cl=v=>Math.max(-C/4,Math.min(C/4,v));x.globalAlpha=(i===P.s?.4:.16)+.05*Math.sin(t*2);const gb=x.createLinearGradient(0,-SH+22,0,0);gb.addColorStop(0,'#fff0bd');gb.addColorStop(1,'#ffd577');x.fillStyle=gb;x.beginPath();x.moveTo(px(cl(La-20)),-SH+24);x.lineTo(px(cl(La+20)),-SH+24);x.lineTo(px(cl(La+48),R+22),0);x.lineTo(px(cl(La-48),R+22),0);x.fill();x.globalAlpha=1}
  x.restore()}
function ledge(i){const g=G[i],y=-i*SH+(g.st==='loose'?Math.sin(t*46+i)*(Math.abs(g.v)>40?1.2:.4):Math.sin(t*70)*g.jolt*7),RL=R+LIP;x.save();x.translate(0,y);
  const gr=x.createLinearGradient(-RL,0,RL,0);gr.addColorStop(0,'#4a5160');gr.addColorStop(.45,'#8b94a5');gr.addColorStop(1,'#474e5c');x.fillStyle=gr;x.fillRect(-RL,0,2*RL,24);x.fillStyle=g.st==='loose'?'#ffd98a':'#b4bcc9';x.fillRect(-RL,0,2*RL,4);
  for(let k=0;k<18;k++){const a=wrap(k*C/18+g.off-P.u);if(front(a)){x.fillStyle='rgba(28,32,40,.5)';x.fillRect(px(a,RL)-1,4,2.4,20)}}
  if(g.st==='breath'){const u=Math.min(1,g.t/B);x.fillStyle='#ffd98a';x.globalAlpha=.85;const f=g.face.map(q=>at(i,q)).sort((a,b)=>Math.abs(a)-Math.abs(b))[0];for(let k=0;k<=26*u;k++)for(const s of[-1,1]){const a=wrap(f+s*k*C/52);if(front(a))el(px(a,RL),14,3.2,3.2,'#ffd98a')}x.globalAlpha=1}
  for(const h of g.hole){const a0=at(i,h[0]),a1=a0+(h[1]-h[0]);for(let s=a0;s<a1;s+=6)if(front(s)&&front(s+6)){x.fillStyle='#1f232b';x.fillRect(px(s,RL)-.5,-1,px(s+6,RL)-px(s,RL)+1,26)}for(const s of[a0,a1])if(front(s))ln([[px(s,RL),0],[px(s,RL)+(s===a0?-3:3),12],[px(s,RL),24]],3,'#b4bcc9')}
  // the patch of light on the floor: that is where to stand
  const Lf=wrap(light(i)-P.u);if(i===P.s||P.fell)for(let q=Lf-46;q<Lf+46;q+=6)if(front(q)&&front(q+6)){x.fillStyle='#ffeeb0';x.fillRect(px(q,RL)-.5,-2,px(q+6,RL)-px(q,RL)+1,9)}
  for(let k=0;k<g.petal.length;k++){const a=at(i,g.petal[k]);if(!front(a))continue;const X=px(a,RL-14),u=g.got[k]?(t-g.got[k])*2:0;if(u>=1)continue;x.globalAlpha=1-u;for(let j=0;j<5;j++)el(X+Math.cos(j*1.257)*6,-92-u*24+Math.sin(j*1.257)*6,4.6,4.6,'#ff9ec4');el(X,-92-u*24,3.4,3.4,'#ffe9a0');x.globalAlpha=1}
  for(const f of g.face){const a=at(i,f);if(!front(a))continue;const z=Math.cos(a/R),X=px(a,RL);x.save();x.translate(X,0);x.scale(z,1);rr(-46,-3,92,34,9,'#a4adbb','#3a3f49');const w=g.st==='sleep'?0:g.st==='breath'?1:.75;for(const s of[-18,18])if(w)el(s,13,9,8*w,'#23262d'),el(s,13,3.6,3.6,'#ffd98a');else ln([[s-9,12],[s,16],[s+9,12]],3,'#23262d');ln(g.st==='breath'?[[-6,25],[6,25]]:[[-10,24],[0,27],[10,24]],3,'#23262d');x.restore()}
  x.restore()}
function draw(){x.setTransform(DPR,0,0,DPR,0,0);const all=H/S>=3*SH+24;camY+=(((all?(P.top?90:0):P.s*SH+(P.top?SH:0))+(P.fell?-P.y:0))-camY)*.08;const g0=x.createLinearGradient(0,0,0,H);g0.addColorStop(0,'#2a2438');g0.addColorStop(.55,'#6b4152');g0.addColorStop(1,'#b8704f');x.fillStyle=g0;x.fillRect(0,0,W,H);
  x.save();x.translate(W/2,H-(all?Math.max(30,(H/S-3*SH)*.42)*S:H*.26)+camY*S);x.scale(S,S);
  // the valley goes by only when HE goes round
  for(let k=0;k<9;k++){const a=wrap(k*C/9-P.u)*2.4;x.fillStyle=k%2?'#4d3346':'#59394b';x.beginPath();x.moveTo(a-190,60);x.lineTo(a-20,-150-(k*53%90));x.lineTo(a+170,60);x.fill()}
  x.fillStyle='#34323f';x.fillRect(-1600,20,3200,900);rr(-R-60,18,2*R+120,60,10,'#4a4656');
  for(let i=0;i<3;i++)storey(i);const Rt=R+LIP;x.fillStyle='#7d8696';x.fillRect(-Rt,-3*SH,2*Rt,24);x.fillStyle='#b4bcc9';x.fillRect(-Rt,-3*SH,2*Rt,4);for(let k=0;k<7;k++){const a=wrap(k*C/7+90-P.u);if(front(a))rr(px(a,Rt)-9,-3*SH-24,18,26,4,'#7d8696','#3a3f49')}{const a=wrap(ROOF-P.u);if(Math.abs(a)<C/4-24){x.fillStyle='#ffe39a';x.fillRect(px(a-24,Rt),-3*SH,px(a+24,Rt)-px(a-24,Rt),24)}}
  for(let i=0;i<3;i++)ledge(i);for(const d of dust){x.globalAlpha=Math.min(1,d.t*2)*.7;el(d.x,d.y,d.r,d.r,'#c9ced8')}x.globalAlpha=1;
  const g=G[P.s],lean=g.st==='loose'&&!P.air?-g.v/RUN*.12:0;
  if(P.go){const k=P.go>.45?(P.go-.45)/.45:1-P.go/.45;const y=P.top&&P.go<=.45?-3*SH:-P.s*SH;if(P.go>.45||!P.top){x.globalAlpha=k;pokey(0,y-(P.go>.45?(1-k)*26:0),{k:.8+.2*k,back:P.go>.45});x.globalAlpha=1}else pokey(0,y)}
  else pokey(0,(P.top?-3*SH:-P.s*SH)+P.y,{lean});x.restore();
  if(saidT>0&&said){const f=Math.max(20,26*S);x.font=`700 ${f}px system-ui,sans-serif`;x.textAlign='center';const w=x.measureText(said).width+30;rr(W/2-w/2,H*.7-f-14,w,f+18,13,'#fffdf2');x.fillStyle='#22252c';x.fillText(said,W/2,H*.7-6)}}
function size(){DPR=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*DPR;c.height=H*DPR;S=Math.min(W/430,Math.max(H/(3*SH+64),H/470))}
new ResizeObserver(size).observe(c);size();
// ---- hands: drag to walk, flick up to hop, or to go in at a door that stands in the light
const K={};const I={T:new Map(),dx:0,read(){let a=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0);for(const v of I.T.values()){const p=v.x-v.ox;if(Math.abs(p)>12){a=Math.sign(p);if(Math.abs(p)>46)v.ox=v.x-46*a}}I.dx=a}};
c.addEventListener('pointerdown',e=>{I.T.set(e.pointerId,{x:e.offsetX,y:e.offsetY,ox:e.offsetX,oy:e.offsetY});try{c.setPointerCapture(e.pointerId)}catch{}});
c.addEventListener('pointermove',e=>{const v=I.T.get(e.pointerId);if(!v)return;const r=c.getBoundingClientRect();v.x=e.clientX-r.left;v.y=e.clientY-r.top;const b=v.y-v.oy;if(b<-30&&!v.up&&-b>Math.abs(v.x-v.ox)*.8){v.up=1;flick()}if(b>-8)v.up=0;if(b>0)v.oy=v.y});
const lift=e=>I.T.delete(e.pointerId);c.addEventListener('pointerup',lift);c.addEventListener('pointercancel',lift);c.addEventListener('contextmenu',e=>e.preventDefault());
c.addEventListener('keydown',e=>{if(!/^(Arrow\w+| )$/.test(e.key))return;e.preventDefault();if(!e.repeat){K[e.key]=1;if(e.key==='ArrowUp'||e.key===' ')flick()}});c.addEventListener('keyup',e=>{K[e.key]=0});c.addEventListener('blur',()=>{for(const k in K)K[k]=0});
function tick(dt){I.read();step(dt)}
function loop(m){let dt=Math.min(.1,(m-last)/1000||0);last=m;while(dt>0){tick(Math.min(1/60,dt));dt-=1/60}draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
