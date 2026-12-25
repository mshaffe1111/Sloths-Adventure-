LL=0; const t1=(await h.do('wait 1')).t; const lap=async(w)=>{ const s=await h.do('wait 1'); console.log((s.t-t1).toFixed(1),w,s.x,s.y,(await light()).join(' '),'hp',s.hp); };
await h.walk(5905,12); await flick(); await h.do('wait 250'); await up('b'); await h.walk(6235,12); await h.hop(6460,1275); await h.walk(6540,12); await h.hop(6700,1200); await h.walk(6840,10); await flick(); await h.do('wait 350'); await up('b'); await h.do('until 2000 p.grounded'); await lap('took the ride flower');
await h.walk(7130,12); await flick(); await h.do('wait 350'); await up('b'); await h.do('until 2000 p.grounded'); await show(); await lap('turned');
for(let i=0;i<8;i++){ await h.do('wait 250'); await h.pic(NAME); await show(); }
DIR=-1; if(FALL){ await h.walk(6950,10); for(let i=0;i<30;i++){ const s=await h.do('wait 100'); if(s.ground) break; } await show(); }
await rideW([300],9,1); await show(); await lap('rode');
if(FALL){ await push(-1); await h.do('wait 700'); await up('a'); for(let i=0;i<25;i++){ await h.do('wait 100'); await show(); await h.pic(NAME); } await lap('after the fall'); }
