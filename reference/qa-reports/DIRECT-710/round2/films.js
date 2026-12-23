// the little films: what w7-ideas-page and w8-picks-page draw with (SCOUT-W7, 12-23). World 640 by 400, y DOWN, Pokey 84 tall. way() is a walk with hops in it.
const E='#343943',ST='#8f99a9',WATER='#4fae8c';let x,T0=0;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),u=(t,a,b)=>cl((t-a)/(b-a)),ez=v=>v*v*(3-2*v),mix=(a,b,v)=>a+(b-a)*v;
const el=(a,b,r,s,f,o)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,Math.abs(r),Math.abs(s),0,0,7);x.fill();if(o){x.strokeStyle=o;x.lineWidth=2;x.stroke()}};
const rr=(a,b,w,h,r,f,o)=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,w,h,r);x.fill();if(o){x.strokeStyle=o;x.lineWidth=2.4;x.stroke()}};
const ln=(p,w,f)=>{x.strokeStyle=f;x.lineWidth=w;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((v,i)=>i?x.lineTo(v[0],v[1]):x.moveTo(v[0],v[1]));x.stroke()};
const al=(a,f)=>{x.save();x.globalAlpha*=cl(a);f();x.restore()};
// a way: [t0,t1,x0,y0,x1,y1,height of the hop or 0]. Between two of them he stands
function way(t,W){let r={x:W[0][2],y:W[0][3],f:1,go:0,air:0};for(const[a,b,p,q,c,d,h]of W){if(t<a)break;const v=u(t,a,b);r={x:mix(p,c,v),y:mix(q,d,v)-(h?4*h*v*(1-v):0),f:c<p?-1:c>p?1:r.f,go:v<1&&!h,air:v<1&&!!h}}return r}
function pokey(p,o={}){const f=o.f||p.f,br='#b3763f',dk='#8a5a34',w=p.air?6:p.go||o.trot?Math.sin(T0*13)*7:0;x.save();x.translate(p.x,p.y);
  ln([[-7,-18],[-8+w,-3]],10,dk);ln([[7,-18],[8-w,-3]],10,dk);el(0,-33,18,23,br);el(f*3,-31,11,15,'#ecd2a4');ln(o.knock?[[f*4,-42],[f*26,-44]]:[[-f*2,-44],[f*15,-26-w*.5]],10,dk);
  el(0,-64,20,18,br);el(f*3,-62,14,12,'#f3e2bf');for(const s of[-6,6]){el(f*3+s,-63,5.5,4,'#6d4526');el(f*4+s,-63,2.2,2.6,'#120b06')}el(f*4,-57,3,2.2,'#120b06');al(.3,()=>el(-f*20,-72,11,11,'#ffe08a'));el(-f*20,-72,4,4,'#fff1b8');x.restore()}
// a sentry: hat 0..1 lifted, shut: asleep, dust: how deep it lies on his feet
function sentry(a,b,o={}){const st=o.shut?'#838b97':'#a0a8b5',ed='#3a3f49',w=o.go?Math.sin(T0*9)*7:0,h=(o.hat||0)*20,f=o.f||1;x.save();x.translate(a,b);
  ln([[-7,-16],[-7+w,-4]],10,ed);ln([[7,-16],[7-w,-4]],10,ed);ln([[-7,-16],[-7+w,-4]],7,st);ln([[7,-16],[7-w,-4]],7,st);rr(-16,-58,32,44,7,st,ed);rr(-14,-84,28,27,7,st,ed);
  if(o.shut)for(const q of[-6,6])ln([[q-3,-70],[q+3,-70]],2.6,'#23262d');else for(const q of[-5,6])el(f*3+q,-71,2.8,3.4,'#23262d');if(o.arms)for(const s of[0,8])ln([[f*12,-48+s],[f*36,-54+s]],7,ed);
  if(h>2)ln([[f*14,-50],[f*22,-70],[f*13,-88-h*.6]],6,ed);rr(-17,-90-h,34,7,3,'#6d7582',ed);rr(-11,-106-h,22,17,4,'#6d7582',ed);
  if(o.dust){x.fillStyle='#d8cdb4';x.beginPath();x.moveTo(-26,2);x.quadraticCurveTo(-12,-14*o.dust,0,-12*o.dust);x.quadraticCurveTo(14,-15*o.dust,26,2);x.fill()}x.restore()}
// a stone with a face: open 0..1
function face(a,b,w,h,open,o={}){rr(a-w/2,b,w,h,8,o.col||ST,E);x.fillStyle='#b4bcc8';x.fillRect(a-w/2+8,b,w-16,4);const s=w*.17,y=b+h*.52;for(const d of[-1,1]){if(open<.15)ln([[a+d*s-6,y],[a+d*s,y+3],[a+d*s+6,y]],2.6,E);else{el(a+d*s,y,6.5,6.5*open,'#fff6dc',E);el(a+d*s,y,2.4,2.8*open,E)}}}
const plain=(a,b,w,h=22)=>{rr(a,b,w,h,3,'#5b6373');x.fillStyle='#a3abba';x.fillRect(a,b,w,5)};
// a great round head seen from the side or the front. look -1..1, bite 0..1
function head(a,b,r,rot,o={}){x.save();x.translate(a,b);x.rotate(rot);el(0,0,r,r,ST,E);const l=(o.look||0)*r*.22;if(o.ears)for(const d of[-1,1])rr(d*r*.98-r*.13,-r*.3,r*.26,r*.5,8,'#7d8696',E);
  for(const d of[-1,1]){el(l+d*r*.34,-r*.2,r*.16,r*.16*(o.shut?.25:1),'#fff6dc',E);el(l*1.4+d*r*.34,-r*.2,r*.06,r*.07*(o.shut?.3:1),E);ln([[l+d*r*.18,-r*.46],[l+d*r*.52,-r*.43]],r*.09,E)}rr(l-r*.1,-r*.16,r*.2,r*.34,6,'#7d8696',E);
  const m=o.bite||0;rr(l-r*.34,r*.36-m*4,r*.68,r*(.1+m*.36),5,'#2b2f38',E);if(m>.2)for(let i=0;i<4;i++)rr(l-r*.3+i*r*.155,r*.37-m*4,r*.12,r*.1,2,'#e9e4d6');x.restore()}
const breath=(t,t0,a,b,r=20)=>{const v=u(t,t0,t0+2);if(t<t0||v>=1)return;x.lineWidth=5;x.strokeStyle='rgba(255,217,138,.3)';x.beginPath();x.arc(a,b,r,0,7);x.stroke();x.strokeStyle='#ffd98a';x.beginPath();x.arc(a,b,r,-1.57,-1.57+6.283*(1-v));x.stroke()};
const arrow=(a,b,c,d,f='#ff8a5c')=>{const g=Math.atan2(d-b,c-a);ln([[a,b],[c,d]],6,f);ln([[c-13*Math.cos(g-.6),d-13*Math.sin(g-.6)],[c,d],[c-13*Math.cos(g+.6),d-13*Math.sin(g+.6)]],6,f)};
const petal=(a,b)=>{for(let i=0;i<5;i++)el(a+Math.cos(i*1.257)*7,b+Math.sin(i*1.257)*7,5.4,5.4,'#ff9ec4');el(a,b,4,4,'#ffe9a0')};
const wall=(c='#2c313b',d='#303641')=>{x.fillStyle=c;x.fillRect(0,0,640,400);x.fillStyle=d;for(let i=0;i<5;i++)for(let k=0;k<8;k++)if((i+k)%2)x.fillRect(k*84-(i%2?42:0),i*82,82,80)};
const fall=(a,w,y0,y1,s=1)=>{if(y1<=y0)return;x.fillStyle=WATER;x.fillRect(a,y0,w,y1-y0);x.save();x.beginPath();x.rect(a,y0,w,y1-y0);x.clip();for(let i=0;i<5;i++)for(let k=-1;k<5;k++)ln([[a+10+i*(w-20)/4,k*110+(T0*260*s+i*37)%110],[a+10+i*(w-20)/4,k*110+(T0*260*s+i*37)%110+46]],4,'#8fd6b8');x.restore()};
const splash=(t,t0,a,b)=>{const v=t-t0;if(v<0||v>.7)return;for(let i=0;i<8;i++){const g=(i-3.5)*34;el(a+g*v,b-150*v*(1-Math.abs(i-3.5)/6)+320*v*v,5,5,'#8fd6b8')}};
const wind=(t,a,w,v)=>al(v,()=>{for(let i=0;i<7;i++){const y=30+i*54,s=(t*300+i*83)%(w+80)-40;x.save();x.beginPath();x.rect(a,0,w,400);x.clip();ln([[a+s,y],[a+s+34,y-5],[a+s+56,y]],4,'#dfe8f2');x.restore()}});
// night, sleep, leaf, Dot, moth, the two thumbs
const Y='#ffd34d',B='#6b4a30',LEAF='#6fa14a';
const night=(a='#232a4d',b='#2a3259')=>{x.fillStyle=a;x.fillRect(0,0,640,400);x.fillStyle=b;for(const[c,d,r]of[[90,60,90],[300,30,120],[560,90,130],[430,330,110],[140,300,100]])el(c,d,r,r*.7,b);for(let i=0;i<14;i++)el((i*137)%640,(i*71)%220,1.8,1.8,'#cfd8ff')};
const bough=(a,b,w,h=22)=>{rr(a,b,w,h,11,B,'#3a2a1c');x.fillStyle='#8a6645';x.fillRect(a+9,b+2,w-18,5)};
const fly=(a,b,r=5)=>{al(.3,()=>el(a,b,r*2.6,r*2.6,Y));el(a,b,r,r,'#fff3b0')};
const zz=(t,a,b)=>{for(let i=0;i<3;i++){const v=(t*.45+i/3)%1;al(1-v,()=>{x.fillStyle='#dfe6ff';x.font=`700 ${14+v*14}px system-ui,sans-serif`;x.fillText('z',a+v*24,b-v*44)})}};
// asleep: the eyes shut
const sleeper=(p,o={})=>{pokey(p,o);const f=o.f||p.f;for(const s of[-6,6]){el(p.x+f*3+s,p.y-63,6,4.6,'#8a5f3c');ln([[p.x+f*4+s-4,p.y-62],[p.x+f*4+s,p.y-60],[p.x+f*4+s+4,p.y-62]],2.2,'#120b06')}};
const leaf=(a,b,w=46)=>{x.fillStyle=LEAF;x.strokeStyle='#3d5f26';x.lineWidth=2.4;x.beginPath();x.moveTo(a-w,b);x.quadraticCurveTo(a,b-44,a+w,b);x.quadraticCurveTo(a,b-14,a-w,b);x.fill();x.stroke()};
const dot=(a,b,o={})=>{x.save();x.translate(a,b);el(0,0,15,12,'#4fb06a','#2c6b3d');ln([[-13,2],[-26,8]],4,'#2c6b3d');ln([[-13,-1],[-27,0]],4,'#3a8a51');el(10,-9,9,8,'#4fb06a','#2c6b3d');ln([[18,-9],[34,-6]],3,'#33302a');if(o.shut)ln([[8,-10],[14,-10]],2,'#120b06');else el(12,-11,2,2.2,'#120b06');x.restore()};
const bloom=(a,b)=>{al(.35,()=>el(a,b,34,34,'#c9a8ff'));for(let i=0;i<6;i++)el(a+Math.cos(i*1.047)*12,b+Math.sin(i*1.047)*12,9,9,'#e7dbff');el(a,b,7,7,Y)};
// the two thumbs, low in the corners: down (1) or off the glass (0)
const thumbs=(l,r)=>{for(const[a,v]of[[44,l],[596,r]]){x.lineWidth=4;x.strokeStyle='#ffffffaa';x.beginPath();x.arc(a,362,20,0,7);x.stroke();if(v)al(.85,()=>el(a,362,16,16,'#ffd98a'))}};
const moth=(a,b,open)=>{for(const d of[-1,1]){x.fillStyle='#b9a7d8';x.strokeStyle='#54476e';x.lineWidth=3;x.beginPath();x.moveTo(a,b);x.lineTo(a+d*70*open,b-34*open-6);x.lineTo(a+d*62*open+d*8,b+26);x.closePath();x.fill();x.stroke();if(open>.5)el(a+d*42*open,b-4,8,7,'#54476e')}el(a,b+4,13,24,'#8d78b5','#54476e');for(const d of[-1,1])if(open>.5)el(a+d*5,b-8,3,3,'#120b06');else ln([[a+d*3,b-10],[a+d*9,b-7]],3,'#120b06')};
