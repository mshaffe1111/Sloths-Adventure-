import { mk } from './me.mjs';
export const kit = (port, name) => { const h = mk(port); const R = `((r)=>[r.walkers.map(w=>[Math.round(w.x),Math.round(w.y),w.dir,w.how]),r.hangs&&r.hangs.gap,r.home,r.log.filter(q=>q.what=='falls').length,r.log.filter(q=>q.what=='bump').length,r.done])(e.pieces.find(q=>q.kind=='sleepwalk').run)`;
  const k = { h, s: null, dir: 0 }; k.q = async () => { const [w, g, home, falls, bumps, done] = await h.read(R); return { w, g, home, falls, bumps, done }; };
  k.run = async (d) => { if (d === k.dir) return; if (k.dir) await h.do('up a'); if (d) await h.do(`down a .22 .8; move a ${38 * d} 0 17`); k.dir = d; };
  k.t = async (ms = 34) => (k.s = await h.do(`wait ${ms}`));
  k.off = async (d) => { await k.run(0); await h.do(`down a .22 .8; move a ${38 * d} 0 17; down b .78 .8; move b 0 -56 34; wait 190; up b`); k.dir = d; await k.t(); for (let i = 0; i < 40 && !k.s.ground; i++) await k.t(); };
  k.to = async (x, near = 10) => { for (let i = 0; i < 200; i++) { await k.t(); const e = x - k.s.x; if (Math.abs(e) < near) break; await k.run(Math.sign(e)); } await k.run(0); await k.t(60); return k.s; };
  // over a gap by a leap (long hop), or up a storey
  k.leap = async (x, y, two) => { await k.run(0); k.s = await h.hop(x, y, two); return k.s; };
  k.into = async (gap, from) => { for (let i = 0; i < 160; i++) { await k.t(); if ((await k.q()).g === gap) break; await k.run(from); } await k.run(0); await k.t(); return (await k.q()).g === gap; };
  k.until = async (f, ms) => { const t0 = k.s.t; for (;;) { await k.t(51); const q = await k.q(); if (f(q.w, q)) return true; if ((k.s.t - t0) * 1000 > ms) return false; } };
  k.say = async (m) => { const q = await k.q(); console.log(k.s.t.toFixed(1), m, `he ${k.s.x},${k.s.y}`, 'gap', q.g, 'home', q.home, 'falls', q.falls, 'bumps', q.bumps, q.w.map((w) => w.join('/')).join(' ')); };
  return k; };
