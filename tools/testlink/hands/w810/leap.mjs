// from an island: run right, jump at X, let go of everything once past LET, look; argv: port name jumpX letX
import { mk } from '../me.mjs'; const [,, port, name, jx, lx, dbl] = process.argv, h = mk(+port);
const Q = `((q)=>[q.m.mode,Math.round(q.m.x),Math.round(q.m.y),+q.lids.toFixed(1),q.m.pages,q.log.length])(e.pieces.find(z=>z.kind=='monarch'))`;
let s = await h.do('wait 1'), ev = (await h.read(Q))[5], b = 0, a = 1, d2 = 0; const T = s.t; await h.do('down a .22 .75; move a 40 0 17');
for (let i = 0; i < 130; i++) { s = await h.do('wait 34'); const [mode, x, y, lids, pages, len] = await h.read(Q); if (i % 3 === 0) await h.pic(name); if (len > ev) { const L = await h.read(`e.pieces.find(z=>z.kind=='monarch').log.slice(${ev}).map(q=>q.what+':'+Math.round(q.near))`); console.log((s.t - T).toFixed(2), L.join(' '), '|', mode, x, y, 'he', s.x, s.y, 'lids', lids, 'hp', s.hp); ev = len; }
  if (!b && s.x >= +jx) { await h.do('down b .78 .75; move b 0 -56 34'); b = 1; console.log((s.t - T).toFixed(2), 'jumps at', s.x); } if (dbl && b === 1 && !d2 && s.vy > -250) { await h.do('up b; down b .78 .75; move b 0 -56 34'); d2 = 1; }
  if (a && b && s.x >= +lx) { await h.do('up a; up b'); a = 0; console.log((s.t - T).toFixed(2), 'lets go at', s.x, s.y); } if (!a && i % 6 === 0) console.log('  ', (s.t - T).toFixed(2), s.x, s.y, s.ground ? 'STANDS' : 'air', 'lids', lids); if (!a && s.ground && i > 60) break; }
if (a) await h.do('up a'); if (a && b) await h.do('up b'); console.log('ends', s.x, s.y, 'hp', s.hp);
