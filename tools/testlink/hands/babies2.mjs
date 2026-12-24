import { mk } from './me.mjs'; const [,, port, name, one, wait0, secs] = process.argv, h = mk(+port); const Q = `((q)=>[q.part,q.caught,q.log.length,q.log.length?q.log[q.log.length-1].what:'',q.lean])(e.pieces.find(z=>z.kind=='babies'))`;
let s = await h.do('wait 34'); const T = s.t; let n = 0, at = null, part = '', c0 = -1, last0 = s.t, w = false, tr = [];
while (s.t - T < +secs) { s = await h.do('wait 34'); const [p, c, len, last] = await h.read(Q); if (s.over) break;
  if (c !== c0) { c0 = c; last0 = s.t; tr.push(`${c}@${(s.t - T).toFixed(1)}`); if (w && one !== '1') { await h.do('up b'); w = false; } if (c === 5) await h.pic(name + '-five'); }
  if (p !== part) { part = p; tr.push(p + '@' + (s.t - T).toFixed(1)); await h.pic(name + '-' + p); if (p !== 'throws') { if (w) await h.do(one === '1' ? 'up a' : 'up b'); w = false; if (p === 'carries') break; } }
  if (p !== 'throws') continue; if (!w && s.t - last0 > +wait0) { await h.do(one === '1' ? 'down a .3 .75; move a 40 0 34' : 'down b .2 .75; move b 45 0 34'); w = true; tr.push('lean'); await h.pic(name + '-lean'); }
  if (len !== n) { n = len; if (last === 'asks') at = s.t + 0.2; } if (at !== null && s.t >= at) { at = null; if (one === '1' && w) { await h.do('move a 0 -60 34; up a'); w = false; last0 = s.t - +wait0 + 0.3; } else await h.do('down a .4 .75; move a 0 -60 34; up a'); } }
console.log(name, tr.join(' '), s.x, s.y);
