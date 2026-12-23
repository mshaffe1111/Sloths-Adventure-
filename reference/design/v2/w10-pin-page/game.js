// 10-6, "Hold on, she's got the pin", as a small gray picture (SCOUT-W7, 12-23). No engine. World px, y DOWN. Three iron squares, each on two pins.
// He climbs about on a square. Both thumbs down: Dot pulls the left pin, and the square swings on the right one with him on it, out and back.
// If there is a ledge where the swing stops, he steps off. If not, it brings him home. Nothing tells the player that WHERE he holds decides.
const c=document.getElementById('c'),x=c.getContext('2d'),N=320,G=2500,RUN=285,HOP=640,HAND=70,MASS=.35;
const NETS=[{x:620,y:300},{x:1440,y:460},{x:2325,y:480}];                     // the pin that stays (its top right corner)
const LEDGES=[[-300,330,530],[330,385,610],[385,440,690],[440,495,770],[495,860,850],[860,1150,690],[1675,2035,850],[2515,3000,695]];   // from, to, floor
const HOME=[[200,530],[900,690],[1760,850]];
let W,H,S=1,DPR=1,t=0,last=0,P,net,n,th,om,pull,said='',saidT=0,trail=[],old=[],camX=300,camY=560,one=0,won=0,tries=[0,0,0],rest=0,pinned=1,back=0,fallT=0;
function put(i){P={m:'walk',x:HOME[i][0],y:HOME[i][1],vx:0,vy:0,f:1,walk:0,cool:0,air:0};th=om=0;pull=0;pinned=1;back=0}
function reset(){put(0);n=0;trail=[];old=[];won=0;tries=[0,0,0]}reset();
const say=(s,k)=>{said=s;saidT=k};
// a point of the square seen from the pin that stays, and the same point when the square has turned by a
const turn=(u,v,a)=>[u*Math.cos(a)+v*Math.sin(a),-u*Math.sin(a)+v*Math.cos(a)];
const hand=()=>{const q=turn(P.u,P.v,th);return [NETS[n].x+q[0],NETS[n].y+q[1]]};
function accel(a){const I=2/3*N*N+MASS*(P.u*P.u+P.v*P.v),k=(u,v)=>-(u*Math.cos(a)+v*Math.sin(a));return G*(k(-N/2,N/2)+MASS*k(P.u,P.v))/I}
const floorAt=(a,b,r=0)=>{let g=1e9;for(const l of LEDGES)if(a>=l[0]-r&&a<=l[1]+r&&l[2]>=b&&l[2]<g)g=l[2];return g};
function grab(){for(let i=0;i<3;i++){const q=NETS[i],u=P.x-q.x,v=P.y-HAND-q.y;if(u>-N-18&&u<18&&v>-18&&v<N+18){n=i;P.m='net';P.u=Math.max(-N,Math.min(0,u));P.v=Math.max(0,Math.min(N,v));P.air=0;th=om=0;pull=0;pinned=1;rest=0;return 1}}return 0}
function flick(){if(P.m!=='walk'||won)return;if(grab())return;if(!P.air){P.vy=-HOP;P.air=1}}
function step(dt){t+=dt;saidT-=dt;P.cool-=dt;if(won){won-=dt;if(won<=0)reset();return}
  const both=I.both();
  if(P.m==='walk'){const d=both?0:I.dx;if(d){P.f=Math.sign(d);P.walk+=dt*11}
    let nx=P.x+(P.air&&P.fling?P.vx+d*120:d*RUN)*dt;
    // a wall in the way: a low step he takes by himself, a high one stops him
    for(const l of LEDGES)if(nx+14>l[0]&&nx-14<l[1]&&P.y>l[2]+2){const up=P.y-l[2],was=P.x+14<=l[0]+1||P.x-14>=l[1]-1;if(was){if(up<90&&!P.air&&d){P.vy=-HOP;P.air=1}nx=P.x;P.vx=0}}
    P.x=Math.max(-250,Math.min(2960,nx));const g=floorAt(P.x,P.y-1);
    if(!P.air&&g>P.y+1)P.air=1;
    if(P.air){P.vy+=(P.vy<0?1900:G)*dt;const y=P.y+P.vy*dt;if(P.vy>0&&y>=g){P.y=g;P.vy=0;P.air=0;P.fling=0}else P.y=y;
      if(P.cool<=0&&(d>0||I.dy<0||both)&&grab()){}else if(P.y>1500){put(n);say('',0)}}
    if(P.x>2620&&!P.air){won=7}
    return}
  if(P.m==='net'){rest+=dt;
    if(!both)P.again=0;if(both&&pinned&&!P.again){pull+=dt;if(!P.told&&pull>.1&&n===0&&!tries[0]){P.told=1;say('I know this net.',1.8)}
      if(pull>.75){pull=0;pinned=0;P.m='swing';om=0;th=0;back=0;tries[n]++;if(trail.length)old.push(trail);old=old.slice(-3);trail=[]}return}
    pull=Math.max(0,pull-dt*3);const a=both?0:I.dx,b=both?0:I.dy;if(a||b)rest=0;if(a)P.f=Math.sign(a);
    P.u+=a*90*1.25*dt;P.v+=b*(b<0?110:130)*1.25*dt;P.walk+=(Math.abs(a)+Math.abs(b))*dt*8;
    const q=NETS[n],wx=q.x+P.u,wy=q.y+P.v+HAND;
    if((P.u<-N&&a<-.4)||(b>.4&&P.v>N)){const g=floorAt(wx-(P.u<-N?16:0),wy-45);if(Math.abs(g-wy)<46){P.m='walk';P.x=wx-(P.u<-N?16:0);P.y=g;P.vy=0;P.air=0;P.cool=.4;return}}
    P.u=Math.max(-N,Math.min(0,P.u));P.v=Math.max(0,Math.min(N,P.v));return}
  if(P.m==='swing'){for(let i=0;i<4;i++){om+=accel(th)*dt/4;th+=om*dt/4}
    const h=hand();if(!trail.length||Math.hypot(h[0]-trail.at(-1)[0],h[1]-trail.at(-1)[1])>16)if(!back)trail.push(h);
    if(!I.any()){fallT+=dt;if(fallT>.18){const q=turn(P.v,-P.u,th),k=om*.55;P.m='walk';P.x=h[0];P.y=h[1]+HAND;P.vx=q[0]*k;P.vy=q[1]*k;P.air=1;P.fling=1;P.cool=.7;pinned=2;fallT=0;return}}else fallT=0;
    if(!back&&(om<=0||th>=Math.PI/2+.12)){back=1;om=Math.min(0,om);
      // the far end: is there a ledge under him?
      const f=h[1]+HAND,g=LEDGES.slice(5).find(l=>h[0]>=l[0]-24&&h[0]<=l[1]&&f<=l[2]+24&&l[2]-f<260);if(g){P.m='walk';P.x=Math.max(g[0]+16,h[0]);P.y=Math.min(f,g[2]);P.vx=0;P.vy=0;P.air=1;P.f=1;P.cool=1;pinned=2;return}}
    if(back)om=Math.min(om,-.5);   // the last few inches home: she reels it in, and the corner clicks on its post
    if(back&&th<=0){th=om=0;P.m='net';pinned=1;pull=0;P.again=1;back=0;rest=0}}}
// a square he has left goes on swinging, and comes home by itself
function loose(dt){if(pinned===2){om+=-9*Math.sin(th)*dt*2.2;om*=1-dt*1.2;th+=om*dt;if(Math.abs(th)<.03&&Math.abs(om)<.25){th=om=0;pinned=1}}}
// ---- drawing
const sx=a=>W/2+(a-camX)*S,sy=b=>H*.5+(b-camY)*S;
const el=(a,b,r,s,f,o)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,r,s,0,0,7);x.fill();if(o){x.strokeStyle=o;x.lineWidth=1.6;x.stroke()}};
const ln=(p,w,f)=>{x.strokeStyle=f;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1]));x.stroke()};
function dot(a,b,f,tug){x.save();x.translate(a+Math.sin(t*50)*tug*3,b);if(f<0)x.scale(-1,1);el(0,-9,11,10,'#5f9a5a','#1d2a18');el(6,-20,8,7.5,'#79b46f','#1d2a18');x.fillStyle='#f0b04a';x.beginPath();x.moveTo(12,-22);x.lineTo(23,-18+tug*10);x.lineTo(12,-16);x.fill();el(8,-21,2,2.4,'#16210f');for(const i of[0,1,2])ln([[4-i*4,-26],[1-i*6,-33]],3,'#5f9a5a');
  const w=tug?Math.sin(t*60)*10:0;ln([[-4,-12],[-16,-14-w]],5,'#4c8248');x.restore()}
// drawn with his feet at 0,0; holding: his arms go up to the mesh, one each side
function pokey(hold,grip,lean){const f=P.f,br='#b3763f',dk='#8a5a34',w=P.air?6:Math.sin(P.walk)*7;x.save();x.rotate(lean||0);
  ln([[-7,-18],[-8+(hold?0:w),hold?-2:-3]],10,dk);ln([[7,-18],[8-(hold?0:w),hold?-2:-3]],10,dk);el(0,-33,18,23,br);el(f*3,-31,11,15,'#ecd2a4');
  if(!hold){ln([[-f*2,-44],[f*15,-26-w*.5]],10,dk)}
  el(0,-60,20,18,br);el(f*3,-58,14,12,'#f3e2bf');for(const s of[-6,6]){el(f*3+s,-59,5.5,4,'#6d4526');if(grip&&P.m==='swing')ln([[f*4+s-3,-59],[f*4+s+3,-59]],1.8,'#120b06');else el(f*4+s,-59,2.2,2.6,'#120b06')}el(f*4,-53,3,2.2,'#120b06');
  if(hold){const m=Math.sin(P.walk)*8*(grip?0:1);for(const s of[-1,1]){const a=[s*17,-HAND-10+s*m];ln([[s*12,-44],[s*21,-58],a],10,dk);el(a[0],a[1],grip?8:6,grip?8:6,grip?'#ffd98a':dk,'#3b2413')}}x.restore()}
function net3(i,a,own){const q=NETS[i],dn=won?Math.max(0,6.6-won)**2*900:0;if(dn<2500){x.save();x.translate(sx(q.x),sy(q.y+dn));x.scale(S,S);x.rotate(-a-(won?Math.min(.5,(7-won)*.1):0));for(let k=0;k<=8;k++){const e=k===0||k===8;ln([[-N+k*40,0],[-N+k*40,N]],e?6:3,e?'#8d97ab':'#66708a');ln([[-N,k*40],[0,k*40]],e?6:3,e?'#8d97ab':'#66708a')}el(-N,0,7,7,'#8d97ab','#23262f');
  if(own){x.translate(P.u,P.v);x.rotate(a);x.translate(0,HAND);const ln0=P.m==='swing'?Math.max(-.6,Math.min(.6,om*.18)):0;x.translate(0,-HAND);x.rotate(ln0);x.translate(0,HAND);pokey(1,I.both())}x.restore()}
  // the posts and the pins
  for(const s of[0,1]){x.save();x.translate(sx(q.x-N*(1-s)),sy(q.y));x.scale(S,S);ln([[0,-6],[0,-54]],9,'#4a5162');ln([[0,-54],[14,-70]],9,'#4a5162');const out=s===0&&i===n&&pinned!==1;const p=s===0&&i===n?Math.max(0,pull)/.75:0;if(!out&&!won){el(0,-p*20,9,9,s?'#c9ced9':'#ffcf5c','#23262f')}
    if(s===0&&i===n&&P.m!=='walk'){if(out){x.translate(14,-68);x.scale(1.7,1.7);dot(0,0,1,0);el(26,-19,5,5,'#ffcf5c','#23262f')}else{x.translate(-38,18-p*12);x.scale(1.7,1.7);dot(0,0,1,p>0?.3+p*.7:0)}}x.restore()}}
function bubble(s,a,b){x.font=`700 ${Math.max(16,30*S)}px system-ui,sans-serif`;x.textAlign='center';const w=x.measureText(s).width+26,p=Math.max(w/2+8,Math.min(W-w/2-8,a));x.fillStyle='#fffdf2';x.beginPath();x.roundRect(p-w/2,b-34,w,34,13);x.fill();const m=Math.max(p-w/2+20,Math.min(p+w/2-20,a));x.beginPath();x.moveTo(m-8,b-1);x.lineTo(m+8,b-1);x.lineTo(a,b+11);x.fill();x.fillStyle='#22252c';x.fillText(s,p,b-11)}
function draw(){x.setTransform(DPR,0,0,DPR,0,0);const h=P.m==='walk'?[P.x,P.y-HAND]:hand();
  let i=P.m==='walk'?(P.x<760?0:P.x<1640?1:P.x<2480?2:3):n;const q=NETS[Math.min(2,i)],tx=won?2330:i>2?2560:P.m==='walk'&&!P.air?Math.max(q.x-300,Math.min(q.x-20,P.x+150)):q.x-10,ty=won?860:(i>2?NETS[2].y:q.y)+(W>H?205:250);
  camX+=(tx-camX)*.07;camY+=(ty-camY)*.07;
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#20242f');g.addColorStop(1,'#3a4152');x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let k=-3;k<16;k++){x.fillStyle='#2b303d';const a=sx(k*260+camX*.4);x.fillRect(a,0,70*S,H)}
  if(won){const u=Math.min(1,(7-won)/1.6);x.globalAlpha=u;const a=sx(2275),b=sy(1000);x.fillStyle='#10131c';x.beginPath();x.ellipse(a,b,232*S,130*S,0,0,7);x.fill();for(let k=0;k<9;k++){const v=k/8,X=a+(-180+v*360)*S,Y=b+(Math.sin(k*2.4)*52+(k%2?14:-10))*S,on=Math.max(0,Math.min(1,(7-won)*1.6-1-k*.35));x.globalAlpha=u*on;el(X,Y,13*S,13*S,'rgba(255,207,92,.25)');el(X,Y,5*S,5*S,'#ffdf9a')}x.globalAlpha=1}
  for(let k=0;k<3;k++)net3(k,k===n&&pinned!==1?th:0,k===n&&P.m!=='walk');
  for(const l of LEDGES){x.fillStyle='#565d6d';x.beginPath();x.roundRect(sx(l[0]),sy(l[2]),(l[1]-l[0])*S,(l===LEDGES[6]||l===LEDGES[7]||l===LEDGES[5]?1400:900)*S,[8*S,8*S,0,0]);x.fill();x.fillStyle='#a3abba';x.fillRect(sx(l[0]),sy(l[2]),(l[1]-l[0])*S,7*S)}
  // where the last swings took him
  const T=(p,al)=>{x.fillStyle='#ffd98a';p.forEach((v,k)=>{x.globalAlpha=al*(.4+.6*k/p.length);x.beginPath();x.arc(sx(v[0]),sy(v[1]),4.4*S+.6,0,7);x.fill()});x.globalAlpha=1};old.forEach(p=>T(p,.22));T(trail,.75);
  if(P.m==='walk'){x.save();x.translate(sx(P.x),sy(P.y));x.scale(S,S);pokey(0,0);dot(-P.f*2,-76,P.f,0);x.restore()}
  // his hands: a ring under each thumb, and, if he hangs there and nobody comes, where two thumbs would go
  for(const v of I.T.values()){x.strokeStyle=I.both()?'#ffd98a':'#c9ced9';x.lineWidth=4;x.beginPath();x.arc(v.x,v.y,34,0,7);x.stroke()}
  if(P.m==='net'&&!I.both()&&rest>1.6&&tries[n]<2&&!one){x.globalAlpha=.35+.3*Math.sin(t*4);x.strokeStyle='#ffd98a';x.lineWidth=4;for(const a of[54,W-54]){x.beginPath();x.arc(a,H-54,30,0,7);x.stroke()}x.globalAlpha=1}
  if(saidT>0&&said)bubble(said,sx(NETS[n].x-N)-6,Math.max(38,sy(NETS[n].y)-44*S))}
function size(){DPR=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*DPR;c.height=H*DPR;S=Math.min(W/760,H/640)}
new ResizeObserver(size).observe(c);size();
// ---- hands: one thumb drags him about; two thumbs on the glass and he holds on. With "one thumb", a thumb that rests holds for both
const K={};const I={T:new Map(),dx:0,dy:0,still:0,mouse:0,
  any:()=>I.T.size>0||K[' '],both:()=>!!(I.T.size>1||K[' ']||((one||I.mouse)&&I.T.size===1&&P.m!=='walk'&&I.still>.35)),
  read(dt){let a=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0),b=(K.ArrowDown?1:0)-(K.ArrowUp?1:0);const v=[...I.T.values()][0];if(v&&I.T.size===1){const p=v.x-v.ox,q=v.y-v.oy,r=Math.hypot(p,q);if(r>12){a=p/r;b=q/r;if(P.m==='walk'){a=Math.abs(p)>12?Math.sign(p):0}if(r>44){v.ox=v.x-p/r*44;v.oy=v.y-q/r*44}}
      // a thumb that has stopped moving is a thumb at rest
      if(Math.hypot(v.x-v.lx,v.y-v.ly)>3){v.lx=v.x;v.ly=v.y}}I.dx=a;I.dy=b;I.still=v&&!a&&!b?I.still+dt:0}};
c.addEventListener('pointerdown',e=>{I.mouse=e.pointerType==='mouse';I.T.set(e.pointerId,{x:e.offsetX,y:e.offsetY,ox:e.offsetX,oy:e.offsetY,lx:0,ly:0,t:performance.now()});try{c.setPointerCapture(e.pointerId)}catch{}});
c.addEventListener('pointermove',e=>{const v=I.T.get(e.pointerId);if(!v)return;const r=c.getBoundingClientRect();v.x=e.clientX-r.left;v.y=e.clientY-r.top;if(P.m==='walk'&&v.y-v.oy<-30&&!v.up&&Math.abs(v.y-v.oy)>Math.abs(v.x-v.ox)*.8){v.up=1;flick()}if(v.y-v.oy>-8)v.up=0});
const lift=e=>I.T.delete(e.pointerId);c.addEventListener('pointerup',lift);c.addEventListener('pointercancel',lift);c.addEventListener('contextmenu',e=>e.preventDefault());
c.addEventListener('keydown',e=>{if(!/^(Arrow\w+| )$/.test(e.key))return;e.preventDefault();if(!e.repeat){K[e.key]=1;if(e.key==='ArrowUp')flick()}});c.addEventListener('keyup',e=>{K[e.key]=0});c.addEventListener('blur',()=>{for(const k in K)K[k]=0});
function tick(dt){I.read(dt);step(dt);loose(dt)}
function loop(m){let dt=Math.min(.1,(m-last)/1000||0);last=m;while(dt>0){tick(Math.min(1/60,dt));dt-=1/60}draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
