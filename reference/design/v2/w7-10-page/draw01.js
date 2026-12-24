// the picture of the minute and round 1. PART1 is what the shell knows of it
const PART1=(()=>{let hd,dust,mem,wide,smile,shake,cx,warm,hold,lamp;
  const fresh=()=>{hd={x:92,walk:0,act:'palm',k:0,f:1,at:-9};dust=[];mem=wide=shake=warm=hold=lamp=0;smile=.2;cx=220};fresh();
  const puff=(a,b,n,w=26)=>{for(let i=0;i<n;i++)dust.push({x:a+(Math.random()-.5)*w*2,y:b,vx:(Math.random()-.5)*190,vy:-60-Math.random()*150,t:.7,r:2.5+Math.random()*4})};
  function hand(s,dt){const n=s.todo[0],left=n?n.t-s.t:9;mem-=dt;wide=Math.max(0,wide-dt*.7);shake=Math.max(0,shake-dt*14);hold=Math.max(0,hold-dt);
    // the slab grows warm when his hand is about to knock on the ring, and stays warm while the wave runs; it is what saves him
    const due=s.todo.find(d=>d.k==='punch'&&d.x>G1.ring&&d.f>0&&d.awake),heat=due?cl((1.25-(due.t-s.t))/.6):0,run=hold>0||s.waves.some(w=>!w.last);warm+=((run?1:heat)-warm)*Math.min(1,dt*9);lamp+=((s.awake&&!s.won?1:0)-lamp)*Math.min(1,dt*3);
    for(const e of s.ev){if(e==='hop'||e==='punch'){mem=.6;wide=1}if(e==='hand'){hd.at=s.t;const d=s.at,p=d.k==='punch'?d.x+d.f*30:d.x;shake=d.k==='hop'?(s.play?7:5):3;puff(p,d.k==='hop'?0:-54,d.k==='hop'?16:8);smile=Math.min(1,smile+.08);if(s.play&&d.k==='hop')for(let i=0;i<7;i++)dust.push({x:30+i*64,y:-430,vx:0,vy:40+i%3*30,t:1.3,r:3+i%3})}
      if(e==='ring'){shake=9;puff(398,-50,20)}if(e==='slab')puff(100,-20,24,60);if(e==='breaks'){puff(176,-8,18,8);hold=1.1}if(e==='again')fresh(),hd.act='stand'}
    // it lies there palm up until he does something; then it turns over and gets up
    if(hd.act==='palm'){if(!s.woke){hd.k=0;return}const b=RULE1.breathOf(s);hd.k=n?cl(1-(left-.45)/(b*.5)):1;if(hd.k<1)return;hd.act='stand'}
    if(n&&left<.42){const k=1-Math.max(0,left)/.42;hd.act=n.k==='hop'?'hop':'fist';hd.f=n.f;hd.k=k;const to=n.k==='punch'?n.x+n.f*(n.x>G1.ring&&n.f>0?22:26):n.x;hd.x+=(to-hd.x)*Math.min(1,k*.5);if(left<.02)hd.x=to;return}
    if(s.t-hd.at<.34){hd.k=1;return}
    hd.act='stand';const m=s.log[0];let to=m.x;if(Math.abs(to-s.x)<G1.beside)to=s.x+(hd.x<s.x?-G1.beside:G1.beside);if(to<18)to=s.x+G1.beside;if(to>420)to=s.x-G1.beside;const d=to-hd.x;hd.x+=Math.max(-430*dt,Math.min(430*dt,d));hd.f=Math.sign(s.x-hd.x)||1;if(Math.abs(d)>2)hd.walk+=dt*11}
  function draw(s,W,H){T0=s.t;const land=W>H,top=-420,z=land?H/(LOW+50+190):Math.min(W/HW,H/(LOW+60-top)),oy=land?H-96*z:(H-(LOW+60-top)*z)*.4-top*z; // the same floor line as round 2, upright; sideways his face is in, for here there is nothing below
    const zz=land?H/(96+440):z;cx+=((s.won&&s.swept?Math.min(220,W/z/2-64):220)-cx)*.05;x.fillStyle='#0f1218';x.fillRect(0,0,W,H);x.save();x.translate(W/2-cx*zz+(shake?Math.sin(s.t*90)*shake*.5:0),(land?H-96*zz:oy)+(shake?Math.cos(s.t*70)*shake*.4:0));x.scale(zz,zz);
    for(let i=-9;i<15;i++)rr(i*110-30,-1200,34,1200,4,'#171b24');
    drawBack({look:cl((hd.x-220)/170,-1,1),wide:Math.max(wide,.2),smile,rings:s.won?2:3,crack:s.won?0:Math.min(3,s.crack)});
    // the floor, still whole; the cracks come with the last knock
    const c=s.won?cl(s.won/1.2):0;rr(-900,0,2200,900,0,'#3b4350');rr(-900,0,2200,TH,0,'#566071');x.fillStyle='#8390a3';x.fillRect(-900,0,2200,5);if(c)for(let i=0;i<5;i++)al(c,()=>drawSlab(i,{}));
    // the wall with the ring in it, seen from the side. It goes down with the last knock
    const halo=(from,wide)=>{const beat=.5+.5*Math.sin(s.t*4),G=x.createRadialGradient(398,-58,6,398,-58,170);G.addColorStop(0,`rgba(140,245,232,${(.5+.16*beat)*lamp})`);G.addColorStop(.45,`rgba(105,224,210,${.2*lamp})`);G.addColorStop(1,'rgba(105,224,210,0)');x.fillStyle=G;x.fillRect(from,-240,wide,240)};if(!s.won)halo(220,80);const dn=s.won?cl((s.won-.2)/1.1)**2*560:0;x.save();x.beginPath();x.rect(300,-900,700,900);x.clip();x.translate(0,dn);rr(392,-560,520,600,8,'#454e5c',GD);for(let r=0;r<7;r++)rr(396,-556+r*80,508,76,4,'#4d5766');if(!s.won){ // THE RING IN THE WALL: the brightest thing in the picture as long as it is wanted
      halo(300,270);const beat=.5+.5*Math.sin(s.t*4);x.save();x.translate(398,-58);x.scale(.62,1);el(0,0,56,56,tint('#2b323f','#1c5a57',lamp),GD);x.shadowColor=GL;x.shadowBlur=30*lamp;for(const[r,w]of[[46,10],[27,8]]){x.strokeStyle=tint('#4c7f7c','#a9fff3',lamp);x.lineWidth=w+2*lamp*beat;x.beginPath();x.arc(0,0,r,0,7);x.stroke()}el(0,0,9,9,tint('#4c7f7c','#e6fffb',lamp));x.shadowBlur=0;
      for(let k=0;k<s.crack;k++){const g=[2.6,3.6,4.4][k];for(const[w,c]of[[10,'#12323a'],[6,GOLD]])ln([[Math.cos(g)*8,Math.sin(g)*8],[Math.cos(g+.2)*34,Math.sin(g+.2)*34],[Math.cos(g)*58,Math.sin(g)*58]],w,c)}x.restore()}x.restore();
    if(s.slab)drawSlope(...G1.slab,warm);else if(s.won)drawStump(-10,38,40);
    for(const d of s.todo){const p=d.k==='punch'?d.x+d.f*30:d.x;drawPrint(p,-(s.slab?Math.max(0,Math.min(G1.slab[2],(p-30)*1.4,(170-p)*1.4)):0),(d.t-s.t)/RULE1.breathOf(s))}
    drawHand({x:hd.x,act:hd.act,k:hd.k,f:hd.f,finger:mem>0&&hd.act==='stand',walk:hd.act==='stand'?hd.walk:0});
    x.save();if(s.tum>0){x.translate(s.x,-s.y-40);x.rotate((G1.tum-s.tum)*9*(s.won?-1:s.kick));x.translate(-s.x,s.y+40)}if(s.safe>0&&s.tum<=0&&!s.play&&Math.floor(s.t*12)%2)x.globalAlpha=.45;pokey({x:s.x,y:-s.y,f:s.f,go:s.go&&!s.air,air:s.air},{knock:s.punch>0});x.restore();
    for(const w of s.waves)drawWave(w.x,w.h,w.d,w.last?1:Math.min(1,w.left/40));for(const d of dust)el(d.x,d.y,d.r,d.r,`rgba(180,186,198,${Math.min(1,d.t*1.8)})`);x.restore()}
  return{name:'Play, and round 1',make:e=>{fresh();return RULE1.make(e)},step:(s,dt,I)=>{RULE1.step(s,dt,I);hand(s,dt);for(const d of dust){d.t-=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=520*dt}dust=dust.filter(d=>d.t>0)},draw,won:s=>!!s.there&&s.won-s.there>.5,hearts:s=>s.play?null:s.hearts,line:s=>s.play?(s.awake?'The ring in the wall is awake. Knock on it.':'Play with him. Nothing here can hurt you.'):s.crack===1&&!s.won?'He does what I did. Only later.':''}})();
