// 8-7 "The slow one": waits till walker I is on him going DIR past X, then LATE ms after swipes (up|down|left|right); argv: port name i dir x late way times watch film
import { mk } from './me.mjs'; const [,, port, name, I, dir, X, late, way, times = 1, watch = 6, film = 0] = process.argv, h = mk(+port);
const Q = `((q)=>({w:q.run.walkers.map(k=>[Math.round(k.x),Math.round(k.y),k.how,k.dir,k.nap?1:0]),b:q.bumps,came:q.came,home:q.run.home??q.run.inNest??0,tx:document.body.innerText.replace(/•••|\\n/g,' ').trim()}))(e.pieces.find(z=>z.kind=='sleepwalk'))`;
let s = await h.do('wait 1'), q = await h.read(Q); const T = s.t; let lp = -9, n = 0, last = '', b = q.b; const say = (...a) => console.log((s.t - T).toFixed(1), ...a);
const tick = async (ms = 34) => { s = await h.do(`wait ${ms}`); q = await h.read(Q); if (+film && s.t - lp > +film) { lp = s.t; await h.pic(name); n++; } const sig = q.w.map((w) => w[2] + (w[2] === 'walks' || w[2] === 'climbs' ? '' : '')).join(',') + q.tx; if (sig !== last) { last = sig; say(q.w.map((w) => w.slice(0, 4).join('/')).join(' '), q.tx, q.b !== b ? `bumps ${q.b}` : ''); b = q.b; } };
const D = { up: '0 -60', down: '0 60', left: '-60 0', right: '60 0' }[way];
for (let k = 0; k < +times; k++) { const lim = s.t + 14; while (s.t < lim) { await tick(); const w = q.w[+I]; if (w && w[3] === +dir && (w[0] - +X) * +dir > 0 && (w[0] - +X) * +dir < 30 && w[1] > 1180) break; } if (s.t >= lim) { say('no chance'); break; }
  const L = s.t + +late / 1000; while (s.t < L) await tick(17); say('>>', way, 'with it at', q.w[+I].join('/')); await h.do(`down a .5 .62; move a ${D} 60; up a`); for (const e = s.t + +watch; s.t < e;) await tick(); }
await tick(); say('ends', JSON.stringify(q.w), 'pics', n);
