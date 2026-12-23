// the film: thirty seconds. PLAY is where DIRECT-54's numbers go: which part, from which side (it lifts that end), when its fingertips show
const PLAY=[['foot',-1,2.0],['knee',1,6.0],['belt',1,10.0],['chest',-1,14.0],['hand',1,18.0]];
const WARN=2,SHOVE=.45,CROSS=.9,SINK=1.1,STEP=210,Y0=330,F=Y0+5*STEP+FACE.h-8+(64+84+54+150-24),END=22.6,T=30;
const X0=330;let S;
function state(t){let y=Y0,tilt=0,side=0,p=X0,parts=[],sm=Math.sin;const own=8; // at the start they stand level
  let pos=X0+44,last=1;const s={y,tilt:0,left:.15,right:.15,parts:[],tips:[],open:0,p:pos,f:1,go:0};
  PLAY.forEach(([n,d,t0],i)=>{const a=t0+WARN,b=a+SHOVE,c=b+CROSS,e=c+SINK;
    if(t>t0&&t<a+.1)s.tips.push([d,Y0+i*STEP+FACE.h-84,ez(u(t,t0,t0+.4))]);
    // it slides in under that end and lifts it; he runs over to that side, and it comes level
    const k=ez(u(t,a,b))*(1-ez(u(t,b,c)));s.tilt+=-d*.13*k;
    const go=ez(u(t,b-.15,c-.1)),want=X0+d*96;if(t>b-.15){s.p=mix(pos,want,go);s.f=want>pos?1:-1;s.go=go>0&&go<1}pos=want;
    s.y=t>c?Y0+(i+ez(u(t,c,e)))*STEP:s.y;
    // the part: in from the wall, under the face, then down before it into the dark, a deep note
    if(t>a){const v=ez(u(t,a,c)),q=u(t,c-.1,c+1.0);s.parts.push([n,d<0?mix(-300,X0,v):mix(960,X0,v),i,q])}});
  if(t>END-1.6){const back=ez(u(t,END-1.6,END-1));s.p=mix(s.p,X0+44,back)}
  const m=cl(Math.abs(s.tilt)/.13);if(s.tilt>0){s.right=Math.max(.15,m);s.left=.1}else if(s.tilt<0){s.left=Math.max(.15,m);s.right=.1}
  const calm=u(t,2,20);s.left=Math.max(s.left-.15*calm,m*(s.tilt<0));s.right=Math.max(s.right-.15*calm,m*(s.tilt>0));
  s.open=ez(u(t,END+1.4,END+2.2));return s}
function drawBrow(t,W,H){S=state(t);const w=drawAt();
  // the view: with the face, and at the end it goes back till he is seen whole
  const out=ez(u(t,END,END+1.3)),z0=Math.min(W/(HALL+70),H/470),whole=Math.min(z0,H/(F-S.y+300)),z=mix(z0,whole,out),cy=mix(S.y+Math.min(H/z0*.12,110),(S.y-215+F+50)/2,out);
  x.fillStyle='#0f1218';x.fillRect(0,0,W,H);x.save();x.translate(W/2,H/2);x.scale(z,z);x.translate(-HALL/2,-cy);
  x.fillStyle='#161a22';x.fillRect(0,-400,HALL,F+400);for(let i=-2;i<16;i++)for(const a of[0,1])rr(a?HALL:-400,i*120,400,114,6,'#2b323f','#1a1f28');
  rr(-400,F,HALL+800,700,4,'#2b323f');x.fillStyle='#4a5464';x.fillRect(0,F,HALL,6);
  // what lies below already
  const down=S.parts.filter(p=>p[3]>=1).map(p=>p[0]);
  drawWhole(F,{only:down});
  const at=drawWhole(F,{only:[]}).at;at.hand=at.belt+6;
  for(const[n,a,i,q]of S.parts)if(q<1){const y1=Y0+i*STEP+FACE.h+4,end=at[n];drawPart(n,a,mix(y1,end,q*q),1-q)}
  for(const[d,y,v]of S.tips)drawTips(d,y,v);
  drawFace({x:X0,y:S.y,tilt:S.tilt,left:S.left,right:S.right,open:S.open,look:0});
  const on=a=>S.y+(a-X0)*Math.tan(S.tilt);sentries(t,on);pokey({x:S.p,y:on(S.p),f:S.f,go:S.go});
  if(t>END+2.4)al(ez(u(t,END+2.4,END+2.9)),()=>{x.fillStyle='#fff1b8';x.font='700 54px system-ui,sans-serif';x.textAlign='center';x.fillText('GOOD.',HALL/2,S.y-150);x.textAlign='left'});
  x.restore()}
const drawAt=()=>0;
// the three: no hats, moss (ruled). They stand where he was half a second ago, 32 px apart; at the very end the moss goes up and stays up
function moss(a,b,o={}){const st='#9aa3b0',ed='#3a3f49',h=(o.up||0)*22,w=o.go?Math.sin(T0*9)*6:0;x.save();x.translate(a,b);ln([[-6,-14],[-6+w,-4]],9,ed);ln([[6,-14],[6-w,-4]],9,ed);rr(-14,-50,28,38,6,st,ed);rr(-13,-75,26,26,8,st,ed);for(const q of[-5,6])el((o.f||1)*2+q,-63,2.6,3.2,'#23262d');
  ln([[-(o.f||1)*17,-2],[-(o.f||1)*17,-92]],3,ed);if(h>2)ln([[(o.f||1)*12,-42],[(o.f||1)*22,-62],[(o.f||1)*10,-78-h]],5,ed);el(0,-75-h,15,6,'#6f8f4a','#435a2c');if(o.fl){el(3,-82-h,4,4,'#fff');el(3,-82-h,1.6,1.6,'#ffd34d')}x.restore()}
function sentries(t,on){const l=state(Math.max(0,t-.5)),d=l.p>330?1:-1;for(let i=2;i>=0;i--){const a=l.p-(l.f)*(34+i*32),up=ez(u(t,END+3.2+i*.12,END+3.7+i*.12));moss(a,on(a),{f:S.f,go:l.go,up,fl:i===0})}}
