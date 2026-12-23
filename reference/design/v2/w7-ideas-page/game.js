// World 7, the main idea for four levels: twelve small moving sketches (SCOUT-W7, 12-23, after Matt's picks of 3:21 PM). No engine, no game: each is a film of a few seconds that
// starts over. World 640 by 400, y DOWN, Pokey 84 tall, speeds and the breath (2.0 s) as in the game. IDEAS is the text, SCENE the pictures.
// THE LEAD PUTS THE TWO TOYS' ADDRESSES IN HERE, then python3 build.py. Empty = no button, and the page is as it was.
const PLAY={c1:'https://claude.ai/artifact/HxZNpxK6JdVCgrNaayKJkg',d1:'https://claude.ai/artifact/Jg7dT43PEU9AdPKXjdhWA2'}; // (b1 = 7-4's first idea works the same way)
// what Matt has picked already: that card says so, the other two go, and it is out of his hands and out of the list to copy
const DONE={'7-2':'a1'};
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

const SCENE={
 // 7-2 -------------------------------------------------------------------------------------------------------------
 a1:{T:6.4,still:3.0,draw(t){wall();fall(500,90,0,400);x.translate(0,150*ez(u(t,1.6,4.2)));for(const[a,b]of[[30,330],[120,262],[30,194],[120,126],[30,58],[120,-10],[30,-78]])plain(a,b,86);
   const L=[[300,346],[410,270],[300,194],[410,118],[300,42]];face(410,-34,96,34,0);face(300,-110,96,34,0);
   // three stones; each goes a breath after he lands on it, and comes out three places up
   const S=[[0,.1,3],[1,1.0,4],[2,2.1,null]];for(const[i,land,to]of S){const go=land+2,o=t<land?0:t<go?1:0,inn=u(t,go,go+.3),[a,b]=L[i];if(inn<1)al(1-inn*.6,()=>face(a,b,96*(1-inn*.75),34,o));if(t>land)breath(t,land,a+66,b+16,12);
     if(to!==null){const v=u(t,go+.3,go+.75),out=u(t,go+.75,go+1),[c,d]=L[to];if(t>go+.2&&out<1)al(.7,()=>{x.setLineDash([8,7]);x.strokeStyle='#ffd98a';x.lineWidth=3;x.strokeRect(mix(a,c,ez(v))-44,mix(b,d,ez(v)),88,32);x.setLineDash([])});if(out>0)face(c,d,96*(.25+.75*out),34,t>(to===3?3.3:4.35)?1:.0)}}
   pokey(way(t,[[-1,0,300,346,300,346,0],[.6,1.0,300,346,410,270,52],[1.7,2.1,410,270,300,194,52],[2.95,3.35,300,194,410,118,52],[4.0,4.4,410,118,300,42,52]]))}},
 a2:{T:6.6,still:3.6,draw(t){wall();const shut=ez(u(t,2.3,2.7))*(1-ez(u(t,5.2,5.5))),low=t<2.4?400:t<5.3?null:0;
   for(const[a,b]of[[350,282],[270,214],[350,146]]){plain(a-42,b,84,20)}
   if(t<2.6)fall(230,170,86+0*t,400);else if(t<5.3)fall(230,170,86+(t-2.6)*900,400);else fall(230,170,86,86+(t-5.3)*900);
   rr(190,-40,250,140,26,ST,E);for(const d of[-1,1]){el(315+d*56,26,17,17*(shut>.5?.3:1),'#fff6dc',E);el(315+d*56,26,6,7*(shut>.5?.3:1),E)}rr(236,62,158,14+22*(1-shut),9,'#2b2f38',E);if(shut<.5)fall(244,142,78,100);
   plain(470,96,150);plain(0,350,110);face(150,350,92,34,t>.5&&t<5.4?1:0,{col:'#a58d8d'});breath(t,.4,150,328-84,14);
   pokey(way(t,[[0,.4,50,350,150,350,40],[2.75,3.2,150,350,340,282,74],[3.4,3.75,340,282,275,214,52],[3.95,4.3,275,214,350,146,52],[4.5,4.95,350,146,520,96,62]]))}},
 a3:{T:7,still:3.9,draw(t){wall();x.translate(0,110*ez(u(t,2.2,4.4)));const L=[[190,330],[320,262],[190,194],[320,126],[190,58]],lands=[.1,1.0,2.0,3.1,4.2];let lev=392;for(const k of[0,1,2])lev-=58*ez(u(t,lands[k]+2.7,lands[k]+3.4));
   for(let k=0;k<5;k++){const[a,b]=L[k],go=lands[k]+2,v=Math.max(0,t-go),y=k<3?b+700*v*v:b;if(k<3?y<lev+30:1){if(k<3)face(a,y,100,34,t>lands[k]?1:0);else plain(a-50,b,100)}if(k<3){breath(t,lands[k],a+68,b+16,12);splash(t,go+Math.sqrt(Math.max(0,lev-b)/700),a,lev)}}
   for(const[a,b]of[[470,300],[560,232],[470,164],[560,96],[470,28]])plain(a-42,b,84);
   al(.78,()=>{x.fillStyle=WATER;x.fillRect(0,lev,640,500)});ln([...Array(17)].map((_,i)=>[i*40,lev+Math.sin(T0*3+i)*3]),5,'#8fd6b8');arrow(600,lev+58,600,lev+18,'#eafff5');
   pokey(way(t,[[-1,0,190,330,190,330,0],[.6,1.0,190,330,320,262,52],[1.6,2.0,320,262,190,194,52],[2.7,3.1,190,194,320,126,52],[3.8,4.2,320,126,190,58,52]]))}},
 // 7-4 -------------------------------------------------------------------------------------------------------------
 b1:{T:6.6,still:1.5,draw(t){wall('#2a2320','#302825');plain(0,190,452);plain(0,390,640,30);rr(566,190,90,200,4,'#4a4038',E);for(let i=0;i<3;i++)petal(70+i*46,252);
   const a=t<2.4?mix(70,440,t/2.4):t<3?mix(440,508,u(t,2.4,3)):mix(508,84,ez(u(t,3.05,5.8))),b=t<2.4?146:mix(146,346,u(t,2.45,3)**2),R=44;
   head(a,b,R,(t<3?1:-1)*(a-70)/R,{});rr(300,0,30,58,3,'#5b6373',E);const hx=a,hy=b-R;const jump=0;
   const duck=t>1.2&&t<1.95;x.save();if(duck){x.translate(hx,hy);x.scale(1,.55);x.translate(-hx,-hy)}pokey({x:hx,y:hy,f:t>.4&&t<3?-1:t<3?1:-1,go:1},{trot:1});x.restore();
   if(t>.4&&t<1)arrow(hx-34,hy-40,hx-84,hy-40);breath(t,.6,hx+52,hy-40,13);if(t>3&&t<3.9)arrow(a-92,b,a-140,b,'#ffd98a')}},
 b2:{T:8.6,still:2.95,draw(t){wall('#2a2320','#302825');plain(196,190,444);plain(0,398,640,30);const R=46,a=t<4.35?mix(500,124,u(t,.2,3.4)):mix(124,408,ez(u(t,4.35,6.1)))+110*ez(u(t,7,8.2)),b=mix(144,352,u(t,3.4,3.95)**2),look=mix(-1,1,ez(u(t,2.7,2.95))),bite=t>6.35?t<6.8?u(t,6.35,6.55):1-u(t,6.8,6.9):0,broke=t>6.8;
   if(!broke)for(let i=0;i<4;i++)for(let k=0;k<2;k++)rr(470+k*46,214+i*46,44,44,4,'#6a5a4c',E);else{for(let i=0;i<8;i++){const v=t-6.8;el(480+i*14,350-160*v*Math.sin(i+1)*.6+240*v*v,Math.max(0,12-v*8),Math.max(0,12-v*8),'#6a5a4c')}al(u(t,6.9,7.4),()=>{for(let i=0;i<3;i++)petal(566+i*26,350)})}
   head(a,b,R,0,{ears:1,look,bite});const top=b-R,ear=b-16,E1=60;let p;if(t<.4)p={x:a,y:top,f:-1};else if(t<.8){const v=u(t,.4,.8);p={x:a+v*E1,y:mix(top,ear,v)-110*v*(1-v),f:1,air:1}}else if(t<3)p={x:a+E1,y:ear,f:1};else if(t<3.35){const v=u(t,3,3.35);p={x:a+E1*(1-v),y:mix(ear,top,v)-120*v*(1-v),f:1,air:1}}else if(t>4&&t<4.35){const v=u(t,4,4.35);p={x:a,y:top-130*v*(1-v),f:1,air:1}}else p={x:a,y:top,f:1};
   breath(t,.7,a-84,b-60,13);if(t>4.35&&t<4.6)for(const d of[-1,1])ln([[a+d*24,top-4],[a+d*40,top-13]],5,'#ffd98a');breath(t,4.35,a-70,b-70,13);if(t>4.35&&t<5.2)arrow(a+80,b,a+128,b,'#ffd98a');pokey(p)}},
 b3:{T:7.8,still:3.4,draw(t){wall('#2a2320','#302825');x.scale(.8,.8);const R=46,A=mix(400,94,ez(u(t,2.4,4.6))),B=mix(400,694,ez(u(t,3.8,6.0))),n1=ez(u(t,4.7,5.2))*9,n2=ez(u(t,6.1,6.6))*9;
   const body=(a,b,h)=>{rr(a-48,b-h,96,150,14,'#707a89',E);for(const d of[-1,1])rr(a+d*58-11,b+16-h,22,88,9,'#707a89',E);rr(a-34,b+148-h,26,62,8,'#707a89',E);rr(a+8,b+148-h,26,62,8,'#707a89',E)};
   plain(0,398,630,120);body(94,190,n1);body(694,398,n2);plain(168,190,632);
   head(A,144-n1,R,(A-400)/R*(1-u(t,4.5,4.6))+0,{});head(B,352-n2,R,(B-400)/R*(1-u(t,5.9,6)),{});
   let p;if(t<1.05)p={x:A,y:98,f:-1};else if(t<1.75){const v=u(t,1.05,1.75);p={x:400+30*Math.sin(v*3.14),y:mix(98,306,v*v)-40*Math.sin(v*3.14)*(1-v),f:1,air:1}}else p={x:B,y:306-n2,f:1,go:t>3.8&&t<6};
   if(t>.35&&t<1.05)arrow(362,52,306,52);if(t>.4&&t<2.4)breath(t,.4,A-74,140,14);if(t>1.8&&t<2.5)arrow(438,262,494,262);breath(t,1.8,B+78,346,14);pokey(p)}},
 // 7-5 -------------------------------------------------------------------------------------------------------------
 c1:{T:7.8,still:4.3,draw(t){wall('#33404a','#384650');for(let i=0;i<6;i++)al(.12,()=>{x.fillStyle='#fff2c0';x.beginPath();x.moveTo(40+i*110,0);x.lineTo(80+i*110,0);x.lineTo(40+i*110,350);x.lineTo(0+i*110,350);x.fill()});plain(0,350,640,60);
   const on=t>5.05,sink=ez(u(t,5.05,5.3))*9;rr(402,344+sink,66,10,3,'#ffd98a',E);const up=ez(u(t,5.3,5.8))*130;rr(556,214-up,34,136,4,'#6d7582',E);al(up/130,()=>rr(592,226,48,124,4,'#ffd577'));
   sentry(92,350,{shut:1,dust:1});sentry(300,350,{shut:1,dust:1.1});
   const w=way(t,[[3.6,5.0,196,350,434,350,0]]);sentry(w.x,350+(on?sink:0),{shut:t<2.6,hat:t>2.7&&t<3.5?Math.sin(u(t,2.7,3.5)*3.14):t>6.3?Math.sin(u(t,6.3,7.1)*3.14):0,go:w.go});
   const p=way(t,[[2.9,4.1,150,350,508,350,0],[5.9,6.6,508,350,622,350,0]]);pokey(p,{knock:t>.4&&t<.75,f:1});if(t>.4&&t<.8)for(const d of[-1,0,1])ln([[180,304+d*10],[172,304+d*17]],4,'#ffd98a');breath(t,.6,196,216,14)}},
 c2:{T:7.4,still:4.0,draw(t){wall('#33404a','#384650');plain(0,350,640,60);
   sentry(250,350,{shut:1,dust:1});sentry(430,350,{shut:1,dust:1});sentry(540,350,{shut:1,dust:1});const w=way(t,[[2.6,6.6,104,350,660,350,0]]);
   const p=way(t,[[.7,1.7,58,350,340,350,0],[5.5,6.6,340,350,58,350,0]]);const f=t<1.75?1:t<5.5?1:-1;if(t>1.7&&t<5.5){x.save();pokey({x:340,y:350,f:1});x.restore()}else pokey(p,{knock:t>.3&&t<.6,f});
   sentry(w.x,350,{shut:t<2.5,arms:t>2.6,go:w.go,hat:0,dust:0});breath(t,.5,104,216,14);if(t>3.7&&t<5){x.fillStyle='#ffd98a';x.font='700 40px system-ui,sans-serif';x.fillText('?',w.x-10,214)}}},
 c3:{T:9.4,still:4.75,draw(t){wall('#33404a','#384650');plain(0,196,560,20);plain(0,376,640,40);const X=[70,180,290,400,510],D=[0,0,0,0,0];
   X.forEach((a,i)=>{const heard=.5+i*2;sentry(a,196,{shut:t<heard+1.6,dust:0,hat:i===4&&t>8.6?Math.sin(u(t,8.6,9.3)*3.14):0});if(i<4){const k=t-(heard+1.8);if(k>0&&k<.35){ln([[a+14,142],[a+38,144]],8,'#3a3f49');for(const d of[-1,0,1])ln([[a+70,142+d*9],[a+78,142+d*15]],4,'#ffd98a')}}breath(t,heard,a,62,13)});
   sentry(235,376,{shut:1,dust:1.1});rr(396,330,54,46,5,'#5b6373',E);
   const up=ez(u(t,8.7,9.1))*110;rr(578,266-up,28,110,4,'#6d7582',E);
   pokey(way(t,[[.9,1.5,40,196,40,376,30],[1.9,2.4,40,376,150,376,0],[2.6,3.3,150,376,312,376,142],[3.8,4.1,312,376,360,376,0],[4.3,4.7,360,376,423,330,60],[5.2,5.6,423,330,490,376,40],[6.2,6.6,490,376,536,376,0]]),{knock:t>.3&&t<.6})}},
 // 7-8 -------------------------------------------------------------------------------------------------------------
 d1:{T:7,still:3.5,draw(t){x.fillStyle='#7b3f55';x.fillRect(0,0,640,400);el(70,330,46,46,'#f0a070');wind(t,0,320,.7);x.fillStyle='#1d212a';x.fillRect(352,0,288,400);rr(316,-10,40,420,2,'#5b6373',E);plain(356,300,284,30);plain(356,110,284,24);
   plain(120,346,198,26);plain(196,96,122,24);const push=ez(u(t,2.9,3.5)),out=push;
   if(out>0){face(316-out*52+0,222,104*out+4,32,1)}
   const s=way(t,[[2.9,3.5,560,300,470,300,0]]);rr(s.x-116,240,84,58,5,'#7d8696',E);sentry(s.x,300,{f:-1,arms:t>2.7&&t<3.7,go:s.go,hat:t>2.4&&t<2.85?Math.sin(u(t,2.4,2.85)*3.14):t>5.4&&t<6.2?Math.sin(u(t,5.4,6.2)*3.14):0});
   pokey(way(t,[[3.9,4.35,276,346,262,222,150],[4.8,5.25,262,222,250,96,140]]),{knock:t>.4&&t<.8,f:1});if(t>.45&&t<1.1)for(const r of[14,26,38])al(1-u(t,.45,1.1),()=>{x.strokeStyle='#ffd98a';x.lineWidth=4;x.beginPath();x.arc(320,300,r+u(t,.45,1.1)*20,0,7);x.stroke()});breath(t,.6,336,190,14)}},
 // DIRECT-54's idea: two different games for the thumb, one on each side of the wall
 d2:{T:8.4,still:6.6,draw(t){x.fillStyle='#7b3f55';x.fillRect(0,0,640,400);el(56,330,46,46,'#f0a070');const blow=t<2.5?1:1-u(t,2.5,2.9);wind(t*(.4+blow),0,318,.2+.8*blow);x.fillStyle='#12151c';x.fillRect(352,0,288,400);
   const o=ez(u(t,6.2,6.6));al(o*.6,()=>el(560,262,190,190,'#ffcf6a'));al(.12+o*.88,()=>{plain(520,212,110);plain(392,122,110);petal(450,100)});
   rr(316,-10,40,62,2,'#5b6373',E);rr(316,190,40,220,2,'#5b6373',E);plain(20,356,240,30);plain(236,190,84,22);plain(352,316,288,26);face(236,262,64,40,t>.7&&t<4?1:0);face(560,262,74,54,o>.05?o:0);
   const hang=t>=.55&&t<2.95,p=way(t,[[.2,.55,150,356,206,350,40],[2.95,3.4,206,350,274,190,150],[3.65,4.05,274,190,400,316,60],[4.1,4.3,400,316,500,316,0],[6.75,7.15,500,316,560,212,140],[7.4,7.8,560,212,450,122,50]]);
   if(hang)ln([[212,300],[212,276]],9,'#8a5a34');pokey(hang?{x:206,y:352,f:1,air:0}:p,{knock:t>4.3&&t<4.65,f:hang?1:p.f});breath(t,.6,288,284,14);breath(t,4.45,560,238,14)}},
 d3:{T:8,still:2.9,draw(t){const c=(t%4),out=c<2,v=Math.sin(u(c%2,0,2)*3.14)**.5;x.fillStyle='#7b3f55';x.fillRect(0,0,640,400);el(56,330,46,46,'#f0a070');wind(t,0,300,out?v:0);x.fillStyle=out?'#3a332c':'#101319';x.fillRect(332,0,308,400);
   for(const[a,b]of[[600,300],[600,150]]){if(out)al(.35,()=>el(a,b,60,60,'#ffcf6a'));rr(a-7,b,14,18,3,'#6d7582',E);if(out)el(a,b-8,7,11,'#ffcf6a');else ln([[a,b-6],[a+4,b-20],[a-2,b-32]],3,'#707683')}if(!out)wind(-t+40,332,308,v*.5);
   for(const[a,b]of[[-10,70],[200,250],[380,400]])rr(298,a,36,b-a-(b===400?0:88),2,'#5b6373',E);rr(298,70-14,36,6,2,'#5b6373');
   plain(90,356,210,26);plain(332,356,200,26);plain(332,232,150,24);plain(150,232,150,24);plain(150,96,150,24);plain(332,96,150,24);
   const m=out?.25+.6*v:.9-.6*v;rr(530,-20,130,92,20,ST,E);el(572,18,8,8,'#fff6dc',E);el(620,18,8,8,'#fff6dc',E);rr(570,40,52,6+20*m,8,'#2b2f38',E);
   pokey(way(t,[[-1,0,420,356,420,356,0],[.9,1.4,420,356,440,232,150],[1.6,2.0,440,232,230,232,30],[2.9,3.4,230,232,226,96,150],[3.5,3.95,226,96,410,96,30]]))}}
};
const IDEAS=[
 {id:'7-2',name:'Brown Vines',game:'Contra, the waterfall',bg:'#e6c46a',ink:'#2b1f02',
  all:'A fast climb by small ledges, beside the green water inside the wall. Left is long and safe, right is short and late. At the top the stone bird still flies him out.',
  hard:'Meant to be harder than 6-9: on the short side he never gets to stand.',
  c:[['a1','The same stones, over and over','A ledge with a face goes into the wall a breath after you land, and comes out again higher up.','So the stone you just left is the one you need next.'],
     ['a2','The water holds its breath','Land on the tongue, and a breath later the great mouth shuts.','Climb up where the water was, and be out before it comes back.'],
     ['a3','The water comes up behind you','Each ledge falls into the well a breath after you land, and the water rises.','He only floats, but the ledge you need may be under it.']]},
 {id:'7-4',name:'The Way Up',game:'Super Mario Land',bg:'#4a2f1c',ink:'#ffeed6',
  all:'Your slide stays whole, and it is the way in. Then he rides a great stone head down through the temple, until it finds its body, and that stands up and lifts him home.',
  hard:'Meant to be harder than 6-9: you always steer for later and hop for now.',
  c:[['b1','Lean for the corner after this one','He trots on top. Lean, and that’s the way the head goes on the next floor down.','Meanwhile, duck or hop what is in front of him right now.'],
     ['b2','It goes where it looks','Hop to its left ear or its right. It looks there, and that’s the way it goes on the next floor down.','Stamp on its crown, and a breath later it bites through a wall.'],
     ['b3','Two heads, one sloth','The head you leave rolls on the way you last leaned it.','Bring both of them down, because two bodies are waiting. On a phone held upright only one head fits the screen at a time: the other goes on ahead.']]},
 {id:'7-5',name:'Stone Sentries',game:'Zelda II',bg:'#7fa3a6',ink:'#0c1f22',
  all:'A long hall of stone sentries, all asleep but some. Knock on one, wait a breath, and it’s a present, or he wakes up. Look at their feet: no dust means he walks at night.',
  hard:'Meant to be harder than 6-9: every knock is a choice, and you live with it.',
  c:[['c1','Whoever wakes comes along','He walks with you, always late, and he is heavy.','He can hold a door open for you, or break a floor you still need.'],
     ['c2','Stand as still as they do','The one who wakes wants to hug you, and comes after you.','Stand still between the sleepers, and he walks right past.'],
     ['c3','Pass it on','Knock on one, and a breath later he knocks on the next, all down the hall.','Be at the end before the knock is. The dusty ones don’t pass it on.']]},
 {id:'7-8',name:'The Upper Temple',game:'Castlevania III',bg:'#a8475a',ink:'#fff1ee',
  all:'Two doors at the foot: outside in the wind, or inside in the dark. The two ways cross twice, and the sentry you thanked in 7-5 comes along.',
  hard:'Not 4-9 again: there you go round a rock. Here the tower is cut open, and you see both ways at once. Meant to be the hardest of these four.',
  c:[['d1','You go one way, he goes the other','One of you takes the wind, the other the dark.','Knock on the wall, and a breath later he does his part on his side.'],
     ['d2','Two games in one tower','Outside, hold on to a face, and a breath later it holds the wind.','Inside, knock on a stone, and a breath later it opens its eyes and lights the way.'],
     ['d3','The tower breathes','It breathes out, and the wind blows outside. It breathes in, and the lamps go out inside.','Change sides through the windows, just in time.']]}];
const $=i=>document.getElementById(i),KEY='w7ideas';let on={};try{on=JSON.parse(localStorage.getItem(KEY)||'{}')}catch{}
$('lv').innerHTML=IDEAS.map(l=>DONE[l.id]?`<section class="done" style="--b:${l.bg};--i:${l.ink}"><div class="in"><h2><b>${l.id}</b> ${l.name}</h2><p class="g">${l.game}</p><div class="gs">${l.c.filter(c=>c[0]===DONE[l.id]).map(c=>`<article class="on"><canvas id="${c[0]}" role="img" aria-label="Moving sketch: ${c[2]} ${c[3]}"></canvas><div class="tx"><span class="star">You picked this one</span><h3>${c[1]}</h3><p>${c[2]} ${c[3]}</p><p><b>It is being built now.</b></p></div></article>`).join('')}</div></div></section>`:`<section style="--b:${l.bg};--i:${l.ink}"><div class="in"><h2><b>${l.id}</b> ${l.name}</h2><p class="g">${l.game}</p><p>${l.all}</p><p class="h">${l.hard}</p><div class="gs">${l.c.map((c,i)=>`<article data-l="${l.id}" data-c="${c[0]}"><canvas id="${c[0]}" role="img" aria-label="Moving sketch: ${c[2]} ${c[3]}"></canvas><div class="tx">${i?'':'<span class="star">My first choice</span>'}<h3>${c[1]}</h3><p>${c[2]} ${c[3]}</p>${PLAY[c[0]]?`<a class="pl" href="${PLAY[c[0]]}" target="_blank" rel="noopener">Play it</a> <span class="sm">In gray</span>`:''}</div><button type="button" aria-pressed="false">Pick this one</button></article>`).join('')}</div></div></section>`).join('');
function show(){for(const a of document.querySelectorAll('article[data-l]')){const y=on[a.dataset.l]===a.dataset.c;a.classList.toggle('on',y);const b=a.querySelector('button');b.textContent=y?'Picked':'Pick this one';b.setAttribute('aria-pressed',y)}
  $('pl').innerHTML=IDEAS.map(l=>{if(DONE[l.id])return`<li><b>${l.id}</b> ${l.c.find(c=>c[0]===DONE[l.id])[1]} (picked)</li>`;const c=l.c.find(c=>c[0]===on[l.id]);return`<li><b>${l.id}</b> ${c?c[1]:'not picked yet'}</li>`}).join('')}
$('lv').addEventListener('click',e=>{if(e.target.closest('a'))return;const a=e.target.closest('article[data-l]');if(!a)return;const l=a.dataset.l;if(on[l]===a.dataset.c)delete on[l];else on[l]=a.dataset.c;try{localStorage.setItem(KEY,JSON.stringify(on))}catch{}show()});
$('copy').onclick=async()=>{const s='World 7 main ideas:\n'+IDEAS.filter(l=>!DONE[l.id]).map(l=>{const c=l.c.find(c=>c[0]===on[l.id]);return`${l.id}: ${c?c[1]:'not picked'}`}).join('\n');let ok=1;try{await navigator.clipboard.writeText(s)}catch{const a=document.createElement('textarea');a.value=s;document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}$('ok').textContent=ok?'Copied. Paste it in our chat.':'Could not copy. Tell me the names instead.'};
show();
{const n=IDEAS.filter(l=>!DONE[l.id]&&l.c.some(c=>PLAY[c[0]])).map(l=>l.id);if(n.length)$('nb').textContent=`Gray sketches, not the game’s art. You can play one idea in ${n.join(' and one in ')}. 7-2 is being built.`}
// ---- only what is on the screen moves; a phone that asks for less motion gets one still each
const calm=matchMedia('(prefers-reduced-motion:reduce)'),seen=new Set(),io=new IntersectionObserver(l=>{for(const e of l)e.isIntersecting?seen.add(e.target.id):seen.delete(e.target.id)},{rootMargin:'40px'});
function paint(id,t){const c=$(id),w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio||1);if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}x=c.getContext('2d');x.setTransform(c.width/640,0,0,c.height/400,0,0);x.save();x.beginPath();x.rect(0,0,640,400);x.clip();T0=t;SCENE[id].draw(t);x.restore()}
for(const id in SCENE)if($(id))io.observe($(id));
function loop(m){for(const id of seen)paint(id,calm.matches?SCENE[id].still:(m/1000)%SCENE[id].T);requestAnimationFrame(loop)}requestAnimationFrame(loop);
