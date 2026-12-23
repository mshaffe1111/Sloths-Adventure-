// 7-10, round 2: "HE CAN'T GET DOWN HERE. SO I HAVE TO MAKE HIM A HOLE." (idea SCOUT-W7, rule and numbers DIRECT-54, 12-23.) The rule alone, no picture. px, seconds; y up, the upper floor
// is 0, the lower one -274. The room is SCOUT-W7's drawing (w7-boss2-page/hand.js): 440 wide, slab i from 30 + 76 i.
// He does what Pokey did, in the same place, one breath later. Only a hop and a punch land; walking he only follows. He never aims.
//   five slabs are the floor. Where Pokey hops, the hand hops, and that slab goes: it falls straight down and lies there, 28 high to his feet, and Pokey can WALK over it
//   three places to knock on, low on the back wall downstairs, under slabs 0, 2 and 4 (Easy: 0 and 4). Pokey knocks, steps away, and the hand finishes it, if it can get in:
//   THROUGH A HOLE IT REACHES THAT COLUMN AND ONE TO EACH SIDE (where it is light). In the dark it only knocks on the slab from above, politely: tock
//   THE FIRST HOP IS FREE AND CAN'T BE MISSED (the lead): he comes in from the left, and a stump, 40 high and steep, lies in his way on the sill
//   a slab lying on a place covers it: the first knock breaks the slab to pieces, the next one the place
const G = { breath: 2, breathEasy: 2.5, n: 5, x0: 30, w: 76, deep: 274, thick: 34, lo: 26, hi: 414, loUp: 44, start: -38, stump: [-10, 38, 40], run: 285, hop: 640, up: 1900, dn: 2500, places: [0, 2, 4], placesEasy: [0, 4], reach: 34, near: 46, fall: .42, lies: 28, hearts: 5, safe: 1.4, tum: .7 };
const slabAt = (x) => Math.max(0, Math.min(G.n - 1, Math.floor((x - G.x0) / G.w))), mid = (i) => G.x0 + (i + .5) * G.w;
function round2(easy = false) { return { easy, t: 0, x: G.start, in: false, y: 0, vy: 0, air: false, hopped: false, f: 1, go: 0, punch: 0, tum: 0, kick: 0, safe: 0, hearts: G.hearts, lost: 0, again: 0, rolls: 0, whole: Array(G.n).fill(true), lying: Array(G.n).fill(false), fall: [], todo: [], log: [{ t: 0, x: G.start, y: 0 }], broken: Array(G.n).fill(false), won: 0, tocks: 0, hole: false, ev: [] }; }
const breathOf = (s) => (s.easy ? G.breathEasy : G.breath), placesOf = (s) => (s.easy ? G.placesEasy : G.places), down = (s) => s.y < -60;
/** the hand gets in to this column: through its own hole or the one beside it */
const light = (s, i) => [i, i - 1, i + 1].find((k) => k >= 0 && k < G.n && !s.whole[k]) ?? -1;
const placeAt = (s, x) => { const i = placesOf(s).find((k) => Math.abs(x - mid(k)) < G.reach); return i === undefined || s.broken[i] ? -1 : i; };
/** the lower floor, with what lies on it: up one side and down the other on foot */
const lower = (s, x) => { const i = slabAt(x); return -G.deep + (s.lying[i] ? Math.max(0, Math.min(G.lies, (x - G.x0 - i * G.w) * 1.4, (G.x0 + (i + 1) * G.w - x) * 1.4)) : 0); };
function hurt(s, from, free) { if (s.safe > 0 || s.won) return; s.tum = G.tum; s.safe = G.safe; s.kick = s.x < from ? -1 : 1; if (s.x < 100) s.kick = 1; if (s.x > 340) s.kick = -1; s.ev.push('ow'); if (free) { s.rolls++; return; } s.hearts--; s.lost++; }
function remember(s, k, x) { if (k === 'punch' && s.todo.some((d) => d.k === 'punch' && d.x === x)) return; s.todo.push({ k, x, f: s.f, down: down(s), t: s.t + breathOf(s) }); s.ev.push(k); }
function lands(s, d) { const i = slabAt(d.x), here = (r) => Math.abs(s.x - d.x) < r, first = !s.hole;
  if (d.k === 'hop') { if (s.whole[i]) { if (!down(s) && here(G.near)) hurt(s, d.x, first); s.whole[i] = false; s.hole = true; s.fall.push({ i, t: G.fall, free: first }); s.ev.push('slab'); return; }
    if (down(s) && here(G.near)) hurt(s, d.x); s.ev.push('hand'); return; }
  if (!d.down) { if (!down(s) && here(G.near)) hurt(s, d.x, first); s.ev.push('hand'); return; }
  if (light(s, i) < 0) { s.tocks++; s.ev.push('tock'); return; }
  if (down(s) && here(G.near)) { hurt(s, d.x); return; } // something soft in the way: he stops short, and it doesn't count
  s.ev.push('hand'); const p = placeAt(s, d.x); if (s.lying[i]) { s.lying[i] = false; s.ev.push('bits'); return; } if (p >= 0) { s.broken[p] = true; s.ev.push('ring'); if (placesOf(s).every((k) => s.broken[k])) s.won = .01; } }
function step(s, dt, dir, hop, punch) { s.t += dt; s.ev.length = 0; if (s.won) { s.won += dt; return s; }
  if (s.hearts <= 0) { const n = { ...round2(s.easy), t: s.t, lost: s.lost, rolls: s.rolls, again: s.again + 1, tocks: s.tocks }; n.log[0].t = s.t; n.log[0].x = n.x = 190; n.in = true; /* the start of the round, already over the stump */ Object.assign(s, n); s.ev.push('again'); return s; }
  s.safe = Math.max(0, s.safe - dt); s.tum = Math.max(0, s.tum - dt); s.punch = Math.max(0, s.punch - dt); const go = s.tum > 0 ? 0 : dir; if (go) s.f = go; s.go = go;
  const lo = s.in ? (down(s) ? G.lo : G.loUp) : G.start - 6, [a, b, high] = G.stump; let x = Math.max(lo, Math.min(G.hi, s.x + (go * G.run + (s.tum > 0 ? s.kick * 170 : 0)) * dt));
  if (!s.in) { if (s.x <= a && x > a && s.y < high) x = a; if (x > a && x < b && s.y <= high && s.vy <= 0) { x = Math.min(b + 1, s.x + 220 * dt); s.y = high; s.vy = 0; } } s.x = x; // over it, or on it and down the far side
  const holds = s.y > -G.thick && (s.x < G.x0 || s.x > G.x0 + G.n * G.w || [0, -8, 8].some((o) => s.whole[slabAt(s.x + o)])), g = holds ? 0 : lower(s, s.x);
  if (hop && !s.air && s.tum <= 0) { s.vy = G.hop; s.air = s.hopped = true; }
  if (!s.air && s.y > g + 12) s.air = true; const on = !s.in && s.x > a && s.x < b && s.y === high;
  if (on) ; else if (s.air) { const was = s.y, lid = -G.thick - 84; s.vy = Math.max(-900, s.vy - (s.vy > 0 ? G.up : G.dn) * dt); s.y += s.vy * dt; if (s.vy > 0 && was <= lid && s.y > lid && s.whole[slabAt(s.x)]) { s.y = lid; s.vy = 0; } if (s.vy <= 0 && s.y <= g) { s.y = g; s.vy = 0; s.air = false; if (s.hopped) { s.hopped = false; if (s.x > b) s.in = true; if (s.in) remember(s, 'hop', s.x); } } } else s.y = g;
  if (punch && s.tum <= 0 && s.punch <= 0) { s.punch = .28; const p = down(s) ? placeAt(s, s.x) : -1; remember(s, 'punch', p >= 0 ? mid(p) : s.x); }
  s.log.push({ t: s.t, x: s.x, y: s.y }); while (s.log.length > 1 && s.log[1].t <= s.t - breathOf(s)) s.log.shift();
  while (s.todo.length && s.todo[0].t <= s.t && !s.won) lands(s, s.todo.shift());
  for (const q of s.fall) if ((q.t -= dt) <= 0) { s.lying[q.i] = true; if (down(s) && Math.abs(s.x - mid(q.i)) < G.w / 2 + 4) hurt(s, mid(q.i), q.free); } s.fall = s.fall.filter((q) => q.t > 0);
  return s; }
if (typeof module !== 'undefined') module.exports = { G, slabAt, mid, round2, breathOf, placesOf, down, light, placeAt, lower, step };
