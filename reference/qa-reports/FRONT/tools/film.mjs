// film.mjs <dist> <out> <who new|mid|done> <w> <h> [port] [via none|map|level]: films the opening (or a coming back) as a strip, and logs every place a box takes.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import http from 'http';import fs from 'fs';import path from 'path';
const [,,D,O,who='new',w='412',h='785',port='8881',via='none']=process.argv;fs.rmSync(O,{recursive:true,force:true});fs.mkdirSync(O,{recursive:true});
const T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]).replace('/Sloths-Adventure-/','/');if(u==='/')u='/index.html';const f=path.join(D,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream','cache-control':'max-age=600'});fs.createReadStream(f).pipe(r);}).listen(+port);
const b=await chromium.launch();const c=await b.newContext({viewport:{width:+w,height:+h},deviceScaleFactor:+(process.env.DSF||1),hasTouch:true,isMobile:true,serviceWorkers:'block'});const p=await c.newPage();
const upto={new:0,mid:42,done:102}[who];const DSF=+(process.env.DSF||1);
await p.addInitScript((n)=>{if(!n||!location.host)return;let k=0;for(let wd=1;wd<=10;wd++)for(let i=1;i<=10;i++)if(k++<n)localStorage.setItem('sloth_lvl_'+wd+'-'+i,JSON.stringify({completed:true,stars:2,bestScore:900,bestTime:90}));localStorage.setItem('sloth_difficulty','normal');localStorage.setItem('sloth_howto_seen','1');},upto);
await p.addInitScript(()=>{window.__pos=[];const seen={};const S=['#boot .boot-slab','#boot .boot-vine','.gx2-carve','.gx2-top','.fr-name','.fr-log','.fr-ground','#front-pair','.ttl-ver','.ttl-play','.ttl-leaves','.fr-token','.fr-ver','.fr-play','.fr-door','[data-front]'];
 const look=()=>{for(const q of S)for(const [i,e] of [...document.querySelectorAll(q)].entries()){const r=e.getBoundingClientRect();let o=1,v=true;for(let n=e;n&&n.nodeType===1;n=n.parentElement){const st=getComputedStyle(n);o*=+st.opacity;if(st.visibility==='hidden'||st.display==='none')v=false;}const key=q+i+(e.dataset.front??'');const val=(r.width&&v&&o>.02)?[r.x,r.y,r.width,r.height].map(n=>Math.round(n*2)/2).join(',')+' o'+(Math.round(o*4)/4):'-';if(seen[key]!==val){seen[key]=val;window.__pos.push([Math.round(performance.now()),key,val]);}}requestAnimationFrame(look)};requestAnimationFrame(look);});
p.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,300)));
const k=await c.newCDPSession(p);await k.send('Network.enable');
const slow=async()=>{await k.send('Network.emulateNetworkConditions',{offline:false,latency:60,downloadThroughput:1.25e6,uploadThroughput:5e5});await k.send('Emulation.setCPUThrottlingRate',{rate:2});};
let n=0,t0=0,last=-999,on=false;
k.on('Page.screencastFrame',async f=>{k.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{});if(!on)return;const t=Date.now()-t0;if(t-last>=90){last=t;fs.writeFileSync(path.join(O,String(t).padStart(6,'0')+'.jpg'),Buffer.from(f.data,'base64'));n++;}});
await k.send('Page.startScreencast',{format:'jpeg',quality:75});
const url=`http://127.0.0.1:${port}/Sloths-Adventure-/`;
if(via==='none'){await slow();t0=Date.now();on=true;p.goto(url).catch(()=>{});await p.waitForTimeout(+(process.env.SECS||16)*1000);}
else{await p.goto(url);await p.waitForSelector('.ttl-play, .fr-play',{timeout:30000});await p.waitForFunction(()=>{const e=document.querySelector('.ttl-play, .fr-play');return getComputedStyle(e).visibility==='visible'},null,{timeout:30000});await p.waitForTimeout(2500);
 await p.locator('.ttl-leaf, .fr-door').nth(via==='story'?1:0).click({timeout:5000}).catch(e=>console.log(String(e).slice(0,200)));await p.waitForTimeout(3000);
 if(via==='level'){await p.evaluate(()=>{const e=[...document.querySelectorAll('button')].map(x=>x.getAttribute('aria-label')||x.innerText);console.log(e)});console.log(JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('button')].map(x=>(x.getAttribute('aria-label')||x.innerText).slice(0,40)))));}
 await slow();await p.evaluate(()=>{window.__pos.length=0;window.__t1=performance.now()});t0=Date.now();on=true;last=-999;await p.goBack({timeout:3000}).catch(()=>{});if(!(await p.locator('.gx2').count()))await p.keyboard.press('Escape');await p.waitForTimeout(5000);}
console.log(who,w+'x'+h,via,'frames',n);fs.writeFileSync(O+'/pos.txt',(await p.evaluate(()=>{const t=window.__t1||0;return window.__pos.map(x=>[Math.round(x[0]-t),x[1],x[2]].join('  '))})).join('\n'));
on=false;await k.send('Page.stopScreencast');await p.screenshot({path:O+'/end.png'});await b.close();s.close();
