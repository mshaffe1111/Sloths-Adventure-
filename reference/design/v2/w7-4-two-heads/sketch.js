const c=document.getElementById('c');x=c.getContext('2d');T0=.9;const R=64,YL='#ffd98a',HO='#c9ad74',RE='#b9806c';
// the round one and the three-cornered one (ART-W6's idea): a shape of one width, 128 px high however it lies. rot: how far it has rolled; the face stays upright
const tri=(rot,w=128)=>{const V=[0,1,2].map(i=>[Math.cos(rot+i*2.0944)*w/1.732,Math.sin(rot+i*2.0944)*w/1.732]),P=[];for(let i=0;i<3;i++){const a=V[i],b=V[(i+1)%3],c=V[(i+2)%3];const g0=Math.atan2(b[1]-a[1],b[0]-a[0]);let g1=Math.atan2(c[1]-a[1],c[0]-a[0]);while(g1<g0)g1+=6.2832;if(g1-g0>3.2)g1-=6.2832;for(let k=0;k<=12;k++){const g=g0+(g1-g0)*k/12;P.push([a[0]+Math.cos(g)*w,a[1]+Math.sin(g)*w])}}return P};
function hd(a,b,o={}){x.save();const f=o.tri?RE:HO;let cy=b-R;if(o.tri){const P=tri(o.rot??.5236),lo=Math.max(...P.map(p=>p[1]));cy=b-lo;x.translate(a,cy);x.beginPath();P.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.lineJoin='round';x.fillStyle=f;x.fill();x.strokeStyle=E;x.lineWidth=4;x.stroke()}else{x.translate(a,cy);el(0,0,R,R,f,E)}
  const l=(o.look||0)*10,q=o.tri?5:0;for(const s of[-1,1]){if(o.shut)ln([[l+s*20-9,-8+q],[l+s*20,-4+q],[l+s*20+9,-8+q]],4,E);else{el(l+s*20,-9+q,10,10,'#fff6dc',E);el(l*1.5+s*20,-9+q,4.5,5,E)}}
  rr(l-(o.tri?7:9),-5+q,o.tri?14:18,o.tri?32:19,7,o.tri?'#a06a57':'#b3965c',E);if(o.shut)el(l+(o.tri?16:0),32,6,5,'#2b2f38');else{x.strokeStyle=E;x.lineWidth=5;x.lineCap='round';x.beginPath();o.tri?x.arc(l+3,30,13,.5,2.64):x.arc(l,17,22,.45,2.7);x.stroke()}x.restore();if(o.shut)zz(T0+(o.tri?.3:0),a+R*.6,b-R*2-4)}
const floor=(a,b,y)=>{rr(a,y,b-a,26,3,'#5b6373');x.fillStyle='#a3abba';x.fillRect(a,y,b-a,5)};
const wallV=(a,y0,y1)=>rr(a,y0,30,y1-y0,3,'#4a5160',E);
const lamp=(a,b)=>{al(.35,()=>el(a,b,46,40,YL));rr(a-5,b,10,14,2,'#7a5230');el(a,b-4,6,10,'#ffb43a')};
const vine=(a,y0,y1)=>{ln([[a,y0],[a-5,y0+(y1-y0)*.3],[a+5,y0+(y1-y0)*.65],[a,y1]],6,'#5f8f45');for(let y=y0+20;y<y1-10;y+=34)el(a+(y%68?7:-7),y,8,5,'#7fb25a')};
// a bed in the floor: a round hollow, or one with a corner
const bed=(a,y,t3,lit)=>{const c=lit?'#8a7440':'#20242b';x.fillStyle=c;x.strokeStyle=lit?YL:E;x.lineWidth=4;x.beginPath();if(t3){x.moveTo(a-52,y);x.lineTo(a,y+24);x.lineTo(a+52,y)}else{x.moveTo(a-50,y);x.quadraticCurveTo(a,y+42,a+50,y)}x.closePath();x.fill();x.stroke()};
const eye=(a,y,o)=>{x.save();x.translate(a,y);el(0,0,26,17*(o?1:.18),o?'#fff6dc':'#5b6373',E);if(o)el(0,0,8,10,E);x.restore()};
const win=(a,b,cur,d)=>{x.save();el(a,b,34,34,'#fffbe8',E);x.beginPath();x.arc(a,b,32,0,7);x.clip();x.translate(a,b+30);x.scale(.42,.42);hd(0,30,{tri:cur,shut:1});x.restore();x.fillStyle=E;x.beginPath();x.moveTo(a+d*36,b-9);x.lineTo(a+d*50,b);x.lineTo(a+d*36,b+9);x.fill()};
const say=(t,y=-1)=>{x.fillStyle='#2a1810';x.font='700 21px system-ui,sans-serif';t.split('|').forEach((s,i)=>x.fillText(s,4,920+i*27))};
const P=(i,cap,f)=>{x.save();x.translate(i*460,0);say(cap);x.beginPath();x.rect(0,0,440,890);x.clip();x.fillStyle='#262b34';x.fillRect(0,0,440,890);x.fillStyle='#2b313b';for(let k=0;k<11;k++)for(let j=0;j<6;j++)if((k+j)%2)x.fillRect(j*88-(k%2?44:0),k*84,86,82);f();x.restore()};
P(0,'1. The first floor. One sleeps,|and the bed beside it is empty.',()=>{floor(-10,450,330);bed(150,330,0,0);bed(320,330,1,0);hd(150,338,{shut:1});pokey({x:150,y:206,f:1});wallV(-12,40,330);
  floor(-10,360,700);lamp(400,650);vine(418,330,700);wallV(-12,360,700)});
P(1,'2. Six floors down his head bumps|the second one. It wakes. Two of you!',()=>{floor(-10,370,360);hd(118,360,{look:1});hd(262,360,{tri:1,look:-1});pokey({x:118,y:230,f:1,air:1});for(const s of[-1,0,1])ln([[190,300+s*22],[190+s*2,286+s*34]],5,YL);lamp(410,310);vine(424,0,360);
  floor(90,450,705);vine(424,386,705);lamp(40,655)});
P(2,'3. The empty one rolls on until a wall|and snores. Lean TOWARD the snoring:|the bump fetches him.',()=>{floor(-10,350,300);hd(190,300,{look:1});pokey({x:190,y:170,f:1});ln([[232,90],[286,90]],7,YL);ln([[270,76],[288,90],[270,104]],7,YL);lamp(400,250);
  floor(80,450,645);hd(350,645,{tri:1,shut:1});wallV(424,326,645);vine(396,326,520);lamp(34,600);win(392,800,1,1)});
P(3,'4. THE HARD PLACE. Each into its own bed,|both eyes open at once. Lean the one,|hop over, lean the other.',()=>{floor(-10,450,420);bed(60,420,0,1);bed(380,420,1,0);wallV(-20,90,420);wallV(430,90,420);hd(66,428,{look:-1});hd(300,420,{tri:1,look:1,rot:.3});pokey({x:300,y:286,f:1});ln([[110,250],[190,205],[270,232]],4,'#ffd98a');
  rr(110,470,220,250,40,'#6d7685',E);eye(168,550,1);eye(272,550,0);rr(204,570,32,44,8,'#7d8696',E);rr(150,660,140,14,6,'#2b2f38',E)});
P(4,'5. The way up. Two friends, four hands.|He treads on one, a breath later it rises,|and he is already on the other.',()=>{x.fillStyle='#f6e3b0';x.beginPath();x.moveTo(120,0);x.lineTo(320,0);x.lineTo(430,890);x.lineTo(10,890);al(.16,()=>{x.fill()});
  for(const[s,cu]of[[0,0],[1,1]]){const a=s?330:110,d=s?-1:1;rr(a-70,640,140,190,46,'#7d8696',E);rr(a-84,790,168,60,24,'#6d7685',E);hd(a,650,{tri:cu,look:d});const hy=s?360:250,ex=a-d*74;ln([[a-d*58,690],[ex-d*4,560],[a+d*34,hy+20]],36,E);ln([[a-d*58,690],[ex-d*4,560],[a+d*34,hy+20]],29,'#8f99a9');rr(a+d*34-46,hy,92,26,12,'#8f99a9',E)}
  pokey({x:178,y:180,f:1,air:1});ln([[262,330],[250,250],[205,205]],4,'#ffd98a');floor(-10,120,70);floor(320,450,70);el(226,-6,70,30,'#fff3c4')});
