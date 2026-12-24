// the ten of World 7 in one sitting, from the map, by the screens' own buttons; every word that shows, in order. In the levels he is carried from petal to petal.
import { createRequire } from 'node:module';import fs from 'node:fs';
const { chromium } = createRequire('/home/user/Sloths-Adventure-/x.js')('playwright');
const [,, port='5350',W='390',H='844',out='w7out/up',from='1',to='10',carry='1']=process.argv;fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const c=await b.newContext({viewport:{width:+W,height:+H},deviceScaleFactor:1,isMobile:true,hasTouch:true});await c.route(/script\.google\.com/,r=>r.abort());
await c.addInitScript((f)=>{const L=localStorage;if(L.getItem('jr'))return;L.setItem('jr','1');L.setItem('sloth_howto_seen','1');L.setItem('sloth_coach_done','1');L.setItem('sloth_difficulty','normal');
 L.setItem('sloth_lessons','["foe","nostomp","eagle","tough","gap","climb","climbdown","swing","rope","bounce","crumble","moving","water","fruit","heart","cage","idol","power","checkpoint","shrine"]');
 for(let w=1;w<=7;w++)for(let m=1;m<=(w===7?f-1:10);m++)L.setItem(`sloth_lvl_${w}-${m}`,JSON.stringify({completed:true,stars:2,highScore:4000,bestTime:130}));for(const x of ['4-D','5-M','3-M','2-M'])L.setItem(`sloth_lvl_${x}`,JSON.stringify({completed:true,stars:2,highScore:4000,bestTime:130}));for(let w=1;w<=(f>1?7:6);w++){L.setItem(`sloth_story_w${w}`,'1');}},+from);
const p=await c.newPage();p.on('pageerror',e=>say('!! PAGE ERROR '+e.message.slice(0,200)));
const log=fs.createWriteStream(out+'/words.txt');let n=0,last='',lv='map';const t0=Date.now();
const say=(s)=>{const l=`[${lv} ${((Date.now()-t0)/1000).toFixed(0)}s] ${s}`;log.write(l+'\n');console.log(l);};
const shot=async(tag)=>{n++;await p.screenshot({path:`${out}/${String(n).padStart(3,'0')}-${lv}-${tag}.jpg`,type:'jpeg',quality:78}).catch(()=>{});};
const text=()=>p.evaluate(()=>{const o=[];const seen=new Set();for(const e of document.querySelectorAll('body *')){if(e.closest('svg,script,style'))continue;if(![...e.childNodes].some(k=>k.nodeType===3&&k.textContent.trim()))continue;const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(r.width<2||r.bottom<0||r.top>innerHeight||s.visibility==='hidden'||+s.opacity<.05)continue;const t=e.innerText?.replace(/\s+/g,' ').trim();if(t&&!seen.has(t)&&![...seen].some(q=>q.includes(t)&&q.length<400)){seen.add(t);o.push(t);}}return o.filter(t=>!/^(×\d+|\d+|KICK|PUNCH|JUMP|[+]\d+|[\d,\s\/]+)$/.test(t)).join(' ¦ ');}).catch(()=> '');
const known=new Set();const read=async()=>{const t=await text();if(t&&t!==last){last=t;const parts=t.split(' ¦ ').filter(q=>!known.has(lv+q));if(parts.length){parts.forEach(q=>known.add(lv+q));say(parts.join(' ¦ '));await shot('w');}}return t;};
const click=async(rx)=>{const q=await p.evaluate((rx0)=>{const x=new RegExp(rx0,'i');const e=[...document.querySelectorAll('button,[role=button]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&!e.disabled}).find(e=>x.test((e.innerText||'')+' '+(e.ariaLabel||'')));if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,(e.innerText||e.ariaLabel||'').replace(/\s+/g,' ').slice(0,40)]},rx);if(q)await p.touchscreen.tap(q[0],q[1]).catch(()=>{});return q;};
const E=(f,a)=>p.evaluate(f,a).catch(()=>null);const live=()=>E(()=>!!window.__engine?.()?.player&&!document.querySelector('.story,.ws-root'));
await p.goto(`http://127.0.0.1:${port}/`,{timeout:120000});await p.waitForTimeout(2500);await read();
await p.locator('.ttl-leaf').first().evaluate(e=>e.click());await p.waitForTimeout(1200);if(await p.locator('.mp-card').count()){await read();await p.locator('.mp-row button').nth(1).evaluate(e=>e.click());await p.waitForTimeout(900);}
await p.waitForSelector('.wm-head',{timeout:15000});await p.waitForTimeout(1500);await read();await shot('map');
for(let i=0;i<9;i++){const h=await E(()=>document.querySelector('.wm-head')?.innerText??document.body.innerText);if(/WORLD 7 OF/i.test(h))break;await click(/WORLD [1-6] OF/i.test(h)?'^ *Next world':'^ *Previous world');await p.waitForTimeout(700);}await p.waitForTimeout(600);await read();await shot('map7');
const nodes=await E(()=>[...document.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().width>0).map(e=>(e.ariaLabel||'')+'|'+e.innerText.replace(/\s+/g,' ')).join(' ;; '));say('MAP BUTTONS '+nodes);
let r=await click(`(stage )?7-${from}(\\D|$)`);say('tap '+JSON.stringify(r));await p.waitForTimeout(700);await read();r=await click('^ *play *$');if(r)say('tap '+r[2]);
for(let m=+from;m<=+to;m++){lv=`7-${m}`;
 // whatever stands before the level: scenes, cards. Read each, then go on as a reader would
 let idle=0,scene='';for(let k=0;k<160;k++){await p.waitForTimeout(350);await read();const id=await E(()=>window.__engine?.()?.currentStage?.config?.id);const btn=await E(()=>[...document.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().width>0).map(e=>e.innerText.replace(/\s+/g,' ').trim()).filter(Boolean));
  if(id===lv&&!(btn||[]).some(x=>/skip|next|let.s go|continue|begin/i.test(x)))break;if(k%7===6){const q=await click("let.s go|^ *next(?! stage)|continue|begin|^ *go");if(!q){const big=await E(()=>!!document.querySelector('[class*=story],[class*=scene]'));if(big)await p.touchscreen.tap(+W/2,+H*.6).catch(()=>{});}else await shot('b');}}
 say('=== IN THE LEVEL '+lv);await p.waitForTimeout(700);await shot('start');
 const S=await E(()=>{const e=window.__engine(),s=e.currentStage,cf=s.config;const out=[];const seen=new Set();const walk=(v,k,d)=>{if(d>7||v==null)return;if(typeof v==='string'){if(/[a-z] [a-z]/i.test(v)&&!/[{}<>]|\.webp|\.mp3|^\w+:/.test(v)&&!seen.has(v)){seen.add(v);out.push(k+': '+v);}return;}if(typeof v!=='object'||seen.has(v))return;seen.add(v);if(Array.isArray(v))v.forEach(q=>walk(q,k,d+1));else for(const q of Object.keys(v))if(!/engine|canvas|ctx|img|image|art/i.test(q))walk(v[q],q,d+1);};walk(cf,'config',0);walk(s,'stage',0);
  return {id:cf.id,name:cf.name,all:out.slice(0,120),pts:(s.collectibles||[]).map(q=>[q.x,q.y]),cp:(s.checkpoints||[]).map(q=>typeof q==='number'?[q,null]:[q.x,q.y??q.floor]),sp:[s.spawnX,s.spawnY],ex:[s.exitTotemX,s.exitTotemY]};});
 say('CONFIG WORDS '+JSON.stringify(S?.all));fs.writeFileSync(`${out}/${lv}.json`,JSON.stringify(S));
 if(carry==='1'&&S&&lv!=='7-7'){for(let i=0;i<8;i++){await p.waitForTimeout(400);await read();}
  const left=[...S.cp.filter(q=>q[1]!=null),...S.pts];let at=S.sp;const route=[];while(left.length){left.sort((a,d)=>Math.hypot(a[0]-at[0],a[1]-at[1])-Math.hypot(d[0]-at[0],d[1]-at[1]));at=left.shift();route.push(at);}
  for(const q of route){await E((q)=>{const e=window.__engine(),h=e.player;if(!h)return;h.x=q[0];h.y=q[1]-2;h.vx=0;h.vy=0;h.hp=h.maxHp;e.lives=9;},q);for(let i=0;i<4;i++){await p.waitForTimeout(230);await read();}if(await click('^ *close *$'))await p.waitForTimeout(400);}
  await E((q)=>{const e=window.__engine(),h=e.player;h.x=q[0]-170;h.y=q[1]-4;h.vx=0;h.vy=0;},S.ex);for(let i=0;i<14;i++){await p.waitForTimeout(350);await read();}await shot('door');}
 await E(()=>window.__engine().callbacks.onVictory(3,140,5200));await p.waitForTimeout(1500);
 for(let k=0;k<240;k++){await read();const q=await click('next stage');if(q){say('tap '+q[2]);break;}if(m===+to&&k>230)break;await p.waitForTimeout(400);if(k%6===5){const g=await click("let.s go|^ *next|continue|begin|^ *go|^ *close");if(!g)await p.touchscreen.tap(+W/2,+H*.6).catch(()=>{});}}
}
await shot('end');say('END');await b.close();
