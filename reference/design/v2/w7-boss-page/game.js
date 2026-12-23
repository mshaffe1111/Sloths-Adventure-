// 7-10, the Golem, round 1 as a small picture (SCOUT-W7, 12-23). Gray shapes, no engine. World: 440 wide, floor at y 0, up is plus.
const c=document.getElementById('c'),x=c.getContext('2d'),WW=440,RUN=285,HOP=640,UP=1900,DN=2500;
let B=2,W,H,S,X0,FY,t=0,last=0,P,log,todo,marks,waves,dust,crack,play,hearts,safe,block,hand,wide,finger,won,shake,dir=0,said='',saidT=0,count={};
function reset(all){P={x:150,y:0,vy:0,f:1,punch:0,walk:0,tum:0};log=[];todo=[];marks=[];waves=[];dust=[];if(all){crack=0;play=1;block=34;t=0;count={hops:0,hits:0,copied:0}}hearts=5;safe=0;hand={x:60,y:0,f:1,act:'',at:-9,walk:0};wide=0;finger=0;won=0;shake=0}
reset(1);
const say=(s,n=2)=>{said=s;saidT=n};
// a fallen slab he can walk up on to: walking is not remembered as a deed, a hop is
const ground=()=>block?Math.max(0,Math.min(block,(P.x-30)*1.4,(170-P.x)*1.4)):0;
function hop(){if(P.tum>0||won||P.y>ground()+1)return;P.vy=HOP;P.y+=1;P.air=1;P.from=P.x}
function punch(){if(P.tum>0||won||P.punch>0)return;P.punch=.28;const r=P.x>318&&P.f>0;if(!(r&&todo.some(n=>n.k==='punch'&&n.x>318)))remember('punch',P.x,P.f)}   // the rune: one knock at a time, he is slow
// everything he does is kept, and comes back one breath later, in the same place
function remember(k,at,f){todo.push({k,x:at,f,t:t+B});marks.push({x:k==='punch'?at+f*30:at,t,k});finger=.5;wide=1}
function boom(at,r,n){shake=n;for(let i=0;i<7;i++)dust.push({x:at+(i-3)*13,y:4,vx:(i-3)*34,vy:90+40*(i%3),t:.7});
  if(P.y<100&&Math.abs(P.x-at)<r){if(safe>0)return 1;P.tum=.7;P.vy=260;P.y+=1;P.kick=P.x<at||at>300?-190:190;safe=1.2;if(play)say('Oof! He goes where I was.',2);else{hearts--;count.hits++;say('Ow! He goes where I was.',2)}return 1}return 0}
function step(dt){t+=dt;saidT-=dt;finger-=dt;wide=Math.max(0,wide-dt*.8);safe-=dt;shake=Math.max(0,shake-dt*14);P.punch=Math.max(0,P.punch-dt);
  if(won){won-=dt;if(won<=0)reset(1);if(won>0&&won<3.4)return}
  if(hearts<=0){reset(0);say('Again.',1.5);return}
  const go=P.tum>0?0:dir;P.tum=Math.max(0,P.tum-dt);if(go){P.f=go;P.walk+=dt*11}
  let nx=P.x+(go*RUN+(P.tum>0?P.kick:0))*dt;P.x=Math.max(20,Math.min(372,nx));
  const g=ground();if(P.vy<=0&&!P.air&&P.y<=g+9)P.y=g;else if(P.y>g||P.vy>0){P.vy-=(P.vy>0?UP:DN)*dt;P.y+=P.vy*dt;if(P.y<=g&&P.vy<=0){P.y=g;P.vy=0;if(P.air){P.air=0;count.hops++;remember('hop',P.x,P.f)}}}else P.y=g;
  log.push({t,x:P.x,f:P.f,go});while(log.length>1&&log[1].t<=t-B)log.shift();
  // the hand: where he was a breath ago, but it stops beside him, and never comes nearer unless he did something there
  const m=log[0],old=hand.x;let hx=t<B?60:m.x;if(Math.abs(hx-P.x)<74)hx=P.x+(old<P.x?-74:74);if(hx<20)hx=P.x+74;if(hx>420)hx=P.x-74;
  const n=todo[0];if(n&&n.t-t<.42){const k=1-Math.max(0,n.t-t)/.42;hand.act=n.k;hand.k=k;hand.f=n.f;const tx=n.k==='punch'?n.x+n.f*26:n.x;hand.x+=(tx-hand.x)*Math.min(1,k*.5);if(n.t<=t){hand.x=tx;todo.shift();hand.at=t;count.copied++;copy(n)}}
  else if(t-hand.at>.45){hand.act='';hand.f=m.f;const d=hx-hand.x;hand.x+=Math.max(-RUN*1.5*dt,Math.min(RUN*1.5*dt,d));if(Math.abs(d)>2)hand.walk+=dt*11}
  for(const w of waves){w.x+=w.d*w.v*dt;w.r-=w.v*dt;if(w.h>14&&block>0&&!w.hit&&w.x<30){w.hit=1;block=0;for(let i=0;i<5;i++)dust.push({x:70+i*16,y:block+20,vx:(i-2)*40,vy:120,t:.6})}
    if(P.y<w.h&&Math.abs(P.x-w.x)<20&&safe<=0&&!play){hearts--;count.hits++;safe=1.4;P.tum=.4;P.kick=w.d*120;say('Ow! Hop it, or stand on something.',2)}}
  waves=waves.filter(w=>w.r>0&&w.x>0&&w.x<WW);marks=marks.filter(k=>t-k.t<B);dust=dust.filter(d=>(d.t-=dt)>0);for(const d of dust){d.x+=d.vx*dt;d.vy-=500*dt;d.y=Math.max(0,d.y+d.vy*dt)}}
function copy(n){const at=hand.x;
  if(n.k==='punch'){const rune=n.x>318&&n.f>0;const soft=boom(rune?376:at,rune?72:50,rune?7:3);
    if(rune&&!soft){   // if there is something soft in the way he stops short, and it doesn't count
     if(play){play=0;say('It cracked! But... I only tapped it.',2.6)}crack++;waves.push({x:350,d:-1,v:230,r:345,h:22});if(crack>=3){won=6;say('',0);waves=[];todo=[];marks=[];safe=9}}}
  else{boom(at,46,play?1:4);if(!play)for(const d of[-1,1])waves.push({x:at+d*34,d,v:200,r:50,h:14})}}
// ---- drawing
const sx=a=>X0+a*S,sy=a=>FY-a*S,el=(a,b,r,s,f,o)=>{x.fillStyle=f;x.beginPath();x.ellipse(sx(a),sy(b),r*S,s*S,0,0,7);x.fill();if(o){x.strokeStyle=o;x.lineWidth=1.6*S;x.stroke()}};
const rr=(a,b,w,h,r,f,o)=>{x.fillStyle=f;x.beginPath();x.roundRect(sx(a),sy(b+h),w*S,h*S,r*S);x.fill();if(o){x.strokeStyle=o;x.lineWidth=1.6*S;x.stroke()}};
const line=(p,w,f)=>{x.strokeStyle=f;x.lineWidth=w*S;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((q,i)=>i?x.lineTo(sx(q[0]),sy(q[1])):x.moveTo(sx(q[0]),sy(q[1])));x.stroke()};
function golem(look,w,smile){rr(62,150,316,330,46,'#5d6470','#3a3f49');rr(20,40,400,140,50,'#525966','#3a3f49');rr(84,372,272,40,16,'#6d7582');
  for(const s of[-1,1]){const ex=220+s*70;el(ex,330,40,17+w*13,'#23262d');el(ex+look*13,330-(1-w)*3,13+w*3,13+w*3,'#ffd98a');el(ex+look*13,330-(1-w)*3,5,5,'#fff6dc')}
  x.fillStyle='#6d7582';x.beginPath();x.moveTo(sx(203),sy(318));x.lineTo(sx(237),sy(318));x.lineTo(sx(250),sy(252));x.lineTo(sx(190),sy(252));x.fill();
  line([[160,222+smile*8],[190,218-smile*4],[220,216-smile*8],[250,218-smile*4],[280,222+smile*8]],8,'#23262d');el(130,414,40,8,'#6f8069');el(290,476,60,9,'#6f8069')}
function rune(n){rr(384,0,90,520,0,'#454b57');for(let i=0;i<3;i++){const r=46-i*13;if(i===0&&n>=3&&won>0){const f=6-won,y0=Math.max(18,62-420*f*f);x.strokeStyle='#e8dfc4';x.lineWidth=6*S;x.beginPath();x.ellipse(sx(406-Math.min(1,f*2)*26),sy(y0),r*(.42+.5*Math.min(1,f*2))*S,r*(1-.68*Math.min(1,f*2))*S,0,0,7);x.stroke()}x.strokeStyle=i===0&&n>=3?'#4f5663':'#e8dfc4';x.lineWidth=(i===0?6:5)*S;x.globalAlpha=i===0?1:.45;x.beginPath();x.ellipse(sx(406),sy(62),r*.42*S,r*S,0,0,7);x.stroke()}x.globalAlpha=1;
  const cr=[[[392,96],[404,82],[398,72]],[[393,42],[406,34],[401,20]],[[388,68],[402,60],[394,50]]];for(let i=0;i<n;i++)line(cr[i],4,'#191b21')}
function drawHand(h,k){const up=h.act==='hop'?Math.sin(Math.PI*Math.min(1,h.k||0))*120:0,a=h.x,b=h.y+up,f=h.f,st='#8b93a0',ed='#3a3f49';
  const l=a<220?-1:1,j=[a+l*34,b*.4+146],sh=[220+l*190,b*.2+158];line([[a,b+92],j,sh],42,'#3a3f49');line([j,sh],38,'#5c6470');line([[a,b+92],j],38,'#737c89');
  if(h.act==='punch'){const q=(h.k||0),p=a-f*(1-q)*56,hh=44+(1-q)*36;rr(p-38,hh-30,76,66,20,st,ed);for(let i=0;i<3;i++)line([[p+f*(12),hh-16+i*20],[p+f*34,hh-16+i*20]],3,ed);return}
  const w=Math.sin(h.walk)*13,two=[[a-9+w,0],[a+11-w,0]];for(const q of two){line([[a+(q[0]>a?11:-9),b+58],[q[0],b+28],[q[0]+f*3,b+6]],19,ed);line([[a+(q[0]>a?11:-9),b+58],[q[0],b+28],[q[0]+f*3,b+6]],15,st)}
  rr(a-33,b+52,66,50,19,st,ed);if(k>0){line([[a+f*26,b+82],[a+f*32,b+128]],17,ed);line([[a+f*26,b+82],[a+f*32,b+128]],13,'#a9b1bd')}else line([[a+f*24,b+72],[a+f*42,b+62]],13,st)}
function pokey(p){const a=p.x,b=p.y,f=p.f,w=p.air?6:Math.sin(p.walk)*7;x.save();if(p.tum>0){x.translate(sx(a),sy(b+40));x.rotate((.7-p.tum)*9*(p.kick<0?-1:1));x.translate(-sx(a),-sy(b+40))}if(safe>0&&!play&&Math.floor(safe*12)%2)x.globalAlpha=.45;
  line([[a-7,b+18],[a-8+w,b+3]],10,'#8a5a34');line([[a+7,b+18],[a+8-w,b+3]],10,'#8a5a34');el(a,b+33,18,23,'#b3763f');el(a+f*3,b+31,11,15,'#ecd2a4');
  if(p.punch>0)line([[a+f*10,b+42],[a+f*42,b+42]],11,'#8a5a34');else line([[a-f*2,b+44],[a+f*15,b+26+w*.5]],10,'#8a5a34');
  el(a,b+66,20,18,'#b3763f');el(a+f*3,b+64,14,12,'#f3e2bf');for(const s of[-6,6]){el(a+f*3+s,b+65,5.5,4,'#6d4526');el(a+f*4+s,b+65,2.2,2.6,'#120b06')}el(a+f*4,b+59,3,2.2,'#120b06');x.restore()}
// one voice at a time, and the tail says whose: down to Pokey, up to the giant's mouth
const bubble=(s,a,b,up)=>{x.textAlign='center';x.font=`700 ${Math.max(15,15*S)}px system-ui,sans-serif`;const w=x.measureText(s).width+26,q=Math.max(w/2+6,Math.min(W-w/2-6,sx(a)));x.fillStyle='#fffdf2';x.beginPath();x.roundRect(q-w/2,sy(b)-30,w,32,13);x.fill();const m=Math.max(q-w/2+22,Math.min(q+w/2-22,sx(a))),e=up?sy(b)-29:sy(b)+1;x.beginPath();x.moveTo(m-9,e);x.lineTo(m+9,e);x.lineTo(sx(a),e+(up?-20:13));x.fill();x.fillStyle='#22252c';x.fillText(s,q,sy(b)-9)};
function draw(){x.fillStyle='#2b2f38';x.fillRect(0,0,W,H);x.save();if(shake>0)x.translate(Math.sin(t*90)*shake*.7,Math.cos(t*70)*shake*.5);
  for(let i=-6;i<12;i++)rr(i*110-30,0,34,560,4,'#323742');
  const look=Math.max(-1,Math.min(1,(hand.x-220)/170));golem(look,Math.max(wide,play?.35:.45),Math.min(1,.25+count.copied*.12));rune(crack);
  x.fillStyle='#777f8c';x.fillRect(-20,FY,W+40,H);x.fillStyle='#9aa2ae';x.fillRect(-20,FY,W+40,5*S);
  if(block>0){x.fillStyle='#a0a8b4';x.strokeStyle='#3a3f49';x.lineWidth=1.6*S;x.beginPath();[[26,0],[54,block],[146,block],[174,0]].forEach((q,i)=>i?x.lineTo(sx(q[0]),sy(q[1])):x.moveTo(sx(q[0]),sy(q[1])));x.closePath();x.fill();x.stroke();line([[84,block],[92,16],[86,2]],2,'#6d7582')}
  // his print: it burns down for exactly one breath, and when it is out the hand is there
  for(const m of marks){const q=1-(t-m.t)/B;x.strokeStyle='#ffd98a';x.lineWidth=4*S;x.globalAlpha=.9;x.beginPath();x.ellipse(sx(m.x),sy(-9),(10+30*q)*S,(3+7*q)*S,0,0,7);x.stroke();x.globalAlpha=.3;el(m.x,-9,10,3.5,'#ffd98a');x.globalAlpha=1}
  drawHand(hand,finger);pokey(P);for(const w of waves){x.fillStyle='#e8ecf2';x.beginPath();x.moveTo(sx(w.x-15),sy(0));x.quadraticCurveTo(sx(w.x+w.d*2),sy(w.h*2.1),sx(w.x+15),sy(0));x.fill()}
  for(const d of dust)el(d.x,d.y,5,5,'#c3c9d2');x.restore();
  if(!play)for(let i=0;i<5;i++){x.globalAlpha=i<hearts?1:.25;x.fillStyle='#d9534f';x.beginPath();x.arc(18+i*22,20,7.5,0,7);x.fill()}x.globalAlpha=1;
  if(saidT>0&&said&&!won)bubble(said,P.x,P.y+112);
  if(won>0&&won<4.6)bubble('One ring down. You... hop. I... hop.',220,150,1)}
function size(){const d=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);S=Math.min(W/WW,H/560);X0=(W-WW*S)/2;FY=H-46*S}
new ResizeObserver(size).observe(c);size();
// ---- his hands: drag along to walk, flick up to hop, tap to punch
let q=null;c.addEventListener('pointerdown',e=>{q={x:e.clientX,y:e.clientY,t:performance.now(),m:0,h:0};c.setPointerCapture(e.pointerId)});
c.addEventListener('pointermove',e=>{if(!q)return;const a=e.clientX-q.x,b=e.clientY-q.y;if(b<-32&&!q.h&&-b>Math.abs(a)*.8){q.h=q.m=1;hop();q.y=e.clientY}else if(b>q.last)q.y=Math.max(q.y,e.clientY);if(b>-8)q.h=0;if(Math.abs(a)>14){q.m=1;dir=Math.sign(a);if(Math.abs(a)>46)q.x=e.clientX-46*dir}q.last=b});
const up=()=>{if(q&&!q.m&&performance.now()-q.t<350)punch();q=null;dir=0};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>{q=null;dir=0});
const K={};c.addEventListener('keydown',e=>{const k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(k))e.preventDefault();else return;if(e.repeat)return;K[k]=1;if(k==='ArrowUp')hop();if(k===' ')punch();dir=(K.ArrowRight||0)-(K.ArrowLeft||0)});
c.addEventListener('keyup',e=>{K[e.key]=0;dir=(K.ArrowRight||0)-(K.ArrowLeft||0)});c.addEventListener('blur',()=>{for(const k in K)K[k]=0;dir=0});
function loop(n){let dt=Math.min(.1,(n-last)/1000||0);last=n;while(dt>0){step(Math.min(1/60,dt));dt-=1/60}draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
