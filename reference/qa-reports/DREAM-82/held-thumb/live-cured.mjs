import { createRequire } from 'node:module'; const { chromium } = createRequire(process.cwd() + '/package.json')('playwright');
const b = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
for (const [id, fx, fy, set] of [['4-4', 3130, 720, 'normal'], ['2-1', 24358, 852, 'normal'], ['4-4', 3130, 720, 'easy']]) {
 const ctx = await b.newContext({ viewport:{width:390,height:844}, deviceScaleFactor:1, isMobile:true, hasTouch:true }), p = await ctx.newPage(); p.on('pageerror',e=>console.log('ERR',e.message.slice(0,160)));
 await p.goto(`http://127.0.0.1:${process.argv[2]}/?fixture=golem-hall`,{timeout:120000}); await p.waitForFunction(()=>window.__play,null,{timeout:90000}); await p.waitForTimeout(2500);
 await p.evaluate(async ([id,set])=>{ const D = await import('/src/game/difficulty.ts'); D.setDifficulty(set); window.E=()=>typeof window.__engine==='function'?window.__engine():window.__engine; window.__play(id); },[id,set]); await p.waitForTimeout(7000);
 await p.evaluate(([fx,fy])=>{ const e=E(), c=e.currentStage.checkpoints.map(c=>[c.x,c.y]).sort((a,b)=>Math.hypot(a[0]-fx,a[1]-fy)-Math.hypot(b[0]-fx,b[1]-fy))[0]; e.checkpoint={x:c[0],y:c[1]}; e.player.x=c[0]; e.player.y=c[1]; e.player.vx=0; window.L=[]; const ll=e.loseLife.bind(e); e.loseLife=(...a)=>{ L.push(+e.gameTime.toFixed(1)); return ll(...a); };
  // when he is put back, when he first runs again
  window.W=[]; let was=0; const it=()=>{ requestAnimationFrame(it); const v=Math.abs(e.player.vx)>20?1:0; if(v!==was){ W.push([v?'runs':'stands', +e.gameTime.toFixed(2)]); was=v; } }; it(); },[fx,fy]);
 const cdp = await ctx.newCDPSession(p), send=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints}); await p.waitForTimeout(600); const P=(d,id=1)=>({x:95+d,y:690,id}); const st=()=>p.evaluate(()=>{ const e=E(); return { t:+e.gameTime.toFixed(2), x:Math.round(e.player.x), lives:e.lives, lost:L.length, runs:Math.abs(e.player.vx)>20 }; });
 await send('touchStart',[P(0)]); await send('touchMove',[P(25)]); await send('touchMove',[P(50)]);
 await p.waitForTimeout(9000); const held = await st(); // the thumb never lifted
 // it creeps, as a resting thumb does: 40 px in 6 s
 for (let i=1;i<=12;i++){ await send('touchMove',[P(50+i*3.3)]); await p.waitForTimeout(500); } const crept = await st();
 const ms = async (what, act, wait=900) => { const t0 = await p.evaluate(()=>{ W.length=0; return E().gameTime; }); await act(); await p.waitForTimeout(wait); const w = await p.evaluate(()=>W.find(q=>q[0]==='runs')?.[1] ?? null); return `${what}: ${w===null?'does not run':Math.round((w-t0)*1000)+' ms'}`; };
 const again = async () => { await send('touchEnd',[]).catch(()=>{}); await p.waitForTimeout(300); await send('touchStart',[P(0)]); await send('touchMove',[P(25)]); await send('touchMove',[P(50)]); await p.waitForTimeout(150); await p.evaluate(()=>{ const e=E(); e.lives=9; e.respawnAtCheckpoint('pit'); }); await p.waitForTimeout(2500); };
 const out = [];
 out.push(await ms('the same thumb moves on 35 px', async()=>{ await send('touchMove',[P(108)]); await send('touchMove',[P(126)]); }));
 await again(); out.push(await ms('lifts and pushes', async()=>{ await send('touchEnd',[]); await send('touchStart',[P(0,3)]); await send('touchMove',[P(25,3)]); await send('touchMove',[P(50,3)]); }));
 await again(); out.push(await ms('turns round', async()=>{ await send('touchMove',[P(20)]); await send('touchMove',[P(-10)]); await send('touchMove',[P(-40)]); }));
 await again(); out.push(await ms('the other thumb flicks', async()=>{ const R=(d)=>({x:300,y:690-d,id:5}); await send('touchStart',[P(50),R(0)]); await send('touchMove',[P(50),R(28)]); await send('touchMove',[P(50),R(60)]); await p.waitForTimeout(60); await send('touchEnd',[R(60)]); }));
 console.log(id,set,'held 9 s:',JSON.stringify(held),'crept 40 px in 6 s:',JSON.stringify(crept),'\n   ',out.join(' | ')); await ctx.close(); }
await b.close();
