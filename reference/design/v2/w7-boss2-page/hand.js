// 7-10, ROUND 2: the drawing for DIRECT-54's rule (SCOUT-W7, 12-23). It only draws, it decides nothing. Needs ../films.js and ../w7-brow-page/brow.js (his face, the same one as in 7-9's hall 9).
// World px, 440 wide, y DOWN: the slabs' top is y 0, the floor below is y LOW. Slab i (0 to 4) lies from 30+76i to 106+76i.
//   drawBack({ look, wide, smile, lids })   him behind the hall. lids 0..1: his eyes half shut, content. up: px his head is higher (round 3: 130, he sits up to listen). look -1..1, wide 0..1 (he has remembered something), smile 0..1
//                                         rings 3..0: the rune on his chest has three, one goes out a round (left out: the old plain rune)
//   drawHall(gone)                          both storeys; gone = [bool x5]: the light falls through every hole on that column and one to each side
//   drawSlab(i, { y, crack, shake })        y = its top (0 in its place, LOW-34 when it lies below), crack 0..1 (its last breath), shake px
//   drawPlace(i, state)                     a place to knock on, under slab i: 'dark', 'lit', 'cracked' (Pokey's knock, waiting for his), 'done', 'covered'
//   drawCovered(i, crack)                   a slab has come down ON a place: it leans on the wall right over it, its rubble 34 high at its foot. Instead of drawSlab(i, {y: LOW-34}) there; draw drawPlace first
//   drawStump(a, b, high)                   what is left of round 1's slab, from x a to b on the sill, `high` px
//   drawPrint(x, y, q)                      q 1..0: burns down for one breath
//   drawHand({ x, y, act, k, f, finger, up })   x, y = what it stands or lands on. act: 'stand' | 'hop' (k 0..1 over its arc) | 'tock' (knocks on a shut slab from above, k 0..1) |
//                                           'elbow' (it is in the hole up to the elbow, x = the hole, k = seconds it has been feeling about) | 'reach' (through hole x to the place at to, k 0..1) | 'pat' (k 0..1, on what stands at to)
//   THE ENGINE HAS THE ROOM THE OTHER WAY ROUND (the ring on the left): the whole page draws mirrored and sets FLIP = -1. Whatever has to be read goes through upright(x, () => ...): words, numbers, runes
let FLIP=1;const upright=(a,f)=>{if(FLIP>0)return f();x.save();x.translate(a,0);x.scale(-1,1);x.translate(-a,0);f();x.restore()};
const HW=440,LOW=274,TH=34,mid=i=>68+76*i,ST2='#5a6474',ST3='#6a7585';
function drawBack(o){x.save();x.translate(220,0);rr(-190,-190,380,196,60,'#3d4552',GD);if(o.rings===undefined){x.strokeStyle='#2f6f6b';x.lineWidth=7;x.beginPath();x.arc(0,-92,30,.6,5.7);x.stroke();ln([[0,-92],[0,-62]],7,'#2f6f6b')}else chest(o.rings,o.crack||0);if(o.up)rr(-46,-190-o.up,92,o.up+30,20,'#3d4552',GD);x.scale(.8,.8);x.translate(0,-486-(o.up||0)/.8);
  drawFace({x:0,y:0,open:Math.max(.2,.62+.38*(o.wide||0)-.36*(o.lids||0)),look:o.look||0});x.restore()}
// THE RUNE ON HIS CHEST IS DIM (the lead, 7:15 PM): what he has to knock on is the brightest thing in the picture. It lights up only for a second when a knock has told on it
let CH={n:3,c:0,at:-9};const chest=(n,c)=>{if(n<CH.n||n===CH.n&&c>CH.c)CH.at=T0;if(T0<CH.at)CH.at=-9;CH.n=n;CH.c=c;drawRings(0,-92,n,c,1,cl(1.15-(T0-CH.at)))};
// the rune in three rings, the outermost goes first. lit 0..1: how bright. crack 0..3: knocks in the ring that is next
function drawRings(a,b,n,crack=0,sx=1,lit=1){const C1=lit>.02?tint('#3b5a5c',GL,lit):'#3b5a5c',C2=lit>.02?tint('#7d7257',GOLD,lit):'#7d7257';x.save();x.translate(a,b);x.scale(sx*FLIP,1);[46,31,16].forEach((r,i)=>{const on=i>=3-n;x.strokeStyle=on?C1:'#2a313c';x.lineWidth=on?8:6;if(on&&lit>.02){x.shadowColor=GL;x.shadowBlur=10*lit}x.beginPath();x.arc(0,0,r,.55,5.75);x.stroke();x.shadowBlur=0;
  if(on&&i===3-n)for(let k=0;k<crack;k++){const g=[2.6,4.2,1.4][k];ln([[Math.cos(g)*(r-9),Math.sin(g)*(r-9)],[Math.cos(g+.16)*r,Math.sin(g+.16)*r],[Math.cos(g-.05)*(r+10),Math.sin(g-.05)*(r+10)]],4,C2)}});if(n>0)ln([[0,2],[0,15]],7,C1);x.restore()}
function drawHall(gone){
  // below: dark, and lit where he can reach
  x.fillStyle='#12151c';x.fillRect(0,0,HW,LOW);for(let r=0;r<3;r++)for(let i=0;i<6;i++)rr(-40+i*84+(r%2)*42,40+r*80,82,78,4,'#171b24');
  const lit=[0,1,2,3,4].map(i=>gone[i]||gone[i-1]||gone[i+1]);
  gone.forEach((g,i)=>{if(!g)return;const a=mid(i)-38,L=x.createLinearGradient(0,0,0,LOW);L.addColorStop(0,'rgba(255,217,138,.42)');L.addColorStop(1,'rgba(255,217,138,.13)');x.fillStyle=L;x.beginPath();x.moveTo(a,TH);x.lineTo(a+76,TH);x.lineTo(a+152,LOW);x.lineTo(a-76,LOW);x.fill()});
  rr(-60,LOW,HW+120,500,0,'#3b4350');lit.forEach((l,i)=>{x.fillStyle=l?'#ffd98a':'#566071';x.fillRect(mid(i)-38,LOW,76,l?6:4)});x.fillStyle='#566071';x.fillRect(-60,LOW,90,4);x.fillRect(410,LOW,90,4);
  // the sills that hold the slabs
  rr(-60,0,90,TH,0,'#566071');rr(410,0,90,TH,0,'#566071');x.fillStyle='#8390a3';x.fillRect(-60,0,90,5);x.fillRect(410,0,90,5);rr(-60,TH,72,LOW-TH,0,'#2b323f');rr(428,TH,72,LOW-TH,0,'#2b323f')}
function drawSlab(i,o={}){const a=mid(i)-38,s=(o.shake||0)*Math.sin(T0*70);x.save();x.translate(s,o.y||0);rr(a+1,0,74,TH,4,'#7d8696',GD);x.fillStyle='#a3adba';x.fillRect(a+3,1,70,5);
  // cracked from the start: a crack gives. In its last breath they light up
  const c=o.crack||0,g=c>0?GOLD:'#39404c';for(const p of[[[12,0],[20,12],[14,22],[24,34]],[[44,0],[38,10],[50,20],[46,34]],[[62,6],[56,16],[64,26]]])ln(p.map(q=>[a+q[0],q[1]]),2.2+2.4*c,g);x.restore()}
function drawPlace(i,st){const a=mid(i),b=LOW-58,l=st==='lit',c=st==='cracked',d=st==='done';x.save();if(FLIP<0){x.translate(a,0);x.scale(-1,1);x.translate(-a,0)}if(st==='dark')x.globalAlpha=.4;el(a,b,27,27,d?'#20252f':'#2b323f',GD);
  if(!d)for(const r of[20,12]){x.strokeStyle=c?GOLD:l?GL:'#4c7f7c';x.lineWidth=5;x.beginPath();x.arc(a,b,r,.5,5.8);x.stroke()}
  if(c)for(const p of[[[-20,-14],[-6,-4],[-10,8]],[[18,-12],[6,2],[12,16]]])ln(p.map(q=>[a+q[0],b+q[1]]),3,'#fff6dc');
  if(d)for(const p of[[[-16,-10],[-2,0],[-8,16]],[[14,-14],[4,0],[14,12]]])ln(p.map(q=>[a+q[0],b+q[1]]),3,'#4a5464');x.restore()}
const drawPrint=(a,b,q)=>{if(q<=0)return;x.save();x.strokeStyle=GOLD;x.lineWidth=4;x.globalAlpha=.95;x.beginPath();x.ellipse(a,b-2,10+30*q,3+7*q,0,0,7);x.stroke();x.globalAlpha=.3;el(a,b-2,10,3.5,GOLD);x.restore()};
// an arm in two thick pieces, the joint a ball
const limb=(p,w=36)=>{ln(p,w+6,GD);ln(p,w,ST2);for(const q of p.slice(1,-1))el(q[0],q[1],w*.62,w*.62,ST3,GD)};
// the hand itself, wrist at 0,0, fingers down: spread, four fingers, bent by the list b
function paw(a,b,rot,bend,o={}){x.save();x.translate(a,b);x.rotate(rot);rr(-34,-8,68,46,18,ST2,GD);for(let i=0;i<4;i++){const q=-25+i*16.6,e=bend[i]||0;ln([[q,30],[q+(i-1.5)*3,50],[q+(i-1.5)*3+e*13,68-Math.abs(e)*7]],17,GD);ln([[q,30],[q+(i-1.5)*3,50],[q+(i-1.5)*3+e*13,68-Math.abs(e)*7]],12.5,ST3)}
  if(!o.fist)ln([[-34,10],[-50,24]],17,GD),ln([[-34,10],[-50,24]],12.5,ST3);x.restore()}
function drawHand(o){const k=o.k||0,a=o.x,b=o.y||0,f=o.f||1,side=a<220?-1:1,sh=[220+side*176,-150];
  if(o.act==='elbow'||o.act==='reach'){const to=o.to??a;let ha,hb,rot,bend;
    if(o.act==='elbow'){ha=a+Math.sin(k*2.1)*34;hb=o.found?mix(150,(o.foundY??LOW-90)-62,ez(cl(k))):128+Math.sin(k*3.3)*16;rot=-Math.sin(k*2.1)*.32;bend=[0,1,2,3].map(i=>Math.sin(k*7+i*1.3)*.9)}
    else{const v=ez(cl(k));ha=mix(a,to,v);hb=mix(90,LOW-106,v);rot=0;bend=[-.2,-.1,.1,.2]}
    // the arm above, lying in the hole at the elbow; then the forearm inside it
    limb([sh,[a+side*46,-66],[a,14]],38);limb([[a,14],[ha,hb]],32);paw(ha,hb,rot,bend);
    // the edge of the hole lies over the arm
    return}
  if(o.act==='pat'){const v=Math.sin(cl(k)*Math.PI*2)**2,ha=o.to??a,hb=(o.toY??LOW-90)-74+10*v;limb([sh,[a+side*46,-66],[a,14]],38);limb([[a,14],[ha,hb]],32);paw(ha,hb,0,[.1,0,0,-.1]);return}
  if(o.act==='tock'){const q=Math.abs(Math.sin(cl(k)*Math.PI*2)),hb=b-66-q*34;const e=a<130?58:a>310?-58:side*70;limb([sh,[a+e,hb-78],[a,hb]],38);x.save();x.translate(a,hb);rr(-32,-10,64,52,18,ST2,GD);for(let i=0;i<4;i++)rr(-31+i*16,24,15,26,7,ST3,GD);x.restore();return}
  if(o.act==='fist'){const q=cl(k),p=a-f*(1-q)*62,h=b-54-(1-q)*26;limb([[220-f*150,-160],[p-f*92,h-46],[p-f*22,h]],38);rr(p-34,h-32,70,64,20,ST2,GD);for(let i=0;i<4;i++)rr(p+f*20-13,h-31+i*15.5,26,14,6,ST3,GD);return}
  if(o.act==='palm'){const v=ez(cl(k));if(v<.5){const l=v*2;limb([sh,[a+side*108,-74-l*30],[a+side*46,b-20-l*20]],38);x.save();x.translate(a,b-14-l*34);x.rotate(side*l*1.2);rr(-42,-10,84,24,11,ST2,GD);el(0,-7,24,5,'#7d8a9c');for(let i=0;i<4;i++){const q=-side*(44+i*1);rr(q-(side>0?26:0),-9+i*5-4,26,8,4,ST3,GD)}x.restore();return}
    x.save();x.translate(a,b);x.scale(1,.6+.4*(v*2-1));x.translate(-a,-b);drawHand({...o,act:'stand',k:0});x.restore();return}
  // on two fingers, as in the minute before the fight
  const up=o.act==='hop'?Math.sin(Math.PI*cl(k))*120:o.up||0,y=b-up,w=o.act==='stand'&&o.walk?Math.sin(o.walk)*13:0;limb([sh,[a+side*64,y-160],[a,y-98]],38);
  for(const[q,d]of[[-12,-9+w],[12,11-w]]){ln([[a+q,y-58],[a+d,y-28],[a+d+f*3,y-7]],19,GD);ln([[a+q,y-58],[a+d,y-28],[a+d+f*3,y-7]],14,ST3)}rr(a-34,y-104,68,52,19,ST2,GD);
  if(o.finger){ln([[a+f*24,y-84],[a+f*32,y-134]],18,GD);ln([[a+f*24,y-84],[a+f*32,y-134]],13,'#aeb8c6')}else{ln([[a+f*26,y-76],[a+f*42,y-64]],18,GD);ln([[a+f*26,y-76],[a+f*42,y-64]],13,ST3)}}
// what lies in front of an arm in a hole: draw it after drawHand. The lip of the slabs beside it
function drawLip(i){x.fillStyle='#a3adba';for(const d of[-1,1]){const a=mid(i)+d*38;ln([[a,2],[a+d*10,2]],6,'#a3adba')}}

function drawCovered(i,crack=0){const a=mid(i),b=LOW-58;x.save();x.translate(a+3,b+2);x.rotate(-1.18);x.translate(-a,-TH/2);drawSlab(i,{crack});x.restore();
  // the foot of it: two broken pieces, as high as he has to walk
  x.lineJoin='round';for(const p of[[[-37,0],[-31,-19],[-12,-27],[2,-14],[5,0]],[[0,0],[6,-24],[22,-31],[33,-17],[37,0]]]){x.beginPath();p.forEach((q,k)=>k?x.lineTo(a+q[0],LOW+q[1]):x.moveTo(a+q[0],LOW+q[1]));x.closePath();x.fillStyle='#7d8696';x.fill();x.strokeStyle=GD;x.lineWidth=2.4;x.stroke()}
  ln([[a-30,LOW-18],[a-13,LOW-25]],4,'#a3adba');ln([[a+8,LOW-23],[a+21,LOW-29]],4,'#a3adba');if(crack)ln([[a+14,LOW-26],[a+19,LOW-14],[a+13,LOW-3]],2.2+2.4*crack,GOLD)}
function drawStump(a,b,h){const w=b-a,P=[[0,0],[.06,-.82],[.2,-1],[.36,-.78],[.5,-.95],[.66,-.6],[.8,-.66],[1,0]];x.save();x.lineJoin='round';x.beginPath();P.forEach((q,k)=>k?x.lineTo(a+q[0]*w,q[1]*h):x.moveTo(a+q[0]*w,q[1]*h));x.closePath();x.fillStyle='#8b95a4';x.fill();x.strokeStyle=GD;x.lineWidth=2.6;x.stroke();
  // the broken side is lighter, the old top still has its moss
  ln([[a+.36*w,-.72*h],[a+.42*w,-.4*h],[a+.34*w,-.12*h]],2.2,'#39404c');ln([[a+.68*w,-.52*h],[a+.62*w,-.25*h]],2.2,'#39404c');ln([[a+.1*w,-.78*h],[a+.2*w,-.93*h]],4,'#b6bfcb');el(a+.16*w,-.92*h,w*.13,4,'#6f8f4a');for(const[q,r]of[[-.16,4],[1.12,5],[1.28,3]])el(a+q*w,-r*.7,r,r*.8,'#7d8696',GD);x.restore()}

// round 1's slab, whole: he walks up on it. x a to b, high px. A thing that lies ON the floor, not a part of it: its own shadow, a bright edge. warm 0..1: the hand lifts, get up here
function drawSlope(a,b,h,warm=0){const w=cl(warm),P=[[a-4,0],[a+24,-h],[b-24,-h],[b+4,0]],path=()=>{x.beginPath();P.forEach((q,k)=>k?x.lineTo(...q):x.moveTo(...q));x.closePath()};x.save();x.lineJoin='round';
  el((a+b)/2,4,(b-a)/2+20,9,'rgba(12,15,22,.6)');if(w){x.save();x.globalAlpha=w;x.shadowColor=GOLD;x.shadowBlur=26;path();x.fillStyle=GOLD;x.fill();x.fill();x.restore()}
  path();const L=x.createLinearGradient(0,-h,0,0);L.addColorStop(0,tint('#c3ccd8','#ffe6ad',w));L.addColorStop(1,tint('#7b8697','#b98f4c',w));x.fillStyle=L;x.fill();x.strokeStyle=GD;x.lineWidth=3;x.stroke();
  ln([[a+1,-3],[a+26,-h+2],[b-26,-h+2],[b-1,-3]],5,tint('#f2f5f9',GOLD,w));ln([[a+58,-h+7],[a+66,-h*.45],[a+56,-3]],2.4,'#4a5464');ln([[a+98,-h+7],[a+92,-h*.4]],2.4,'#4a5464');x.restore()}
const tint=(p,q,k)=>{const n=v=>{const h=v.length<5?[...v.slice(1)].map(e=>e+e).join(''):v.slice(1);return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))},A=n(p),B=n(q);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*k))})`};
// a wave that runs along the floor: a low white crest with grit in it
function drawWave(a,h,d,v=1){x.save();x.globalAlpha=cl(v);x.fillStyle='#e8ecf2';x.beginPath();x.moveTo(a-d*26,0);x.quadraticCurveTo(a-d*4,-h*.5,a+d*3,-h*1.05);x.quadraticCurveTo(a+d*18,-h*.9,a+d*13,-h*.35);x.quadraticCurveTo(a+d*12,-2,a+d*18,0);x.fill();for(let i=0;i<4;i++)el(a-d*(8+i*8),-h*.5-Math.abs(Math.sin(T0*14+i*2))*h*.7,2.6,2.6,'#aeb8c6');x.restore()}
