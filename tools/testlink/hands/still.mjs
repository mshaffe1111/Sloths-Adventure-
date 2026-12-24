// thumbs off in the first sleeper's stretch; argv port name secs
import { mk } from './me.mjs'; const [,, port, name, secs] = process.argv, h = mk(+port); const L = `((q)=>[q.log.length,q.log.length?q.log[q.log.length-1].what:'',q.by])(e.pieces.find(z=>z.kind=='troop'))`;
await h.do('wait 100; down a .3 .75; move a 40 0 34'); let ev = 0, up = false, s = await h.do('wait 1'), lp = -9, t0 = 0; const T = s.t;
for (let i = 0; i < 900; i++) { s = await h.do('wait 67'); const [n, w, by] = await h.read(L); if (n !== ev) { ev = n; console.log((s.t - T).toFixed(1), w, by, s.x, s.y); } if (by >= 0 && !up) { up = true; t0 = s.t; await h.do('up a'); } if (up && s.t - lp > 0.33) { lp = s.t; await h.pic(name); } if (up && s.t - t0 > +secs) break; }
