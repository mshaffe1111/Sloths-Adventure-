// READ-2: a level's changes of light: he is set down where a real play stood, in order, 3 s each; the light asked for, the light drawn, a still.
//  node lights.cjs <port> <stage> <u|s> <out> <json [[x,floor],...]>
const { chromium } = require('playwright'); const fs=require('fs'); const [port,stage,shape,out,json]=process.argv.slice(2);
(async()=>{ const b=await chromium.launch(); const c=await b.newContext({viewport:shape==='u'?{width:390,height:844}:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true}); await c.route(/script\.google/,r=>r.abort());
await c.addInitScript(()=>{localStorage.setItem('sloth_difficulty','normal');localStorage.setItem('sloth_dot_help','quiet');for(const w of [1,2,3,4,5,6])localStorage.setItem('sloth_story_w'+w,'1');});
const p=await c.newPage(); fs.mkdirSync(out,{recursive:true}); await p.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${stage}&layout=1`,{timeout:120000});
const st=()=>p.evaluate(()=>{const e=window.__engine?.();if(!e?.player)return null;const n=m=>m&&`${m.a}>${m.b} ${(+m.k).toFixed(2)}`;return {x:Math.round(e.player.x),f:Math.round(e.player.y+e.player.height),g:+e.gameTime.toFixed(1),q:e.quality,asked:n(e.w5?.lightView),drawn:n(e.w5?.lightDrawn),row:JSON.stringify(e.proto?.w5?.light)}}).catch(()=>null);
for(let i=0;i<200;i++){const s=await st(); if(s&&s.g>2.5)break; await p.waitForTimeout(200);}
const s0=await st(); console.log(stage,shape,port,s0.row); let i=0;
for(const [x,f] of JSON.parse(json)){ await p.evaluate(([x,f])=>{const e=window.__engine();Object.assign(e.player,{x,y:f-e.player.height-3,vx:0,vy:0});},[x,f]);
 const g=(await st()).g; for(;;){const s=await st(); if(s.g-g>=3)break; await p.waitForTimeout(60);} const s=await st(); await p.screenshot({type:'jpeg',quality:85,path:`${out}/${String(i++).padStart(2,'0')}.jpg`}); console.log(port,x,f,'stands',s.x,s.f,'q'+s.q,'| asked',s.asked,'| drawn',s.drawn); }
await b.close();})();
