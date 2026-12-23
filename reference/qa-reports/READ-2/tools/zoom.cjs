// READ-2: he is set down at places, stands, a still at 2x: node zoom.cjs <port> <stage> <u|s> <out> '<json [[n,x,floor],...]>'
const { chromium } = require('playwright'); const fs=require('fs'); const [port,stage,shape,out,json]=process.argv.slice(2);
(async()=>{ const b=await chromium.launch(); const c=await b.newContext({viewport:shape==='u'?{width:390,height:844}:{width:844,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true}); await c.route(/script\.google/,r=>r.abort());
await c.addInitScript(()=>{localStorage.setItem('sloth_difficulty','normal');localStorage.setItem('sloth_dot_help','quiet');for(const w of [1,2,3,4,5,6])localStorage.setItem('sloth_story_w'+w,'1');});
const p=await c.newPage(); fs.mkdirSync(out,{recursive:true}); await p.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${stage}&layout=1`,{timeout:120000});
const st=()=>p.evaluate(()=>{const e=window.__engine?.();return e?.player?{x:Math.round(e.player.x),f:Math.round(e.player.y+e.player.height),g:e.gameTime,gr:e.player.grounded}:null}).catch(()=>null);
for(let i=0;i<200;i++){const s=await st(); if(s&&s.g>2.5)break; await p.waitForTimeout(200);}
for(const [n,x,f] of JSON.parse(json)){ await p.evaluate(([x,f])=>{const e=window.__engine();Object.assign(e.player,{x,y:f-e.player.height-6,vx:0,vy:0});},[x,f]); const g=(await st()).g; for(;;){const s=await st(); if(s.g-g>=1.7)break; await p.waitForTimeout(60);} const s=await st(); await p.screenshot({type:'jpeg',quality:88,path:`${out}/${n}.jpg`}); console.log(n,x,f,'stands',s.x,s.f,s.gr);} await b.close();})();
