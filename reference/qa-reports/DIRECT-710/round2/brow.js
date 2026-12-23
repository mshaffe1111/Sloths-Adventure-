// 7-9, HALL 9: how he comes together behind DIRECT-54's rule (SCOUT-W7, 12-23). Only the drawing; nothing here decides anything.
// Needs films.js (x, el, rr, ln, al, cl, u, ez, mix, E). World px: the hall 660 wide, x 0 to 660, y DOWN.
//   drawFace({ x, y, tilt, left, right, open })   the great face; its flat top is the floor they stand on (y = the top's middle). tilt in radians, + = right end down.
//                                                 left, right 0..1: how deep that side frowns (the heavy side). open 0..1: the eyes, at the very end
//   drawPart(name, x, y, glow)                    foot, knee, belt, chest, hand: middle of its top. Each lies across the whole of him
//   drawWords(y, v)                               GOOD., and then the whole sentence on the wall. v = seconds since his eyes stand open
//   drawTips(side, y, v)                          his fingertips in the wall, a breath before he shoves: v 0..1. side -1 left, 1 right
const G='#4a5361',GD='#2a2f39',GL='#69e0d2',GOLD='#ffd98a',HALL=660,FACE={w:460,h:236},STACK=[['foot',64],['knee',84],['belt',54],['chest',150]];
const PARTH={foot:64,knee:84,belt:54,chest:150,hand:58};
function drawFace(o){const w=FACE.w,h=FACE.h;x.save();x.translate(o.x,o.y);x.rotate(o.tilt||0);
  rr(-w/2,0,w,h,34,G,GD);x.fillStyle='#8390a3';x.fillRect(-w/2+14,0,w-28,6);
  // the forehead: two furrows a side. They frown on the heavy side and go smooth when it is level
  for(const[d,v]of[[-1,o.left||0],[1,o.right||0]]){for(const k of[0,1]){const y=34+k*20,b=v*(34-k*8);al(.35+.65*v,()=>{x.strokeStyle=v>.05?GOLD:'#3a414d';x.lineWidth=6;x.lineCap='round';x.beginPath();x.moveTo(d*190,y-b*.5);x.quadraticCurveTo(d*110,y-b*.3,d*34,y+b);x.stroke()})}
    // the brow over the eye comes down with it
    x.save();x.translate(d*108,92-(o.open||0)*16);x.rotate(d*(.05-.34*v+.14*(o.open||0)));rr(-70,-13,140,26,12,'#394150',GD);x.restore();
    const op=o.open||0;if(op<.06){ln([[d*108-44,132],[d*108,142],[d*108+44,132]],7,GD)}else{x.save();x.beginPath();x.ellipse(d*108,130,46,30*op,0,0,7);x.fillStyle='#fff6dc';x.fill();x.strokeStyle=GD;x.lineWidth=5;x.stroke();x.clip();el(d*108+(o.look||0)*16,126-8*(1-op),15,18,'#1c2230');el(d*108+(o.look||0)*16+5,120,4,5,'#fff');x.restore()}}
  rr(-26,104,52,66,14,'#566071',GD);const m=o.open||0;if(m<.06)rr(-74,192,148,12,8,GD);else{x.strokeStyle=GD;x.lineWidth=13;x.lineCap='round';x.beginPath();x.moveTo(-78,192);x.quadraticCurveTo(0,192+34*m,78,192);x.stroke()}
  // moss, and the rune he has everywhere
  for(const[a,b]of[[-206,2],[-150,1],[176,2]])el(a,b,24,7,'#6f8f4a');x.restore()}
// the hands come in FOLDED, one closed piece, and only open to his two sides as they drop (g going from 1 to 0): spread 0 folded, 1 at his sides
function drawPart(n,a,b,g=0,spread=n==='hand'&&g?ez(cl((1-g)*1.25)):0){x.save();x.translate(a,b);const w=n==='chest'?420:n==='belt'?330:n==='knee'?400:n==='foot'?440:250,h=PARTH[n];
  if(n==='foot'){for(const d of[-1,1]){rr(d*122-98,0,196,h,20,G,GD);for(let i=0;i<4;i++)rr(d*122-90+i*46,h-28,42,28,10,'#5a6474',GD)}}
  else if(n==='knee'){for(const d of[-1,1]){rr(d*108-92,0,184,h,40,G,GD);el(d*108,h*.5,38,30,'#5a6474',GD)}}
  else if(n==='belt'){rr(-w/2,0,w,h,14,'#3d4552',GD);rr(-34,-4,68,h+8,10,'#5a6474',GD);ln([[-14,14],[0,h-14],[14,14]],6,GL)}
  else if(n==='chest'){rr(-w/2,0,w,h,46,G,GD);for(const d of[-1,1])el(d*(w/2-10),44,48,48,'#5a6474',GD);x.strokeStyle=GL;x.lineWidth=7;x.beginPath();x.arc(0,74,30,.6,5.7);x.stroke();ln([[0,74],[0,104]],7,GL)}
  else if(spread<.03){for(const d of[-1,1]){rr(d<0?-125:5,4,120,h-4,18,'#5a6474',GD)}for(let i=0;i<6;i++){const o=i%2;rr(-57+i*19,o?-2:4,22,h+2,10,o?'#6a7585':'#758194',GD)}}
  else{const e=mix(62,224,spread);for(const d of[-1,1]){rr(d*e-46,0,92,h,18,'#5a6474',GD);for(let i=0;i<4;i++)rr(d*e-44+i*22.5,h-24,20,34,9,'#6a7585',GD)}}
  if(g&&spread<.03)al(g*.8,()=>{x.strokeStyle=GOLD;x.lineWidth=5;x.beginPath();x.moveTo(-w/2+10,3);x.lineTo(w/2-10,3);x.stroke()});x.restore()}
function drawTips(d,y,v){if(v<=0)return;const a=d<0?0:HALL;for(let i=0;i<4;i++){const o=6+26*v+(i%2)*4;rr(d<0?a-20:a-o,y+i*19,20+o,16,8,'#6a7585',GD);al(.5+.5*Math.sin(T0*9),()=>el(a-d*(o-7),y+i*19+8,4,4,GOLD))}}
// him whole, sitting: feet on the floor at y = F, the face on top of the chest. Returns the y of the face's top
function drawWhole(F,o={}){let y=F;const at={};for(const[n,h]of STACK){y-=h-6;at[n]=y}for(const[n]of[...STACK].reverse())if(!o.only||o.only.includes(n))drawPart(n,HALL/2,at[n],0);if(!o.only||o.only.includes('hand'))drawPart('hand',HALL/2,at.belt+6,0,1);return{top:y-FACE.h+8,at}}

// RULED by the lead, 6:11 PM: his eyes, 2.0 s with nothing else, then GOOD., then the other eight in the order Pokey met them; his thumb is free, and they go on if he walks off.
// GOOD. stands in its own place from the start, the last of the nine, so that the rest fills up before it: good, and then not very good.
// y = the face's top; v = seconds since his eyes stand open. WORDS.end = when the last one is lit
const WORDS={good:2,first:3.4,each:.28,end:3.4+8*.28+.3};
function drawWords(y,v){const W=[['MIND','THE','STEP.','THE','FLOOR'],['IS','NOT','VERY','GOOD.']];if(v<WORDS.good)return;x.save();x.textAlign='left';x.font='700 38px system-ui,sans-serif';x.fillStyle='#fff1b8';let n=0;
  W.forEach((q,k)=>{const w=q.map(z=>x.measureText(z).width),all=w.reduce((a,b)=>a+b,0)+(q.length-1)*18;let a=HALL/2-all/2;q.forEach((z,i)=>{const last=z==='GOOD.',t0=last?WORDS.good:WORDS.first+n++*WORDS.each,on=ez(u(v,t0,t0+.35));
    if(on>0){x.shadowColor='#ffd98a';x.shadowBlur=4+26*on*(1-u(v,t0+.35,t0+1.1));al(on,()=>x.fillText(z,a,y-172+k*50));x.shadowBlur=0}a+=w[i]+18})});x.restore()}
