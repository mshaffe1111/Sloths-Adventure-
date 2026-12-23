// lays SCOUT-W7's drawing (films.js, brow.js, hand.js) behind the rule. Decides nothing.
const {G:RG,slabAt,round2,breathOf,placesOf,down,light,lower,step}=R,c=document.getElementById('c');x=c.getContext('2d');
let W,H,DPR=1,easy=false,s=round2(false),last=0,cx=null,dust=[],hd,mem=0,wide=0,smile=0,shake=0,I={dir:0,hop:0,punch:0};
const size=()=>{DPR=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*DPR;c.height=H*DPR};new ResizeObserver(size).observe(c);
const fresh=()=>{hd={x:330,act:'stand',walk:0,el:null,tock:null,reach:null,f:-1};cx=null;dust=[];mem=wide=smile=shake=0};
const puff=(a,b,n=9,w=26)=>{for(let i=0;i<n;i++)dust.push({x:a+(Math.random()-.5)*w*2,y:b,vx:(Math.random()-.5)*170,vy:-60-Math.random()*150,t:.7,r:2.5+Math.random()*4})};
// where the hand gets in for this deed: the hole it goes through, or -1: it stays upstairs
const through=d=>{const i=slabAt(d.x);if(!d.down)return s.whole[i]?-1:i;if(d.k==='hop')return s.whole[i]?-1:i;return light(s,i)};
const rest=a=>{let best=null;for(const q of[14,...[0,1,2,3,4].filter(i=>s.whole[i]).map(mid),426])if(best===null||Math.abs(q-a)<Math.abs(best-a))best=q;return s.whole[slabAt(a)]&&a>RG.x0&&a<410?a:best};
function hand(dt){const n=s.todo[0],left=n?n.t-s.t:9;mem-=dt;wide=Math.max(0,wide-dt*.7);shake=Math.max(0,shake-dt*14);
  for(const e of s.ev){if(e==='hop'||e==='punch'){mem=.6;wide=1}if(e==='ring')smile+=.3,shake=6,puff(hd.to??hd.x,LOW-58,14);if(e==='bits')shake=5,puff(hd.to??hd.x,LOW-20,18);if(e==='slab'){const q=s.fall.at(-1);shake=6;puff(mid(q.i),20);hd.el={i:q.i,t:s.t,pat:0}}if(e==='tock')hd.tock={x:hd.goal,t:s.t}}
  if(hd.tock&&s.t-hd.tock.t>.9)hd.tock=null;if(hd.reach&&s.t-hd.reach.t>.45)hd.reach=null;if(hd.el&&(s.t-hd.el.t>4||left<.6||(s.whole[hd.el.i])))hd.el=null;
  if(n&&left<.45){const h=through(n),k=1-Math.max(0,left)/.45;hd.goal=n.x;hd.el=null;hd.tock=null;if(h>=0){hd.act='reach';hd.hole=h;hd.to=n.x;hd.k=k;hd.reach={t:n.t};return}hd.act=n.k==='hop'?'hop':n.down?'tock0':'hop';hd.x+=(n.x-hd.x)*Math.min(1,k*.5);hd.k=n.k==='hop'?k:0;return}
  if(hd.el){const q=hd.el,p=down(s)&&Math.abs(s.x-mid(q.i))<56&&s.t-q.t>.9;if(p&&!q.pat)q.pat=s.t;hd.x=mid(q.i);hd.act=q.pat&&s.t-q.pat>.8&&s.t-q.pat<2?'pat':'elbow';hd.k=q.pat?(s.t-q.pat<.8?s.t-q.pat:(s.t-q.pat-.8)/1.2):s.t-q.t;hd.found=!!q.pat&&s.t-q.pat<.8;if(q.pat)wide=Math.max(wide,.8);if(q.pat&&s.t-q.pat>=2)hd.el=null;else wide=Math.max(wide,.75);return}
  if(hd.reach){hd.act='reach';hd.k=1-(s.t-hd.reach.t)/.45;return}if(hd.tock){hd.act='tock';hd.x=hd.tock.x;hd.k=(s.t-hd.tock.t)/.9;return}
  hd.act='stand';hd.up=0;let to=s.log[0].x;if(!down(s)&&Math.abs(to-s.x)<74)to=s.x+(hd.x<s.x?-74:74);to=rest(Math.max(14,Math.min(426,to)));const d=to-hd.x,v=Math.max(-430*dt,Math.min(430*dt,d));hd.x+=v;if(Math.abs(d)>2)hd.walk+=dt*11,hd.f=Math.sign(d);else hd.f=Math.sign(s.x-hd.x)||1}
function draw(){x.setTransform(DPR,0,0,DPR,0,0);T0=s.t;x.fillStyle='#0f1218';x.fillRect(0,0,W,H);x.save();const land=W>H,top=-420,z=land?H/(LOW+50+190):Math.min(W/HW,H/(LOW+60-top)),want=s.in?220:Math.min(220,W/z/2-64);cx=cx===null?want:cx+(want-cx)*.06;
  x.translate(W/2-cx*z+(shake?Math.sin(s.t*90)*shake*.5:0),land?190*z:(H-(LOW+60-top)*z)*.4-top*z);x.scale(z,z);for(let i=-9;i<15;i++)rr(i*110-30,-1200,34,1200,4,'#171b24');
  const gone=s.whole.map(q=>!q),lk=hd.act==='stand'||hd.act==='hop'?hd.x:hd.act==='reach'?hd.to:hd.x;drawBack({look:cl((lk-220)/170,-1,1),wide,smile:cl(smile)});drawHall(gone);if(land){x.fillStyle='#1a1f28';x.fillRect(-900,0,840,900);x.fillRect(500,0,900,900)}
  if(!s.in||cx<215){x.fillStyle='#7d8696';x.strokeStyle=GD;x.lineWidth=2.4;x.beginPath();x.moveTo(2,0);x.lineTo(8,-40);x.lineTo(20,-36);x.lineTo(30,0);x.fill();x.stroke()}
  const pend=s.todo.filter(d=>d.k==='punch'&&d.down).map(d=>slabAt(d.x));for(const i of placesOf(s))drawPlace(i,s.broken[i]?'done':light(s,i)<0?'dark':pend.includes(i)&&!s.lying[i]?'cracked':'lit');
  for(let i=0;i<5;i++){if(s.lying[i]){if(placesOf(s).includes(i)&&!s.broken[i]){x.save();x.translate(mid(i),LOW-40);x.rotate(-.5);x.translate(-mid(i),-17);x.scale(1,1);drawSlab(i,{y:0,crack:pend.includes(i)?1:0});x.restore()}drawSlab(i,{y:LOW-TH})}
    const f=s.fall.find(q=>q.i===i);if(f)drawSlab(i,{y:(LOW-TH)*Math.pow(1-f.t/RG.fall,2)});if(s.whole[i]){const d=s.todo.find(d=>d.k==='hop'&&slabAt(d.x)===i),q=d?1-(d.t-s.t)/breathOf(s):0;drawSlab(i,{crack:d?.25+.75*q:0,shake:d&&d.t-s.t<.3?2:0})}}
  for(const d of s.todo)drawPrint(d.x,d.down?-lower(s,d.x):0,(d.t-s.t)/breathOf(s));
  const P=()=>{x.save();if(s.tum>0){x.translate(s.x,-s.y-40);x.rotate((RG.tum-s.tum)*9*s.kick);x.translate(-s.x,s.y+40)}if(s.safe>0&&s.tum<=0&&Math.floor(s.t*12)%2)x.globalAlpha=.45;pokey({x:s.x,y:-s.y,f:s.f,go:s.go&&!s.air,air:s.air},{knock:s.punch>0});x.restore()};
  const h=hd,o={x:h.x,act:h.act,k:h.k,f:h.f,finger:mem>0,walk:h.walk};if(h.act==='tock0'){o.act='tock';o.k=0}if(h.act==='reach'){o.x=mid(h.hole);o.to=h.to}if(h.act==='elbow'&&h.found){o.found=1;o.foundY=-s.y-88}if(h.act==='pat'){o.to=cl(s.x,mid(slabAt(h.x))-60,mid(slabAt(h.x))+60);o.toY=-s.y-88}
  if(down(s)){drawHand(o);P()}else if(h.act==='elbow'||h.act==='reach'||h.act==='pat'){drawHand(o);P()}else{drawHand(o);P()}if(['elbow','reach','pat'].includes(h.act))drawLip(slabAt(o.x));
  for(const d of dust)el(d.x,d.y,d.r,d.r,`rgba(180,186,198,${Math.min(1,d.t*1.8)})`);x.restore();
  if(s.hole)for(let i=0;i<RG.hearts;i++){x.globalAlpha=i<s.hearts?1:.25;x.fillStyle='#d9534f';x.beginPath();x.arc(18+i*22,20,7.5,0,7);x.fill()}x.globalAlpha=1}
function tick(dt){step(s,dt,s.won?0:I.dir,I.hop,I.punch);if(s.ev.includes('again'))fresh();I.hop=I.punch=0;hand(dt);for(const d of dust){d.t-=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=520*dt}dust=dust.filter(d=>d.t>0);document.getElementById('w').hidden=!(s.won>1.6)}
function again(){s=round2(easy);fresh()}
let q=null;c.addEventListener('pointerdown',e=>{q={x:e.clientX,y:e.clientY,t:performance.now(),m:0,h:0,last:0};c.setPointerCapture(e.pointerId)});
c.addEventListener('pointermove',e=>{if(!q)return;const a=e.clientX-q.x,b=e.clientY-q.y;if(b<-32&&!q.h&&-b>Math.abs(a)*.8){q.h=q.m=1;I.hop=1;q.y=e.clientY}else if(b>q.last)q.y=Math.max(q.y,e.clientY);if(b>-8)q.h=0;if(Math.abs(a)>14){q.m=1;I.dir=Math.sign(a);if(Math.abs(a)>46)q.x=e.clientX-46*I.dir}q.last=b});
c.addEventListener('pointerup',()=>{if(q&&!q.m&&performance.now()-q.t<350)I.punch=1;q=null;I.dir=0});c.addEventListener('pointercancel',()=>{q=null;I.dir=0});
const K={},go=()=>{I.dir=(K.ArrowRight||0)-(K.ArrowLeft||0)};c.addEventListener('keydown',e=>{const k=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp',' '].includes(k))return;e.preventDefault();if(e.repeat)return;K[k]=1;if(k==='ArrowUp')I.hop=1;if(k===' ')I.punch=1;go()});c.addEventListener('keyup',e=>{K[e.key]=0;go()});c.addEventListener('blur',()=>{for(const k in K)K[k]=0;I.dir=0});
function loop(m){let dt=Math.min(.1,(m-last)/1000||0);last=m;while(dt>0){tick(Math.min(1/60,dt));dt-=1/60}draw();requestAnimationFrame(loop)}
document.getElementById('b').onclick=()=>{again();c.focus({preventScroll:true})};document.getElementById('e').onclick=e=>{easy=!easy;e.target.textContent='Easy: '+(easy?'on':'off');again();c.focus({preventScroll:true})};fresh();size();requestAnimationFrame(loop);
