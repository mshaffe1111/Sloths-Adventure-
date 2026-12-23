// READ-2: he is let fall into water at places of 6-1 after the blue has turned, and in the gray before it: does it cost him? node dip.cjs <port> <out> '<json [[n,x,y],...]>'
const { chromium } = require('playwright'); const fs=require('fs'); const [port,out,json]=process.argv.slice(2);
(async()=>{ const b=await chromium.launch(); const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}); await c.route(/script\.google/,r=>r.abort());
await c.addInitScript(()=>{localStorage.setItem('sloth_difficulty','normal');for(const w of [1,2,3,4,5,6])localStorage.setItem('sloth_story_w'+w,'1');});
const p=await c.newPage(); fs.mkdirSync(out,{recursive:true}); await p.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=6-1&layout=1`,{timeout:120000});
const st=()=>p.evaluate(()=>{const e=window.__engine?.();return e?.player?{x:Math.round(e.player.x),f:Math.round(e.player.y+e.player.height),g:+e.gameTime.toFixed(1),hp:e.player.hp,gr:e.player.grounded}:null}).catch(()=>null);
for(let i=0;i<200;i++){const s=await st(); if(s&&s.g>2.5)break; await p.waitForTimeout(200);}
for(const [n,x,f] of JSON.parse(json)){ await p.evaluate(([x,f])=>{const e=window.__engine();e.player.hp=5;Object.assign(e.player,{x,y:f-e.player.height,vx:0,vy:0});},[x,f]); const g0=(await st()).g; let hit=null,k=0,tr=[]; for(;;){const s=await st(); if(k%5===0)tr.push([+(s.g-g0).toFixed(1),s.x,s.f,s.gr?1:0]); if(k===22||k===70)await p.screenshot({type:'jpeg',quality:85,path:`${out}/${n}-${k}.jpg`}); if(s.hp<5&&!hit){hit=[+(s.g-g0).toFixed(1),s.x,s.f];break;} if(s.g-g0>5)break; k++; await p.waitForTimeout(35);} console.log(n,x,'heart lost',JSON.stringify(hit),JSON.stringify(tr.slice(0,9))); }
await b.close();})();
