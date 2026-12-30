import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright'); import fs from 'fs';
const wide=process.argv[2]==='wide',out=process.argv[3]; fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch(); const c=await b.newContext({viewport:wide?{width:844,height:390}:{width:390,height:844},deviceScaleFactor:1.5,hasTouch:true,isMobile:true,serviceWorkers:'block'}); const p=await c.newPage();
await p.addInitScript(()=>{for(let w=1;w<=10;w++)for(let m=1;m<=10;m++)localStorage.setItem(`sloth_lvl_${w}-${m}`,JSON.stringify({completed:true,unlocked:true,stars:3,score:100,time:100}));});
await p.goto('http://127.0.0.1:7500/index.html?journal=all'); await p.waitForTimeout(5000); await p.locator('button:has-text("How to Play"),[aria-label*="How to Play"]').first().click(); await p.waitForTimeout(1500);
const want=['Swim','Under the branch','Dig','Knock first',"Don't sit",'Chimes, then wind','Warm air','Stand still','Guardians','Sleeping snakes','Not this one!','Water']; const got=new Set();
const names=()=>p.evaluate(()=>[...document.querySelectorAll('button')].map(e=>(e.getAttribute('aria-label')||e.innerText||'').trim().replace(/\s+/g,' ').slice(0,40)));
console.log((await names()).join(' | '));
for(const ch of ['Moving','Fighting','Climb & swing','Sneaking','Dangers','Finding things']){
 for(const w of want){ if(got.has(w))continue; const t=p.locator(`button:has-text("${ch}")`).first(); if(await t.count())await t.click().catch(()=>{}); await p.waitForTimeout(250);
  const q=p.locator('button').filter({hasText:w}).first(); if(!await q.count())continue; await q.click(); await p.waitForTimeout(900); const ti=await p.locator('.jr-page-title').first().innerText().catch(()=>''); if(ti.trim()!==w)continue; got.add(w); const m=await p.evaluate(()=>{const e=document.querySelector('.jr-page-txt').getBoundingClientRect();return [Math.round(e.bottom),innerHeight];}); console.log(ch,w,m.join('/')); await p.screenshot({path:`${out}/${String(got.size).padStart(2,'0')}.png`}); } }
console.log('missing',want.filter(w=>!got.has(w)).join(', ')); await b.close();
