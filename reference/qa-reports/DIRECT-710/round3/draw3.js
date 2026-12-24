// lays SCOUT-W7's drawing (films.js, brow.js, hand.js, hand3.js) behind the rule. Decides nothing.
const v={};ROOM3.steps=Q.step.filter(q=>q[2]<200); // the stairs turned round: they rise toward the middle
const fresh=()=>Object.assign(v,{ear:1,wide:0,smile:.2,shake:0,dust:[],was:0,said:0,line:-99,lost:-99,walk:0,sc:0,road:null});
const puff=(a,b,n=9,w=20)=>{for(let i=0;i<n;i++)v.dust.push({x:a+(Math.random()-.5)*w*2,y:b,vx:(Math.random()-.5)*170,vy:-50-Math.random()*130,t:.8,r:2.5+Math.random()*4})};
const TXT='I have had that itch for a thousand years.',SAYS=4.6,ENDS=SAYS+6; // the words are SCOUT-W7's draft; spoken without a single dot in between
const itches=s=>s.won?s.won>.6&&s.won<3.6:s.t-s.his<Q.scratch;
function tick(s,dt){v.wide=Math.max(0,v.wide-dt*.7);v.shake=Math.max(0,v.shake-dt*14);const say=s.mode==='say';
  for(const e of s.ev){if(e==='knock'){v.wide=1;const p=Q.place[s.knocks.at(-1).q];puff(p[0],-p[1],6,10)}if(e==='speaks')v.wide=1;if(e==='knocks'){v.shake=6;const p=Q.place[s.lit.findLastIndex((q,i)=>q&&s.say===null?false:q)]??[220,60];const h=s.hand;puff(h.x,-h.y-50,10,16)}
    if(e==='walked'&&!v.said){v.said=1;v.line=s.t}if(e==='walked'||e==='moved')v.lost=s.t;if(e==='sentence'){v.shake=9;v.smile=Math.min(1,v.smile+.3)}if(e==='hisScratch')v.sc=s.t}
  v.ear+=((say||itches(s)||s.won?0:1)-v.ear)*Math.min(1,dt*7);v.walk+=dt*16;
  if(s.won>1&&s.won<3.6&&Math.random()<dt*34)v.dust.push({x:255+Math.random()*70,y:-60-Math.random()*30,vx:(Math.random()-.5)*60,vy:20+Math.random()*40,t:1.4,r:3+Math.random()*7}); // the dust of a thousand years
  for(const d of v.dust){d.t-=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=420*dt;if(d.y>-3){d.y=-3;d.vy=0;d.vx*=.8}}v.dust=v.dust.filter(d=>d.t>0)}
let Z=1;const words=(t,a,b,f,sz)=>{sz=Math.max(sz,17/Z);x.font=`700 ${sz}px system-ui,sans-serif`;x.textAlign='center';x.lineJoin='round';x.strokeStyle='#0f1218';x.lineWidth=7;upright(a,()=>{x.strokeText(t,a,b);x.fillStyle=f;x.fillText(t,a,b)});x.textAlign='left'};
// HIS EYES TELL IT (the lead): while Pokey stands for his breath they run along the road, as the hand will. Is Pokey on it, they stop at him and go wide, and he blinks at him; else they come to its end, content
function eyes(s){if(s.mode!=='ear'||s.still<.25||!s.knocks.length)return null;const e=s.knocks.at(-1).i+1,P=s.path.slice(0,e),n=P.length;let k=P.findIndex((q,i)=>i>=(n>1?1:0)&&Math.abs(q[0]-s.x)<Q.walk[0]&&Math.abs(q[1]-s.y)<Q.walk[1]);const hit=s.knocks.find(q=>Math.abs(q.x-s.x)<Q.hit[0]&&Math.abs(q.y-s.y)<Q.hit[1]);if(hit&&(k<0||hit.i<k))k=hit.i;const u=cl((s.still-.25)/1.1)*(n-1),on=k>=0&&u>=k;return{x:P[Math.round(on?k:u)][0],on,since:on?s.still:0}}
function draw(s,W,H){T0=s.t;const land=W>H,z=Math.min(W/HW,H/(560+(land?64:110))),oy=land?H-64*z:Math.min(H-110*z,(H-670*z)*.45+560*z);Z=z;x.fillStyle='#0f1218';x.fillRect(0,0,W,H);x.save();x.translate(W/2-220*z+(v.shake?Math.sin(s.t*90)*v.shake*.5:0),oy);x.scale(z,z);for(let i=-9;i<15;i++)rr(i*110-30,-1400,34,1400,4,'#171b24');
  const say=s.mode==='say',it=itches(s),h=s.hand,ey=eyes(s),lk=say?h.x:s.bad&&s.t-v.lost<1.3?s.bad.x:ey?ey.x:s.x;v.on=ey&&ey.on?(v.on??0)+1/60:0;drawBack({look:cl((lk-220)/(ey||say?120:170),-1,1),wide:it?0:ey&&ey.on?1:v.wide,smile:it||s.won?1:v.smile,lids:it||s.won>0&&s.won<SAYS?1:v.on>.12&&v.on%.5<.13?1:0,up:ROOM3.up,rings:s.won>.05?0:1,crack:s.set});
  if(!say&&!it&&v.ear>.03)drawEar(v.ear);if(it)drawScratch(s.won?s.won-.6:s.t-s.his);drawRoom3();
  // ring three goes all round the hall; at the end it falls
  const set=Q.sets[Math.min(s.set,2)],n=q=>s.knocks.findIndex(k=>k.q===q)+1;Q.place.forEach(([a,b],i)=>{if(s.won>.35)return;drawSpot(a,-b,s.lit[i]?'done':!set.includes(i)?'dark':n(i)?'laid':'lit',n(i),s.mode==='ear'&&!s.go?spotBeat(s.still,n(i)):0)});
  if(s.won>.05)drawRingFalls(s.won-.05);
  if(s.knocks.length&&!s.won){const e=s.knocks.at(-1).i+1,P=s.path.map(q=>[q[0],-q[1]]);if(P.length>e)drawRoad(P.slice(e-1),{pale:1});let run;if(say){const w=where(s.say);run=w[0]/s.say.all}drawRoad(P.slice(0,e),{run,hit:s.bad?[s.bad.x,-s.bad.y]:undefined})}
  if(say){const o={x:h.x,y:-h.y,act:h.act==='punch'?'fist':'stand',k:h.k,f:h.f,walk:v.walk};drawHand(o)}
  // one breath of standing still, over his head
  const sc=s.t-s.scratchT<1.5&&s.still>0&&!s.go;x.save();if(s.tum>0){x.translate(s.x,-s.y-40);x.rotate((Q.tum-s.tum)*9*(s.kick<0?-1:1));x.translate(-s.x,s.y+40)}if(s.safe>0&&s.tum<=0&&Math.floor(s.t*12)%2)x.globalAlpha=.45;const p={x:s.x,y:-s.y,f:s.f||1,go:s.go&&!s.air,air:s.air};if(sc)pokeyScratch(p,s.t-s.scratchT);else pokey(p,{knock:s.punch>0});x.restore();
  if(s.mode==='ear'&&s.knocks.length&&s.still>.15){const a=s.x,b=-s.y-108;x.lineWidth=5;x.strokeStyle='rgba(255,217,138,.3)';x.beginPath();x.arc(a,b,12,0,7);x.stroke();x.strokeStyle=GOLD;x.beginPath();x.arc(a,b,12,-1.57,-1.57+6.283*cl(s.still/Q.breath));x.stroke()}
  for(const d of v.dust)el(d.x,d.y,d.r,d.r,`rgba(180,186,198,${Math.min(1,d.t*1.6)})`);
  const top=land?-1:Math.max(-540-24,-(oy/z)+64);if(s.t-v.lost<1.6&&!s.won)words('Where... was I...',220,land?46:top,'#fff1b8',30);if(s.t-v.line<3&&!s.won)words('I was standing on his road.',land?cl(s.x,150,290):cl(s.x,160,280),-s.y-128,'#fff',22);
  if(s.won>SAYS)al(ez(u(s.won,SAYS,SAYS+.4)),()=>{if(land)words(TXT,220,46,'#fff1b8',32);else{words('I have had that itch',220,top-6,'#fff1b8',34);words('for a thousand years.',220,top+34,'#fff1b8',34)}});x.restore()}
