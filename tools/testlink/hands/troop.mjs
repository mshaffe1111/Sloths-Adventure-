// node troop.mjs <port> <name> <react ms> <jitter ms> [mash]   flicks `react` after a monkey ahead holds up its hands
import { mk } from './me.mjs'; const [,, port, name, react, jit, mode] = process.argv, h = mk(Number(port)); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const Q = `((q)=>[q.by,!!q.fly,q.up.map(z=>+z.toFixed(2)),q.falls,q.log.length,q.lean])(e.pieces.find(z=>z.kind=='troop'))`;
let s = await h.do('wait 200; down a .3 .75; move a 40 0 34'); const T = s.t; let at = null, was = -2, since = s.t, hold = true, trace = [], best = -1, falls = 0, longest = 0, armed = true;
let wide=false, seen=T; while (s.t - T < +(process.env.SECS??50) && s.t - seen < 14) {
  s = await h.do('wait 34'); const [by, fly, up, fl] = await h.read(Q);
  if (s.over) { trace.push('END'); break; }
  if (by >= 0 && hold) { await h.do('up a'); hold = false; }
  if (by !== was && by >= 0 && wide) { await h.do('up b'); wide = false; }
  if (by !== was) { if (by >= 0) { trace.push(`${by}@${(s.t - T).toFixed(1)}`); if (by > best) { best = by; seen = s.t; if (name[0] !== 'q') await h.pic(`${name}-m${by}`); } since = s.t; at = null; armed = false; } else if (was >= 0) longest = Math.max(longest, s.t - since); was = by; }
  if (fl > falls) { falls = fl; } else if (fl < falls) falls = fl;
  if (process.env.STOPAT && by === +process.env.STOPAT) break;
  if (by >= 0 && !process.env.ONE && !wide && s.t - since > 2) { await h.do('down b .2 .75; move b 45 0 34'); wide = true; }
  if (by < 0 && wide && !fly) { await h.do('up b'); wide = false; }
  if (by >= 0) { const cue = up.some((u, i) => i > by && u > 0.35); if (!cue) armed = true; if (at === null && armed && s.t - since > 0.25 && (mode === 'mash' || cue)) at = s.t + (mode === 'mash' ? 0.1 : Math.max(0, +react + (rnd() * 2 - 1) * +jit) / 1000);
    if (at !== null && s.t >= at) { at = null; armed = mode === 'mash'; await h.do('down a .3 .75; move a 0 -60 34; up a'); } }
  else if (!fly && s.ground && !hold) { trace.push(`ground ${s.x},${s.y}`); await h.do('down a .3 .75; move a 40 0 34'); hold = true; }
}
if (hold) await h.do('up a'); if (wide) await h.do('up b'); await h.pic(`${name}-end`); console.log(name, 'to', best, 'in', (s.t - T).toFixed(1), 's; longest hang', longest.toFixed(1), 's; at', s.x, s.y, 'hp', s.hp, '\n  ', trace.join(' '));
