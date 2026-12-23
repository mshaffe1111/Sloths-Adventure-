// 7-10, ROUND 3, "let him finish": the drawing for DIRECT-54's rule (SCOUT-W7, 12-23). It decides nothing. World px, 440 wide, y DOWN, the floor 0. Needs films.js, brow.js, hand.js.
//   drawRoom3()                       the floor, the two steps up each wall, the ledge in the middle, the plain stone. ROOM3 has the measures (y up), from w7-boss3-page; the stairs as DIRECT-54 turned them, 6:41 PM: they rise toward the middle
//                                     THE MIDDLE LEDGE IS HIS OTHER HAND, held out flat for Pokey, palm up. He sits up straight: drawBack({ up: ROOM3.up }). The view: from 560 over the floor to 110 under it
//   drawEar(k)                        his hand goes up behind his ear, k 0..1. After drawBack, before drawRoom3. At 1 it cups the ear and moves a little by itself
//   drawScratch(k)                    he scratches his chest, slowly; k = seconds, for as long as you call it. drawBack({ lids: 1, smile: 1 }) with it
//   pokeyScratch(p, k)                Pokey, his hand on his belly, two strokes a second; p as for pokey()
//   drawSpot(x, y, state, n, beat)          a place to knock on: 'dark', 'lit', 'laid' (n = its number, and as many dots round the rim), 'done'. x, y = its middle. beat 0..1: it flares up once (the places in their order, for who can't read numbers): spotBeat(still, n)
//   drawRingFalls(t)                  the last ring breaks: t = seconds since. All three rings of his chest spring apart, fall, bounce on the floor, roll away. 0 to 3.2 s; after drawRoom3, before Pokey
//   drawRoad(points, o)               points [[x, y], ...]; o.run 0..1: how far his light has come (left out: no light); o.pale: a road that no longer counts; o.hit [x, y]: where he met Pokey
const ROOM3={stone:[168,272,26],steps:[[84,146,172],[294,356,172],[50,104,86],[336,390,86]],ledge:[132,308,258],spots:[[24,62],[220,326],[416,62]],up:130,start:[220,26]};
function drawBlock3(a,b,h,t=22){rr(a,-h,b-a,t,6,'#7d8696',GD);x.fillStyle='#a3adba';x.fillRect(a+3,-h+1,b-a-6,5)}
function drawRoom3(){rr(-900,0,2200,900,0,'#3b4350');rr(-900,0,2200,TH,0,'#566071');x.fillStyle='#8390a3';x.fillRect(-900,0,2200,5);
  for(let i=0;i<5;i++)for(const d of[1,2])if(i)ln([[30+76*i,7],[30+76*i,TH-2]],2.4,'#454e5c'); // he has put the slabs back, one beside the other, tidily
  const W3='#39414e';rr(-600,-1200,606,1200,0,W3,GD);rr(434,-1200,606,1200,0,W3,GD);
  drawPalm(...ROOM3.ledge); // his arm behind the steps: nothing may hide a foothold
  for(const[a,b,h]of ROOM3.steps){const l=a<220;ln([[l?6:434,-h+14],[l?a+12:b-12,-h+14]],16,GD);ln([[l?6:434,-h+14],[l?a+12:b-12,-h+14]],11,'#566071');drawBlock3(a,b,h)}
  
  // the plain stone: smooth, pale, no crack, no moss, no face. It never moves
  {const[a,b,h]=ROOM3.stone;x.beginPath();x.moveTo(a-2,0);x.quadraticCurveTo(a+10,-h-2,a+30,-h);x.lineTo(b-30,-h);x.quadraticCurveTo(b-10,-h-2,b+2,0);x.closePath();x.fillStyle='#b3bbc6';x.fill();x.strokeStyle=GD;x.lineWidth=2.6;x.stroke();ln([[a+32,-h+4],[b-32,-h+4]],4,'#d5dae1')}}
// his other hand as the ledge: the arm comes up from his left, the palm lies flat, the four fingers side by side to the right
function drawPalm(a,b,h){limb([[52,-128],[34,-212],[a+16,-h+20]],34);for(let i=3;i>=0;i--){rr(b-74-i*2,-h+i*5.5,72+i*2,15,7,ST3,GD)}rr(a,-h,b-a-62,34,13,ST2,GD);x.fillStyle='#a3adba';x.fillRect(a+12,-h+1,b-a-22,4);ln([[a+24,-h+4],[a+10,-h-14]],16,GD);ln([[a+24,-h+4],[a+10,-h-14]],11,ST3)}
function drawEar(k){const v=ez(cl(k)),m=v>.98?Math.sin(T0*1.7)*2.5:0,sh=[392,-128];const U=ROOM3.up;rr(396,-316-U,26,62,11,ST2,GD);rr(402,-304-U,12,38,6,'#424b59'); // the ear itself
  const ha=[mix(330,418,v)+m,mix(-70,-262-U,v)],el0=[mix(378,434,v),mix(-60,-236,v)];limb([sh,el0,ha],34);
  x.save();x.translate(ha[0],ha[1]);x.rotate(mix(1.1,-.16,v)+m*.02);rr(-26,-46,52,50,18,ST2,GD);for(let i=0;i<4;i++){const q=-19+i*12.6;ln([[q,-42],[q-3,-68],[q-9,-84+Math.abs(i-1.5)*5]],14,GD);ln([[q,-42],[q-3,-68],[q-9,-84+Math.abs(i-1.5)*5]],9.5,ST3)}x.restore()}
function drawScratch(k){const w=Math.sin(k*3.6),up=ez(cl(k/.5)),a=mix(350,312,up)+w*24*up,b=mix(-40,-104,up)+Math.cos(k*3.6)*5,e=[410+w*4,-30+w*4];limb([[396,-150],e,[a+42,b+14]],38);
  x.save();x.translate(a,b);x.rotate(-1.75+w*.1);x.scale(.92,.92);paw(0,-34,0,[.5+w*.5,.4+w*.5,.3+w*.5,.2+w*.5]);x.restore();
  if(up>=1)for(const d of[-1,0,1]){const q=(k*1.15+d*.33)%1;al(.8*(1-q),()=>el(a-38+d*9,b+8+q*88,3,3,'#aeb8c6'))}} // a little dust comes off him
function pokeyScratch(p,k){const f=p.f||1,q=Math.sin(k*12.57);pokey({...p,go:0,air:0},{f});x.save();x.translate(p.x,p.y);ln([[f*13,-46],[f*20,-33],[f*4+q*5,-27+Math.abs(q)*3]],13,'#5f3c20');ln([[f*13,-46],[f*20,-33],[f*4+q*5,-27+Math.abs(q)*3]],9.5,'#8a5a34');for(const s of[-6,6]){el(f*3+s,-63,6,4.6,'#8a5f3c');ln([[f*4+s-4,-62],[f*4+s,-60],[f*4+s+4,-62]],2.2,'#120b06')}x.restore()}
// the places flare one after the other in the order he laid them, once, while he stands still for the breath: 0.45 s each, the first after 0.35 s
const spotBeat=(still,n)=>n?Math.sin(Math.PI*u(still,.35+(n-1)*.45,.35+n*.45)):0;
function drawSpot(a,b,st,n,beat=0){if(beat>0){x.save();x.shadowColor=GOLD;x.shadowBlur=30*beat;x.strokeStyle='#fff1b8';x.globalAlpha=beat;x.lineWidth=6;x.beginPath();x.arc(a,b,26+12*beat,0,7);x.stroke();x.restore()}
  x.save();x.translate(a-mid(0),b-(LOW-58));drawPlace(0,st==='laid'?'lit':st);x.restore();if(st==='laid'){x.save();el(a,b,23,23,'#2b2413');x.strokeStyle=GOLD;x.lineWidth=5;x.shadowColor=GOLD;x.shadowBlur=12;x.beginPath();x.arc(a,b,23,0,7);x.stroke();x.shadowBlur=0;x.fillStyle='#fff1b8';x.font='800 28px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';upright(a,()=>x.fillText(n,a,b+1.5));for(let i=0;i<n;i++){const g=1.571+(i-(n-1)/2)*.52;el(a+Math.cos(g)*36,b+Math.sin(g)*36,5,5,'#fff1b8',GD)}x.restore()}}
function drawRoad(pts,o={}){if(pts.length<2)return;x.save();x.lineCap=x.lineJoin='round';const path=()=>{x.beginPath();pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]-6):x.moveTo(q[0],q[1]-6))};x.strokeStyle=o.pale?'rgba(174,184,198,.16)':'rgba(255,217,138,.2)';x.lineWidth=13;path();x.stroke();x.strokeStyle=o.pale?'#8d98a8':GOLD;x.lineWidth=4.5;x.setLineDash([1,11]);path();x.stroke();x.setLineDash([]);
  if(o.run!==undefined){const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const v=cl(o.run)*L[L.length-1];let i=1;while(i<L.length-1&&L[i]<v)i++;const q=(v-L[i-1])/((L[i]-L[i-1])||1),a=mix(pts[i-1][0],pts[i][0],q),b=mix(pts[i-1][1],pts[i][1],q)-6;
    x.strokeStyle='#fff1b8';x.lineWidth=5;x.beginPath();pts.slice(0,i).forEach((z,j)=>j?x.lineTo(z[0],z[1]-6):x.moveTo(z[0],z[1]-6));x.lineTo(a,b);x.stroke();x.shadowColor=GOLD;x.shadowBlur=18;el(a,b,7.5,7.5,'#fffbe8')}
  if(o.hit){x.shadowBlur=0;x.strokeStyle='#ff6b57';x.lineWidth=5;x.beginPath();x.arc(o.hit[0],o.hit[1]-40,40,0,7);x.stroke()}x.restore()}

function drawRingFalls(t){if(t<0||t>3.2)return;const cx=220,cy=-92;x.save();
  if(t<.34){const f=t/.34;x.globalAlpha=1-f*.6;x.strokeStyle='#fff6dc';x.shadowColor=GOLD;x.shadowBlur=30;for(const r of[16,31,46]){x.lineWidth=9;x.beginPath();x.arc(cx,cy,r*(1+f*.12),0,7);x.stroke()}x.restore();return}
  const v=t-.34;x.globalAlpha=1-cl((t-2.4)/.8);[46,31,16].forEach((r,i)=>{for(let k=0;k<3;k++){const g=.55+(k+.5)*1.733,sx=Math.cos(g)*(60+r*1.5)+(k-1)*26,sy=-150-r-i*30+Math.sin(g)*70,G=760;let px=cx+Math.cos(g)*r+sx*v,y0=cy+Math.sin(g)*r,py=y0+sy*v+G*v*v/2;
      const tf=(-sy+Math.sqrt(sy*sy+2*G*(-10-y0)))/G;if(v>tf){const w=v-tf,u2=210-i*30,tb=2*u2/G;px=cx+Math.cos(g)*r+sx*tf+sx*.55*w;py=w<tb?-10-u2*w+G*w*w/2:-10}
      const on=i===2,rot=g*0+(sx>0?1:-1)*v*(5+i*2);x.save();x.translate(px,py);x.rotate(rot);x.translate(-Math.cos(g)*r,-Math.sin(g)*r);x.lineCap='round';x.strokeStyle=GD;x.lineWidth=13;x.beginPath();x.arc(0,0,r,g-.72,g+.72);x.stroke();x.strokeStyle=on?GL:'#4c7f7c';if(on){x.shadowColor=GL;x.shadowBlur=14}x.lineWidth=8;x.beginPath();x.arc(0,0,r,g-.72,g+.72);x.stroke();x.restore()}});x.restore()}
