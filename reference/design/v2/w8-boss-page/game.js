// 8-10, the Monarch, round 1 as a small picture (SCOUT-W7, 12-23). Gray shapes, no engine. One long bough, floor at y 0, another over it at y TOP.
const c=document.getElementById('c'),x=c.getContext('2d'),LEN=1500,TOP=210,RUN=285,COME=200,FAR=900,FEATHER=[650,480,330],HALF=.6,ASLEEP=2;
const PAGES=['First light gone. He walked off the end of a branch. Asleep.','He is picking up lights. He says thank you to each one.','Two of them were counting. He listened to neither.'];
let B=2,W,H,S,t=0,last=0,down=0,dir=0,off,P,M,pages,hearts,spared,said='',saidT=0,who=0,fall=[],won=0,black=0,first=1;
function come(side){M={x:P.x+side*FAR,side,mode:'fly',w:0,flap:0}}
function reset(){P={x:LEN/2,y:0,f:1,walk:0,up:0,climb:0};off=ASLEEP;pages=0;hearts=5;spared=0;fall=[];won=0;said='';come(1)}
reset();
const say=(s,w,n)=>{said=s;who=w;saidT=n},near=()=>Math.abs(M.x-P.x),feathers=()=>M.mode==='fly'||M.mode==='stop'?FEATHER.filter(d=>near()<d).length:0;
const half=()=>off>=HALF,asleep=()=>off>=ASLEEP;
function up(){if(P.climb||P.up||!down||P.taken||won)return;P.climb=.6;P.go=(M.mode==='hang'||M.mode==='wake')&&near()<78}
function step(dt){t+=dt;saidT-=dt;if(won){won-=dt;if(won<=0)reset();return}
  const held=down||P.up||P.taken;if(down&&!P.up&&!P.taken)off=0;else if(!P.up&&!P.taken&&!P.climb)off+=dt;
  black+=((asleep()?1:0)-black)*Math.min(1,dt*(down?14:5));
  for(const f of fall){f.y-=46*dt;f.x+=Math.sin(t*3+f.p)*30*dt}fall=fall.filter(f=>f.y>-40);
  if(P.taken){P.taken-=dt;const k=1-Math.max(0,P.taken)/1.5;P.x=P.tx+(LEN/2-P.tx)*k;P.y=Math.sin(Math.PI*k)*130;M.x=P.x;if(P.taken<=0){P.taken=0;P.y=0;off=0;come(-M.side);if(hearts<=0){reset();say('Again.',0,1.4)}}return}
  if(P.up){P.up-=dt;if(P.up<=0){P.up=0;P.y=0;off=0;fall.push({x:M.x+20,y:TOP-60,p:1});pages++;if(pages>=3){won=6;say('',0,0);P.x=M.x+P.side*66;return}come(pages===1?-1:1)}return}
  if(P.climb){P.climb-=dt;P.y=Math.sin(Math.PI*(1-Math.max(0,P.climb)/.6))*(P.go?0:70);
    if(P.climb<=0){P.climb=0;P.y=0;if(P.go&&(M.mode==='hang'||M.mode==='wake')){P.up=4.2;P.side=P.x<M.x?-1:1;P.x=M.x+P.side*66;M.mode='read';say(PAGES[pages],1,4);return}}}
  else if(dir&&down){P.f=dir;P.x=Math.max(20,Math.min(LEN-20,P.x+dir*RUN*dt));P.walk+=dt*11}
  M.flap+=dt*7;const d=Math.sign(P.x-M.x)||1;
  if(M.mode==='fly'){if(half()){let k=Math.round(M.x/160)*160;if(Math.abs(k-P.x)<90)k=P.x-d*90;M.to=Math.max(40,Math.min(LEN-40,k));M.mode='settle'}
    else{M.x+=d*COME*dt;if(near()<40){if(!spared&&first){spared=1;M.mode='stop';M.w=1.6;say('...',1,1.4)}else{hearts-=B===2?1:0;P.taken=1.5;P.tx=P.x;say('Up we go.',1,1.4)}}}}
  else if(M.mode==='stop'){M.w-=dt;if(M.w<=0)come(M.side)}
  else if(M.mode==='settle'){M.x+=(M.to-M.x)*Math.min(1,dt*7);if(Math.abs(M.to-M.x)<4){M.x=M.to;M.mode='hang'}if(!half()){M.mode='wake';M.w=B}}
  else if(M.mode==='hang'){if(!half()){M.mode='wake';M.w=B}}
  else if(M.mode==='wake'){M.w-=dt;if(M.w<=0){M.mode='leave';M.w=.9}}   // one breath, once: shutting his eyes again does not give it back, or he could creep up to her blinking. too far: nothing lost, she is off, and comes again from the other side
  else if(M.mode==='leave'){M.w-=dt;if(M.w<=0)come(-M.side)}
  if(first&&pages===0&&M.mode==='fly'&&feathers()===2&&saidT<=0&&!half()&&!M.told){M.told=1;say('Now. Eyes.',2,1.6)}}
// ---- drawing: V is the middle of the view, k its size
let V=0,K=1,Y0=0;const sx=a=>W/2+(a-V)*S*K,sy=a=>Y0-a*S*K,q=()=>S*K;
const el=(a,b,r,s,f,o)=>{x.fillStyle=f;x.beginPath();x.ellipse(sx(a),sy(b),r*q(),s*q(),0,0,7);x.fill();if(o){x.strokeStyle=o;x.lineWidth=1.6*q();x.stroke()}};
const rr=(a,b,w,h,r,f,o)=>{x.fillStyle=f;x.beginPath();x.roundRect(sx(a),sy(b+h),w*q(),h*q(),r*q());x.fill();if(o){x.strokeStyle=o;x.lineWidth=1.6*q();x.stroke()}};
const line=(p,w,f)=>{x.strokeStyle=f;x.lineWidth=w*q();x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((v,i)=>i?x.lineTo(sx(v[0]),sy(v[1])):x.moveTo(sx(v[0]),sy(v[1])));x.stroke()};
const poly=(p,f,o)=>{x.fillStyle=f;x.beginPath();p.forEach((v,i)=>i?x.lineTo(sx(v[0]),sy(v[1])):x.moveTo(sx(v[0]),sy(v[1])));x.closePath();x.fill();if(o){x.strokeStyle=o;x.lineWidth=1.6*q();x.stroke()}};
const flip=(a,b,f)=>{x.save();x.translate(sx(a),sy(b));x.rotate(Math.PI);x.translate(-sx(a),-sy(b));f();x.restore()};
function dot(a,b,n,f,awake=1){el(a,b+9,11,10,'#5f9a5a','#26371f');el(a-f*6,b+20,8,7.5,'#79b46f','#26371f');poly([[a-f*13,b+21],[a-f*23,b+18],[a-f*13,b+16]],'#f0b04a');
  if(awake)el(a-f*8,b+21,2,2.4,'#16210f');else line([[a-f*11,b+20],[a-f*6,b+20]],1.8,'#16210f');
  for(let i=0;i<3;i++){const u=n>i?1:.12,p=a-f*(5-i*4);line([[p,b+26],[p+f*(i*3-1)*(1.4-u*.6),b+26+(3+25*u)]],n>i?5:3.4,n>i?'#ffd98a':'#5f9a5a')}}
function pokey(a,b,f,o={}){const w=o.air?6:Math.sin(o.walk||0)*7;line([[a-7,b+18],[a-8+w,b+3]],10,'#8a5a34');line([[a+7,b+18],[a+8-w,b+3]],10,'#8a5a34');el(a,b+33,18,23,'#b3763f');el(a+f*3,b+31,11,15,'#ecd2a4');line([[a-f*2,b+44],[a+f*15,b+26+w*.5]],10,'#8a5a34');
  el(a,b+66,20,18,'#b3763f');el(a+f*3,b+64,14,12,'#f3e2bf');const e=o.eyes??1;for(const s of[-6,6]){el(a+f*3+s,b+65,5.5,4,'#6d4526');if(e>.7)el(a+f*4+s,b+65,2.2,2.6,'#120b06');else line([[a+f*4+s-3,b+64.5],[a+f*4+s+3,b+64.5]],1.8,'#120b06')}el(a+f*4,b+59,3,2.2,'#120b06')}
function monarch(a,b,o={}){const sp=o.open||0,f=o.f||1;// upside down: drawn upright from her feet at b, then flipped by whoever calls
  const wing=s=>{const r=22+sp*78,h=70+sp*18*Math.sin(o.flap||0);sp?poly([[a,b+24],[a+s*22,b+6],[a+s*34,b+26],[a+s*58,b+10],[a+s*70,b+34],[a+s*96,b+30],[a+s*r,b+h+sp*22],[a+s*56,b+h+sp*8],[a+s*14,b+88]],'#4a4a60','#23232f'):poly([[a,b+22],[a+s*12,b+16],[a+s*r,b+34],[a+s*(r-4),b+h],[a+s*14,b+88]],'#4a4a60','#23232f')};wing(-1);wing(1);
  el(a,b+50,sp?20:23,36,'#5e5e78','#23232f');line([[a-7,b+16],[a-7,b+1]],5,'#3a3a4c');line([[a+7,b+16],[a+7,b+1]],5,'#3a3a4c');
  for(const s of[-1,1])poly([[a+s*6,b+108],[a+s*20,b+134],[a+s*22,b+100]],'#5e5e78','#23232f');el(a,b+97,22,19,'#6d6d88','#23232f');el(a,b+91,11,8,'#8c8ca6');
  for(const s of[-8,8]){el(a+s,b+101,7,7,'#f7f0d8','#e9c46a');if(o.shut)line([[a+s-4,b+101],[a+s+4,b+101]],2,'#23232f');else el(a+s+f*1.5,b+100+(o.read?2:0),2.8,3.2,'#23232f')}line([[a-2,b+102],[a+2,b+102]],2,'#e9c46a');
  if(!sp){for(const s of[-1,1])line([[a+s*21,b+26],[a+s*24,b+62],[a+s*10,b+80]],9,'#4a4a60');rr(a-17,b+60,34,24,3,'#fffdf2','#8a8468');for(let i=0;i<3;i++)line([[a-11,b+66+i*6],[a+(i?11:4),b+66+i*6]],1.4,'#8a8468')}}
const note=(a,b,s,al)=>{x.globalAlpha=al;x.fillStyle='#d9d2ff';x.font=`${20*s}px system-ui`;x.textAlign='center';x.fillText('\u266a',a,b);x.globalAlpha=1};
function bubble(s,a,b,tail){x.font=`700 ${Math.max(15,15*S)}px system-ui,sans-serif`;x.textAlign='center';const mw=Math.min(W-40,300*S),words=s.split(' '),l=[''];for(const w of words){if(x.measureText(l.at(-1)+' '+w).width>mw)l.push('');l[l.length-1]=(l.at(-1)+' '+w).trim()}
  const lh=Math.max(20,20*S),w=Math.max(...l.map(v=>x.measureText(v).width))+28,h=l.length*lh+14,p=Math.max(w/2+8,Math.min(W-w/2-8,a));x.fillStyle='#fffdf2';x.beginPath();x.roundRect(p-w/2,b-h,w,h,13);x.fill();const m=Math.max(p-w/2+22,Math.min(p+w/2-22,a));x.beginPath();if(tail>0){x.moveTo(m-9,b-1);x.lineTo(m+9,b-1);x.lineTo(a,b+13)}else{x.moveTo(m-9,b-h+1);x.lineTo(m+9,b-h+1);x.lineTo(a,b-h-14)}x.fill();x.fillStyle='#22252c';l.forEach((v,i)=>x.fillText(v,p,b-h+lh*(i+.82)+4))}
function bough(b,th){line([[-200,b-th/2],[LEN+200,b-th/2]],th,'#5b4f5c');line([[-200,b-3],[LEN+200,b-3]],5,'#8a7886');for(let i=-1;i<LEN/160+1;i++)line([[i*160,b-th+2],[i*160+(i%2?14:-12),b-th-16]],8,'#5b4f5c')}
function awake(){K=1;V=Math.max(W/2/S-60,Math.min(LEN+60-W/2/S,P.x));if(LEN*S<W)V=LEN/2;Y0=H*.5+128*S;x.fillStyle='#2c3046';x.fillRect(0,0,W,H);
  for(let i=-2;i<14;i++){const a=i*130+V*.4;rr(a,-400,34,1300,4,'#363b54')}bough(0,24);bough(TOP+24,24);
  for(let i=0;i<30;i++){const a=i*52+10,b=30+((i*67)%150),gone=Math.abs(a-M.x)<130&&(M.mode==='fly'||M.mode==='stop'),g=gone?0:.35+.3*Math.sin(t*2+i);if(g>0){x.globalAlpha=g;el(a,b,3.4,3.4,'#ffe9a0');x.globalAlpha=1}}
  const near1=Math.abs(M.x-P.x),show=M.mode==='read'||P.taken>0||M.mode==='stop',ex=off<.2?1:off<HALF?.8:.3;
  if(M.mode==='hang'||M.mode==='settle'||M.mode==='wake')if(near1<175)flip(M.x,TOP,()=>monarch(M.x,TOP,{read:M.mode!=='wake',f:1}));
  if(show&&M.mode==='read'){flip(M.x,TOP,()=>monarch(M.x,TOP,{read:1,f:P.side}));flip(P.x,TOP,()=>pokey(P.x,TOP,P.side));dot(P.x,TOP-108,0,P.side)}
  else{if(P.taken>0){x.save();monarch(P.x,P.y+86,{open:1,flap:t*9});x.restore()}pokey(P.x,P.y,P.f,{walk:P.walk,air:P.y>2,eyes:ex});dot(P.x-P.f*2,P.y+82,feathers(),P.f)}
  if(M.mode==='stop'){const u=Math.min(1,(1.6-M.w)*4,M.w*4);monarch(M.x+M.side*(46+(1-u)*160),30+Math.sin(t*4)*4,{open:1,flap:t*9,f:-M.side})}
  if(M.mode==='leave'&&near1<420){const u=1-M.w/.9;monarch(M.x+M.side*u*160,TOP-90+u*190,{open:1,flap:t*9,f:M.side})}
  for(const f of fall)poly([[f.x-14,f.y],[f.x+12,f.y+5],[f.x+15,f.y+24],[f.x-11,f.y+20]],'#fffdf2','#8a8468');
  // his own small light; outside it, the dark
  const g=x.createRadialGradient(sx(P.x),sy(P.y+60),70*S,sx(P.x),sy(P.y+60),(show?360:280)*S);g.addColorStop(0,'rgba(10,11,20,0)');g.addColorStop(.75,'rgba(10,11,20,.72)');g.addColorStop(1,'rgba(10,11,20,.86)');x.fillStyle=g;x.fillRect(0,0,W,H);
  if(M.mode!=='read'&&!P.taken){const sd=Math.sign(M.x-P.x),far=Math.max(0,1-near1/1000);for(let i=0;i<3;i++){const u=(t*.5+i/3)%1;note(sx(P.x+sd*(210-u*70)),sy(150+Math.sin(u*7+i)*14+u*20),S*(.8+far*.5),(1-u)*(.25+far*.6))}}
  // Dot talks, faster and faster, and at the third feather she stops
  const n=feathers();if(M.mode==='fly'&&n<3&&!half()&&saidT<=0&&!P.taken){const w=54+n*12,a=sx(P.x-P.f*4)-0,b=sy(P.y+150);x.fillStyle='#fffdf2';x.beginPath();x.roundRect(a-w/2,b-30,w,26,12);x.fill();x.beginPath();x.moveTo(a-6,b-6);x.lineTo(a+6,b-6);x.lineTo(a,b+5);x.fill();x.strokeStyle='#22252c';x.lineWidth=2;x.beginPath();for(let i=0;i<=w-20;i++){const v=b-17+Math.sin(i*.55-t*(5+n*9))*(3+n);i?x.lineTo(a-w/2+10+i,v):x.moveTo(a-w/2+10,v)}x.stroke()}
  if(saidT>0&&said){if(who===1&&M.mode==='read')bubble(said,sx(M.x),sy(-14)+40*S,-1);else if(who===1&&P.taken>0)bubble(said,sx(P.x),sy(P.y+238),1);else if(who===1)bubble(said,sx(M.x+M.side*46),sy(182),1);else bubble(said,sx(P.x),sy(P.y+150),1)}}
function dream(){K=Math.min(1,W/S/1560);V=LEN/2;Y0=H*.62;x.fillStyle='#05060c';x.fillRect(0,0,W,H);const g=(a,b,r,al,f='#ffe9a0')=>{x.globalAlpha=al;x.fillStyle=f;x.beginPath();x.arc(a,b,r,0,7);x.fill();x.globalAlpha=1};
  for(let i=0;i<=30;i++)for(const b of[0,TOP]){g(sx(i*50),sy(b),1.6*S+.4,.45+.25*Math.sin(t*1.5+i))}
  for(let i=0;i<9;i++)g(sx((i+.5)*160+0-80),sy(TOP-10),2.6*S,.35,'#8fd0ff');
  const s=t%2/2;g(sx(P.x),sy(24),(9+s*14)*S*.7,.25*(1-s));K*=2.1;V=P.x-(P.x-LEN/2)/2.1;pokey(P.x,0,P.f,{eyes:0});dot(P.x-P.f*2,82,0,P.f);V=M.x-(M.x-LEN/2)/2.1;const yy=Y0;Y0=yy+(TOP*S*K-TOP*S*K/2.1);flip(M.x,TOP,()=>monarch(M.x,TOP,{read:1}));for(let i=0;i<3;i++){const u=(t*.4+i/3)%1;note(sx(M.x+44+u*34),sy(TOP-60+u*50),S*.8,1-u)}Y0=yy}
function draw(){x.setTransform(DPR,0,0,DPR,0,0);if(black>.5)dream();else awake();
  // the lids: half way at 0.6 s, shut at 2.0, and open again in a fifth of a second
  const l=asleep()||black>.02?1-Math.abs(black-.5)*2:Math.min(1,off<HALF?off/HALF*.5:.5+(off-HALF)/(ASLEEP-HALF)*.5),k=asleep()?Math.max(0,1-black)*1:black>.02?1-Math.abs(2*black-1):l;
  if(k>0&&!P.up){x.fillStyle='#05060c';const h=H*.5*k;x.beginPath();x.moveTo(0,0);x.lineTo(W,0);x.lineTo(W,h*.7);x.quadraticCurveTo(W/2,h*1.32,0,h*.7);x.fill();x.beginPath();x.moveTo(0,H);x.lineTo(W,H);x.lineTo(W,H-h*.7);x.quadraticCurveTo(W/2,H-h*1.32,0,H-h*.7);x.fill()}
  for(let i=0;i<3;i++){const a=W-22-i*24;x.globalAlpha=pages>2-i?1:.28;x.fillStyle='#fffdf2';x.beginPath();x.roundRect(a-8,11,16,21,2);x.fill();x.globalAlpha=1;if(pages>2-i){x.strokeStyle='#8a8468';x.lineWidth=1.2;for(let j=0;j<3;j++){x.beginPath();x.moveTo(a-5,16+j*5);x.lineTo(a+5,16+j*5);x.stroke()}}}
  for(let i=0;i<5;i++){x.globalAlpha=i<hearts?1:.25;x.fillStyle='#d9534f';x.beginPath();x.arc(18+i*22,21,7.5,0,7);x.fill()}x.globalAlpha=1;
  if(won>0)bubble('Three pages. I have six more. You were asleep for most of them.',sx(M.x),sy(-14)+40*S,-1)}
let DPR=1;function size(){DPR=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*DPR;c.height=H*DPR;S=Math.min(W/440,H/440)}
new ResizeObserver(size).observe(c);size();
// ---- hands: a thumb on the glass is eyes open; drag along to walk, flick up to climb; nothing on the glass, and his eyes begin to go
const T=new Map();const read=()=>{down=T.size>0||Object.values(KEY).some(Boolean)?1:0;dir=(KEY.ArrowRight?1:0)-(KEY.ArrowLeft?1:0);for(const v of T.values())if(v.d)dir=v.d};const KEY={};
c.addEventListener('pointerdown',e=>{first&&=pages<1;T.set(e.pointerId,{x:e.clientX,y:e.clientY,d:0,h:0});c.setPointerCapture(e.pointerId);read()});
c.addEventListener('pointermove',e=>{const v=T.get(e.pointerId);if(!v)return;const a=e.clientX-v.x,b=e.clientY-v.y;if(b<-32&&!v.h&&-b>Math.abs(a)*.8){v.h=1;up()}if(b>-10)v.h=0;if(b>0)v.y=e.clientY;if(Math.abs(a)>14){v.d=Math.sign(a);if(Math.abs(a)>46)v.x=e.clientX-46*v.d}read()});
const lift=e=>{T.delete(e.pointerId);read()};c.addEventListener('pointerup',lift);c.addEventListener('pointercancel',lift);
c.addEventListener('keydown',e=>{if(!/^Arrow(Left|Right|Up)$/.test(e.key))return;e.preventDefault();if(!e.repeat){KEY[e.key]=1;read();if(e.key==='ArrowUp')up()}});c.addEventListener('keyup',e=>{KEY[e.key]=0;read()});c.addEventListener('blur',()=>{for(const k in KEY)KEY[k]=0;read()});
function loop(n){let dt=Math.min(.1,(n-last)/1000||0);last=n;while(dt>0){step(Math.min(1/60,dt));dt-=1/60}draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
