// 7-10, round 3, LET HIM FINISH (SCOUT-W7's w7-boss3-page; lit one, two, three: DIRECT-65; the scratch: the lead; rule and numbers DIRECT-54, 12-23). The rule alone, no picture.
// px, seconds; 440 wide, y UP, the floor 0. Three places on ring three: 0 low left, 1 high in the middle, 2 low right.
//   Pokey knocks on the places that are lit, and nothing happens. He takes the thumb off: after one breath the giant does it ALL, in order, by the road Pokey took, in 1.9 s.
//   FIRST sentence: only 0 is lit. SECOND: 2 and 1. THIRD: all three. What is said stays said
//   So: not on the road, and don't move while he speaks. Moving: he loses his place, nothing that was laid is lost. In the way of his walk: the sentence is lost. Where a knock lands: a heart (Easy: none)
//   THE STAIRS rise toward the middle. (They rose toward the walls: then every way down ended on the plain stone, thumb down, and his own road ran over the one safe place.) Off the ledge
//   with the thumb down he lands at the low place itself
//   THE SCRATCH: thumb off for a second, and Pokey scratches his belly. That was the last thing he did, so it is the last word of the sentence: the giant scratches his. By then he may move again.
//   With nothing laid, the giant scratches a breath after Pokey, just so. Never a place where nothing comes
const Q = { breath: 2, say: 1.9, knock: .28, scratchAfter: 1, scratch: 1.6, run: 285, hop: 640, up: 1900, dn: 2500, lo: 20, hi: 420, hearts: 5, safe: 1.4, tum: .7, hit: [60, 70], walk: [46, 70],
  step: [[50, 130, 86], [70, 164, 172], [132, 308, 258], [310, 390, 86], [276, 370, 172]], place: [[24, 62], [220, 326], [416, 62]], sets: [[0], [1, 2], [0, 1, 2]], ear: [352, 392] };
// (the plain stone in the middle: low, no face, he can walk up on it)
const stone = (a) => Math.max(0, Math.min(26, (a - 168) * 1.2, (272 - a) * 1.2));
function round3(easy = false) { return { easy, t: 0, x: 220, y: 26, vy: 0, air: false, f: 1, go: 0, punch: 0, tum: 0, kick: 0, safe: 0, hearts: Q.hearts, lost: 0, again: 0, set: 0, knocks: [], path: [], still: 0, mode: 'ear', say: null, lit: [false, false, false], hand: { x: Q.ear[0], y: Q.ear[1], f: -1, act: '', k: 0 }, bad: null, scratchT: -9, his: -9, hisAt: 0, won: 0, tries: [0, 0, 0], stat: { hit: 0, walked: 0, moved: 0, said: 0 }, ev: [] }; }
const breath3 = () => Q.breath; // 2.0 on both settings (the lead, 4:17 PM): a longer breath would only be longer waiting
const onStep = (s, tol) => { let g = stone(s.x); for (const [a, b, h] of Q.step) if (s.x > a - 10 && s.x < b + 10 && s.y >= h - tol && h > g) g = h; return g; };
const placeOf = (s) => (s.y < 40 && s.x < 98 ? 0 : s.y < 40 && s.x > 342 ? 2 : s.y > 240 && s.x > 140 && s.x < 300 ? 1 : -1);
function stops(s, why) { s.mode = 'back'; s.say = null; s.lit = s.lit.map(() => false); s.stat[why]++; s.ev.push(why); }
function moves(s) { s.still = 0; if (s.mode === 'say') stops(s, 'moved'); }
function hurt(s, from) { s.tum = Q.tum; s.vy = 260; s.y += 1; s.air = true; s.kick = s.x <= from ? -170 : 170; s.safe = Q.safe; }
/** the sentence: the road between the first knock and the last. The time goes to the knocks first, the rest by how long the road is */
function plan(s) { const n = s.knocks.length, a = s.path.slice(0, s.knocks[n - 1].i + 1), L = [0]; for (let i = 1; i < a.length; i++) L.push(L[i - 1] + Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1])); const walk = Q.say - n * Q.knock - .1, all = L[L.length - 1] || 1;
  return { a, L, all, walk, t: 0, done: 0, ev: s.knocks.map((k, i) => ({ k, at: .1 + walk * (n > 1 ? L[k.i] / all : 0) + i * Q.knock + Q.knock * .62 })) }; }
const where = (r) => { const s = r.t - .1; let i = 0; for (const e of r.ev) { const arrive = r.walk * (r.L[e.k.i] / r.all) + i * Q.knock; if (s < arrive) break; if (s < arrive + Q.knock) return [r.L[e.k.i], e, (s - arrive) / Q.knock]; i++; } return [Math.max(0, Math.min(r.all, ((s - i * Q.knock) / r.walk) * r.all)), null, 0]; };
const along = (r, v) => { if (r.L.length < 2) return r.a[0]; let i = 1; while (i < r.L.length - 1 && r.L[i] < v) i++; const q = (v - r.L[i - 1]) / (r.L[i] - r.L[i - 1] || 1); return [0, 1].map((j) => r.a[i - 1][j] + (r.a[i][j] - r.a[i - 1][j]) * q); };
function step(s, dt, dir, hop, punch) { s.t += dt; s.ev.length = 0; if (s.won) { s.won += dt; const go = s.won > 1.2 ? dir : 0; if (go) s.f = go; s.go = go; s.x = Math.max(Q.lo, Math.min(Q.hi, s.x + go * Q.run * dt)); fall(s, dt); if (s.won > .5 && s.his < s.t - 90) { s.his = s.t; s.ev.push('hisScratch'); } return s; }
  if (s.hearts <= 0) { Object.assign(s, { ...round3(s.easy), t: s.t, set: s.set, lost: s.lost, again: s.again + 1, tries: s.tries, stat: s.stat }); s.ev.push('again'); return s; } // (what he has said stays said)
  s.safe = Math.max(0, s.safe - dt); s.punch = Math.max(0, s.punch - dt); s.tum = Math.max(0, s.tum - dt); const go = s.tum > 0 ? 0 : dir, ox = s.x, oy = s.y; s.go = go; if (go) { s.f = go; moves(s); }
  s.x = Math.max(Q.lo, Math.min(Q.hi, s.x + (go * Q.run + (s.tum > 0 ? s.kick : 0)) * dt)); if (hop && !s.air && s.tum <= 0) { s.vy = Q.hop; s.y += 1; s.air = true; moves(s); } fall(s, dt);
  if (punch && s.tum <= 0 && s.punch <= 0) { s.punch = .3; if (s.mode === 'say') moves(s); else { const q = s.air ? -1 : placeOf(s); s.still = 0; if (q === 0) s.f = -1; if (q === 2) s.f = 1; if (q >= 0 && Q.sets[s.set].includes(q)) knock(s, q); else s.ev.push(q >= 0 ? 'dark' : 'air'); } }
  if (s.knocks.length && (s.x !== ox || s.y !== oy) && s.tum <= 0) { const q = s.path[s.path.length - 1]; if (!q || Math.hypot(s.x - q[0], s.y - q[1]) > 7) { s.path.push([s.x, s.y]); detour(s); } }
  const h = s.hand, calm = !s.air && !go && s.tum <= 0 && s.punch <= 0;
  if (s.mode === 'say') { const r = s.say; r.t += dt; s.still += dt; const [v, e, k] = where(r), [a, b] = along(r, v), f = a - h.x, q = Math.min(1, dt * 30); h.x += f * q; h.y += (b - h.y) * q; if (Math.abs(f) > 1) h.f = Math.sign(f); h.act = e ? 'punch' : 'walk'; h.k = e ? Math.min(1, k / .62) : 0; if (e) h.f = e.k.q === 0 ? -1 : 1;
    const n = r.ev[r.done]; if (n && r.t >= n.at) { r.done++; s.lit[n.k.q] = true; s.ev.push('knocks'); if (Math.abs(n.k.x - s.x) < Q.hit[0] && Math.abs(n.k.y - s.y) < Q.hit[1]) { if (!s.easy) { s.hearts--; s.lost++; } s.bad = { x: s.x, y: s.y, knock: true }; stops(s, 'hit'); hurt(s, n.k.x); return s; } }
    if (!e && r.t > .3 && Math.abs(h.x - s.x) < Q.walk[0] && Math.abs(b - s.y) < Q.walk[1]) { s.bad = { x: s.x, y: s.y }; s.tum = .35; s.kick = (h.f || 1) * 150; stops(s, 'walked'); return s; }
    if (r.t >= Q.say + .05 || (r.done === r.ev.length && r.t > r.ev[r.ev.length - 1].at + .15)) { // (it is over with its last knock: he may move as soon as that has fallen)
      s.stat.said++; s.mode = 'back'; s.say = null; if (Q.sets[s.set].every((q) => s.lit[q])) { s.knocks = []; s.path = []; s.bad = null; s.set++; s.ev.push('sentence'); if (s.set >= Q.sets.length) { s.won = .01; s.his = -99; return s; } s.lit = [false, false, false]; } else { s.lit = [false, false, false]; s.ev.push('and'); } s.his = s.t; s.ev.push('hisScratch'); s.still = 0; } }
  else { const d = Math.min(1, dt * (s.mode === 'back' ? 5 : 8)); h.x += (Q.ear[0] - h.x) * d; h.y += (Q.ear[1] - h.y) * d; h.act = 'ear'; h.f = -1; if (s.mode === 'back' && Math.hypot(h.x - Q.ear[0], h.y - Q.ear[1]) < 12) s.mode = 'ear';
    if (calm && s.mode === 'ear') s.still += dt; else s.still = calm ? s.still : 0;
    if (s.still >= Q.breath && s.knocks.length && s.mode === 'ear' && s.t - s.his > Q.scratch) { s.say = plan(s); s.mode = 'say'; s.bad = null; s.lit = [false, false, false]; s.tries[s.set]++; s.ev.push('speaks'); }
    else if (!s.knocks.length && s.scratchT > 0 && s.t - s.scratchT >= Q.breath && s.t - s.scratchT < Q.breath + .1 && s.t - s.his > Q.scratch) { s.his = s.t; s.ev.push('hisScratch'); } }
  if (s.still >= Q.scratchAfter && s.scratchT < s.t - s.still) { s.scratchT = s.t; s.ev.push('scratch'); } else if (s.still >= Q.scratchAfter && s.t - s.scratchT > 6) { s.scratchT = s.t; s.ev.push('scratch'); }
  return s; }
function fall(s, dt) { if (s.air || s.y > onStep(s, 7) + 9) { s.air = true; const was = s.y; s.vy -= (s.vy > 0 ? Q.up : Q.dn) * dt; s.y += s.vy * dt; if (s.vy <= 0) { let g = stone(s.x); for (const [a, b, h] of Q.step) if (s.x > a - 10 && s.x < b + 10 && was >= h - 1 && s.y <= h && h > g) g = h; if (s.y <= g) { s.y = g; s.vy = 0; s.air = false; } } } else s.y = onStep(s, 7); }
/** A STUMBLE IS NOT PART OF THE ROAD: since his last knock, if he comes back to where he has been, what lay between goes (he slid off the stairs once, and the giant's way led past the safe stone) */
function detour(s) { const P = s.path, n = P.length - 1, from = s.knocks[s.knocks.length - 1].i; let L = 0; for (let j = n - 1, cut = -1; j >= from; j--) { L += Math.hypot(P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1]); if (L > 30 && Math.hypot(P[j][0] - P[n][0], P[j][1] - P[n][1]) < 12) cut = j; if (j === from && cut >= 0) P.splice(cut + 1, n - cut - 1); } }
/** each place counts once: knock on it again, and the old knock goes, with all that came before it */
function knock(s, q) { const l = s.knocks[s.knocks.length - 1]; if (l && l.q === q) { s.path = s.path.slice(0, l.i + 1); s.bad = null; s.ev.push('knock'); return; } // (twice on the last one, as a finger does: it is laid already, and only the way since goes)
  const old = s.knocks.findIndex((k) => k.q === q); if (old >= 0) s.knocks = s.knocks.slice(old + 1); s.knocks.push({ q, i: s.path.length, x: s.x, y: s.y }); s.path.push([s.x, s.y]); const d = s.knocks[0].i; s.path = s.path.slice(d); for (const k of s.knocks) k.i -= d; s.bad = null; s.ev.push('knock'); }
if (typeof module !== 'undefined') module.exports = { Q, stone, round3, placeOf, step };
