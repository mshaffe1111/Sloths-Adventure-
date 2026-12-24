LL=0; const t1=(await h.do('wait 1')).t; const lap=async(w)=>{ const s=await h.do('wait 1'); console.log((s.t-t1).toFixed(1),w,s.x,s.y,(await light()).join(' ')); };
await h.walk(5905,12); await flick(); await h.do('wait 250'); await up('b'); await h.walk(6235,12); await h.hop(6460,1275); await h.walk(6540,12); await h.hop(LAND,1200); await lap('landed by the flower'); if(TAKE){ await h.walk(6840,10); await flick(); await h.do('wait 350'); await up('b'); await h.do('until 2000 p.grounded'); await lap('after a hop at it'); }
await h.walk(7130,12); await flick(); await h.do('wait 350'); await up('b'); await h.do('until 2000 p.grounded'); await show(); await lap('turned');
for(let i=0;i<8;i++){ await h.do('wait 250'); await h.pic(NAME); await show(); }
DIR=-1; await rideW([300],9,1); await lap('rode'); await h.walk(5640,14); await show(); await lap('door');
