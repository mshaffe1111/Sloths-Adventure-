import { createRequire } from 'node:module'; const { chromium } = createRequire(process.cwd() + '/package.json')('playwright');
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] }); const S=process.env.OUT; const list = process.argv.slice(2);
for (const it of list) { const [id, ori] = it.split(':'), up = ori !== 'side', [W,H] = up ? [390,844] : [844,390];
 const ctx = await b.newContext({ viewport:{width:W,height:H}, deviceScaleFactor:2, isMobile:true, hasTouch:true }), p = await ctx.newPage(); p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));
 await p.goto('http://127.0.0.1:5277/?fixture=golem-hall',{timeout:120000}); await p.waitForFunction(()=>window.__play,null,{timeout:90000}); await p.waitForTimeout(2500);
 await p.evaluate((id)=>{ window.E=()=>typeof window.__engine==='function'?window.__engine():window.__engine; window.__play(id); },id); await p.waitForFunction(()=>window.E()?.player?.grounded,null,{timeout:60000}); await p.waitForTimeout(6000);
 await p.evaluate(()=>{ const e=E(), c=(e.currentStage.checkpoints??[]).filter(c=>!c.swim&&!c.closed); const f=c[Math.min(2,c.length-1)]; if(f){ e.checkpoint={x:f.x,y:f.y}; e.player.x=f.x; e.player.y=f.y; e.player.vx=0; } }); await p.waitForTimeout(700);
 const cdp = await ctx.newCDPSession(p), send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints}); const P=(d,id=1)=>({x:W*0.25+d,y:H*0.82,id});
 await send('touchStart',[P(0)]); await send('touchMove',[P(25)]); await send('touchMove',[P(50)]); await p.waitForTimeout(200);
 await p.evaluate(()=>{ const e=E(); e.lives=5; e.respawnAtCheckpoint('pit',true,false,'loss'); window.G0=e.gameTime; window.on=null; window.wall=performance.now(); const it=()=>{ requestAnimationFrame(it); const c=[...document.querySelectorAll("*")].find((q)=>q.children.length===0&&/Lift your thumb/.test(q.textContent??"")); const vis=!!c&&+getComputedStyle(c.closest(".dg-bub")??c).opacity>0.9; if(on===null&&vis) on=[e.gameTime-G0,(performance.now()-wall)/1000]; window.vis=vis; }; it(); });
 for (const [k,ms] of [[1,1500],[2,150],[3,350]]) { await p.waitForTimeout(ms); await p.screenshot({path:`${S}/${id}-${ori}-${k}.png`}); }
 await p.waitForTimeout(3000); const st = await p.evaluate(()=>({came:on, still:window.vis, x:E().player.x}));
 await send('touchEnd',[]); await p.waitForTimeout(400); const li = await p.evaluate(()=>window.vis); await send('touchStart',[P(0,3)]); await send('touchMove',[P(25,3)]); await send('touchMove',[P(50,3)]); await p.waitForTimeout(500);
 console.log(it, JSON.stringify(st), 'lifted, still there:', li, 'pushed: there', await p.evaluate(()=>window.vis), 'x', await p.evaluate(()=>Math.round(E().player.x))); await ctx.close(); }
await b.close();
