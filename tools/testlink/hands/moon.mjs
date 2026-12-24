// from the checkpoint on bank 4: run, jump at the lip (or `one` jump only), into the moon, to the end; argv: port name lip one|two
import { mk } from './me.mjs'; const [,, port, name, lip, how] = process.argv, h = mk(+port);
const Q = `((q)=>[Math.round(q.moon.x),Math.round(q.moon.y),isNaN(q.moon.t)?-1:+q.moon.t.toFixed(2)])(e.pieces.find(z=>z.kind=='moth'))`;
let s = await h.do('wait 1'), T = s.t, held = 0, t0 = 0, lp = -9; console.log('from', s.x, s.y, 'hearts', s.hp);
await h.do('down a .22 .75; move a 36 0 17'); while (s.x < +lip && s.t - T < 6) s = await h.do('wait 17');
await h.do('down b .78 .75; move b 0 -56 34'); console.log('jump at', s.x); let two = how === 'one';
for (let i = 0; i < 400 && !s.over; i++) { s = await h.do('wait 34');
  if (!two && s.vy > -280) { await h.do('up b; down b .78 .75; move b 0 -56 34'); two = true; }
  let q; try { q = await h.read(Q); } catch { console.log('the toy is over at', s.t - T); break; }
  if (q[2] >= 0 && !held) { held = 1; t0 = s.t; console.log((s.t - T).toFixed(2), 'HANGS', s.x, s.y); await h.do('up a; up b'); }
  if (s.t - lp > (held ? 0.4 : 0.3)) { lp = s.t; await h.pic(name); if (held) console.log((s.t - t0).toFixed(1), 'moon', q.join(' '), 'he', s.x, s.y); }
  if (!held && (s.y > 1900 || s.ground && s.t - T > 4)) { console.log('missed', s.x, s.y); break; } if (held && s.t - t0 > 9) break; }
await h.pic(name); console.log(await h.read('document.body.innerText.slice(0,200)'));
