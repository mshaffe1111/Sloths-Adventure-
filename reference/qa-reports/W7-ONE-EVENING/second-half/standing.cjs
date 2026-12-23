const {chromium}=require('playwright');const S=process.argv[2];
(async()=>{const b=await chromium.launch();for(const v of ['base','B','P']){const p=await b.newPage({viewport:{width:390,height:844}});await p.goto('file://'+S+'/ev/'+(v==='P'?'B':v)+'.html');await p.evaluate(v=>{window.PET_=v==='P'},v);
 const o=await p.evaluate(()=>{const out=[],PET=window.PET_;const run=(h,ord,think)=>{reset(h);const T0=t;let run_=0,long=0,idle=0,moss=0,was=[0,0,0],n=0;const st=()=>{if(PET&&R&&!P.air&&(R.t>.5&&R.t<.52||R.t>1.2&&R.t<1.22)&&R.ph!=='feel')flick();const x=P.x,a=P.air;step(1/60);n++;if(Math.abs(P.x-x)<.01&&!a&&!P.air){idle+=1/60;run_+=1/60;long=Math.max(long,run_)}else run_=0;let up=0;G.forEach((s,i)=>{if(s.hat>0&&was[i]<=0)up=1;was[i]=s.hat});moss+=up};
   const go=(tx)=>{const d=Math.sign(tx-P.x);let k=0;while((tx-P.x)*d>4&&!won&&!P.fall&&k++<400){I.dx=d;st()}I.dx=0};const wait=()=>{const r=stat.rides;let k=0;while((stat.rides===r||R)&&k++<700)st()};
   for(const o of ord){for(let i=0;i<think*60;i++)st();if(o==='w')wait();else if(o==='h'){flick();wait()}else if(o==='d'){go(L.out[0]<0?0:WD)}else{const c=22+o*212+95;go(c+Math.sign(c-P.x)*50);wait()}}
   return [(t-T0).toFixed(1)+' s','stands '+idle.toFixed(1)+' ('+Math.round(100*idle/(t-T0))+'%), longest '+long.toFixed(1),'moss up '+moss,stat.rides,won?'home':'NOT home']};
  out.push(['hall 3',run(0,[1,'d'],.3)],['hall 6',run(1,['w',1,2,'h','h','d'],.3)],['hall 8',run(2,['w',1,0,'h',2,'d'],.3)]);
  // he only walks THROUGH, never stopping: does anything go that he did not mean?
  const thru=(h,x,to)=>{reset(h);let k=0;while(!stat.rides&&k++<900)step(1/60);const r=stat.rides;k=0;const d=Math.sign(to-P.x);while((to-P.x)*d>0&&!P.fall&&k++<200){I.dx=d;step(1/60)}I.dx=0;return (R?'A RIDE STARTED under way':stat.rides===r?'nothing goes':'went '+stat.rides)};
  out.push(['walks through hall 8, floor 1, right to left',thru(2,0,240)]);return out});
 console.log(v,'\n  '+o.map(q=>q.join(' | ')).join('\n  '));await p.close()}await b.close()})()
