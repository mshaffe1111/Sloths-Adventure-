// the end: the last ring breaks, behind it is a hollow and something wrapped in cloth. The hand opens, palm up, and lifts him to it. From there it is the built story, word for word
const PARTEND=(()=>{function draw(s,W,H){const t=s.t;T0=t;const land=W>H,z=land?H/(96+440):Math.min(W/HW,H/(LOW+480)),oy=land?H-96*z:(H-(LOW+480)*z)*.4+420*z;x.fillStyle='#0f1218';x.fillRect(0,0,W,H);x.save();x.translate(W/2-220*z,oy);x.scale(z,z);for(let i=-9;i<15;i++)rr(i*110-30,-1200,34,1200,4,'#171b24');
  const lift=ez(u(t,2.6,4.6)),px=220+58*(1-lift*.55),py=-14-lift*62;drawBack({look:cl((px-220)/170,-1,1)*.5,wide:.3,smile:1,rings:t<.7?1:0});
  const op=ez(u(t,.7,1.5));if(op>0){el(220,-92,46*op,46*op,'#0d1016',GD);al(op,()=>{al(.5+.15*Math.sin(t*2),()=>el(220,-92,34,34,'#5b4a2e'));x.save();x.translate(220,-90);x.rotate(-.12);rr(-20,-15,40,30,5,'#c9b48c','#7a6440');ln([[-20,-3],[20,-3]],3,'#8f7850');ln([[-3,-15],[-3,15]],3,'#8f7850');x.restore()})}
  if(t>.7&&t<2)for(let i=0;i<12;i++){const v=t-.7,g=i*.55;el(220+Math.cos(g)*(20+130*v),-92+Math.sin(g)*(20+90*v)+260*v*v,5,5,GL)}
  rr(-900,0,2200,900,0,'#3b4350');rr(-900,0,2200,TH,0,'#566071');x.fillStyle='#8390a3';x.fillRect(-900,0,2200,5);
  // palm up, under his feet
  x.save();x.translate(px,py+14);limb([[396,-150-py-14],[96,-18],[42,2]].map((q,i)=>i?q:[396-px,-150-(py+14)]),38);rr(-52,-4,104,24,12,ST2,GD);for(let i=0;i<4;i++)rr(-76+i*2,-6+i*6-4,30,9,4,ST3,GD);x.restore();
  pokey({x:t<2?mix(300,px,ez(u(t,.4,1.6))):px,y:t<1.6?-2:py+9,f:t<3?-1:-1,go:t>.4&&t<1.6});x.restore()}
  return{name:'The end',make:()=>({t:0}),step:(s,dt)=>{s.t+=dt},draw,won:()=>false,hearts:()=>null,line:s=>s.t>5.2?'Now the story goes on as today.':'',end:s=>s.t>5.2}})();
