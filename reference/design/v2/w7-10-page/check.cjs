// the minute and round 1 without a picture: node check.cjs
const {RULE1:R,G1}=require('./rule01.cjs');const DT=1/60;let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
function play(hand,easy,max=120){const s=R.make(easy);let deeds=[],bad=0,early=0,t1=null;const m={};while(s.t<max&&!s.won){const I=hand(s,m);const n=s.todo.length;R.step(s,DT,I);for(const e of s.ev)if(e==='hand'){const d=s.at;if(Math.abs(s.t-d.t)>DT*1.5)early++}if(s.play&&s.hearts<5)bad++;if(!s.play&&t1===null)t1=s.t}return{won:!!s.won,t:s.t,t1,lost:s.lost,rolls:s.rolls,again:s.again,bad,early,copied:s.copied}}
const go=(s,X)=>Math.abs(X-s.x)<8?0:Math.sign(X-s.x);
// knows the way. late: how long he takes to see a wave coming (s); err: how badly he stands
const knows=(late,err)=>(s,m)=>{const I={dir:0,hop:0,punch:0};m.w??=0;const w=s.waves.find(q=>!q.last&&q.d*(s.x-q.x)>0&&!(s.slab&&s.y>q.h));if(w){const e=Math.abs(w.x-s.x)/w.v;m.j??=.2+late*(rnd()-.35)*1.6;if(e<m.j&&!s.air){I.hop=1;m.j=undefined}}
  if(s.t<m.w)return I;if(!s.awake){m.p??=0;if(s.todo.length<1&&s.t>m.p){if(rnd()<.5)I.hop=1;else I.punch=1;m.p=s.t+.7+late;m.to=60+rnd()*300}else I.dir=go(s,m.to??200);return I}
  const h=s.todo.find(d=>d.k==='hop'&&d.t-s.t<.75+late&&Math.abs(d.x-s.x)<62);if(h&&!s.air){m.r=undefined;I.dir=h.x<120?1:h.x>s.x?-1:h.x<s.x?1:-1;return I} // his own hop comes back: off that spot
  const mine=s.todo.find(d=>d.k==='punch'&&d.x>318);if(mine||s.waves.length){I.dir=go(s,s.slab?100:180+err*(m.r??=rnd()-.5));return I}m.r=undefined;if(s.x<332)I.dir=1;else if(s.f<0)I.dir=1;else{I.punch=1;m.w=s.t+late}return I};
const T={'sure':knows(.1,20),'ordinary':knows(.25,80),'child':knows(.5,160)};
for(const easy of[false,true])for(const k in T){const a=[];for(let i=0;i<300;i++)a.push(play(T[k],easy));const md=f=>a.map(f).sort((p,q)=>p-q)[150],av=f=>a.reduce((p,q)=>p+f(q),0)/a.length;console.log(easy?'Easy  ':'Normal',k.padEnd(9),'done',a.filter(q=>q.won).length+'/300','minute over at',md(q=>q.t1??99).toFixed(1),'all',md(q=>q.t).toFixed(1)+' s','hearts lost',av(q=>q.lost).toFixed(2),'rolled over',av(q=>q.rolls).toFixed(2),'from the start again',av(q=>q.again).toFixed(2))}
let hurtInPlay=0,early=0,won=0;for(let i=0;i<1000;i++){const m2=rnd();const r=play((s,m)=>{m.n??=0;if(s.t>m.n){m.n=s.t+rnd()*.6;m.I={dir:[-1,0,1][Math.floor(rnd()*3)],hop:0,punch:0};m.h=rnd()<.3;m.q=rnd()<.3}const I={...m.I,hop:m.h?1:0,punch:m.q?1:0};m.h=m.q=false;return I},i%2>0,60);hurtInPlay+=r.bad;early+=r.early;won+=r.won}
console.log('1000 that try anything, 60 s: hurt in the minute',hurtInPlay,'; a deed that came back early or late',early,'; done',won);
const q=play(()=>({dir:0,hop:0,punch:0}),false,60);console.log('does nothing: rolled',q.rolls,'lost',q.lost,'game over',q.t1!==null);
const st=play((s,m)=>({dir:s.x<335?1:0,hop:0,punch:s.x>=335?1:0}),false,90);console.log('stands at the ring and punches: done',st.won,'game over',st.t1!==null,'rolled',st.rolls);
const wk=play((s,m)=>({dir:Math.sin(s.t)>0?1:-1,hop:0,punch:0}),false,60);console.log('only walks: rolled',wk.rolls,'lost',wk.lost);
