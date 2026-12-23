// READ-2: stop the play at the foot of every way up: he is set down at each place, runs 60 px the way the storey goes, stands 1.6 s, a still.
//  node foot.cjs <port> <stage> <u|s> <out> <normal|easy> '<json: [{n,x,y,dir}]>'   (y: the floor he stands on)
const { chromium } = require('playwright'); const fs=require('fs');
const [port,stage,shape,out,setting,json]=process.argv.slice(2);
(async()=>{ const b=await chromium.launch(); const vp=shape==='u'?{width:390,height:844}:{width:844,height:390};
const c=await b.newContext({viewport:vp,deviceScaleFactor:1,isMobile:true,hasTouch:true}); await c.route(/script\.google/,r=>r.abort());
await c.addInitScript((d)=>{localStorage.setItem('sloth_difficulty',d);localStorage.setItem('sloth_dot_help','quiet');for(const w of [1,2,3,4,5,6])localStorage.setItem('sloth_story_w'+w,'1');},setting);
const p=await c.newPage(); fs.mkdirSync(out,{recursive:true}); await p.goto(`http://127.0.0.1:${port}/index.html?autostart=1&level=${stage}&layout=1`,{timeout:120000});
const st=()=>p.evaluate(()=>{const e=window.__engine?.();return e?.player?{x:Math.round(e.player.x),f:Math.round(e.player.y+e.player.height),gr:e.player.grounded,g:+e.gameTime.toFixed(2)}:null}).catch(()=>null);
for(let i=0;i<300;i++){const s=await st(); if(s&&s.g>2.5)break; await p.waitForTimeout(300);}
for(const q of JSON.parse(json)){ await p.evaluate(([x,f])=>{const e=window.__engine();Object.assign(e.player,{x,y:f-e.player.height-3,vx:0,vy:0});},[q.x,q.y]);
 let g=(await st()).g; const wait=async(d)=>{for(;;){const s=await st();if(s.g-g>=d)return;await p.waitForTimeout(30);}};
 await wait(1.2); const k=q.dir<0?'ArrowLeft':'ArrowRight'; await p.keyboard.down(k); g=(await st()).g; await wait(0.25); await p.keyboard.up(k); g=(await st()).g; await wait(1.6);
 const s=await st(); await p.screenshot({type:'jpeg',quality:85,path:`${out}/${q.n}.jpg`}); console.log(q.n,'asked',q.x,q.y,'stands',s.x,s.f,s.gr); }
await b.close();})();
