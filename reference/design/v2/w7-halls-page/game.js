// 7-9, "The Golem's Hall", all halls in gray after the lead's rulings of 12-23, 4:17 PM (SCOUT-W7; halls 1, 2, 3, 4, 6, 8 of DIRECT-54's plan). No engine. Grown out of ../w7-push-page.
// World px, y DOWN. Columns A B C (D) from the left, floors FH apart, floor 0 on top. All four ON a piece, standing or not: it goes.
//   Air under it: down a floor, with what it lands on. A hand beside every piece that moved: it stays. If not it closes on air, twice, and carries them back.
//   Plain floor (or a piece that can't move) under it: it stands up on its four fingers, one floor, lies down there and pulls them in.
// It goes again only when somebody has stepped off, or when Pokey hops. COMING IN NEVER COUNTS (the lead, 4:46 PM): the piece he comes in on goes only after he has stepped off it or hopped,
//   so he may look as long as he likes. Where it is the right one (6, 7, 8) a petal hangs over it, and the hop for it begins the ride; where it is the wrong one (4) none does.
// rule() is DIRECT-54's models/both.py, line for line; check.cjs holds the two against each other.
// A petal floats past on every ride, at hop height. Where the next thing to do is "again!", it hangs there after the landing, so that the hop for it is the "again!".
// The moss goes up for good day and for goodbye, and for nothing else.
const c=document.getElementById('c'),x=c.getContext('2d'),FH=200,PW=190,LW=22,TH=44,RUN=285,AIR=340,HOP=640,MARCH=190,GAP=32,LAG=.5,SINK=8;
const NAMES=[1,2,3,4,6,7,8],HALLS=[
 // 1: three on guard, awake, looking at the door he comes in by (nobody is asleep in 7-9). big: the usual size, the picture goes with him. four: the door wants all four of them
 {H:1,cols:[[],[],[],[]],solid:[[0,0],[1,0],[2,0],[3,0]],hd:[],in:[-1,0],out:[1,0],big:1,sleep:[300,350,400],four:1,pet:[[560,-138],[690,-138],[800,-138]]},
 // 2: an arm, then a foot. ih: a hand held out by a pillar, [column, side, floor]. part: a piece of floor inside a column, [column, floor, from, to]
 {H:3,cols:[[],[0],[1],[]],solid:[[0,0],[3,2]],hd:[],ih:[[1,-1,1],[2,1,2]],part:[[3,1,96,190]],in:[-1,0],out:[1,2],big:1,pet:[[790,60],[830,60]]},
 {H:3,cols:[[],[1]],solid:[[0,0],[0,1],[0,2],[1,2]],hd:[],in:[-1,1],out:[-1,0]},
 // 4: three in a row and one hand.  lid: where a piece went down, the floor above shuts. link: a stair behind the wall, back up
 {H:2,cols:[[0],[0],[0]],solid:[],hd:['R1'],in:[-1,0],out:[-1,1],lid:1,link:1},
 {H:4,cols:[[0],[1],[0]],solid:[[1,2],[1,3],[0,2]],hd:['R1','R2','R3'],in:[-1,0],out:[1,3],again:[[2,1],[2,2]]},
 // 7 (DIRECT-54's, the lead's yes 4:46 PM): the way out is over his head, and the way up begins with going down
 {H:4,cols:[[1],[2],[1]],solid:[[0,0],[1,0],[0,3],[1,3],[2,2]],hd:[],in:[-1,1],out:[-1,0]},
 {H:4,cols:[[0,2],[1,3],[0,2]],solid:[[1,2]],hd:['L1','L2','L3','R1','R3'],in:[1,0],out:[1,3],again:[[0,1]]}];
let hall=0,pets=[],met=0,L,N,WD,W,H,S=1,SW=1,DPR=1,t=0,last=0,P,G,Q,g,R=null,log,dust=[],won=0,cx=0,cy=0,back=0,calm=0,stat;
const x0=k=>LW+k*(PW+LW),solid=(k,f)=>L.solid.some(q=>q[0]===k&&q[1]===f),wallHand=(d,f)=>L.hd.includes((d<0?'L':'R')+f);
function reset(to=hall){hall=to;L={...HALLS[hall]};L.solid=L.solid.slice();pets=(L.pet||[]).map(p=>({x:p[0],y:p[1]}));met=L.sleep?0:1;N=L.cols.length;WD=N*(PW+LW)+LW;g=L.in[1];const s=L.in[0],e=s<0?0:WD;R=null;
  Q=[];L.cols.forEach((a,k)=>a.forEach(f=>Q.push({id:Q.length+k,c:k,g:f,y:0,sag:0,n:0,t:0,armed:1,f:[0,0,0,0],d:[0,0,0,0],reach:[0,0],grab:[0,0],glow:9})));
  P={link:0,x:L.big?56:e-s*(LW+PW*.5+34),h:0,vy:0,f:-s,walk:0,air:0,off:0,fall:0};G=[0,1,2].map(i=>({x:L.sleep?L.sleep[2-i]:e+s*(26+i*34),f:L.sleep?-1:-s,hat:0,wait:.1+i*.17,off:0,go:0,look:0,i,zz:!!L.sleep}));
  {const q=pieceAt(P.x);if(q){q.first=1;if(!L.lid)pets.push({r:q,u:0,wait:1,h:134,ox:P.x-x0(q.c)-PW/2})}}log=[];won=0;dust=[];back=L.big?0:2.6;calm=1;stat={rides:'',wrong:0,falls:0};size()}
const at=(k,f)=>Q.find(q=>q.c===k&&q.g===f),col=v=>{const k=Math.floor((v-LW)/(PW+LW));return k>=0&&k<N&&v<x0(k)+PW?k:-1};
const pieceAt=v=>{const k=col(v);return k<0?null:at(k,g)||null};
// how high the way is at v on the floor they are on; null: nothing there
function way(v){const k=col(v);if(k<0)return g*FH;const q=at(k,g);return q?q.g*FH+q.y+q.sag:solid(k,g)||(L.part||[]).some(p=>p[0]===k&&p[1]===g&&v>=x0(k)+p[2]&&v<=x0(k)+p[3])?g*FH:null}
const inner=(k,d,f)=>(L.ih||[]).some(h=>h[0]===k&&h[1]===d&&h[2]===f);
const PY=()=>P.fall?P.fy:(way(P.x)??g*FH)+P.h;
// THE RULE. What a piece would do now: which pieces move, by how many floors, and whether they stay
function rule(q){let ps=[q],want=q.g+1,ok=1;for(;;){if(want>=L.H||solid(q.c,want)){ok=0;break}const u=at(q.c,want);if(!u)break;ps.push(u);want++}
  if(ok){const on=(k,f)=>Q.some(u=>u.c===k&&(ps.includes(u)?u.g+1:u.g)===f);const sd=p=>[-1,1].map(d=>{const k=p.c+d;return inner(p.c,d,p.g+1)||(k<0||k>=N?wallHand(d,p.g+1):on(k,p.g+1))});const hs=ps.map(sd);return{kind:hs.every(h=>h[0]||h[1])?'down':'back',ps,hs}}
  ps=[q];want=q.g-1;for(;;){if(want<0||solid(q.c,want))return{kind:'stuck',ps:[q],hs:[]};const u=at(q.c,want);if(!u)break;ps.push(u);want--}return{kind:'up',ps,hs:[]}}
// what lies under a piece, for the four fingers to stand on
const under=q=>{for(let f=q.g+1;f<L.H;f++){if(solid(q.c,f))return f*FH;const u=at(q.c,f);if(u)return f*FH}return(L.H-1)*FH+TH};
function flick(){if(P.air||won||P.fall)return;for(const q of Q)q.first=0;P.vy=-HOP;P.air=1;const q=pieceAt(P.x);if(q&&!R)q.armed=1}
function puff(a,b,k){for(let i=0;i<k;i++)dust.push({x:a+(Math.random()-.5)*26,y:b+Math.random()*20,vx:(Math.random()-.5)*46,vy:10+Math.random()*30,t:.6+Math.random()*.4,r:2+Math.random()*3})}
const ends=(q,k)=>{puff(x0(q.c)+8,q.g*FH+q.y+12,k);puff(x0(q.c)+PW-8,q.g*FH+q.y+12,k)},hats=(k=.9)=>{for(const s of G)s.hat=k};
const mv=(a,b,m)=>a+Math.sign(b-a)*Math.min(m,Math.abs(b-a));
function ride(dt){const r=R,q=r.q;r.t+=dt;
  if(r.ph==='down'){r.v=Math.min(235,r.v+620*dt);q.y=Math.min(FH,q.y+r.v*dt);r.ps.forEach((p,i)=>{if(!i)return;const u=r.ps[i-1];if(u.y>=FH-TH-2||p.y>0){if(!p.y){ends(p,5);p.y=1}p.y=Math.min(FH,p.y+300*dt)}});
    for(const p of r.ps){const u=Math.max(0,Math.min(1,p.y/FH*1.5-.4));p.reach=[u,u]}
    if(r.ps.every(p=>p.y>=FH)){r.ph='feel';r.t=0;r.ps.forEach(p=>ends(p,4))}}
  else if(r.ph==='feel'){const u=r.t,air=u<.35?u/.35:u<.6?1-(u-.35)*4:u<.95?(u-.6)/.35:Math.max(0,1-(u-.95)*4);r.ps.forEach((p,i)=>p.grab=r.hs[i].map(h=>h?Math.min(1,u*4):air));
    if(r.kind==='down'&&u>.5){for(const p of r.ps){if(L.lid)L.solid.push([p.c,p.g]);p.g++;p.y=0;p.sag=0;p.reach=[0,0];p.glow=0;p.hold=r.hs[r.ps.indexOf(p)];ends(p,8)}g++;end('')}
    else if(r.kind==='back'){if(u>.4)for(const s of G)s.look=1;if(u>1.35){r.ph='home';r.v=0;stat.wrong++;for(const s of G)s.look=2}}}
  else if(r.ph==='home'){r.v=Math.min(300,r.v+900*dt);for(const p of r.ps){p.y=Math.max(0,p.y-r.v*dt);p.reach=p.reach.map(v=>Math.max(0,v-dt*2.5));p.grab=[0,0]}if(r.ps.every(p=>p.y<=0)){end('-');for(const s of G)s.look=2,s.lookT=.8}}
  else if(r.ph==='up'){const u=r.t;if(u<.75){q.sag=mv(q.sag,u<.5?46:40,60*dt);if(u>.18&&!r.dug){r.dug=1;for(let k=0;k<4;k++)puff(x0(q.c)+34+k*40,r.base-14,5)}}else{if(r.dug===1){r.dug=2;for(let k=0;k<4;k++)puff(x0(q.c)+34+k*40,r.base-14,4)}q.sag=mv(q.sag,SINK*4,70*dt);r.v=Math.min(190,r.v+420*dt);for(const p of r.ps)p.y=Math.max(-FH,p.y-r.v*dt);if(q.y<=-FH){for(const p of r.ps){p.g--;p.y=0;p.glow=0;p.hold=null}g--;q.sag=-6;ends(q,6);end('^')}}}
  else{const u=r.t;q.y=u<.5?-14*u*2:u<1?-14+Math.sin(u*70)*2:Math.min(0,-14+(u-1)*50);if(u>1.3){q.y=0;stat.wrong++;for(const s of G)s.look=2;end('x')}}}
function end(m){const q=R.q;stat.rides+='ABCD'[q.c]+m+' ';q.armed=0;pets=pets.filter(p=>!p.r);if(m===''&&(L.again||[]).some(a=>a[0]===q.c&&a[1]===q.g))pets.push({r:q,u:0,wait:1,dx:0,h:134});R=null;calm=0;log=[[t,P.x]]}
function step(dt){t+=dt;for(const d of dust){d.t-=dt;d.x+=d.vx*dt;d.vy+=160*dt;d.y+=d.vy*dt}dust=dust.filter(d=>d.t>0);if(won){won-=dt;if(won<=0){reset((hall+1)%HALLS.length);return}}
  if(P.link>0){P.link-=dt;if(P.link<=.35&&g===1){g=0;P.x=WD-LW-20;P.f=-1;P.h=0;P.air=0;G.forEach((s,i)=>{s.x=WD+20+i*32;s.f=-1;s.wait=0});log=[[t,P.x]]}if(P.link>0)return}
  if(P.fall){P.fv+=2500*dt;P.fy+=P.fv*dt;P.fall-=dt;if(P.fall<=0){P.fall=0;const s=G.slice().sort((a,b)=>Math.abs(a.x-P.x)-Math.abs(b.x-P.x))[0];P.x=Math.max(14,Math.min(WD-14,s.x));P.h=-8;P.vy=0;P.air=1;stat.falls++;log=[[t,P.x]]}}
  else{const d=won?0:I.dx,was=way(P.x);if(d){P.f=Math.sign(d);P.walk+=dt*11;let n=Math.max(14,Math.min(WD-14,P.x+d*(P.air?AIR:RUN)*dt));if(R)n=Math.max(x0(R.q.c)+16,Math.min(x0(R.q.c)+PW-16,n));P.x=n}
    const now=way(P.x);if(now===null&&!P.air){P.fall=.8;P.fy=g*FH;P.fv=0}else if(now!==null&&was!==null&&!P.air&&!R&&Math.abs(now-was)>3)P.off+=was-now;
    if(P.air){P.vy+=(P.vy<0?1900:2500)*dt;P.h+=P.vy*dt;if(P.h>=0&&P.vy>0){P.h=0;P.vy=0;P.air=0;if(way(P.x)===null){P.fall=.8;P.fy=g*FH;P.fv=300}}}}
  P.off*=Math.exp(-dt*13);
  log.push([t,P.x]);while(log.length>1&&log[1][0]<=t-LAG)log.shift();const seen=log[0][1];
  for(const s of G){s.hat-=dt;if(s.wait>0)s.wait-=dt;s.off*=Math.exp(-dt*13);s.go=0;if(s.lookT>0)s.lookT-=dt;else if(!R)s.look=0;if(s.look===2)s.f=Math.sign(P.x-s.x)||s.f}
  // hall 1: he is past them, a moment, three mosses go up, and they fall in behind him
  if(!met){if(P.x>L.sleep[2]+70||P.met){P.met=(P.met||0)+dt;if(P.met>.45&&P.met-dt<=.45)for(const s of G){s.zz=false;s.f=1;s.hat=.9;s.hatT=1}if(P.met>1.15){met=1;log=[[t,P.x]]}}}
  // they see where he WAS and stop one behind the other, shoulder to shoulder; they never hop
  if(!P.fall&&met)for(const side of[-1,1]){const l=G.filter(s=>!(s.wait>0)&&(s.x<seen?-1:1)===side).sort((a,b)=>side*(a.x-b.x));// he stands still on a piece and the last one lacks a little: they shove up, from 32 to 22 px (DIRECT-54, squeeze.py)
    let edge=seen;const pk=I.dx||R?null:pieceAt(P.x),room=pk?(side<0?P.x-x0(pk.c):x0(pk.c)+PW-P.x)-13:0,gp=pk&&room>=66&&room<96?room/3:GAP;
    for(const s of l){const m=edge+side*gp-s.x;if(!R&&P.x!==s.x&&Math.abs(P.x-s.x)>70&&(way(s.x-side*18)===null||way(s.x-side*(LW+20))===null))s.look=2;if(Math.abs(m)>(gp<GAP?1:4)&&Math.sign(m)===-side){let n=s.x-side*Math.min(MARCH*dt,Math.abs(m));if(R)n=Math.max(x0(R.q.c)+12,Math.min(x0(R.q.c)+PW-12,n));s.f=-side;const w=col(n-side*12)<0&&n>LW+20&&n<WD-LW-20&&way(n-side*(LW+16))===null?null:way(n-side*10),h=way(s.x);
        if(w!==null&&Math.abs(n-s.x)>.01){const a=way(n)??h;if(h!==null&&!R&&Math.abs(a-h)>3)s.off+=h-a;s.x=n;s.go=1}}edge=side<0?Math.min(edge,s.x):Math.max(edge,s.x)}}
  if(R)ride(dt);
  let still=!R&&!P.fall&&!P.air&&!I.dx&&G.every(s=>!s.go&&!(s.wait>0));
  for(const q of Q){const i=q.c,mine=q.g===g&&!P.fall,k=mine?G.filter(s=>col(s.x)===i).length:0,his=mine&&col(P.x)===i,n=k+(his?1:0),busy=R&&R.ps.includes(q);if(n!==q.n&&!busy)ends(q,3);q.n=n;q.glow+=dt;if(n<4)q.armed=1;if(!his)q.first=0;
    // four fingers. With air under it they come up over the edge, one for each. With floor under it they grow DOWN, one for each, and stand on it
    const stands=busy?R.kind==='up'||R.kind==='stuck':rule(q).kind==='up'||rule(q).kind==='stuck';q.down=stands;
    q.f=q.f.map((v,j)=>v+((!stands&&j<n?1:0)-v)*Math.min(1,dt*11));if(busy&&stands)q.base=R.base;else if(stands&&n)q.base=under(q);q.d=q.d.map((v,j)=>v+((stands&&(j<n||busy)?1:0)-v)*Math.min(1,dt*(stands?9:4.5)));
    if(!busy)q.sag+=(n*SINK-q.sag)*Math.min(1,dt*8);
    if(!R&&n===4&&q.armed&&!q.first&&!P.fall&&!won&&(still||rule(q).kind!=='stuck')){q.t+=dt;if(q.t>.35){const r=rule(q);R={q,...r,ph:r.kind==='back'?'down':r.kind,t:0,v:0,base:under(q)};q.t=0;q.armed=0;back=0;pets=pets.filter(p=>!p.r);if(r.kind!=='back'&&r.kind!=='stuck')pets.push({r:q,u:0,h:134,s:P.x<x0(q.c)+PW/2?1:-1});break}}else q.t=0}
  // the petals: hanging ones, and the one that floats across the piece he rides on, from the side he isn't on
  for(const p of pets){if(p.got){p.got+=dt;continue}if(p.r){p.u+=dt;const q=p.r,a=p.wait?Math.sin(p.u*2)*12:p.s*(1-Math.min(1,p.u/1.9)*2)*62;p.x=x0(q.c)+PW/2+(p.ox||0)+a;p.y=q.g*FH+q.y+q.sag-p.h+Math.sin(p.u*3)*4}if(!P.fall&&Math.abs(p.x-P.x)<27&&Math.abs(p.y-(PY()-45))<50){p.got=.01;stat.pet=(stat.pet||0)+1}}pets=pets.filter(p=>!(p.got>.5));
  // sideways the view draws back once before each choice: when everybody stands still after a ride
  if(still&&!won){calm+=dt;if(calm>.15&&calm<.15+dt*1.5&&!L.big)back=1.9}else if(!still)calm=Math.min(calm,.2);if(back>0)back-=dt;
  if(L.link&&g===1&&Q.some(q=>q.g===0)&&!R&&!won&&!P.air&&P.x>WD-LW-4&&!(P.link>0))P.link=.8;
  if(hall===HALLS.length-1&&!R&&whole(L.H-1)>.5&&!stat.bye){stat.bye=1;hats(99)}
  const here=L.four?G.filter(s=>!s.zz&&s.x>WD-260).length+(P.x>WD-260?1:0):4;L.here=here;
  if(!won&&!R&&here===4&&g===L.out[1]&&(L.out[0]<0?P.x<LW+6:P.x>WD-LW-6)&&!P.air)won=hall===HALLS.length-1?3.4:1.1}
// ---- drawing
const el=(a,b,r,s,f,o)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,r,s,0,0,7);x.fill();if(o){x.strokeStyle=o;x.lineWidth=1.6;x.stroke()}};
const rr=(a,b,w,h,r,f,o)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,r);x.fill();if(o){x.strokeStyle=o;x.lineWidth=2;x.stroke()}};
const ln=(p,w,f)=>{x.strokeStyle=f;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1]));x.stroke()};
function pokey(){const f=P.f,br='#b3763f',dk='#8a5a34',w=P.air?6:Math.sin(P.walk)*7;x.save();x.translate(P.x,PY()+P.off);
  ln([[-7,-18],[-8+w,-3]],10,dk);ln([[7,-18],[8-w,-3]],10,dk);el(0,-33,18,23,br);el(f*3,-31,11,15,'#ecd2a4');ln([[-f*2,-44],[f*15,-26-w*.5]],10,dk);
  el(0,-64,20,18,br);el(f*3,-62,14,12,'#f3e2bf');for(const s of[-6,6]){el(f*3+s,-63,5.5,4,'#6d4526');el(f*4+s,-63,2.2,2.6,'#120b06')}el(f*4,-57,3,2.2,'#120b06');
  x.globalAlpha=.3;el(-f*20,-72,11,11,'#ffe08a');x.globalAlpha=1;el(-f*20,-72,4,4,'#fff1b8');x.restore()}
function palm(a,b,d,out,g,col='#8f99a9'){const e='#343943';const k=1+.3*Math.min(1,out*1.2);x.save();x.translate(a,b);x.scale(d*k,k);ln([[-26,0],[out*30,0]],27,e);ln([[-26,0],[out*30,0]],22,'#7d8696');for(let i=0;i<4;i++){const y=-14+i*9.4,l=26*(.45+.55*out);x.save();x.translate(out*30+4,y);x.rotate((i-1.5)*.13*(1-g));ln([[0,0],[l*(1-g*.55),0],[l*(1-g*1.05),g*7]],10,e);ln([[0,0],[l*(1-g*.55),0],[l*(1-g*1.05),g*7]],6.6,col);x.restore()}x.restore()}
function sentry(s){const st='#939ba8',ed='#2c313a',w=s.go?Math.sin(t*9+(met?0:s.x))*7:0,h=s.hat>0?Math.sin(Math.min(1,(s.hat>9?1:(.9-s.hat)*3.4),s.hat*3.4)*Math.PI/2)*17:0;x.save();x.translate(s.x,(way(s.x)??g*FH)+s.off+(s.go?-Math.abs(Math.cos(t*9))*2:0));
  ln([[-s.f*15,-4],[-s.f*15,-90]],4,'#6b5a45');ln([[-s.f*15,-84],[-s.f*15,-95]],7,'#b9c0cb');
  ln([[-6,-14],[-6+w,-4]],9,ed);ln([[6,-14],[6-w,-4]],9,ed);ln([[-6,-14],[-6+w,-4]],6,st);ln([[6,-14],[6-w,-4]],6,st);rr(-14,-51,28,39,7,st,ed);x.save();if(s.look){x.translate(s.f*4,-51);x.rotate(s.look===1?s.f*.34:-s.f*.16);x.translate(0,51)}rr(-13,-74,26,25,7,'#a6aebb',ed);
  for(const q of[-5,5])el(s.f*(s.look===2?5:3)+q,s.look===1?-57:s.look===2?-63:-61,2.6,3.2,'#23262d');
  x.fillStyle='#6f9a4c';x.strokeStyle='#33461f';x.lineWidth=1.8;x.beginPath();x.roundRect(-16,-79-h,32,9,[7,7,4,4]);x.fill();x.stroke();for(const q of[-12,-2,9])el(q,-70-h,3.4,3,'#6f9a4c');if(s.i===0){for(let k=0;k<5;k++)el(7+Math.cos(k*1.257)*3.6,-82-h+Math.sin(k*1.257)*3.6,2.8,2.8,'#fff');el(7,-82-h,2,2,'#ffd34d')}
  x.restore();if(h>2)ln([[s.f*12,-44],[s.f*20,-60],[s.f*13,-74-h*.8]],6,ed);x.restore()}
// a piece that can go has a faint gold rim, so it is told from plain floor; the one they stand on a strong one (the lead, 12-23)
const rule0=q=>R&&R.ps.includes(q)||rule(q).kind!=='stuck';
const COL=['#6b7484','#7b8596','#737d8e'],E='#343943',F='#8f99a9';
function legs(q){const y=q.g*FH+q.y+q.sag,b=q.base??under(q);for(let k=0;k<4;k++){const u=q.d[k];if(u<.02)continue;const X0=x0(q.c)+34+k*40,l=(b-y-TH+6)*u,Y=y+TH-8;x.fillStyle='#565f6e';x.strokeStyle=E;x.lineWidth=2;x.beginPath();x.roundRect(X0-8,Y,16,l+2,7);x.fill();x.stroke();for(let m=1;m<l/66;m++)ln([[X0-5,Y+m*66],[X0+5,Y+m*66]],2,E);if(u>.9)rr(X0-12,b-9,24,10,5,F,E)}}
// a grip that has held stays closed until that piece, or what it holds on to, moves again. So at the end he lies there hand in hand, wall to wall
const grips=(q,d)=>{if(!q.hold||!q.hold[d<0?0:1])return 0;const k=q.c+d;if(k<0||k>=N||inner(q.c,d,q.g))return 1;const u=at(k,q.g);return u&&!(R&&R.ps.includes(u))?1:0};
// he lies on floor f from wall to wall, every hand held: how long already (else -1). Then the fingers go gold, and a ring runs along him once, from left to right
function whole(f){const a=[];for(let k=0;k<N;k++){const q=at(k,f);if(!q||R&&R.ps.includes(q))return -1;a.push(q)}for(let k=0;k<=N;k++)if(!(k>0&&grips(a[k-1],1)||k<N&&grips(a[k],-1)))return -1;return Math.min(...a.map(q=>q.glow))}
function piece(q){const w=PW,can=rule0(q),sh=R&&R.q===q&&R.ph==='up'&&R.t<.75?Math.sin(t*80)*1.3:q.t>.05?Math.sin(t*70)*1.6:0,y=q.g*FH+q.y+q.sag,busy=R&&R.ps.includes(q);x.save();x.translate(x0(q.c)+sh,y);
  if(!q.down)for(let k=0;k<4;k++){const u=q.f[k];if(u>.5)rr(w-80+k*19,-30*u+4,16,34*u+12,8,F,E)}
  rr(1,0,w-2,TH,15,COL[q.c],E);const i=q.id%3;if(i===0)for(let k=0;k<3;k++)ln([[18+k*15,14],[18+k*15,37]],3,E);else if(i===1){el(w/2-20,23,15,12,'rgba(28,32,40,.28)');ln([[w/2-34,23],[w/2-6,23]],3,E)}else{x.strokeStyle=E;x.lineWidth=3;x.strokeRect(w/2-46,12,34,22);el(w/2-29,23,5,5,E)}
  x.fillStyle='#a9b1bd';x.fillRect(10,0,w-20,5);if(can){x.globalAlpha=q.n?.95:.55+.1*Math.sin(t*2.2+q.id);x.strokeStyle='#ffd98a';x.lineWidth=q.n?4:3;x.beginPath();x.roundRect(1,0,w-2,TH,15);x.stroke();x.globalAlpha=1}if(!q.down)for(let k=0;k<4;k++){const u=q.f[k];if(u<=.5)rr(w-80+k*19,14-u*8,16,34*(1-u)+14,8,F,E)}x.restore();
  for(const d of[-1,1]){const j=d<0?0:1,X0=d>0?x0(q.c)+w-2:x0(q.c)+2;if(busy&&q.reach[j]>.02)palm(X0+sh,y+22,d,q.reach[j]*.62,q.grab[j]);else if(!busy&&grips(q,d)){const m=whole(q.g),u=m-.3*(q.c+(d>0?1:0))-.2;palm(X0,q.g*FH+22+q.y+q.sag,d,.34,1,m>=0?'#ffe2a6':'#8f99a9');if(m>=0&&u>0&&u<1){x.globalAlpha=1-u;x.strokeStyle='#ffd98a';x.lineWidth=4;x.beginPath();x.arc(X0+d*9,y+22,14+u*34,0,7);x.stroke();x.globalAlpha=1}}}
  if(q.glow<.5&&q.hold){x.globalAlpha=1-q.glow*2;x.strokeStyle='#ffd98a';x.lineWidth=5;x.beginPath();for(const d of[-1,1])if(q.hold[d<0?0:1]){const a=x0(q.c)+(d>0?w+11:-11);x.moveTo(a+20+q.glow*70,q.g*FH+22);x.arc(a,q.g*FH+22,20+q.glow*70,0,7)}x.stroke();x.globalAlpha=1}}
function draw(){x.setTransform(DPR,0,0,DPR,0,0);const px=P.x,hh=(L.H-1)*FH,near=L.big?Math.min(.94,H/330):W>H?Math.max(SW,Math.min(H/420,1)):SW,far=!L.big&&(near<=SW*1.02||back>0||won),ts=far?SW:near,k=ts<S?.12:.05;S+=(ts-S)*k;
  const vh=H/S,top=-140,bot=hh+TH+16,ty=far||vh>=bot-top?(top+bot)/2:Math.max(top+vh/2,Math.min(bot-vh/2,(R?R.q.g*FH+R.q.y:g*FH)-20+(R&&R.kind!=='up'?40:0))),tx=W/S>=WD+98?WD/2:Math.max(W/S/2-45,Math.min(WD+45-W/S/2,!met&&P.met?(px+L.sleep[2])/2:px));cx+=(tx-cx)*.12;cy+=(ty-cy)*.12;
  x.fillStyle='#0d0f14';x.fillRect(0,0,W,H);x.save();x.translate(W/2-cx*S,H/2-cy*S);x.scale(S,S);
  x.fillStyle='#181b22';x.fillRect(0,-140,WD,hh+140+TH);for(let i=0;i*100<hh+180;i++)for(let k=0;k*80<WD+40;k++){const a=Math.max(0,k*80+(i%2?0:-40)),b=Math.min(WD,k*80+(i%2?78:38));if(b>a){x.fillStyle=(i+k)%2?'#1c2028':'#191d24';x.fillRect(a,-140+i*100,b-a,98)}}
  // the door in, where the three come from, and the lit way out
  const door=(d,f,lit)=>{const a=d<0?-46:WD-6;x.fillStyle='#3a3f4a';x.beginPath();x.roundRect(a,f*FH-124,52,124,[26,26,0,0]);x.fill();x.fillStyle=lit?'#ffd577':'#1c2028';x.beginPath();x.roundRect(a+6,f*FH-116,40,116,[20,20,0,0]);x.fill()};
  x.fillStyle='#262b34';x.fillRect(-900,-900,900,3000);x.fillRect(WD,-900,900,3000);x.fillStyle='#20242c';x.fillRect(-900,hh+TH,WD+1800,1500);door(L.in[0],L.in[1],0);door(L.out[0],L.out[1],!L.four||L.here===4);if(L.link){door(1,1,0);door(1,0,0);for(const f of[0,1])for(let i=0;i<4;i++)x.fillStyle='#8a92a1',x.fillRect(WD+2+i*8,f*FH-10-i*12,12,4)}if(L.four)for(let i=0;i<4;i++)el(WD-5+i*13,-140,4.5,4.5,i<L.here?'#ffd577':'#3a4150');
  for(let f=0;f<L.H;f++){for(let k=0;k<=N;k++){rr(k*(PW+LW),f*FH,LW,30,3,'#565d6d');x.fillStyle='#a3abba';x.fillRect(k*(PW+LW),f*FH,LW,4)}}
  for(const[k,f]of L.solid){const y=f*FH;x.fillStyle='#565d6d';x.fillRect(x0(k)-2,y,PW+4,TH);x.fillStyle='#a3abba';x.fillRect(x0(k)-2,y,PW+4,5);x.fillStyle='#4a5160';for(let i=0;i<4;i++)x.fillRect(x0(k)+22+i*48,y+14,30,3)}
  for(const p of L.part||[]){const X=x0(p[0])+p[2],y=p[1]*FH;x.fillStyle='#565d6d';x.fillRect(X,y,p[3]-p[2]+2,TH);x.fillStyle='#a3abba';x.fillRect(X,y,p[3]-p[2]+2,5)}
  Q.forEach(legs);
  // the hands in the walls: open and waving a little while nobody holds them
  for(const h of L.hd){const d=h[0]==='L'?-1:1,f=+h[1],k=d<0?0:N-1,q=at(k,f);if(q&&!(R&&R.ps.includes(q)))continue;const near=R&&R.ph==='feel'&&R.ps.find(p=>p.c===k&&p.g+1===f);palm(d<0?6:WD-6,f*FH+22,-d,near?.45:.4+.1*Math.sin(t*3+f),near?near.grab[d<0?0:1]:0)}
  for(const[k,d,f]of L.ih||[]){const q=at(k,f);if(q&&!(R&&R.ps.includes(q)))continue;const nr=R&&R.ph==='feel'&&R.ps.find(p=>p.c===k&&p.g+1===f);palm(d<0?x0(k)-2:x0(k)+PW+2,f*FH+22,-d,nr?.45:.4+.1*Math.sin(t*3+f),nr?nr.grab[d<0?0:1]:0)}
  Q.forEach(piece);for(const s of G.slice().sort((a,b)=>a.x-b.x)){if(s.x<-46||s.x>WD+46)continue;sentry(s)}
  for(const d of dust){x.globalAlpha=Math.min(1,d.t*2)*.7;el(d.x,d.y,d.r,d.r,'#b9c0cb')}x.globalAlpha=1;for(const p of pets){const k=p.got?1-p.got*2:1;x.globalAlpha=Math.max(0,k);const a=p.got?p.y-p.got*60:p.y;for(let i=0;i<5;i++)el(p.x+Math.cos(i*1.257+t)*7,a+Math.sin(i*1.257+t)*7,5.4,5.4,'#ff9ec4');el(p.x,a,4,4,'#ffe9a0')}x.globalAlpha=1;pokey();if(P.link>0){x.globalAlpha=1-Math.abs(P.link-.4)/.4;x.fillStyle='#0d0f14';x.fillRect(WD-90,-160,200,hh+300);x.globalAlpha=1}
  x.restore();for(let i=0;i<HALLS.length;i++)el(W/2+(i-3)*20,16,i===hall?6:4,i===hall?6:4,i===hall?'#ffd98a':'#5b6272')}
function size(){DPR=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*DPR;c.height=H*DPR;SW=Math.min(W/(WD+100),H/((L.H-1)*FH+TH+176),1)}
// ---- hands: drag to walk, flick up to hop
const K={};const I={T:new Map(),dx:0,read(){let a=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0);for(const v of I.T.values()){const p=v.x-v.ox;if(Math.abs(p)>12){a=Math.sign(p);if(Math.abs(p)>46)v.ox=v.x-46*a}}I.dx=a}};
c.addEventListener('pointerdown',e=>{I.T.set(e.pointerId,{x:e.offsetX,y:e.offsetY,ox:e.offsetX,oy:e.offsetY});try{c.setPointerCapture(e.pointerId)}catch{}});
c.addEventListener('pointermove',e=>{const v=I.T.get(e.pointerId);if(!v)return;const r=c.getBoundingClientRect();v.x=e.clientX-r.left;v.y=e.clientY-r.top;const b=v.y-v.oy;if(b<-30&&!v.up&&-b>Math.abs(v.x-v.ox)*.8){v.up=1;flick()}if(b>-8)v.up=0;if(b>0)v.oy=v.y});
const lift=e=>I.T.delete(e.pointerId);c.addEventListener('pointerup',lift);c.addEventListener('pointercancel',lift);c.addEventListener('contextmenu',e=>e.preventDefault());
c.addEventListener('keydown',e=>{if(!/^(Arrow\w+| )$/.test(e.key))return;e.preventDefault();if(!e.repeat){K[e.key]=1;if(e.key==='ArrowUp'||e.key===' ')flick()}});c.addEventListener('keyup',e=>{K[e.key]=0});c.addEventListener('blur',()=>{for(const k in K)K[k]=0});
reset(0);S=L.big?.94:SW;cx=200;cy=-60;new ResizeObserver(size).observe(c);
function tick(dt){I.read();step(dt)}
function loop(m){let dt=Math.min(.1,(m-last)/1000||0);last=m;while(dt>0){tick(Math.min(1/60,dt));dt-=1/60}draw();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
