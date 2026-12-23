// READ-2: he runs up to a lip and stands on it, on the real page: is the landing on the screen before he leaps?
//  node lip.cjs <port> <stage> <u|s> <out> <normal|easy> <startX> <feetY> <lipX> <landX>
const { chromium } = require('playwright'); const fs=require('fs');
const [port,stage,shape,out,setting,X,F,LIP,LAND]=process.argv.slice(2);
(async()=>{ const b=await chromium.launch(); const vp=shape==='u'?{width:390,height:844}:{width:844,height:390};
const c=await b.newContext({viewport:vp,deviceScaleFactor:1,isMobile:true,hasTouch:true}); await c.route(/script\.google/,r=>r.abort());
await c.addInitScript((d)=>{localStorage.setItem('sloth_difficulty',d);localStorage.setItem('sloth_dot_help','quiet');for(const w of [1,2,3,4,5,6])localStorage.setItem('sloth_story_w'+w,'1');},setting);
const p=await c.newPage(); fs.mkdirSync(out,{recursive:true}); await p.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${stage}&layout=1`,{timeout:120000});
const st=()=>p.evaluate(()=>{const e=window.__engine?.();if(!e?.player)return null;const m=e.camera??{};return{x:Math.round(e.player.x),f:Math.round(e.player.y+e.player.height),gr:e.player.grounded,g:+e.gameTime.toFixed(2),cam:Object.fromEntries(Object.entries(m).filter(([,v])=>typeof v==='number').map(([k,v])=>[k,+v.toFixed(2)])),cx:e.cameraX,z:e.zoom??e.viewZoom}}).catch(()=>null);
for(let i=0;i<200;i++){const s=await st(); if(s&&s.g>2.5)break; await p.waitForTimeout(300);}
await p.evaluate(([x,f])=>{const e=window.__engine();Object.assign(e.player,{x,y:f-e.player.height-2,vx:0,vy:0});},[+X,+F]);
await p.waitForTimeout(2500); const shot=async(n)=>{const s=await st();await p.screenshot({type:'jpeg',quality:85,path:`${out}/${n}-x${s.x}.jpg`});console.log(n,JSON.stringify(s));};
await shot('a-back'); await p.keyboard.down('ArrowRight'); let k=0;
for(let i=0;i<60;i++){const s=await st(); if(s.x>+LIP-95||!s.gr){break;} if(k<3&&i%3===0){k++;await shot('b-run'+k);} await p.waitForTimeout(25);}
await p.keyboard.up('ArrowRight'); await shot('c-lip'); await p.waitForTimeout(1500); await shot('d-stood'); await b.close();})();
