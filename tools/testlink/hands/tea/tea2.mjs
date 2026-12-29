// tea2.mjs <port> <react s, 99: does nothing> <pick first|soonest> [down pull|walk] [secs] [round] [film s]: tea.mjs right to the last picture; round three: he walks to the wooden chair and stops there. tea.mjs : catches her cups in the 5-10 toy. react: from the pot tipping to his move; pick: which of two he goes for; down: how he gets one table lower
const [,, port, react='0.4', pick='soonest', down='pull', secs='90', round='0', film='0'] = process.argv;
const post=async m=>await (await fetch(`http://127.0.0.1:${port}`,{method:'POST',body:m})).text();
const J=async js=>{const l=(await post('read '+js)).split('\n').find(q=>q.includes(' = '));return JSON.parse(l.slice(l.lastIndexOf(' = ')+3));};
const X='((g,r)=>[g.i,g.part,g.have,(r.cups||[]).map(c=>[c.p.table,c.way,Math.round(c.x),c.phase,+c.t.toFixed(2),c.p.v,+(r.left?r.left(c):0).toFixed(2)]),Math.round(p.x),Math.round(p.y),!!p.grounded,p.hp,(g.word&&g.word.word.text)||"",r.chair?r.chair.k:"",r.caught||0,r.broke||0])(...(z=>[z.g,z.g.rounds[z.g.i]])(e.pieces.find(q=>q.kind==="guardian")))';
const TOP=[852,768,684],L=70,R=514,D=50; let t=0,dir=0,seen=new Map(),lastB=-9,h0=-1,b0=0,w0='',hp0=5,ch='',i0=-1,busy=0,idle=0,maxIdle=0,moves=0,shots=0,k0='',p0='',tEnd=0,t3=0; const say=w=>console.log(t.toFixed(1).padStart(5),w);
const run=async d=>{if(d===dir)return;if(dir)await post('up a');dir=d;if(d){moves++;await post(`down a .25 .75; move a ${d*48} 0 17`);t+=0.034;}};
while(t<+secs){ const [i,part,have,cups,x,y,gr,hp,word,chair,caught,broke]=await J(X);
  if(i!==i0){i0=i;h0=-1;b0=broke;say(`round ${i+1}`);if(+round&&i>+round-1)break;} if(have!==h0){h0=have;say(`HAS ${have}`);} if(broke!==b0){b0=broke;say(`broken ${broke}`);} if(word!==w0){w0=word;if(word)say(`"${word}"`);} if(hp!==hp0){say(`hearts ${hp0} to ${hp}`);hp0=hp;} if(chair!==ch){ch=chair;say(`chair ${chair}`);}
  if(+film&&t>=shots*+film){await post(`shot x${String(shots).padStart(4,'0')}`);shots++;}
  if(i===2){ const [k,rx,pt]=await J('((g,r)=>[r.k||"",Math.round(r.x||0),g.part+(g.part==="over"?"":"")])(...(z=>[z.g,z.g.rounds[z.g.i]])(e.pieces.find(q=>q.kind==="guardian")))'); if(k!==k0){k0=k;say(`chair three: ${k}`);} if(pt!==p0){p0=pt;say(pt);if(pt==='over')tEnd=t;} if(tEnd&&t-tEnd>3)break; if(k==='stands'&&part==='plays'&&+react<9){t3+=D/1000;if(t3>1.5)await run(Math.abs(rx-x)>14?Math.sign(rx-x):0);} else await run(0); await post(`wait ${D}`);t+=D/1000;continue; }
  const open=cups.filter(c=>['tips','slides','teeters'].includes(c[3])); for(const c of open){const k=`${c[0]}${c[1]}${c[5]}`;if(!seen.has(k))seen.set(k,t);} for(const k of [...seen.keys()])if(!open.some(c=>`${c[0]}${c[1]}${c[5]}`===k))seen.delete(k);
  const known=open.filter(c=>t-seen.get(`${c[0]}${c[1]}${c[5]}`)>=+react); known.sort((a,b)=>pick==='soonest'?a[6]-b[6]:seen.get(`${a[0]}${a[1]}${a[5]}`)-seen.get(`${b[0]}${b[1]}${b[5]}`)); const c=known[0];
  let still=true;
  if(+react>9){} else if(chair==='has'){await post('down a .3 .75; move a 40 0 34; up a');t+=0.05;dir=0;}
  else if(c){ const gx=c[1]>0?R-30:L+30,ty=TOP[c[0]],tb=y<726?2:y<810?1:0; const dx=gx-x;
    if(gr&&Math.abs(y-ty)>8&&t-lastB>0.35){ if(tb<c[0]){lastB=t;moves++;await post('down b .8 .7; move b 0 -56 34; up b');t+=0.034;still=false;} else if(down==='none'){} else if(down==='pull'){lastB=t;moves++;await post('down b .8 .7; move b 0 56 34; up b');t+=0.034;still=false;} }
    if(down==='walk'&&tb>c[0]&&gr){await run(x>292?1:-1);still=false;} else {if(Math.abs(dx)>16)still=false;await run(Math.abs(dx)>16?Math.sign(dx):0);} }
  else await run(0);
  if(still){idle+=D/1000;maxIdle=Math.max(maxIdle,idle);busy+=0;}else{idle=0;busy+=D/1000;}
  await post(`wait ${D}`);t+=D/1000; }
if(dir)await post('up a'); console.log(`react ${react} ${pick} ${down}: ${t.toFixed(1)} s, hearts ${hp0}, moving ${(100*busy/t).toFixed(0)} %, longest stand ${maxIdle.toFixed(1)} s, touches ${moves}`);
