// READ-2: a level's first seconds on a served build, a still about every 0.15 s; RUN=<ms>: Right is held from then on.
const { chromium } = require('playwright'); const fs=require('fs');
const [url,stage,shape,out]=process.argv.slice(2);
(async()=>{ const b=await chromium.launch(); const vp=shape==='u'?{width:390,height:844}:{width:844,height:390};
const c=await b.newContext({viewport:vp,deviceScaleFactor:1,isMobile:true,hasTouch:true}); await c.route(/script\.google/,r=>r.abort());
await c.addInitScript(()=>{for(const w of [1,2,3,4,5])localStorage.setItem('sloth_story_w'+w,'1');localStorage.setItem('sloth_lessons',JSON.stringify(['foe','nostomp','gap','climb','fruit','heart','checkpoint','shrine']));localStorage.setItem('sloth_dot_help','quiet');});
const p=await c.newPage(); const cdp=await c.newCDPSession(p); if(process.env.SLOW) await cdp.send('Emulation.setCPUThrottlingRate',{rate:+process.env.SLOW}); const t0=Date.now(); fs.mkdirSync(out,{recursive:true});
await p.goto(`${url}?autostart=1&level=${stage}&layout=1`); 
let held=false; while(Date.now()-t0<(+process.env.FOR||16000)){ if(!held&&process.env.RUN&&Date.now()-t0>+process.env.RUN){held=true;await p.keyboard.down('ArrowRight');} const t=Date.now()-t0; await p.screenshot({type:'jpeg',quality:70,path:`${out}/${String(t).padStart(5,'0')}.jpg`}).catch(()=>{}); await new Promise(r=>setTimeout(r,120)); }
await b.close();})();
