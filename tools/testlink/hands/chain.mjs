// node chain.mjs <port> <name> <react ms> <secs> <every s> [skip]   flicks when somebody ahead reaches; a picture every so often; the log says who has him
import { mk } from './me.mjs'; const [,, port, name, react, secs, every, skip] = process.argv, h = mk(+port);
const Q = `((q)=>[q.by,!!q.fly,q.up.map(z=>+z.toFixed(2)),q.log.length,q.log.length?q.log[q.log.length-1].what||'':''])(e.pieces.find(z=>z.kind=='troop'))`;
let s = await h.do('wait 100; down a .3 .75; move a 40 0 34'); const T = s.t; let joined = false, lastF = 0, lx = 0, vx0 = 0, baits = 0, asked = false, old = [], pend = -1, hold = true, wide = false, was = -2, since = s.t, at = null, armed = true, lp = -9, n = 0, ev = 0; const say = (...a) => console.log((s.t - T).toFixed(1), ...a);
while (s.t - T < +secs) { s = await h.do('wait 34'); if (s.over) { say('END'); break; } if (process.env.TILL && s.x > +process.env.TILL && s.ground) { say('over'); break; } const [by, fly, up, el, what] = await h.read(Q); if (el !== ev) { ev = el; say(what, 'pic', n); if (what === 'joins') joined = true; if (what === 'throw') joined = false; if (what === 'asks') asked = !process.env.BLIND; if (what === 'joins' && baits < +(process.env.BAIT ?? 0)) { baits++; at = s.t + +(process.env.AFTER ?? 0.95); asked = false; } }
  if (every > 0 && s.t - lp > +every) { lp = s.t; await h.pic(name); n++; }
  if (by !== was) { say(by >= 0 ? `in hands ${by}` : 'let go', s.x, s.y, 'pic', n); if (by >= 0 && hold) { await h.do('up a'); hold = false; } if (wide) { await h.do('up b'); wide = false; } since = s.t; at = null; armed = false; pend = -1; was = by; }
  if (by >= 0) { if (!wide && s.t - since > 2) { await h.do('down b .2 .75; move b 45 0 34'); wide = true; }
    if (asked && at === null) { at = s.t + +react / 1000; }
    asked = false; if (process.env.BLIND && at === null && s.t - lastF > +process.env.BLIND) at = s.t;
    if (process.env.RIGHT && joined) { at = null; if (vx0 > 0 && s.x - lx <= 0 && s.t - lastF > 0.5) at = s.t; vx0 = s.x - lx; lx = s.x; }
    if (at !== null && s.t >= at) { at = null; armed = false; say('  flick', s.x, s.y); lastF = s.t; await h.do('down a .3 .75; move a 0 -60 34; up a'); } }
  else if (!fly && s.ground && !hold) { say('on the ground', s.x, s.y); await h.do('down a .3 .75; move a 40 0 34'); hold = true; } }
if (hold) await h.do('up a'); if (wide) await h.do('up b'); await h.pic(name); console.log(JSON.stringify(s));
