const { chromium } = require('playwright'); const fs=require('fs');
const [port,shape,out,setting,X,Y]=process.argv.slice(2);
(async()=>{ const b=await chromium.launch(); const vp=shape==='u'?{width:390,height:844}:{width:844,height:390};
const c=await b.newContext({viewport:vp,deviceScaleFactor:1,isMobile:true,hasTouch:true}); await c.route(/script\.google/,r=>r.abort());
await c.addInitScript((d)=>{localStorage.setItem('sloth_difficulty',d);for(const w of [1,2,3,4,5,6])localStorage.setItem('sloth_story_w'+w,'1');},setting);
const p=await c.newPage(); fs.mkdirSync(out,{recursive:true}); await p.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=6-1&layout=1`,{timeout:120000});
const st=()=>p.evaluate(()=>{const e=window.__engine?.();return e?.player?{x:Math.round(e.player.x),y:Math.round(e.player.y),g:+e.gameTime.toFixed(2),hp:e.player.hp,lives:e.lives}:null}).catch(()=>null);
for(let i=0;i<200;i++){const s=await st(); if(s&&s.g>3)break; await p.waitForTimeout(300);}
await p.evaluate(([x,y])=>{const e=window.__engine();window.__at=x;Object.assign(e.player,{x,y,vx:0,vy:0});},[+X,+Y]);
const L=[]; const g0=(await st()).g; for(let n=0;n<40;n++){const s=await st(); L.push(JSON.stringify(s)); await p.screenshot({type:'jpeg',quality:80,path:`${out}/f${(s.g-g0).toFixed(2).padStart(5,'0')}-x${s.x}.jpg`}); if(s.g-g0>5.5)break; await p.waitForTimeout(60);}
console.log(L.join('\n')); await b.close();})();
