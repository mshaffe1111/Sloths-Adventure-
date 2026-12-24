import { createRequire } from 'node:module';import fs from 'node:fs';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/x.js')('playwright');
const [,,W,H,out,...names]=process.argv;fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch();const c=await b.newContext({viewport:{width:+W,height:+H},deviceScaleFactor:2,isMobile:true,hasTouch:true});await c.route(/script\.google\.com/,r=>r.abort());
await c.addInitScript(()=>{const L=localStorage;L.setItem('sloth_howto_seen','1');L.setItem('sloth_coach_done','1');L.setItem('sloth_difficulty','normal');for(let w=1;w<=10;w++)for(let m=1;m<=10;m++)L.setItem(`sloth_lvl_${w}-${m}`,JSON.stringify({completed:true,stars:3,highScore:4000,bestTime:130}));});
const p=await c.newPage();p.on('pageerror',e=>console.log('!! PAGE ERROR',e.message));
await p.goto('http://127.0.0.1:5352/',{timeout:120000});await p.waitForFunction(()=>typeof window.__play==='function',null,{timeout:120000});await p.waitForTimeout(2000);
await p.locator('.ttl-leaf').first().evaluate(e=>e.click()).catch(()=>{});await p.waitForTimeout(1200);if(await p.locator('.mp-card').count()){await p.locator('.mp-row button').nth(1).evaluate(e=>e.click());await p.waitForTimeout(900);}
const btns=()=>p.evaluate(()=>[...document.querySelectorAll('button,[role=button],a')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0;}).map(e=>((e.ariaLabel||'')+'|'+(e.innerText||'').replace(/\s+/g,' ')).slice(0,60)));
const tap=async rx=>{const r=await p.evaluate(rx=>{const x=new RegExp(rx,'i');const e=[...document.querySelectorAll('button,[role=button],a')].find(e=>{const r=e.getBoundingClientRect();return r.width>0&&x.test((e.ariaLabel||'')+' '+(e.innerText||''));});if(!e)return null;e.click();return ((e.ariaLabel||'')+' '+(e.innerText||'')).slice(0,50);},rx);await p.waitForTimeout(900);return r;};
if(process.env.LOOK){for(const s of names){console.log('tap',s,'→',await tap(s));}console.log((await btns()).join('\n'));await p.screenshot({path:out+'/look.jpg',type:'jpeg'});await b.close();process.exit();}
for(const nm of names){await p.evaluate(n=>window.__memory(n),nm);let last='';let n=0;
 for(let k=0;k<26;k++){await p.waitForTimeout(k?6500:7500);const t=await p.evaluate(()=>document.body.innerText.replace(/\s+/g,' ').slice(0,260));if(t===last){if(!await tap("^\\s*next"))break;continue;}last=t;n++;await p.screenshot({path:`${out}/${nm}-${W}-${String(n).padStart(2,'0')}.jpg`,type:'jpeg',quality:85});console.log(nm,W,n,t);
  const q=await tap('^\\s*next');if(!q){if(/tap to continue/i.test(t))await p.touchscreen.tap(W/2,H/3);else break;}}
 }
await b.close();
