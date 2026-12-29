// dr.mjs <port> <mode> [react s] [secs] : the 9-10 toy, round one. ordinary: taps when the coal has settled + react; quick: as it comes near; hop: meets it out of a hop; curious: every second time stands still till the eyes are up, then taps; eager: a tap a second; still
const [,, port, mode='ordinary', react='0.5', secs='60'] = process.argv;
const post=async m=>await (await fetch(`http://127.0.0.1:${port}`,{method:'POST',body:m})).text();
const J=async js=>{const l=(await post('read '+js)).split('\n').find(q=>q.includes(' = '));return JSON.parse(l.slice(l.lastIndexOf(' = ')+3));};
const X='((g,r,c)=>[g.part,g.have,c.phase,Math.round(c.x),Math.round(p.y-c.y),+r.eyes.toFixed(2),r.stones.length,r.seen,Math.round(p.x),p.hp,g.i,(g.word&&g.word.word.text)||""])(...(z=>[z.g,z.g.rounds[0],z.g.rounds[0].coal])(e.pieces.find(q=>q.kind==="guardian")))';
let t=0,ph='',since=0,taps=0,stones=0,up=0,eyes=0,word='',n0=0,wait=false,lastTap=-9; const say=w=>console.log(t.toFixed(1).padStart(5),w), D=60;
while(t<+secs){ const [part,have,p,cx,cy,ey,n,seen,x,hp,i,w]=await J(X);
  if(p!==ph){ph=p;since=t;} if(n!==stones){say(`stones ${n}, have ${have}`);stones=n;} if((ey>0.95)!==(eyes>0.95))say(ey>0.95?'EYES UP':'eyes gone'); if(ey>0.5)up+=D/1000; eyes=ey; if(w!==word){word=w;if(w)say(`"${w}"`);}
  if(part!=='plays'&&have>0&&n<=10){say(`part ${part}, round ${i}`);break;}
  const near=cx-x<92&&cx-x>-58&&cy<128, settled=p==='spot'; let tap=false;
  if(mode==='ordinary'&&settled&&t-since>+react)tap=true;
  if(mode==='quick'&&near&&(p==='come'||p==='hops')&&t-since>+react)tap=true;
  if(mode==='curious'&&settled&&(taps%2?t-since>0.6:ey>0.95&&t-since>4.5))tap=true;
  if(mode==='eager'&&t-lastTap>1)tap=true;
  if(tap&&t-lastTap>0.5){taps++;lastTap=t;say(`tap ${taps} (${p}, ${cy} up)`);await post('tap b .75 .7 70');t+=0.087;}
  else {await post(`wait ${D}`);t+=D/1000;} }
console.log(`${mode}: ${t.toFixed(1)} s, taps ${taps}, stones left ${stones}, eyes open ${up.toFixed(1)} s`);
