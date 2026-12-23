// READ-2: at each place of 6-5 he is set down and just runs on (a child who will not wait), up to `secs` or his second heart: when he is caught, where he is put, stills each 0.25 s round it.
//  node rush.cjs <port> <u|s> <out> <setting> <secs> '<json [[n,x,y],...]>'
const { chromium } = require('playwright'); const fs=require('fs'); const [port,shape,out,setting,secs,json]=process.argv.slice(2);
(async()=>{ const b=await chromium.launch(); const c=await b.newContext({viewport:shape==='u'?{width:390,height:844}:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true}); await c.route(/script\.google/,r=>r.abort());
await c.addInitScript((d)=>{localStorage.setItem('sloth_difficulty',d);for(const w of [1,2,3,4,5,6])localStorage.setItem('sloth_story_w'+w,'1');},setting);
const p=await c.newPage(); fs.mkdirSync(out,{recursive:true}); await p.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=6-5&layout=1`,{timeout:120000});
const st=()=>p.evaluate(()=>{const e=window.__engine?.();return e?.player?{x:Math.round(e.player.x),f:Math.round(e.player.y+e.player.height),g:+e.gameTime.toFixed(2),hp:e.player.hp,gr:e.player.grounded}:null}).catch(()=>null);
for(let i=0;i<200;i++){const s=await st(); if(s&&s.g>2.5)break; await p.waitForTimeout(200);}
for(const [n,x,f] of JSON.parse(json)){ await p.keyboard.up('ArrowRight'); await p.evaluate(([x,f])=>{const e=window.__engine();e.player.hp=5;Object.assign(e.player,{x,y:f-e.player.height,vx:0,vy:0});},[x,f]); await p.waitForTimeout(700); const a=await st(); await p.keyboard.down('ArrowRight'); let hp=a.hp,lost=[],k=0,lastx=a.x,stuck=0,max=a.x,shots=0,tail=0; for(;;){const s=await st(); const t=+(s.g-a.g).toFixed(1);
  if(s.hp<hp){lost.push([t,lastx,'->',s.x]); tail=6; if(lost.length===1){await p.keyboard.up('ArrowRight'); let q=await st(); const g1=q.g; let h=q.hp; while(q.g-g1<9){ await p.waitForTimeout(60); q=await st(); if(q.hp<h){lost.push(['let go',+(q.g-g1).toFixed(1),q.x]);} h=q.hp; } await p.screenshot({type:'jpeg',quality:80,path:out+'/'+n+'-after9s.jpg'}); console.log(n,'9 s after letting go',JSON.stringify(q)); break;}} else if(s.x<lastx-120){lost.push([t,'put back',lastx,'->',s.x,'hp',s.hp]); tail=6;}
  if(k%5===0||tail>0){ await p.screenshot({type:'jpeg',quality:78,path:`${out}/${n}-${String(k).padStart(3,'0')}-x${s.x}-hp${s.hp}.jpg`}); shots++; if(tail>0)tail--; }
  if(s.gr&&Math.abs(s.x-lastx)<2){ if(++stuck===4){ await p.keyboard.press('ArrowUp'); stuck=0; } } else stuck=0;
  hp=s.hp; lastx=s.x; max=Math.max(max,s.x); if(t>+secs||(lost.length>1&&tail===0))break; k++; await p.waitForTimeout(50);} console.log(shape,setting,n,'from',a.x,a.f,'reached',max,'lost',JSON.stringify(lost)); }
await p.keyboard.up('ArrowRight'); await b.close();})();
