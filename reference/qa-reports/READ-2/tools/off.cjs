// READ-2: set down at a place, holds Right (or Left), films what happens. node off.cjs <port> <stage> <u|s> <out> <normal|easy> <x> <floorY> <secs> [stopAtX] 
const { chromium } = require('playwright'); const fs=require('fs');
const [port,stage,shape,out,setting,X,F,SECS,STOP]=process.argv.slice(2);
(async()=>{ const b=await chromium.launch(); const vp=shape==='u'?{width:390,height:844}:{width:844,height:390};
const c=await b.newContext({viewport:vp,deviceScaleFactor:1,isMobile:true,hasTouch:true}); await c.route(/script\.google/,r=>r.abort());
await c.addInitScript((d)=>{localStorage.setItem('sloth_difficulty',d);for(const w of [1,2,3,4,5,6])localStorage.setItem('sloth_story_w'+w,'1');},setting);
const p=await c.newPage(); fs.mkdirSync(out,{recursive:true}); await p.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${stage}&layout=1`,{timeout:120000});
const st=()=>p.evaluate(()=>{const e=window.__engine?.();return e?.player?{x:Math.round(e.player.x),f:Math.round(e.player.y+e.player.height),gr:e.player.grounded,g:+e.gameTime.toFixed(2),hp:e.player.hp}:null}).catch(()=>null);
for(let i=0;i<300;i++){const s=await st(); if(s&&s.g>2.5)break; await p.waitForTimeout(300);}
await p.evaluate(([x,f])=>{const e=window.__engine();Object.assign(e.player,{x,y:f-e.player.height-3,vx:0,vy:0});},[+X,+F]);
let g0=(await st()).g; for(;;){const s=await st(); if(s.g-g0>1.6)break; await p.waitForTimeout(40);} g0=(await st()).g; let down=true; await p.keyboard.down('ArrowRight');
for(let i=0;i<90;i++){const s=await st(); if(down&&STOP&&s.x>=+STOP){down=false;await p.keyboard.up('ArrowRight');} await p.screenshot({type:'jpeg',quality:85,path:`${out}/f${(s.g-g0).toFixed(2).padStart(5,'0')}-x${s.x}.jpg`}); console.log(JSON.stringify(s)); if(s.g-g0>+SECS)break; if(!down&&!STOP)break; if(s.hp<5&&down){down=false;await p.keyboard.up('ArrowRight');} }
await b.close();})();
