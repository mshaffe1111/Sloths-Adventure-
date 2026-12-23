// 7-9, hall 9, THE BROW: he has to be level (DIRECT-54, 12-23). The rule alone, no picture. px, seconds; x from the brow's middle, right is +; y down.
// The great face lies across the hall and tips. On its flat top: Pokey and the three, who always stand behind him, on the middle's side. So the three count too.
// His fingertips show in a wall for one breath; then a part of him slides in UNDER that end and lifts it. So: run TO the hand. As it slides on to its place the lift
// fades, and he has to come back with it. Level: the frown goes smooth and the face sinks. Tipped right over: the part goes back, he tries it once more. Nobody is hurt.
const B = { half: 230, edge: 216, run: 285, march: 190, lag: .5, gap: 32, breath: 2, breathEasy: 2.5,
  tips: 240, wide: [40, 38, 36, 34, 32], three: 'inside', kind: .6, easyWide: 1.5, easyTips: 1.4, slow: .8, sink: 48, notch: 100, over: .45, home: 1.5, at: 215, creep: 150, grab: .35,
  // NOBODY STANDS WHERE NOTHING COMES (the lead, 6:11 PM): neither level nor over for this long, and the three take a step toward the high side, one every so often, till it lies level or he
  // moves. One who has not moved at all since the hand showed: it goes over, and the hand comes again
  still: 3, step: 48, each: .7 };
const PARTS = [['foot', -1, 1.3], ['knee', 1, 1.8], ['belt', 1, 2.0], ['chest', -1, 2.2], ['hand', 1, 2.5]];
function brow(easy = false) {
  const s = { t: 0, x: 0, vx: 0, h: 0, vy: 0, air: false, three: [{ x: -32 }, { x: -64 }, { x: -96 }], tilt: 0, load: 0, y: 0, n: 0, part: null, over: 0, lost: 0, here: 0, back: 0, done: 0, log: [[0, 0]], ev: [], levelFor: 0, still: 0, help: 0, helps: false, stepT: 0, moved: false, stood: 0 };
  for (const q of s.three) q.w = 0; s.easy = easy; return s;
}
/** where it lifts: at the very end first, and as the face sinks it slides on toward its place under the middle */
const gripAt = (s) => B.at - B.creep * Math.max(0, Math.min(1, (s.y - s.n * B.notch) / B.notch));
/** kinder after each one lost at the same place, four times (Easy: one ahead) */
const tipsOf = (s) => B.tips * (1 + B.kind * Math.min(4, s.here + (s.easy && s.here ? 1 : 0))) * (s.easy ? B.easyTips : 1);
const breathOf = (s) => (s.easy ? B.breathEasy : B.breath);
/** the sum of who stands where, and what hangs on the end */
function turn(s) { let T = s.three.reduce((a, q) => a + q.x, 0) + (s.air ? 0 : s.x); if (s.part && s.part.t > breathOf(s)) T -= PARTS[s.n][1] * PARTS[s.n][2] * gripAt(s) * Math.min(1, (s.part.t - breathOf(s)) / B.grab); return T; }
/** where he must stand so that it lies level, the three being on that side of him (-1 left, 1 right) */
/** level is this wide: he may walk about in it (px to each side, the first part to the last; Easy half as wide again) */
const levelOf = (s) => B.wide[Math.min(4, s.n)] * (s.easy ? B.easyWide : 1) * 4 / tipsOf(s);
const levelAt = (n, side, at = B.at) => PARTS[n][1] * PARTS[n][2] * at / 4 - side * 48;
function step(s, dt, dir, hop) {
  s.t += dt; s.ev.length = 0; if (s.done) { s.done += dt; s.tilt *= Math.exp(-dt * 3); const d = s.x < 0 ? 1 : -1; s.three.forEach((q, i) => { const m = s.x + d * B.gap * (i + 1) - q.x; q.go = Math.abs(m) > 3 ? 1 : 0; q.x += Math.sign(m) * Math.min(B.march * dt, Math.abs(m)); }); return s; }
  if (s.back > 0) { s.back -= dt; s.tilt *= Math.exp(-dt * 4); const to = s.n * B.notch; s.y += (to - s.y) * Math.min(1, dt * 5); if (s.back <= 0) { s.y = to; s.part = { t: 0 }; s.ev.push('again'); } }
  // on foot, down the tilt a little quicker and up it a little slower
  const slope = s.tilt * 60 * (Math.abs(s.tilt) > .8 ? 2.2 : 0); s.x = Math.max(-B.edge, Math.min(B.edge, s.x + (dir * B.run + slope) * dt));
  if (hop && !s.air) { s.air = true; s.vy = -640; } if (s.air) { s.h += s.vy * dt; s.vy += (s.vy < 0 ? 1900 : 2500) * dt; if (s.h >= 0) { s.h = 0; s.air = false; s.vy = 0; } }
  s.log.push([s.t, s.x]); while (s.log.length > 1 && s.log[1][0] <= s.t - B.lag) s.log.shift(); const seen = s.log[0][1];
  if (B.three === 'stand') for (const d of [-1, 1]) { const l = s.three.filter((q) => (q.x < seen ? -1 : 1) === d).sort((a, b) => d * (a.x - b.x)); let e = seen; for (const q of l) { const m = e + d * B.gap - q.x; q.go = 0; if (Math.abs(m) > 3 && Math.sign(m) === -d) { q.x += Math.sign(m) * Math.min(B.march * dt, Math.abs(m)); q.go = 1; } q.x = Math.max(-B.edge - 8, Math.min(B.edge + 8, q.x + slope * dt)); e = d < 0 ? Math.min(e, q.x) : Math.max(e, q.x); } }
  else { const d = (seen < 0 ? -1 : 1) * (B.three === 'outside' ? 1 : -1); s.three.forEach((q, i) => { const m = Math.max(-B.edge - 8, Math.min(B.edge + 8, seen + d * B.gap * (i + 1) + s.help)) - q.x; q.go = 0; if (Math.abs(m) > 3) { q.x += Math.sign(m) * Math.min(B.march * dt, Math.abs(m)); q.go = 1; } q.x = Math.max(-B.edge - 8, Math.min(B.edge + 8, q.x + slope * dt)); }); }
  if (s.back > 0) return s;
  if (!s.part) s.part = { t: 0 }; if (!s.part.t) { s.moved = false; s.still = 0; s.helps = false; s.help = 0; } s.part.t += dt;
  if (dir) { s.moved = true; if (Math.abs(s.x - s.stood) > 24) { s.stood = s.x; s.still = 0; s.helps = false; s.help = 0; } }
  const want = s.still >= B.still && !s.moved ? 1.3 * (Math.sign(s.tilt) || 1) : turn(s) / tipsOf(s); s.tilt += (Math.max(-1.6, Math.min(1.6, want)) - s.tilt) * Math.min(1, dt / B.slow);
  const held = s.part.t > breathOf(s) + B.grab, flat = Math.abs(s.tilt) < levelOf(s); s.flat = flat;
  if (held && !flat) s.still += dt; else if (!s.helps && !(s.still >= B.still)) s.still = 0;
  if (s.still >= B.still && s.moved) { s.helps = true; if (Math.abs(s.tilt) > levelOf(s) * .5 && s.t - s.stepT >= B.each) { s.stepT = s.t; s.help -= Math.sign(s.tilt) * B.step; s.ev.push('step'); } }
  if (held && flat) { s.y += B.sink * dt; s.levelFor += dt; if (s.y >= (s.n + 1) * B.notch) { s.y = (s.n + 1) * B.notch; s.n++; s.here = 0; s.ev.push('place'); s.part = null; if (s.n >= PARTS.length) { s.done = .01; s.ev.push('whole'); } } }
  s.over = Math.abs(s.tilt) >= 1 ? s.over + dt : 0;
  if (s.over > B.over) { s.over = 0; s.lost++; s.here++; s.back = B.home; s.part = null; s.ev.push('slides'); }
  return s;
}
if (typeof module !== 'undefined') module.exports = { B, PARTS, brow, step, turn, levelAt, breathOf, gripAt, tipsOf, levelOf };
