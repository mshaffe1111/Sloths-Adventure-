// 8-3: every monkey, every moment of the swing, side held or not (SCOUT-W7, 12-25). Needs rows83.json (the troop piece's row.monkeys) and the game's src beside it.
import { readFileSync } from 'node:fs';
import { hurl, onward, flown, TROOP, wayAt } from './g/src/game/troop.ts';
const rows0 = JSON.parse(readFileSync('rows83.json','utf8'));
// dozers awake: only where he flies counts here
const rows = rows0.map((m:any)=>({...m,dozes:undefined}));
console.log('T',TROOP.T,'v',TROOP.v,'least',TROOP.least,'L',TROOP.L);
const N=150;
console.log('who dx dy | s per swing that land with one further on: lean 0, .3, .6, 1 | leaned, forward half: lands / past her / beside-short | lean spoils a good plain moment');
rows.forEach((m:any,i:number)=>{ if(m.sits||m.back||m.asleep) return; const on=onward(rows,i).filter(k=>!rows[k].back); const all=onward(rows,i); if(!all.length) return; const T=rows[all[0]];
 const good=(l:number)=>{let n=0;for(let k=0;k<N;k++){const by=hurl(rows,i,k/N*Math.PI*2,l,0).by;if(all.includes(by))n++;}return (n/N*TROOP.T).toFixed(2);};
 let past=0,short=0,land=0,fw=0,worse=0;
 const dir=Math.sign(T.x-m.x)||1;
 for(let k=0;k<N;k++){const f=k/N*Math.PI*2;const h=hurl(rows,i,f,1,0),p=hurl(rows,i,f,0,0);if(all.includes(p.by)&&!all.includes(h.by))worse++;
  if(Math.sign(h.fly.vx)!==dir||h.fly.vy>=0)continue;fw++;if(all.includes(h.by)){land++;continue;}
  let q={...h.fly},over=false;const g=(q as any).g??TROOP.g;let bestd=1e9;for(let s=0;s<1.6;s+=.01){q.vy+=g*.01;q.x+=q.vx*.01;q.y+=q.vy*.01;const hy=T.sits?T.y:T.y+TROOP.L;const d=Math.hypot(q.x-T.x,q.y-hy);if(d<bestd){bestd=d;over=(q.x-T.x)*dir>0||q.y<hy;}}
  if(over)past++;else short++;}
 console.log(String(i).padStart(2),String(T.x-m.x).padStart(5),String(T.y-m.y).padStart(5),'|',[0,.3,.6,1].map(good).join(' '),'|',fw,':',land,past,short,'|',worse);
});
