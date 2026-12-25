const ev=[]; let s=await h.do('wait 1'); const t0=s.t; let land=0,on=0,lp=-9; LL=(await last())[2]; const setDir=async(d)=>{ if(d===on) return; if(on) await up('a'); if(d) await push(d); on=d; }; await setDir(1); let still=s.t, sx=s.x;
while(s.t-t0<SECS){ s=await h.do('wait 17'); const L=await J(); LL+=L.length; if(s.t-lp>EVERY){ lp=s.t; await h.pic(NAME); }
 for(const q of L){ if(q[1]==='nods') continue; console.log((s.t-t0).toFixed(1),q[1],q[2],q[3]); if(q[1]==='lifts') await setDir(0); if(q[1]==='lands'){ const w=typeof WAIT==='number'?WAIT:300; land=s.t+w/1000; } if(q[1]==='down'){ land=0; } if(q[1]==='home'){ await setDir(0); SECS=s.t-t0+9; } }
 if(land&&s.t>=land){ land=0; if(MISSAT!==undefined&&++MISSN===MISSAT){ console.log('   (I let this beat go)'); } else { await flick(); await h.do('wait 34'); await up('b'); } }
 if(s.over){ console.log((s.t-t0).toFixed(1),'BUTTON'); break; }
 if(s.ground&&!land){ if(on===0&&s.t-t0<SECS-8.9){ await h.do('wait 250'); await setDir(1); } const k=B.findIndex(q=>s.x>q[0]-22&&s.x<q[1]+22&&Math.abs(q[2]-s.y)<9); if(k>0&&s.x>B[k][1]-24){ await setDir(0); const n0=(await last())[2]; await h.hop(B[k-1][0]+45,B[k-1][2]); await setDir(1);} } }
await setDir(0); await say('stops');
