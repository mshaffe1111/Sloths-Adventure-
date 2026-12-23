// 7-10, the Golem, ROUND 3: LET HIM FINISH, as a small picture (SCOUT-W7, 12-23). Gray shapes, no engine. World 440 wide, floor at y 0, up is plus.
// Three places glow: low left, high middle, low right. Pokey knocks on them. Nothing happens until he stands still for one breath. Then the hand does all of it, by the road he took,
// in SAY seconds, however long he needed (2.0 of breath and 2.0 of sentence, both settings: never over 4.0 s of standing, the lead, 12-23, 4:17 PM). All three in one go, and the ring breaks. So: don't stand on your own road, and don't move.
// The road is what he walked between his first knock and his last. Each place counts once: knock on it again, and the old knock goes, with all that came before it. So whatever went wrong
// before, three knocks in a new order are always exactly the new sentence. (The page said "at most four, a fifth puts out the first": then an old knock spoiled the next try. check.cjs found it.)
// check.cjs plays it without a picture.
const c=document.getElementById('c'),x=c.getContext('2d'),WW=440,RUN=285,HOP=640,UP=1900,DN=2500;
const STEP=[[84,142,86],[22,96,172],[132,308,258],[298,356,86],[344,418,172]],PLACE=[[24,62],[220,326],[416,62]];
let EASY=0,B=2,SAY=1.9,W,H,S,X0,FY,t=0,last=0,P,hand,wide=0,finger=0,won=0,shake=0,dir=0,said='',saidT=0,dust=[],safe=0,play=0,hearts=5;
let K3=[],path=[],still=0,mode='ear',R=null,bad=null,lit=[0,0,0],hats=0,stat={hit:0,walked:0,moved:0,plays:0};
const EAR=[352,392];
function reset(){P={x:220,y:26,vy:0,f:1,punch:0,walk:0,tum:0};hand={x:EAR[0],y:EAR[1],f:-1,act:'',k:0,walk:0};K3=[];path=[];still=0;mode='ear';R=null;bad=null;lit=[0,0,0];won=0;hearts=5;safe=0;hats=0;dust=[];stat={hit:0,walked:0,moved:0,plays:0}}
const say=(s,n=2)=>{said=s;saidT=n};
// the plain stone in the middle: low, no face, he can walk up on it
const stone=a=>Math.max(0,Math.min(26,(a-168)*1.2,(272-a)*1.2));
function ground(){let g=stone(P.x);for(const[a,b,h]of STEP)if(P.x>a-10&&P.x<b+10&&P.y>=h-7&&h>g)g=h;return g}
function hop(){if(P.tum>0||won||P.air)return;P.vy=HOP;P.y+=1;P.air=1;stir()}
const place=()=>P.y<40&&P.x<98?0:P.y<40&&P.x>342?2:P.y>240&&P.x>140&&P.x<300?1:-1;
function punch(){if(P.tum>0||won||P.punch>0)return;const q=P.air?-1:place();if(q===0)P.f=-1;if(q===2)P.f=1;P.punch=.3;if(mode==='play')return stir();still=0;if(q<0)return;
  const old=K3.findIndex(k=>k.q===q);if(old>=0)K3=K3.slice(old+1);K3.push({q,i:path.length,x:P.x,y:P.y,f:P.f});path.push([P.x,P.y]);{const d=K3[0].i;path=path.slice(d);for(const k of K3)k.i-=d}bad=null;finger=.6;wide=1;for(let i=0;i<5;i++)dust.push({x:PLACE[q][0],y:PLACE[q][1],vx:(i-2)*40,vy:80,t:.5})}
// he moved while the hand was speaking: it stops, nothing is lost, and it waits again
function stir(){still=0;if(mode==='play'){mode='back';stat.moved++;R=null;say('',0);lost()}}
let mumble=0;const lost=()=>{mumble=1.6};
function hurt(from){P.tum=.7;P.vy=260;P.y+=1;P.air=1;P.kick=P.x<=from?-170:170;safe=1.4}
// the hand's plan: walk by the road, knock at each place. The time goes to the knocks first, the rest by how long the road is
function plan(){const a=path.slice(0,K3[K3.length-1].i+1),L=[0];for(let i=1;i<a.length;i++)L.push(L[i-1]+Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]));const n=K3.length,kt=.28,walk=SAY-n*kt-.1,all=L[L.length-1]||1,ev=[];K3.forEach((k,i)=>ev.push({k,at:.1+walk*(K3.length>1?L[k.i]/all:0)+i*kt+kt*.62}));return{a,L,all,walk,kt,ev,done:0,t:0}}
function where(r,s){let v=0,rest=s-.1,i=0;for(const e of r.ev){const arrive=r.walk*(r.L[e.k.i]/r.all)+i*r.kt;if(rest<arrive)break;v=r.L[e.k.i];if(rest<arrive+r.kt)return[v,e,(rest-arrive)/r.kt];i++}return[Math.max(0,Math.min(r.all,(rest-i*r.kt)/r.walk*r.all)),null,0]}
const at=(r,v)=>{let i=1;while(i<r.L.length-1&&r.L[i]<v)i++;if(r.L.length<2)return r.a[0];const q=(v-r.L[i-1])/((r.L[i]-r.L[i-1])||1);return[r.a[i-1][0]+(r.a[i][0]-r.a[i-1][0])*q,r.a[i-1][1]+(r.a[i][1]-r.a[i-1][1])*q]};
function step(dt){t+=dt;saidT-=dt;finger-=dt;mumble-=dt;wide=Math.max(0,wide-dt*.8);safe-=dt;shake=Math.max(0,shake-dt*14);P.punch=Math.max(0,P.punch-dt);dust=dust.filter(d=>(d.t-=dt)>0);for(const d of dust){d.x+=d.vx*dt;d.vy-=500*dt;d.y+=d.vy*dt}
  if(won){won+=dt;if(won>9)reset();return}
  if(hearts<=0){reset();say('Again.',1.5);return}
  const go=P.tum>0?0:dir,ox=P.x,oy=P.y;P.tum=Math.max(0,P.tum-dt);if(go){P.f=go;P.walk+=dt*11;stir()}
  P.x=Math.max(20,Math.min(420,P.x+(go*RUN+(P.tum>0?P.kick:0))*dt));
  if(P.air||P.y>ground()+9){P.air=1;const was=P.y;P.vy-=(P.vy>0?UP:DN)*dt;P.y+=P.vy*dt;if(P.vy<=0){let g=stone(P.x);for(const[a,b,h]of STEP)if(P.x>a-10&&P.x<b+10&&was>=h-1&&P.y<=h&&h>g)g=h;if(P.y<=g){P.y=g;P.vy=0;P.air=0}}}else P.y=ground();
  if(K3.length&&(P.x!==ox||P.y!==oy)&&!(P.tum>0)){const q=path[path.length-1];if(!q||Math.hypot(P.x-q[0],P.y-q[1])>7)path.push([P.x,P.y])}
  // the hand
  if(mode==='ear'||mode==='back'){const d=Math.min(1,dt*(mode==='back'?5:8));hand.x+=(EAR[0]-hand.x)*d;hand.y+=(EAR[1]-hand.y)*d;hand.act='';hand.f=-1;if(mode==='back'&&Math.hypot(hand.x-EAR[0],hand.y-EAR[1])<12)mode='ear';
    if(mode==='ear'&&!P.air&&!go&&P.tum<=0&&K3.length)still+=dt;else still=0;if(still>=B){R=plan();mode='play';still=0;stat.plays++;lit=[0,0,0];bad=null;wide=1}}
  else if(mode==='play'){R.t+=dt;const[v,e,k]=where(R,R.t),[a,b]=at(R,v);const f=a-hand.x;hand.x+=(a-hand.x)*Math.min(1,dt*30);hand.y+=(b-hand.y)*Math.min(1,dt*30);if(Math.abs(f)>1)hand.f=Math.sign(f);hand.walk+=dt*16;hand.act=e?'punch':'';hand.k=e?Math.min(1,k/.62):0;if(e)hand.f=e.k.q===1?1:e.k.f;
    const near=Math.abs(hand.x-P.x)<46&&Math.abs(b-P.y)<70;
    const n=R.ev[R.done];if(n&&R.t>=n.at){R.done++;shake=6;lit[n.k.q]=1;for(let i=0;i<7;i++)dust.push({x:PLACE[n.k.q][0],y:PLACE[n.k.q][1],vx:(i-3)*50,vy:120,t:.6});if(Math.abs(n.k.x-P.x)<60&&Math.abs(n.k.y-P.y)<70){if(!EASY)hearts--;stat.hit++;bad={x:P.x,y:P.y,k:1};hurt(n.k.x);mode='back';R=null;say('Ow! That is where I knocked.',2.6);return}}
    // he is not hit by being walked into: he is moved out of the way, and the hand has lost its place
    if(R&&near&&!e&&R.t>.3){stat.walked++;bad={x:P.x,y:P.y,k:0};P.tum=.35;P.kick=(hand.f||1)*150;mode='back';R=null;lost();say('I was standing on his road.',2.6);return}
    if(R&&R.t>=SAY+.05){mode='back';R=null;if(lit[0]&&lit[1]&&lit[2]){won=.01;hand.act='';said=''}else ask=1.8}}
  if(ask>0)ask-=dt}
let ask=0;
// ---- drawing
const sx=a=>X0+a*S,sy=a=>FY-a*S,el=(a,b,r,s,f,o)=>{x.fillStyle=f;x.beginPath();x.ellipse(sx(a),sy(b),r*S,s*S,0,0,7);x.fill();if(o){x.strokeStyle=o;x.lineWidth=1.6*S;x.stroke()}};
const rr=(a,b,w,h,r,f,o)=>{x.fillStyle=f;x.beginPath();x.roundRect(sx(a),sy(b+h),w*S,h*S,r*S);x.fill();if(o){x.strokeStyle=o;x.lineWidth=1.6*S;x.stroke()}};
const line=(p,w,f)=>{x.strokeStyle=f;x.lineWidth=w*S;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((q,i)=>i?x.lineTo(sx(q[0]),sy(q[1])):x.moveTo(sx(q[0]),sy(q[1])));x.stroke()};
function golem(look,w,smile){rr(62,150,316,330,46,'#5d6470','#3a3f49');rr(20,40,400,140,50,'#525966','#3a3f49');rr(84,372,272,40,16,'#6d7582');
  for(const s of[-1,1]){const ex=220+s*70;el(ex,330,40,17+w*13,'#23262d');el(ex+look*13,330-(1-w)*3,13+w*3,13+w*3,'#ffd98a');el(ex+look*13,330-(1-w)*3,5,5,'#fff6dc')}
  x.fillStyle='#6d7582';x.beginPath();x.moveTo(sx(203),sy(318));x.lineTo(sx(237),sy(318));x.lineTo(sx(250),sy(252));x.lineTo(sx(190),sy(252));x.fill();
  line([[160,222+smile*8],[190,218-smile*4],[220,216-smile*8],[250,218-smile*4],[280,222+smile*8]],8,'#23262d');el(130,414,40,8,'#6f8069');el(290,476,60,9,'#6f8069')}
function drawHand(h,k){const up=h.act==='hop'?Math.sin(Math.PI*Math.min(1,h.k||0))*120:0,a=h.x,b=h.y+up,f=h.f,st='#8b93a0',ed='#3a3f49';
  const l=a<220?-1:1,j=[a+l*34,b*.4+146],sh=[220+l*190,b*.2+158];line([[a,b+92],j,sh],42,'#3a3f49');line([j,sh],38,'#5c6470');line([[a,b+92],j],38,'#737c89');
  if(h.act==='punch'){const q=(h.k||0),p=a-f*(1-q)*56,hh=b+44+(1-q)*36;rr(p-38,hh-30,76,66,20,st,ed);for(let i=0;i<3;i++)line([[p+f*(12),hh-16+i*20],[p+f*34,hh-16+i*20]],3,ed);return}
  const w=Math.sin(h.walk)*13,two=[[a-9+w,0],[a+11-w,0]];for(const q of two){line([[a+(q[0]>a?11:-9),b+58],[q[0],b+28],[q[0]+f*3,b+6]],19,ed);line([[a+(q[0]>a?11:-9),b+58],[q[0],b+28],[q[0]+f*3,b+6]],15,st)}
  rr(a-33,b+52,66,50,19,st,ed);if(k>0){line([[a+f*26,b+82],[a+f*32,b+128]],17,ed);line([[a+f*26,b+82],[a+f*32,b+128]],13,'#a9b1bd')}else line([[a+f*24,b+72],[a+f*42,b+62]],13,st)}
function pokey(p){const a=p.x,b=p.y,f=p.f,w=p.air?6:Math.sin(p.walk)*7;x.save();if(p.tum>0){x.translate(sx(a),sy(b+40));x.rotate((.7-p.tum)*9*(p.kick<0?-1:1));x.translate(-sx(a),-sy(b+40))}if(safe>0&&Math.floor(safe*12)%2)x.globalAlpha=.45;
  line([[a-7,b+18],[a-8+w,b+3]],10,'#8a5a34');line([[a+7,b+18],[a+8-w,b+3]],10,'#8a5a34');el(a,b+33,18,23,'#b3763f');el(a+f*3,b+31,11,15,'#ecd2a4');
  if(p.punch>0)line([[a+f*10,b+42],[a+f*42,b+42]],11,'#8a5a34');else line([[a-f*2,b+44],[a+f*15,b+26+w*.5]],10,'#8a5a34');
  el(a,b+66,20,18,'#b3763f');el(a+f*3,b+64,14,12,'#f3e2bf');for(const s of[-6,6]){el(a+f*3+s,b+65,5.5,4,'#6d4526');el(a+f*4+s,b+65,2.2,2.6,'#120b06')}el(a+f*4,b+59,3,2.2,'#120b06');x.restore()}
// one voice at a time, and the tail says whose: down to Pokey, up to the giant's mouth
const bubble=(s,a,b,up)=>{x.textAlign='center';x.font=`700 ${Math.max(15,15*S)}px system-ui,sans-serif`;const w=x.measureText(s).width+26,q=Math.max(w/2+6,Math.min(W-w/2-6,sx(a)));x.fillStyle='#fffdf2';x.beginPath();x.roundRect(q-w/2,sy(b)-30,w,32,13);x.fill();const m=Math.max(q-w/2+22,Math.min(q+w/2-22,sx(a))),e=up?sy(b)-29:sy(b)+1;x.beginPath();x.moveTo(m-9,e);x.lineTo(m+9,e);x.lineTo(sx(a),e+(up?-20:13));x.fill();x.fillStyle='#22252c';x.fillText(s,q,sy(b)-9)};
// three sentries along the wall, out of play: the hats go up a breath after the ring breaks
function sentry(a,h){const s=.62,b=2;rr(a-16*s,b+14*s,32*s,44*s,5*s,'#565e6b','#333842');rr(a-14*s,b+58*s,28*s,27*s,5*s,'#5e6674','#333842');line([[a-7*s,b+14*s],[a-7*s,b]],8*s,'#4b525e');line([[a+7*s,b+14*s],[a+7*s,b]],8*s,'#4b525e');rr(a-17*s,b+84*s+h,34*s,7*s,2,'#444b57','#333842');rr(a-11*s,b+90*s+h,22*s,17*s,2,'#444b57','#333842');for(const q of[-5,6])el(a+q*s,b+71*s,1.6,1.8,'#23262d')}
const dots=(a,f,r,al)=>{x.globalAlpha=al;let s=0;for(let i=1;i<a.length;i++){s+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);if(s>17){s=0;el(a[i][0],a[i][1]+7,r,r,f)}}x.globalAlpha=1};
function draw(){x.fillStyle='#2b2f38';x.fillRect(0,0,W,H);x.save();if(shake>0)x.translate(Math.sin(t*90)*shake*.7,Math.cos(t*70)*shake*.5);
  for(let i=-6;i<12;i++)rr(i*110-30,0,34,560,4,'#323742');const look=Math.max(-1,Math.min(1,((mode==='play'?hand.x:P.x)-220)/170));golem(look,won?1:Math.max(wide,.4),won?1:.35);
  for(const a of[62,158,282])sentry(a,won>2?Math.sin(Math.min(1,(won-2)*3)*1.57)*13:0);
  // ring three goes all round the hall, behind everything; the three places on it glow
  const br=won?Math.min(1,won*1.4):0;x.strokeStyle='#e8dfc4';x.lineWidth=8*S;x.globalAlpha=.5*(1-br);x.beginPath();x.moveTo(sx(24),sy(0));x.lineTo(sx(24),sy(190));x.quadraticCurveTo(sx(24),sy(326),sx(220),sy(326));x.quadraticCurveTo(sx(416),sy(326),sx(416),sy(190));x.lineTo(sx(416),sy(0));x.stroke();x.globalAlpha=1;
  x.fillStyle='#777f8c';x.fillRect(-20,FY,W+40,H);x.fillStyle='#9aa2ae';x.fillRect(-20,FY,W+40,5*S);
  for(const[a,b,h]of STEP){rr(a,h-20,b-a,20,4,'#6d7582','#3a3f49');rr(a+3,h-5,b-a-6,5,2,'#a9b1bd')}
  x.fillStyle='#8f97a3';x.strokeStyle='#3a3f49';x.lineWidth=1.6*S;x.beginPath();[[168,0],[190,26],[250,26],[272,0]].forEach((q,i)=>i?x.lineTo(sx(q[0]),sy(q[1])):x.moveTo(sx(q[0]),sy(q[1])));x.closePath();x.fill();x.stroke();
  // his road: gold is what the hand will do, from the first knock to the last; pale is what he has walked since, and doesn't count yet
  if(K3.length&&!won){const n=K3[K3.length-1].i+1;dots(path.slice(0,n),'#ffd98a',3.6,.95);dots(path.slice(n-1),'#dfe6ee',2.4,.35)}
  PLACE.forEach(([a,b],i)=>{const n=K3.map((k,j)=>k.q===i?j+1:0).filter(Boolean),on=lit[i]&&(mode==='play'||won);if(won>.4)return;x.globalAlpha=.28+.12*Math.sin(t*3+i);el(a,b,30,30,'#ffd98a');x.globalAlpha=1;el(a,b,17,17,on?'#fff6dc':n.length?'#ffd98a':'#4b525e','#e8dfc4');if(n.length){x.fillStyle='#2a1810';x.textAlign='center';x.font=`700 ${(n.length>1?13:19)*S}px system-ui,sans-serif`;x.fillText(n.join('·'),sx(a),sy(b)+6.5*S)}});
  if(won>0&&won<3)for(let i=0;i<12;i++){const f=won*1.2,g=i/12*6.28;el(220+Math.cos(g)*(196+f*30),190+Math.sin(g)*(150)-160*f*f,7,7,'#e8dfc4')}
  // where it went wrong
  if(bad){const q=.5+.5*Math.sin(t*8);x.globalAlpha=.55+.4*q;x.strokeStyle='#ff6b4a';x.lineWidth=5*S;x.beginPath();x.ellipse(sx(bad.x),sy(bad.y+4),34*S,11*S,0,0,7);x.stroke();x.globalAlpha=1}
  if(!won||won<1.2)drawHand(hand,finger);else{const a=220,b=150;line([[a+150,b+200],[a+90,b+30],[a+40,b]],40,'#5c6470');rr(a-54,b-22,108,34,16,'#8b93a0','#3a3f49');for(let i=0;i<4;i++)rr(a-52+i*20,b-2,16,30,7,'#8b93a0','#3a3f49')}
  if(mode==='ear'&&!won){line([[EAR[0]-44,EAR[1]+58],[EAR[0]-62,EAR[1]+48]],5,'#ffd98a');line([[EAR[0]-44,EAR[1]+72],[EAR[0]-66,EAR[1]+74]],5,'#ffd98a')}
  // one breath of standing still
  if(still>.15&&mode==='ear'){x.lineWidth=5*S;x.strokeStyle='#ffd98a55';x.beginPath();x.arc(sx(P.x),sy(P.y+116),13*S,0,7);x.stroke();x.strokeStyle='#ffd98a';x.beginPath();x.arc(sx(P.x),sy(P.y+116),13*S,-1.57,-1.57+6.283*still/B);x.stroke()}
  pokey(P);for(const d of dust)el(d.x,d.y,5,5,'#c3c9d2');x.restore();for(let i=0;i<5;i++){x.globalAlpha=i<hearts?1:.25;x.fillStyle='#d9534f';x.beginPath();x.arc(18+i*22,20,7.5,0,7);x.fill()}x.globalAlpha=1;
  if(saidT>0&&said&&!won)bubble(said,P.x,P.y+112);if(mumble>0&&!won)bubble('Where... was I...',220,210,1);else if(ask>0&&!won)bubble('...and?',220,210,1)}
function size(){const d=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);S=Math.min(W/WW,H/545);X0=(W-WW*S)/2;FY=H-46*S}
new ResizeObserver(size).observe(c);size();
// ---- his hands: drag along to walk, flick up to hop, tap to punch
let q=null;c.addEventListener('pointerdown',e=>{q={x:e.clientX,y:e.clientY,t:performance.now(),m:0,h:0};c.setPointerCapture(e.pointerId)});
c.addEventListener('pointermove',e=>{if(!q)return;const a=e.clientX-q.x,b=e.clientY-q.y;if(b<-32&&!q.h&&-b>Math.abs(a)*.8){q.h=q.m=1;hop();q.y=e.clientY}else if(b>q.last)q.y=Math.max(q.y,e.clientY);if(b>-8)q.h=0;if(Math.abs(a)>14){q.m=1;dir=Math.sign(a);if(Math.abs(a)>46)q.x=e.clientX-46*dir}q.last=b});
const up=()=>{if(q&&!q.m&&performance.now()-q.t<350)punch();q=null;dir=0};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',()=>{q=null;dir=0});
const K={};c.addEventListener('keydown',e=>{const k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(k))e.preventDefault();else return;if(e.repeat)return;K[k]=1;if(k==='ArrowUp')hop();if(k===' ')punch();dir=(K.ArrowRight||0)-(K.ArrowLeft||0)});
c.addEventListener('keyup',e=>{K[e.key]=0;dir=(K.ArrowRight||0)-(K.ArrowLeft||0)});c.addEventListener('blur',()=>{for(const k in K)K[k]=0;dir=0});
function loop(n){let dt=Math.min(.1,(n-last)/1000||0);last=n;while(dt>0){step(Math.min(1/60,dt));dt-=1/60}draw();requestAnimationFrame(loop)}
reset();requestAnimationFrame(loop);
