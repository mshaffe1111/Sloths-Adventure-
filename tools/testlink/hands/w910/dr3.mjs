// dr3.mjs <port> <mode> [late s] [secs]: round three of the 9-10 toy. good: hops, hops again, does what he shows, taps on the beat (late s after it); tapper: a tap every 0.9 s and nothing else; still; runner: runs to and fro; hopper: hops every 1.2 s and nothing else
const [,, port, mode='good', late='0', secs='70', film=''] = process.argv;
const post=async m=>await (await fetch(`http://127.0.0.1:${port}`,{method:'POST',body:m})).text();
const J=async js=>{const l=(await post('read '+js)).split('\n').find(q=>q.includes(' = '));return JSON.parse(l.slice(l.lastIndexOf(' = ')+3));};
const X='((g,r)=>[g.i,g.part,g.have,r.part||"",r.count||0,r.now?[r.now.deed,+r.now.t.toFixed(2),r.now.shows?"shows":"",r.now.wrong?"WRONG":"",r.now.size]:null,r.shows||"",+(r.beat===undefined?9:r.beat).toFixed(2),r.misses||0,!!r.waits,+(r.idle||0).toFixed(1),p.grounded,(g.word&&g.word.word.text)||"",+(r.proud||0).toFixed(1),Math.round(p.x),p.hp])(...(z=>[z.g,z.g.rounds[z.g.i]])(e.pieces.find(q=>q.kind==="guardian")))';
let t=0,pt='',c0=0,n0='',w0='',last=-9,m0=0,seen='',dir=1,did=0,shots=0; const D=50,say=w=>console.log(t.toFixed(1).padStart(5),w);
const hop=async()=>{await post('down b .75 .7; move b 0 -56 34; wait 60; up b');t+=0.11;}, duck=async()=>{await post('down b .75 .6; move b 0 60 34; wait 500; up b');t+=0.55;}, tap=async()=>{await post('tap b .75 .7 70');t+=0.087;};
while(t<+secs){ const [i,part,have,rp,count,now,shows,beat,misses,waits,idle,gr,word,proud,x,hp]=await J(X);
  if(rp!==pt){pt=rp;say(`PART ${rp}`);} if(count!==c0){c0=count;say(`stone ${count}`);} const nn=now?now[0]+now[2]+now[3]:''; if(nn!==n0){n0=nn;if(nn)say(`he: ${now[0]} ${now[2]} ${now[3]} ${now[4]!==1?'small':''}`);if(now&&now[2]&&seen!==rp+shows)seen='';} if(word!==w0){w0=word;if(word)say(`"${word}"`);} if(misses!==m0){m0=misses;say(`missed ${misses}`);}
  if(film&&t>shots*+film){shots++;await post(`shot x${shots}`);}
  if(rp==='done'||i!==2){say(`end ${part}`);break;}
  let done=false;
  if(mode==='good'&&part==='plays'){ if(rp==='mine'&&!now&&gr&&proud<=0&&t-last>2.2){last=t;say('I hop');await hop();done=true;} else if(rp==='his'&&now&&now[2]&&now[1]>0.6&&seen!=='did'&&t-last>1.2){seen='did';last=t;say(`I ${shows}`);await (shows==='hop'?hop():duck());done=true;} else if(rp==='ours'&&(waits?t-last>2.5:beat<=-(+late)+0.05&&beat>-0.6&&t-last>1)){last=t;say(`I tap at ${beat}`);await tap();done=true;} }
  if(mode==='tapper'&&t-last>0.9){last=t;await tap();done=true;} if(mode==='hopper'&&gr&&t-last>1.2){last=t;await hop();done=true;}
  if(mode==='runner'&&t-last>1){last=t;dir=-dir;await post(`down a .4 .75; move a ${dir*50} 0 34; wait 600; up a`);t+=0.65;done=true;}
  if(!done){await post(`wait ${D}`);t+=D/1000;} }
console.log(`${mode} ${late}: ${t.toFixed(1)} s, stones ${c0}, missed ${m0}`);
