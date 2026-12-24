import { mk } from './me.mjs'; const [,, port, name, react] = process.argv, h = mk(Number(port));
const R = `((r)=>[r.walkers.map(w=>[Math.round(w.x),w.dir,w.how]),r.hangs&&r.hangs.gap,r.home,r.log.filter(q=>q.what=='falls').length,r.log.filter(q=>q.what=='bump').length])(e.pieces.find(q=>q.kind=='sleepwalk').run)`;
await h.do('read (document.querySelector(".ft-chip").click(),1); wait 120; click The bridge'); let s = await h.do('wait 60'); const T = s.t; const G = [[420, 536], [826, 942]]; let q, down = 0, homes = 0, told = '', wait0 = null;
const st = async () => { const [w, g, home, falls, bumps] = await h.read(R); return { w, g, home, falls, bumps }; };
const run = async (d) => { if (down === d) return; if (down) await h.do('up a'); down = d; if (d) await h.do(`down a .5 .75; move a ${40 * d} 0 17`); };
const leave = async (d) => { await run(0); await h.do(`down a .5 .75; move a ${30 * d} 0 17; move a 0 -56 34; wait 190; up a`); };
await h.do(`wait ${react}`);
while (s.t - T < 62) {
  s = await h.do('wait 51'); q = await st(); if (q.home > homes) { homes = q.home; console.log((s.t - T).toFixed(1), 'home', homes, 'falls so far', q.falls); if (homes === 4) break; }
  const up = q.w.filter((w) => w[2] === 'walks');
  // who will be at which gap, and when (s): walking right only
  const due = G.map(([a, b]) => Math.min(9, ...up.filter((w) => w[1] > 0 && w[0] < b).map((w) => (a - w[0]) / 106).filter((t) => t > -1.2)));
  const busy = q.g !== null && up.some((w) => w[0] > G[q.g][0] - 60 && w[0] < G[q.g][1] - 6);
  if (q.g !== null) { await run(0); if (busy) { wait0 = null; continue; } const other = 1 - q.g; if (due[other] < 4 && due[other] < due[q.g] + 0.5) { wait0 ??= s.t; if (s.t - wait0 >= react / 1000) { wait0 = null; if (told.length < 6) { told += 'x'; await h.pic(`${name}-go${other}`); } await leave(other ? 1 : -1); } } continue; }
  const want = due[1] < 3.2 && s.x > 480 ? 1 : due[0] < due[1] ? 0 : 1; const mid = (G[want][0] + G[want][1]) / 2; if (s.ground) await run(mid > s.x ? 1 : -1); else if (Math.abs(mid - s.x) < 40) await run(0);
}
await run(0); console.log(name, 'after', (s.t - T).toFixed(1), 's: home', q.home, 'falls', q.falls, 'bumps', q.bumps, JSON.stringify(q.w)); await h.pic(`${name}-end`); 
