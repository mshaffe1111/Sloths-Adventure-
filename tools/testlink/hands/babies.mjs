import { mk } from './me.mjs'; const h = mk(7883); const Q = `((q)=>[q.part,q.caught,q.log.length,q.log.length?q.log[q.log.length-1].what:'',q.log.filter(z=>z.what=='bonk').length])(e.pieces.find(z=>z.kind=='babies'))`;
let s = await h.do('wait 34'); const T = s.t; let lastc = T, w = false, n = 0, at = null, part = '', c0 = -1, times = [];
while (s.t - T < 44) { s = await h.do('wait 34'); const [p, c, len, last, bonk] = await h.read(Q); if (s.over) break; if (c !== c0) { c0 = c; lastc = s.t; if (w) { await h.do('up b'); w = false; } times.push(`${c}@${(s.t - T).toFixed(1)}`); }
  if (!w && s.t - lastc > 3 && p === 'throws') { await h.do('down b .2 .75; move b 45 0 34'); w = true; times.push('lean'); }
  if (p !== part) { part = p; console.log((s.t - T).toFixed(1), p, c, 'bonks', bonk); await h.pic('part-' + p); }
  if (len !== n) { n = len; if (last === 'asks') at = s.t + 0.2; } if (at !== null && s.t >= at) { at = null; await h.do('down a .5 .75; move a 0 -60 34; up a'); } }
console.log(times.join(' '), (s.t - T).toFixed(1), s.x, s.y, s.over); await h.pic('b-end');
