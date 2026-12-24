// one thumb only: it lies to the right to lean when nobody asks, and the SAME thumb flicks up
import { mk } from './me.mjs'; const [,, port, name, react, secs, stop] = process.argv, h = mk(Number(port));
const Q = `((q)=>[q.by,!!q.fly,q.up.map(z=>+z.toFixed(2)),q.lean])(e.pieces.find(z=>z.kind=='troop'))`;
let s = await h.do('wait 17'); const T = s.t; let was = -2, since = s.t, at = null, held = 0, best = -1, tr = [], seen = s.t, armed = false;
const rel = async () => { if (held) await h.do('up a'); held = 0; }; const right = async () => { if (!held) { await h.do('down a .3 .75; move a 40 0 34'); held = 1; } };
while (s.t - T < +secs && s.t - seen < 25) { s = await h.do('wait 34'); const [by, fly, up] = await h.read(Q); if (s.over) break;
  if (by !== was) { if (by >= 0) { tr.push(`${by}@${(s.t - T).toFixed(1)}`); if (by > best) { best = by; seen = s.t; } since = s.t; at = null; armed = false; await rel(); if (stop && by === +stop) { console.log('stop'); break; } } was = by; }
  if (by < 0) { if (!fly && s.ground) { if (tr.at(-1)?.[0] !== 'g') tr.push(`ground${s.x},${s.y}`); await right(); } continue; }
  const cue = up.some((u, i) => i > by && u > 0.35); if (!cue) armed = true;
  if (s.t - since > 2 && !held && !at) await right();
  if (cue && armed && at === null && s.t - since > 0.25) at = s.t + +react / 1000;
  if (at !== null && s.t >= at) { at = null; armed = false; if (held) { await h.do('move a 0 -60 34; up a'); held = 0; } else await h.do('down a .3 .75; move a 0 -60 34; up a'); }
}
await rel(); await h.pic(name); console.log(name, 'to', best, 'in', (s.t - T).toFixed(1), 'at', s.x, s.y, s.over, tr.join(' '));
