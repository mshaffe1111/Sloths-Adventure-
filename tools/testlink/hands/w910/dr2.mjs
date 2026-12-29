// dr2.mjs <port> <mode> [late s] [secs]: round two of the 9-10 toy. ordinary: taps `late` s after the flight sets out, hops to the stone beside him when the light lies there; pro: taps 0.2 s before it lands; stay: never hops, taps; eager: a tap every 1 s, never hops; blind: right held, a tap every 2.2 s; mash: tap every 0.35 s and never hops
const [,, port, mode='ordinary', late='0.5', secs='70'] = process.argv;
const post=async m=>await (await fetch(`http://127.0.0.1:${port}`,{method:'POST',body:m})).text();
const J=async js=>{const l=(await post('read '+js)).split('\n').find(q=>q.includes(' = '));return JSON.parse(l.slice(l.lastIndexOf(' = ')+3));};
const X='((g,r)=>[g.i,g.part,g.have,r.phase||"",+(r.t||0).toFixed(2),r.at===undefined?-1:r.at,r.to===undefined?-1:r.to,r.hits||0,r.landed||0,r.whiffs||0,p.hp,(g.word&&g.word.word.text)||"",!!r.hop,!!r.burn,Math.round(Math.hypot((r.x||0)-p.x,(r.y||0)-(p.y-40))),+(r.flies||0).toFixed(2),!!r.gentle,(r.stones||[]).map(q=>q.gone===undefined?"":(Number.isNaN(q.gone)||q.gone===null?(q.hot?"r":"b"):"x")).join("")])(...(z=>[z.g,z.g.rounds[z.g.i]])(e.pieces.find(q=>q.kind==="guardian")))';
let pp='',rx=0,jd=0,s0=0,tl=-1,red=0,t=0,ph='',w0='',h0=-1,hp0=5,l0=0,f0=0,last=-9,taps=0,held=false,done=false,shot=0,n0=-1; const say=w=>console.log(t.toFixed(1).padStart(5),w), D=50;
const go=async m=>{await post(m);};
while(t<+secs){ const [i,part,have,phase,pt,at,to,hits,landed,wh,hp,word,hop,burn,dist,fl2,gentle,st]=await J(X);
  if(i!==1){if(n0===1){say(`round ${i} ${part}`);break;} await go(`wait ${D}`); t+=D/1000; if(i===0&&t>3)break; continue;} n0=1;
  if(phase!==ph){ph=phase;shot=0;if(phase==='flies')say(`flies to ${to}, he on ${at} ${st}${gentle?' GENTLE':''} (${fl2} s)`);} if(hits!==h0){h0=hits;say(`HITS ${hits}`);} if(landed!==l0){l0=landed;say('landed on him');} if(wh!==f0){f0=wh;say('landed beside, no stone');} if(hp!==hp0){say(`hearts ${hp0} to ${hp}`);hp0=hp;} if(word!==w0){w0=word;if(word)say(`"${word}"`);}
  if(part!=='plays'&&hits>=6){say(part);break;}
  let tap=false,mv=0; const fl=1.1;
  if(mode==='ordinary'||mode==='pro'){ if((phase==='tells'||phase==='flies')&&to!==at&&!hop&&!burn&&(phase==='tells'?pt>Math.min(+late,0.5):true))mv=Math.sign(to-at); else if(phase==='flies'&&to===at&&!hop&&!shot&&pt>(mode==='pro'?fl-0.2:+late)){tap=true;shot=1;} if(!mv&&st[at]==='r'&&!hop&&!burn)mv=at===1?-1:1-at; }
  if(mode==='near'||mode==='child'||mode==='slow'){ const R=mode==='near'?0:1; if(phase!==pp){pp=phase;rx=(R?0.7:0.35)+Math.random()*(R?0.5:0.2);jd=+late+(Math.random()-0.5)*(R?160:60);s0=t;} if((phase==='tells'||phase==='flies')&&to!==at&&!hop&&!burn&&t-tl>rx){mv=Math.sign(to-at);} if(phase==='tells'&&tl<0)tl=t; if(phase!=='tells'&&phase!=='flies')tl=-1; else if(tl<0)tl=t; if(!mv&&phase==='flies'&&to===at&&!hop&&!shot&&dist<jd){tap=true;shot=1;} if(!mv&&st[at]==='r'&&!hop&&!burn&&t-red>rx)mv=at===1?-1:1-at; if(st[at]!=='r')red=t; }
  if(mode==='stay'&&phase==='flies'&&!shot&&pt>+late){tap=true;shot=1;}
  if(mode==='eager'&&t-last>1)tap=true; if(mode==='mash'&&t-last>0.35)tap=true;
  if(mode==='blind'){if(!held){held=true;await go('down a .25 .75; move a 60 0 34');} if(t-last>2.2)tap=true;}
  if(tap&&mode==='slow'){await go('wait 100');t+=0.1;} if(tap){last=t;taps++;await go('tap b .75 .7 70');t+=0.087;} else if(mv){await go(`down a .3 .75; move a ${mv*50} 0 34; wait 40; up a`);t+=0.108;} else {await go(`wait ${D}`);t+=D/1000;} }
console.log(`${mode} ${late}: ${t.toFixed(1)} s, taps ${taps}, hits ${h0}, landed on him ${l0}, beside ${f0}, hearts ${hp0}`);
