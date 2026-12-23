// READ-2: he stands at one height of 5-7 for `secs`; each 2 s the light asked for and the light drawn, and what asideIn was asked
const { chromium } = require('playwright'); const [port,list,secs]=process.argv.slice(2);
(async()=>{ const b=await chromium.launch(); const c=await b.newContext({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true}); await c.route(/script\.google/,r=>r.abort());
await c.addInitScript(()=>{localStorage.setItem('sloth_difficulty','normal');localStorage.setItem('sloth_dot_help','quiet');for(const w of [1,2,3,4,5,6])localStorage.setItem('sloth_story_w'+w,'1');});
const p=await c.newPage(); await p.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=5-7&layout=1`,{timeout:120000});
const st=()=>p.evaluate(()=>{const e=window.__engine?.();if(!e?.player)return null;const v=e.w5?.lightView,d=e.w5?.lightDrawn,n=m=>m&&`${m.a}>${m.b} ${(+m.k).toFixed(2)}`;return {g:+e.gameTime.toFixed(1),q:e.quality,asked:n(v),drawn:n(d),r:window.__rd2??null}}).catch(()=>null);
for(let i=0;i<200;i++){const s=await st(); if(s&&s.g>2.5)break; await p.waitForTimeout(200);}
for(const [x,f] of JSON.parse(list)){ console.log('to',x,f); await p.evaluate(([x,f])=>{const e=window.__engine();Object.assign(e.player,{x,y:f-e.player.height-3,vx:0,vy:0});},[x,f]);
let g=(await st()).g, g0=g; while(g-g0<+secs){ const s=await st(); if(s.g-g>=2){g=s.g; console.log(JSON.stringify(s));} await p.waitForTimeout(100);} } await b.close();})();
