// lays SCOUT-W7's drawing (films.js, brow.js) behind the rule. Decides nothing.
const {B:RB,PARTS,brow,step,levelAt,breathOf,gripAt,levelOf,tipsOf}=R;
const c=document.getElementById('c');x=c.getContext('2d');let W,H,DPR=1,easy=false,s=brow(false),cam=0,last=0,fell=[],gone=null,frown=[0,0],taught=0;
const size=()=>{DPR=Math.min(2,devicePixelRatio||1);W=c.clientWidth;H=c.clientHeight;c.width=W*DPR;c.height=H*DPR};addEventListener('resize',size);
const X0=330,Y0=330,STEP=210,FLOOR=Y0+5*STEP+FACE.h-8+(64+84+54+150-24),PW={foot:440,knee:400,belt:330,chest:420,hand:540};
const ang=t=>.15*t*Math.pow(Math.abs(t),.6),topY=()=>Y0+s.y/RB.notch*STEP; // what lies level looks level
function moss(a,b,o){const st='#9aa3b0',ed='#3a3f49',h=(o.up||0)*22,w=o.go?Math.sin(T0*9)*6:0,f=o.f;x.save();x.translate(a,b);ln([[-6,-14],[-6+w,-4]],9,ed);ln([[6,-14],[6-w,-4]],9,ed);rr(-14,-50,28,38,6,st,ed);rr(-13,-75,26,26,8,st,ed);for(const q of[-5,6])el(f*2+q,-63+(o.down||0)*3,2.6,3.2,'#23262d');ln([[-f*17,-2],[-f*17,-92]],3,ed);if(h>2)ln([[f*12,-42],[f*22,-62],[f*10,-78-h]],5,ed);el(0,-75-h,15,6,'#6f8f4a','#435a2c');if(o.fl){el(3,-82-h,4,4,'#fff');el(3,-82-h,1.6,1.6,'#ffd34d')}x.restore()}
function draw(){x.setTransform(DPR,0,0,DPR,0,0);T0=s.t;const y=topY(),tilt=ang(s.tilt),out=s.done?ez(u(s.done,.4,1.7)):0,z0=Math.min(W/(HALL+70),H/470),z=mix(z0,Math.min(z0,H/(FLOOR-y+300)),out),want=mix(y+Math.min(H/z0*.12,110),(y-215+FLOOR+50)/2,out);cam=cam?cam+(want-cam)*(s.done?1:.12):want;
 x.fillStyle='#0f1218';x.fillRect(0,0,W,H);x.save();x.translate(W/2,H/2);x.scale(z,z);x.translate(-X0,-cam);x.fillStyle='#161a22';x.fillRect(0,-900,HALL,FLOOR+900);for(let i=-8;i<16;i++)for(const a of[0,1])rr(a?HALL:-700,i*120,700,114,6,'#2b323f','#1a1f28');rr(-700,FLOOR,HALL+1400,900,4,'#2b323f');x.fillStyle='#4a5464';x.fillRect(0,FLOOR,HALL,6);
 const lying=PARTS.slice(0,s.n).map(p=>p[0]).filter((_,i)=>s.t-(fell[i]??-9)>1);drawWhole(FLOOR,{only:lying});const at=drawWhole(FLOOR,{only:[]}).at;at.hand=at.belt+6;
 const under=i=>Y0+i*STEP+FACE.h+4;for(let i=0;i<s.n;i++){const q=s.t-(fell[i]??-9);if(q<1)drawPart(PARTS[i][0],X0,mix(under(i+1),at[PARTS[i][0]],q*q),1-q)}
 if(s.part&&!s.done){const[n,d]=PARTS[s.n],b=breathOf(s),t=s.part.t;if(t<b+.1)drawTips(d,y+FACE.h-84,ez(u(t,0,.4)));if(t>b){const v=ez(u(t,b,b+RB.grab)),far=RB.at+PW[n]/2-30,p=s.y/RB.notch-s.n;gone={n,d,X:X0+d*mix(HALL/2+PW[n]/2,mix(far,0,cl(p)),v),t:s.t};drawPart(n,gone.X,y+FACE.h+4-Math.sin(Math.abs(tilt))*40,1)}}
 else if(s.back>0&&gone){const v=s.t-gone.t;if(v<.6)drawPart(gone.n,gone.X+gone.d*v*1100,y+FACE.h+4)}
 const lv=levelOf(s),m=s.done||s.back>0?0:cl((Math.abs(s.tilt)-lv*.6)/(1-lv*.6)),calm=s.done?0:.15*(1-s.n/5);for(const i of[0,1])frown[i]+=(((i?s.tilt>0:s.tilt<0)?Math.max(m,calm):calm)-frown[i])*.25;
 const look=s.done>2?cl((s.x)/180,-1,1):0;drawFace({x:X0,y,tilt,left:frown[0],right:frown[1],open:s.done?ez(u(s.done,1.8,2.6)):0,look});
 const on=a=>y+a*Math.tan(tilt);s.three.forEach((q,i)=>{const o=s.done?ez(u(s.done,3.6+i*.12,4.1+i*.12)):0;moss(X0+q.x,on(q.x),{f:Math.sign(s.x-q.x)||1,go:q.go,fl:!i,up:o,down:s.back>.7?1:0})});
 pokey({x:X0+s.x,y:on(s.x)+s.h,f:s.f||1,go:s.dir&&!s.air,air:s.air});
 if(s.part&&!s.done&&(s.n===0||easy)&&s.part.t<breathOf(s)+4){const a=levelAt(s.n,-PARTS[s.n][1],gripAt(s));petal(X0+a,on(a)-122+Math.sin(s.t*3)*4)}
 if(s.done>2.8)al(ez(u(s.done,2.8,3.3)),()=>{x.fillStyle='#fff1b8';x.font='700 54px system-ui,sans-serif';x.textAlign='center';x.fillText('GOOD.',X0,y-150);x.textAlign='left'});x.restore()}
const K={},I={T:new Map(),hop:0};
addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp',' '].includes(e.key)){if(e.target===c)e.preventDefault();if(!e.repeat&&(e.key==='ArrowUp'||e.key===' '))I.hop=1;K[e.key]=1}});addEventListener('keyup',e=>{K[e.key]=0});
c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);I.T.set(e.pointerId,{ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY})});c.addEventListener('pointermove',e=>{const v=I.T.get(e.pointerId);if(!v)return;v.x=e.clientX;v.y=e.clientY;if(v.oy-v.y>34&&!v.h){v.h=1;I.hop=1}});for(const n of['pointerup','pointercancel'])c.addEventListener(n,e=>I.T.delete(e.pointerId));
function dirNow(){let a=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0);for(const v of I.T.values()){const p=v.x-v.ox;if(Math.abs(p)>12){a=Math.sign(p);if(Math.abs(p)>46)v.ox=v.x-46*a}}return a}
function tick(dt){const d=s.done?0:dirNow();s.dir=d;if(d)s.f=d;step(s,dt,d,I.hop&&!s.done);I.hop=0;for(const e of s.ev)if(e==='place')fell[s.n-1]=s.t}
function again(){s=brow(easy);cam=0;fell=[];gone=null}
function loop(m){let dt=Math.min(.1,(m-last)/1000||0);last=m;while(dt>0){tick(Math.min(1/60,dt));dt-=1/60}draw();requestAnimationFrame(loop)}
document.getElementById('b').onclick=()=>{again();c.focus({preventScroll:true})};document.getElementById('e').onclick=e=>{easy=!easy;e.target.textContent='Easy: '+(easy?'on':'off');again();c.focus({preventScroll:true})};size();requestAnimationFrame(loop);
