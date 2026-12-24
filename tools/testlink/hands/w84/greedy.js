LL=0; const t1=(await h.do('wait 1')).t; const lap=async(w)=>{ const s=await h.do('wait 1'); console.log((s.t-t1).toFixed(1),w,s.x,s.y,(await light()).join(' ')); };
await out((f,L)=>f[2]!=='old'); await lap('road end');
await h.walk(370,14); await lap('bed'); LL=(await last())[2]; let s=await h.do('wait 1');
for(let i=0;i<40;i++){ await h.do('wait 150'); if(i%2===0) await h.pic(NAME+'H'); const L=await show(); if((await light())[2]==='home'&&i>18) break; } await lap('free');
