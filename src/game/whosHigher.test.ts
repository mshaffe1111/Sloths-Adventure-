/** WHO'S HIGHER? (whosHigher.ts, direct/eagleHarness.ts; ENG-W5G): 4-10 anew, on the real engine. The page's list of what could go wrong under a child's thumb (bosses-3-4.md) is this file's */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EAGLE_ROW, EAGLE_SKY, EAGLE_TOY, eagleLayout } from './direct/eagleHarness.ts';
import { guardianFaults, GUARDIANS } from './guardian.ts';
import { sound } from './audio.ts';
import { GUARD_HANDS, guardianPlay, guardianToy } from './guardianPlay.ts';
import { bubble } from './pieces/guardianPiece.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { SKY, type Sky, type SkyRound } from './whosHigher.ts';
import { slices } from './whosHigherArt.ts';

const DT = 1 / 30, F = EAGLE_SKY.floor, BOTH = ['normal', 'easy'] as const;
type Pad = Parameters<ReturnType<typeof guardianToy>['sim']['frame']>[0];
const toy = (s: 'normal' | 'easy' = 'normal', from = 0) => {
  const q = guardianToy(EAGLE_TOY, eagleLayout, s), S = (q.q.g.rounds[0] as SkyRound).S as Sky, p = q.sim.p; if (from) q.q.resume((q.sim.e as unknown as { pieceHost: PieceHost }).pieceHost, [from]);
  const run = (secs: number, pad: Pad | (() => Pad) = {}, till?: () => boolean) => { let t = 0; for (; t < secs && !till?.(); t += DT) { q.glass(true); q.sim.frame(typeof pad === 'function' ? pad() : pad); } return t; };
  return { ...q, S, p, run, feet: () => F - p.y, to: (x: number) => (): Pad => (Math.abs(x - p.x) < 8 ? {} : x > p.x ? { right: true } : { left: true }) };
};
type T = ReturnType<typeof toy>;
/** her shadow is on him and has stopped */
const marked = (t: T) => { t.run(12, {}, () => t.S.log.includes('wake')); t.run(16, {}, () => !!t.S.mark?.fixed); assert.ok(t.S.mark?.fixed); };
/** he steps out of it, and she has been down there: her wind blows */
const wake = (t: T) => { marked(t); t.S.winds.length = 0; /* (the one she left at nobody) */ const x = t.S.mark!.x, to = x < 450 ? x + 150 : x - 150; t.run(3, t.to(to), () => t.S.winds.length > 0); assert.equal(t.S.winds.length, 1); };

test('the row has no faults; three people get home, on both settings, in 0:40 to 2:25, and Easy takes no heart', () => {
  assert.deepEqual(guardianFaults(EAGLE_ROW), []);
  for (const s of BOTH) for (const w of ['knows it', 'ordinary', 'child'] as const) for (let seed = 1; seed <= 8; seed++) { const r = guardianPlay(EAGLE_TOY, eagleLayout, s, { ...GUARD_HANDS[w], seed }); assert.ok(r.won && r.t > 40 && r.t <= 145, `${s} ${w} ${seed}: ${r.won} ${r.t.toFixed(0)} s, ${r.rounds.map((q) => q.t.toFixed(0))}`); if (s === 'easy') assert.equal(r.hp, 5); }
});
test('her shadow stands still for a second before she is there (1.8 on Easy); who stays under it is hit, and pays from the first time on, on Normal; who steps out is not', () => {
  for (const s of BOTH) {
    const t = toy(s); marked(t); const still = t.S.mark!.x, secs = t.run(4, {}, () => t.S.mode === 'pulls'); assert.ok(secs >= (s === 'easy' ? 1.8 : 1), `${secs}`); assert.ok(Math.abs(still - t.p.x) < 30); assert.equal(t.q.g.count[0].misses, 1); t.run(0.2); assert.equal(t.p.hp, s === 'easy' ? 5 : 4); assert.ok(t.q.g.hasSaid('You are standing where I land.'));
    const u = toy(s); wake(u); assert.equal(u.q.g.count[0].misses, 0);
  }
});
test('her very first dive is at nobody: beside him, and who only stands there is not touched', () => { for (const s of BOTH) { const t = toy(s); t.run(12, {}, () => t.S.log.includes('wake')); assert.ok(Math.abs(t.S.winds[0].x - t.p.x) > 180); assert.equal(t.q.g.count[0].misses, 0); } });
test('the wind takes only an open leaf, and takes it over her back with room to spare; every one of them blows equally long', () => {
  for (const s of BOTH) {
    const t = toy(s); wake(t); const w = t.S.winds[0], x = w.x; assert.equal(w.lasts, t.S.n.wind); t.run(2, t.to(x), () => Math.abs(t.p.x - x) < 20); let top = 0; t.sim.frame({ press: true, jump: true }); t.run(0.9, {}, () => { top = Math.max(top, t.feet()); return false; }); assert.ok(top < 130, `without the leaf ${top}`);
    const u = toy(s); wake(u); const y = u.S.winds[0].x; u.run(2, u.to(y), () => Math.abs(u.p.x - y) < 20); u.sim.frame({ press: true, jump: true }); let high = 0; u.run(3, { jump: true }, () => { high = Math.max(high, u.feet()); return false; }); assert.ok(high > u.S.h + SKY.over - 25, `${s}: ${high.toFixed(0)} over her ${u.S.h.toFixed(0)}`);
  }
});
test('HE SEES IT ON HER that he is higher: she looks up, stops where she is, and does nothing', () => {
  const t = toy(); t.run(1.2); t.p.x = t.S.x - 160; for (let i = 0; i < 40; i++) { t.p.y = F - t.S.h - 90; t.p.vy = 0; t.p.grounded = false; t.sim.frame({ jump: true }); } assert.ok(t.S.above && t.S.over > 0.95); const x = t.S.x; for (let i = 0; i < 90; i++) { t.p.y = F - t.S.h - 90; t.p.vy = 0; t.p.grounded = false; t.sim.frame({ jump: true }); assert.equal(t.S.mode, 'glides'); } assert.ok(Math.abs(t.S.x - x) < 2);
});
test('FROM THE SECOND LANDING ON she comes twice in a row, on Normal: a second after the first, on where he stood then, and both shadows are seen a second or longer; on Easy once', () => {
  for (const s of BOTH) {
    const t = toy(s); marked(t); t.S.storeys = t.S.landed = 1; t.S.winds.length = 0; const x = t.S.mark!.x, to = x < 450 ? x + 150 : x - 150; t.run(3, t.to(to), () => t.S.mode !== 'marks' && t.S.mode !== 'dives'); assert.equal(t.S.mode, s === 'easy' ? 'pulls' : 'turns'); if (s === 'easy') continue;
    assert.ok(t.S.mark!.fixed && Math.abs(t.S.mark!.x - t.p.x) < 12); const at = t.S.mark!.x, secs = t.run(3, t.to(at + (at < 450 ? 160 : -160)), () => t.S.mode === 'pulls'); assert.ok(secs >= SKY.firstAgain - 0.04 && secs < SKY.firstAgain + 0.13, `the very first one is seen longer (the lead, 12-30): ${secs}`); assert.equal(t.q.g.count[0].misses, 0, 'who steps on is not hit'); assert.equal(t.S.winds.length, 1);
    const u = toy(s); marked(u); u.S.storeys = u.S.landed = 1; (u.S as unknown as { rushed: boolean }).rushed = true; const y = u.S.mark!.x; u.run(3, u.to(y < 450 ? y + 150 : y - 150), () => u.S.mode === 'turns'); const next = u.run(3, {}, () => u.S.mode === 'pulls'); assert.ok(next >= 1 && next < 1.35, `every later one a good second: ${next}`); assert.equal(u.q.g.count[0].misses, 1, 'who stands there is');
  }
});
test('down on her back: it counts, she sinks a storey under him, and tips him off without a scratch', () => {
  for (const s of BOTH) for (const dx of [-60, 0, 60]) { const t = toy(s); t.run(1.2); Object.assign(t.p, { x: t.S.x + dx, y: F - t.S.h - 60, vy: 50, vx: 0, grounded: false }); const h = t.S.h; t.run(1.5, { jump: true }, () => !!t.S.rider); assert.ok(t.S.rider, `${dx}`); assert.equal(t.q.g.have, 1); t.run(SKY.rides, {}); assert.ok(Math.abs(t.feet() - t.S.h) < 2); t.run(2, {}, () => !t.S.rider && t.p.grounded); assert.ok(Math.abs(h - SKY.storey[0] - t.S.h) < 12, `${h} ${t.S.h}`); assert.equal(t.p.hp, 5); assert.equal(t.q.g.count[0].misses, 0); }
  const u = toy(); u.run(1.2); Object.assign(u.p, { x: u.S.x, y: F - u.S.h + 60, vy: -400, grounded: false }); u.run(0.2); assert.equal(u.S.rider, null, 'from below she is not to be had');
});
test('ROUND TWO: every wind is rung in first, 1.1 s before it blows (1.5 on Easy), and after his first landing two blow at once', () => {
  for (const s of BOTH) { const t = toy(s, 1); t.run(12, {}, () => !!t.S.rings); const k = t.S.rings!.lane, secs = t.run(3, {}, () => t.S.winds.length > 0); assert.ok(secs >= (s === 'easy' ? 1.4 : 1)); assert.equal(t.S.winds[0].lane, k); assert.equal(t.S.winds[0].x, EAGLE_SKY.lanes[k]); t.S.storeys = 1; t.S.winds.length = 0; t.run(12, {}, () => !!t.S.rings); t.p.x = EAGLE_SKY.lanes[t.S.rings!.lane]; t.run(3, {}, () => t.S.winds.length > 0); assert.equal(t.S.winds.length, 2); assert.ok(!t.S.log.includes('marks')); assert.equal(t.p.hp, 5); }
});
test('ROUND THREE: the egg rolls round the nest for 2 s first; who is under it has it; who is not loses nothing, she puts it back, and it tips again', () => {
  for (const s of BOTH) {
    const t = toy(s, 2); t.run(8, {}, () => t.S.egg.mode === 'rolls'); const rolls = t.run(4, {}, () => t.S.egg.mode !== 'rolls'); assert.ok(rolls >= 1.9); t.run(20, {}, () => t.S.egg.mode === 'falls'); const at = t.S.eggAt(1); t.run(9, t.to(at), () => t.S.egg.mode !== 'falls');
    // (Normal: twice in a row. The other side's chime takes it off his head again, and he runs a second time)
    if (s === 'normal') { assert.equal(t.S.egg.mode, 'sits'); assert.equal(t.q.g.have, 1); const was = t.p.x; t.run(4, {}, () => !!t.S.rings); assert.ok(Math.abs(EAGLE_SKY.lanes[t.S.rings!.lane] - was) > 200, 'over there'); const rang = t.run(3, {}, () => t.S.egg.mode === 'dances'); assert.ok(rang >= 1); assert.equal(t.q.g.have, 1); t.run(9, {}, () => t.S.egg.mode !== 'dances'); assert.equal(t.S.egg.mode, 'falls', 'it goes over there, and is not caught again as it leaves his head'); assert.equal(t.q.g.have, 1); assert.ok(Math.abs(t.S.egg.fromX - was) > 200); t.run(9, t.to(t.S.eggAt(1)), () => t.S.egg.mode !== 'falls'); }
    assert.equal(t.S.egg.mode, 'his'); assert.equal(t.q.g.part, 'end');
    const u = toy(s, 2); u.run(20, {}, () => u.S.egg.mode === 'falls'); u.run(20, u.to(u.S.eggAt(1) > 450 ? 100 : 800), () => u.S.egg.mode === 'hers'); assert.equal(u.S.egg.mode, 'hers'); u.run(6, {}, () => u.S.egg.mode === 'rolls'); assert.equal(u.S.egg.mode, 'rolls'); assert.equal(u.p.hp, 5);
  }
});
/** what her two low flights of round two take by themselves (s): down, seen, over the floor, ruffled; and there and back; and up again */
const W2 = SKY.low.waits, LOWS = 2 * SKY.low.comes + W2.first + SKY.low.ruffled + 3 * (640 / SKY.low.speed.normal) + 2 * W2.normal + 2 * SKY.pull;
test('NO DEAD END: from every place on the floor, in each round, whoever then does what is right is on within 45 s, and in round two the time her two low flights take on top', () => {
  for (const s of BOTH) for (const i of [0, 1, 2]) for (const x of [70, 300, 560, 830]) { let put = false; const r = guardianPlay(EAGLE_TOY, eagleLayout, s, { ...GUARD_HANDS.ordinary, seed: x }, { from: i, one: true, most: 60, watch: (sim) => { if (!put) { put = true; sim.p.x = x; } } }); assert.ok(r.won && r.rounds[i].t <= 45 + (i === 1 && s === 'normal' ? LOWS : 0), `${s} round ${i + 1} from ${x}: ${r.won} ${r.rounds[i].t.toFixed(0)} s`); }
});
test('A BLIND THUMB, held right with a pull up now and then, never gets past her on Normal; nor does one that rests', () => {
  for (const kind of ['right', 'rests']) for (let seed = 1; seed <= 3; seed++) { const t = toy(); let z = seed * 7919, next = 1.5, h = 0; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647; let c = 0; t.run(150, () => { c += DT; const press = kind === 'right' && c >= next; if (press) { h = 8; next = c + 1.5 + rnd() * 2.5; } return { right: kind === 'right', press, jump: h-- > 0 }; }, () => t.q.g.i > 0); assert.equal(t.q.g.i, 0, `${kind} ${seed}`); }
});
test('THE WIND LETS GO: from every place in every wind, at every height, a thumb pushed outward for 0.15 s has him out of it within half a second more, and he is never held at its edge', () => {
  for (const s of BOTH) for (const lane of [0, 1, 2]) for (const d of [-1, 1] as const) for (const off of [-90, -45, 0, 45, 90]) for (const h of [40, 120, 200, 290]) {
    const t = toy(s, 1); t.run(1.5); const S = t.S, X = EAGLE_SKY.lanes[lane]; S.rings = null; S.winds.length = 0; S.winds.push({ x: X, t: 0, lasts: 9, top: 340, lane, held: 0 }); (S as unknown as { inWind: number }).inWind = 1; Object.assign(t.p, { x: X + off, y: F - h, vx: 0, vy: 0, grounded: false }); S.shy = 9; S.x = X > 450 ? 180 : 720; S.h = 250;
    const wide = SKY.lane + S.n.reach, wall = d > 0 ? EAGLE_SKY.x1 - 20 : EAGLE_SKY.x0 + 20, edge = d > 0 ? Math.min(X + wide, wall) : Math.max(X - wide, wall); let was = t.p.x, back = 0; const pad: Pad = d > 0 ? { right: true, jump: true } : { left: true, jump: true };
    const secs = t.run(3, pad, () => { S.x = X > 450 ? 180 : 720; if ((t.p.x - was) * d < -0.5) back++; was = t.p.x; return (t.p.x - edge) * d >= -2; }); assert.ok(secs <= 0.15 + 0.75 + (lane === 2 && d > 0 && h > 120 ? 0.2 : 0) /* (her ledge is in his way up there: out under it) */, `${s} lane ${lane} way ${d} from ${off} at ${h}: ${secs.toFixed(2)} s, x ${Math.round(t.p.x - X)}`); assert.ok(back <= (lane === 2 && d > 0 && h > 120 ? 14 : 5), `pulled back ${back}`);
  }
});
test('EVERY LANDING HAS ITS OWN ANSWER, on both settings: no two alike, and the last of round two says no word', () => {
  for (const s of BOTH) { const t = toy(s); const all: string[] = []; for (let i = 0; i < (s === 'easy' ? 4 : 5); i++) { t.run(30, {}, () => t.q.g.part === 'plays' && t.S.mode === 'glides' && !t.S.rider && (t.S as unknown as { shy: number }).shy <= 0); const r = t.q.g.i; t.S.winds.length = 0; Object.assign(t.p, { x: t.S.x, y: F - t.S.h - 60, vx: 0, vy: 60, grounded: false }); t.run(2, { jump: true }, () => !!t.S.rider); assert.ok(t.S.rider, `${s} landing ${i + 1}`); all.push(`${r + 1} ${t.S.rider!.how}`); t.run(0.3); if (t.S.rider!.how === 'stares') assert.notEqual(t.q.g.word?.word.when, 'cue'); else assert.ok(t.q.g.word?.word.when === 'cue' && t.q.g.word.t < 0.4, `${t.q.g.word?.word.text}`); t.run(6, {}, () => !t.S.rider); } assert.deepEqual(all, s === 'easy' ? ['1 sinks', '1 bucks', '2 asks', '2 stares'] : ['1 sinks', '1 bucks', '2 asks', '2 slides', '2 stares']); }
});
test('FROM BELOW he knocks his head on her, is down again, and she says so; he never hangs behind her', () => {
  for (const s of BOTH) for (const dx of [-60, 0, 60]) { const t = toy(s); t.run(1.2); Object.assign(t.p, { x: t.S.x + dx, y: F - t.S.h + 158, vx: 0, vy: -300, grounded: false }); let top = 0, inside = 0; t.run(1.5, { jump: true }, () => { top = Math.max(top, t.feet()); if (Math.abs(t.p.x - t.S.x) < 60 && t.feet() > t.S.h - 80 && t.feet() < t.S.h - 10) inside++; return false; }); assert.ok(t.S.log.includes('bump')); assert.ok(top < t.S.h - 40, `${top} of ${t.S.h}`); assert.equal(inside, 0); assert.ok(t.q.g.hasSaid('That is my stomach.')); }
});
test('ROUND TWO IS NO PLACE TO REST: 4 s of standing still bring her shadow and her dive; at the chime that rings one may wait; and a wind under her ends at her wings', () => {
  for (const s of BOTH) { const t = toy(s, 1); t.run(2); t.S.rings = null; const secs = t.run(9, {}, () => t.S.mode === 'marks'); assert.ok(secs <= SKY.idle + 2.2, `${secs}`); t.run(5, {}, () => t.S.mode === 'pulls'); assert.equal(t.q.g.count[1].misses, 1); }
  const u = toy('normal', 1); u.run(1.2); u.S.winds.length = 0; u.S.winds.push({ x: u.S.x, t: 0, lasts: 5, top: 340, lane: 1, held: 0 }); assert.ok(u.S.topOf(u.S.winds[0]) < u.S.h - 60);
});
test('THE WINDS HAVE THE EGG FIRST: out of the nest into one, and on to the next (twice on Easy, once on Normal, where it is to be caught twice); each chime rings its whole time before its wind has it, the last lane is the one farther from him; every egg he misses is carried once less', () => {
  for (const s of BOTH) for (const x of [150, 700]) {
    const t = toy(s, 2), path: number[] = [], rung: number[] = []; t.p.x = x; const secs = t.run(40, () => { t.p.x = x; const E = t.S.egg, R = t.S.rings; if (R && rung.at(-1) !== R.lane) rung.push(R.lane); if (E.mode === 'dances' && path.length === E.carried) { path.push(E.lane); assert.equal(rung.at(-1), E.lane, 'it rang first'); assert.ok(Math.abs(E.fromX - (E.carried ? EAGLE_SKY.lanes[path.at(-2)!] : EAGLE_SKY.nest.x)) < 80); } return {}; }, () => t.S.egg.mode === 'falls');
    const e = s === 'easy'; assert.deepEqual(path, e ? [2, 1, x > 450 ? 0 : 2] : [2, 1], `${s} ${x}`); assert.ok(secs > (e ? 10 : 7) && secs < 18, `${secs}`); const chimes = t.S.log.filter((q) => q === 'chime').length; assert.equal(chimes, e ? 3 : 2); assert.equal(t.q.g.count[2].misses, 0); assert.ok(t.S.winds.every((w) => w.lasts - w.t <= 0.9), 'its wind runs out');
    const goes = (n: number) => { t.run(12, () => { t.p.x = t.S.egg.to > 450 ? 80 : 820; return {}; }, () => t.S.egg.mode === 'hers'); t.run(5, {}, () => t.S.egg.mode === 'rolls'); let most = -1; t.run(30, {}, () => { if (t.S.egg.mode === 'dances') most = t.S.egg.carried; return t.S.egg.mode === 'falls'; }); assert.equal(most, n); }; if (e) goes(1); goes(-1); if (!e) goes(-1); assert.ok(t.q.g.hasSaid('You have hands. Use them!'));
  }
});
test('nobody sits on her in round three: she shrugs him off, and it does not count for an egg', () => {
  const t = toy('normal', 2); t.run(20, {}, () => t.S.egg.mode === 'dances' && t.S.egg.t > 1); Object.assign(t.p, { x: t.S.x, y: F - t.S.h - 40, vy: 50, vx: 0, grounded: false }); t.run(0.6, { jump: true }, () => t.S.log.includes('shrug')); assert.ok(t.S.log.includes('shrug')); assert.equal(t.S.rider, null); assert.equal(t.q.g.have, 0);
});
test('WHO HANGS ON HIS LEAF IN A WIND IS SPARED, however low he is, and until he is down again; who hops there without one is not (the cold read of 12-30: the one heart without a fault)', () => {
  for (const leaf of [true, false]) { const t = toy(); marked(t); t.S.winds.length = 0; const x = t.S.mark!.x; if (leaf) t.S.winds.push({ x, t: 0, lasts: 9, top: 340, lane: -1, held: 0 }); t.run(3, () => { if (t.S.mode === 'dives' || t.S.t > 1.3) { t.p.x = x; t.p.y = F - 45; t.p.vy = 0; t.p.grounded = false; } return {}; }, () => t.S.mode === 'pulls'); assert.equal(t.q.g.count[0].misses, leaf ? 0 : 1, `${leaf}`); }
});
test('A WIND DOES NOT GO OUT UNDER WHO RISES IN IT, but it never holds him there for good either', () => {
  const t = toy('normal', 1); t.run(1.2); t.S.rings = null; const wind = { x: 450, t: 3.9, lasts: 4.2, top: 340, lane: 1, held: 0 }; t.S.winds.length = 0; t.S.winds.push(wind); t.p.x = 450; wind.t = 3.4; t.sim.frame({ press: true, jump: true }); t.S.x = 700; let high = 0; t.run(1.6, { jump: true }, () => { t.S.x = 700; high = Math.max(high, t.feet()); return false; }); assert.ok(high > t.S.h + 14, `${high}`); assert.ok(wind.held > 0.4 && wind.held <= SKY.holds + DT, `${wind.held}`);
  const u = toy('normal', 1); u.run(1.2); u.S.rings = null; const w = { x: 450, t: 3.9, lasts: 4.2, top: 340, lane: 1, held: 0 }; u.S.winds.length = 0; u.S.winds.push(w); u.run(5, () => { u.p.x = 450; u.p.y = F - 100; u.p.vy = -50; u.p.grounded = false; return { jump: true }; }, () => w.t >= w.lasts); assert.ok(w.t >= w.lasts, 'it ends all the same');
});
test('HE GOES ROUND HER LEDGE: whoever rises under it comes up beside it, and never through the stone or the nest', () => {
  for (const s of BOTH) for (const x of [690, 730, 780, 830]) { const t = toy(s, 1); t.run(1.2); t.S.rings = null; t.S.winds.length = 0; t.S.winds.push({ x: 730, t: 0, lasts: 9, top: 347, lane: 2, held: 0 }); t.p.x = x; t.sim.frame({ press: true, jump: true }); let through = 0; const N = EAGLE_SKY.nest; t.run(2.5, { jump: true }, () => { t.S.x = 200; const feet = t.feet(); if (t.p.x > N.x - SKY.ledge.half - 10 && feet + SKY.tall > N.h - SKY.ledge.under + 8 && feet < N.h) through++; return false; }); assert.equal(through, 0, `${s} from ${x}`); assert.ok(t.feet() > 230 || t.S.above, `${s} from ${x}: he does come up, ${Math.round(t.feet())}`); }
});
test('SHE STAYS UP THERE for six seconds after she has said so, whatever he does', () => { for (const s of BOTH) { const t = toy(s, 1); const secs = t.run(20, {}, () => t.S.log.includes('marks')); assert.ok(secs >= 6, `${secs}`); } });
/** round two, he stands at x and she is about to come in low; `first`: the first time of all */
const low = (s: 'normal' | 'easy', first: boolean, x = 200) => { const t = toy(s, 1); t.run(2); t.p.x = x; const S = t.S as unknown as { rings: unknown; winds: unknown[]; storeys: number; lowKnown: boolean; angry: boolean }; S.rings = null; S.winds.length = 0; S.storeys = 1; S.lowKnown = !first; S.angry = true; t.run(1, {}, () => t.S.mode === 'lows'); assert.equal(t.S.mode, 'lows'); return t; };
test('SHE COMES IN LOW: seen at her place for a good second first, near enough to be in the picture upright; the first time she stops short and it costs nothing, and Dot says what to do; the second time who stays on the ground loses a heart, wherever he goes, and she leaves it at that', () => {
  for (const x of [80, 200, 450, 700, 820]) for (const first of [true, false]) {
    const t = low('normal', first, x); t.run(3, {}, () => t.S.mode === 'waits'); assert.ok(t.q.g.hasSaid('Hop over her!'), `${x} ${first} ${t.q.g.part} ${t.q.g.word?.word.text}`); assert.ok(Math.abs(t.S.x - t.p.x) <= SKY.low.off + 2 && Math.abs(t.S.x - t.p.x) > 300, `${x}: ${Math.abs(t.S.x - t.p.x)}`); const seen = t.run(4, {}, () => t.S.mode === 'skims'); assert.ok(seen >= (first ? 1.4 : 1), `${seen}`);
    const away: Pad = t.S.x > t.p.x ? { left: true } : { right: true }; t.run(4, first ? {} : away, () => t.S.mode === 'pulls' || t.S.mode === 'baulks' || t.p.hp < 5); if (first) { assert.equal(t.S.mode, 'baulks'); assert.ok(Math.abs(t.S.x - t.p.x) > 60, 'short of him'); t.run(2); assert.equal(t.p.hp, 5); } else { t.run(1); assert.equal(t.p.hp, 4, `from ${x}`); assert.ok(!t.S.log.includes('back')); }
  }
});
test('A HOP CLEARS HER, 0.3 s early or late, the kind a flick makes; and down on her back it counts as a landing', () => {
  let landed = 0; for (let k = 0; k <= 9; k++) { const off = -0.3 + (k - 4.5) / 15, t = low('normal', false), had = t.S.storeys; let n = -1; t.run(9, () => { if (t.S.mode === 'skims' && n < 0 && ((t.S.x - t.p.x) * t.S.low!.s) / SKY.low.speed.normal <= -off + DT / 2) n = 0; return n >= 0 && n++ < 6 ? { press: n === 1, jump: true, up: n === 1 } : {}; }, () => t.S.log.includes('back') || t.S.mode === 'pulls' || t.S.storeys > had || t.p.hp < 5); assert.equal(t.p.hp, 5, `a hop ${off.toFixed(2)} s from her middle`); if (t.S.storeys > had) landed++; }
  assert.ok(landed >= 1 && landed <= 6, `${landed} of 10 come down on her`); const t = low('normal', false); t.run(5, {}, () => t.S.mode === 'skims' && Math.abs(t.S.x - t.p.x) < 60); Object.assign(t.p, { x: t.S.x, y: F - 50, vy: 80, vx: 0, grounded: false }); t.run(0.2, {}, () => !!t.S.rider); assert.ok(t.S.rider); t.run(0.2); assert.equal(t.q.g.word?.word.text, 'Excuse me. Again.');
});
test('she never comes in low while a wind blows, nor on Easy at any price: there round two has one such flight, and it stops short', () => {
  for (let seed = 1; seed <= 6; seed++) { let bad = 0; guardianPlay(EAGLE_TOY, eagleLayout, 'normal', { ...GUARD_HANDS.child, seed }, { watch: (_s, q) => { const S = (q.g.rounds[0] as SkyRound).S; if (S.low && S.winds.some((w) => w.t < w.lasts)) bad++; } }); assert.equal(bad, 0); }
  for (let seed = 1; seed <= 6; seed++) { const r = guardianPlay(EAGLE_TOY, eagleLayout, 'easy', { ...GUARD_HANDS.child, seed }), S = (r.q.g.rounds[0] as SkyRound).S; assert.ok(S.log.filter((q) => q === 'lows').length <= 1); assert.equal(r.rounds.reduce((a, q) => a + q.hearts, 0), 0); }
});
test('TIPPED OFF HE HAS TO BE ON THE GROUND FIRST: bouncing on her back counts for nothing, however long', () => {
  const t = toy('normal', 1); t.run(1.2); Object.assign(t.p, { x: t.S.x, y: F - t.S.h - 60, vy: 50, vx: 0, grounded: false }); t.run(1.5, { jump: true }, () => !!t.S.rider); assert.equal(t.q.g.have, 1); t.run(3, {}, () => !t.S.rider); for (let i = 0; i < 12; i++) { Object.assign(t.p, { x: t.S.x, y: F - t.S.h - 30, vy: 90, vx: 0, grounded: false }); t.run(0.2, { jump: true }); assert.ok(!t.p.grounded, 'he has not been down'); } assert.equal(t.q.g.have, 1); assert.equal(t.S.log.filter((k) => k === 'shrug').length, 1, 'she says so once, and then he falls past her');
});
test('THE EGG never falls on a head that only stands there: 90 px beside it or more, from every place; and whatever of him it touches has it', () => {
  for (const s of BOTH) for (let x = 60; x <= 840; x += 60) { const t = toy(s, 2); t.run(1); t.p.x = x; t.run(20, {}, () => t.S.egg.mode === 'falls'); assert.ok(Math.abs(t.S.egg.to - t.p.x) >= 90, `${x}: ${t.S.egg.to}`); }
  for (const s of BOTH) for (const dx of [-55, 55]) for (const pad of [{}, { press: true, jump: true }] as Pad[]) { const t = toy(s, 2); t.run(20, {}, () => t.S.egg.mode === 'falls'); let first = true; t.run(9, () => { t.p.x = t.S.egg.to + dx; if (t.S.egg.h < 170 && first) { first = false; return pad; } return {}; }, () => t.S.egg.mode !== 'falls'); assert.equal(t.S.egg.mode, s === 'easy' ? 'his' : 'sits', `${s} ${dx}`); }
});
test('THE WIND IS DRAWN TO ITS END, whatever the clock says: slices join, none is empty, and there are few of them (a seam on the edge of a slice once stopped the page for good)', () => {
  const h = 440, near = [0, 1e-13, -1e-13, 1e-9, -1e-9, 0.005, -0.005, 0.3]; for (let i = 0; i <= 44; i++) for (const e of near) for (const [a, b] of [[700, 708], [708, 1100], [760, 1100], [200, 1100]]) {
    const all = slices(a, b, a + i * 10 + e, h); assert.ok(all.length > 0 && all.length <= 4, `${all.length}`); let y = a; for (const [at, d, from] of all) { assert.ok(Math.abs(at - y) < 1e-9 && d >= 0.0099 && from >= 0 && from + d <= h + 0.011); y += d; } assert.ok(Math.abs(y - b) <= 0.011, `${y} ${b}`);
  }
});
test('NO HIDDEN HELP: her winds blow the same time from the first to the fifth, for who was hit and for who was not', () => {
  for (const s of BOTH) for (const hit of [false, true]) { const t = toy(s), all: number[] = []; let seen = 0; t.run(90, () => { const m = t.S.mark; if (t.S.winds.length && t.S.log.filter((q) => q === 'wake').length > seen) { seen++; all.push(t.S.winds.at(-1)!.lasts); } t.p.hp = 5; if (hit || !m || Math.abs(m.x - t.p.x) > 120) return {}; return m.x < 450 ? { right: true } : { left: true }; }, () => all.length >= 5); assert.equal(all.length, 5, `${s} ${hit} ${all}`); assert.deepEqual([...new Set(all)], [t.S.n.wind]); }
});
test('WHAT SHE COSTS (the lead, 12-30): who does not heed her shadow loses a heart or more in every play, a child one or two, nobody of the three more than three (60 children); and whom she has hit she does not strike again in the same rush', () => {
  // (an ordinary hand had to lose half a heart at the least here. What it lost were strikes on his open leaf in a wind, and those the lead has forbidden the same day: the code's ordinary hand knows the rule from the first second and heeds every shadow)
  const hearts = (w: Parameters<typeof guardianPlay>[3], n = 12) => Array.from({ length: n }, (_, i) => guardianPlay(EAGLE_TOY, eagleLayout, 'normal', { ...w, seed: 13 + i * 13 }).rounds.reduce((a, q) => a + q.hearts, 0)), mean = (q: number[]) => q.reduce((a, b) => a + b) / q.length;
  const o = hearts(GUARD_HANDS.ordinary, 30) /* (one play in six or so: twelve are too few to see it) */, c = hearts(GUARD_HANDS.child, 60), deaf = [0, 1].map((i) => { const t = toy('normal', i); if (i) t.S.storeys = 1; t.run(30, {}, () => t.p.hp < 5); return 5 - t.p.hp; }); /* (he stands there and looks at nothing, in round one and in round two) */ assert.ok(mean(o) > 0 && mean(o) <= 1.4, `the ordinary hand loses something: ${o}`); assert.ok(mean(c) >= 0.7 && mean(c) <= 1.5 /* (it was 1 to 2 till 12-31. What it measures has changed on the lead's word: her second strike comes no more once it has hit him, tired she strikes once at a time, and her shadow is after a small hand less often) */, `child ${c}`); assert.ok(Math.max(...o, ...c) <= 3, `${o} ${c}`); assert.ok(Math.min(...deaf) >= 1, `who does not heed it ${deaf}`);
  const t = toy('normal', 1); t.S.storeys = 1; t.S.landed = 3; t.run(12, {}, () => t.S.mode === 'marks'); t.run(8, {}, () => t.S.mode === 'pulls'); assert.equal(t.q.g.count[1].hearts, 1);
});
test('SHE AIMS WHERE HE IS GOING: who runs on runs into the second shadow, seen a whole second; who stops or turns is not touched', () => {
  for (const stops of [false, true]) { const t = toy(); marked(t); t.S.storeys = t.S.landed = 1; t.S.winds.length = 0; t.p.hp = 5; const right = t.S.mark!.x < 450; t.p.x = t.S.mark!.x = right ? 100 : 800; /* (a long way to run) */ const run: Pad = right ? { right: true } : { left: true }; t.run(3, run, () => t.S.mode === 'turns'); const m = t.S.mark!.x; const aims = Math.max(EAGLE_SKY.x0 + 80, Math.min(EAGLE_SKY.x1 - 80, t.p.x + (right ? 228 : -228))); assert.ok(Math.abs(m - aims) < 30 && Math.abs(m - t.p.x) > 60, `${m} ${t.p.x}`); t.run(3, () => (stops ? {} : Math.abs(t.p.x - m) > 30 ? run : {}), () => t.S.mode === 'pulls' || t.S.mode === 'glides'); assert.equal(t.q.g.count[0].misses, stops ? 0 : 1, `${stops}`); }
});
test('"Excuse me." is up the moment he is down on her, over his own head, not hers', () => {
  const t = toy(); t.run(1.2); Object.assign(t.p, { x: t.S.x, y: F - t.S.h - 60, vy: 50, vx: 0, grounded: false }); t.run(1.5, { jump: true }, () => !!t.S.rider); t.run(0.1); assert.equal(t.q.g.word?.word.text, 'Excuse me.'); t.run(0.6); const m = t.q.mouth; assert.ok(Math.abs(m.x - t.p.x) < 12 && m.y < t.p.y - 85 && m.y > t.p.y - 110, `${m.x} ${t.p.x} ${m.y} ${t.p.y}`);
});
test('IT IS HEARD AS WELL AS SEEN: her cry as her shadow comes for him, a second or more before she is there; the chime a second before its wind', () => {
  const was = { cry: sound.playEagleScreech, chime: sound.playWindChime }, at: Record<string, number[]> = { cry: [], chime: [] }; let c = 0; sound.playEagleScreech = () => { at.cry.push(c); }; sound.playWindChime = () => { at.chime.push(c); };
  try {
    const t = toy(); const clock = (till: () => boolean) => t.run(20, () => { c += DT; return {}; }, till); clock(() => t.S.mode === 'dives'); assert.equal(at.cry.length, 1); assert.ok(c - at.cry[0] >= 1, `${c - at.cry[0]}`);
    const u = toy('normal', 1); c = 0; u.run(20, () => { c += DT; return {}; }, () => u.S.log.some((q) => q.startsWith('lane'))); assert.equal(at.chime.length, 1); assert.ok(c - at.chime[0] >= 1, `${c - at.chime[0]}`);
  } finally { sound.playEagleScreech = was.cry; sound.playWindChime = was.chime; }
});
test('HELP HE CAN SEE (rule 12): after two winds he did not come up on she is tired, says she is not, hovers a storey lower on one spot between two lanes, and never covers either wind; he sits on her, and is tired still (12-31)', () => {
  for (const s of BOTH) { let c = 0; const t = toy(s, 1), away = (): Pad => { c += DT; t.p.hp = 5; const m = t.S.mark; return !m || Math.abs(m.x - t.p.x) > 130 ? (c % 3 < 1.5 ? { right: true } : { left: true }) : m.x < 450 ? { right: true } : { left: true }; }; /* (up and down he walks, and does not dare) */ t.run(60, away, () => t.S.tired); assert.ok(t.S.tired, s); t.run(2.5, away); assert.ok(t.q.g.hasSaid('I am not tired. I am hovering.')); assert.ok(EAGLE_SKY.lanes.some((x) => Math.abs(Math.abs(t.S.x - x) - 140) < 4), `${t.S.x}`); assert.ok(t.S.h < SKY.flies[1] - SKY.storey[1] * t.S.storeys - 20);
    let covered = 0; t.p.hp = 5; t.run(14, {}, () => { for (const w of t.S.winds) if (w.t < w.lasts && t.S.covers(w.x)) covered++; return t.S.misses > SKY.lower; }); assert.equal(covered, 0); assert.ok(!t.S.log.slice(t.S.log.indexOf('tired')).includes('marks'), 'she comes down for nobody');
    Object.assign(t.p, { x: t.S.x, y: F - t.S.h - 60, vx: 0, vy: 60, grounded: false }); t.run(2, { jump: true }, () => !!t.S.rider); assert.ok(t.S.rider && t.S.tired); }
});
/** he stands, and does nothing: what happens, and when (s). `till`: the round is over, or his hearts are */
const stands = (s: 'normal' | 'easy', i: number, thumb: boolean) => {
  const t = toy(s, i), asks: Array<[number, string]> = []; let c = 0, n = t.S.log.length, w: unknown = null, over = false;
  for (; c < 200 && !over; c += DT) { t.glass(thumb); t.sim.frame({}); const g = t.q.g; for (const k of t.S.log.slice(n)) asks.push([c, k]); n = t.S.log.length; if (g.word && g.word !== w) asks.push([c, `${g.word.word.who ?? 'she'}: ${g.word.word.text}`]); w = g.word; over = g.i !== i || g.part === 'seam' || g.part === 'end' || t.p.hp <= 0; }
  return { t, c, over, asks };
};
test('WHO ONLY STANDS (the lead, 12-30, after the cold read): every round has an end for him, on both settings, his thumb on the glass or not; never 20 s without something that asks him or helps him; tired, she has Dot speak again within 12 s', () => {
  for (const s of BOTH) for (const i of [0, 1, 2]) for (const thumb of [true, false]) {
    const q = stands(s, i, thumb), who = `${s} round ${i + 1} ${thumb}`; assert.ok(q.over && q.c < (s === 'normal' && i === 1 ? 130 : 90) /* (round two on Normal ends with his hearts, and it was 90 there too till 12-31. Changed on the lead's word: tired, she strikes once at a time, so five hearts last him longer; the 20 s of nothing below hold as ever) */, `${who}: ${q.c.toFixed(0)} s`); assert.equal(q.t.p.hp > 0, s === 'easy' || i === 2, who);
    const asks = [0, ...q.asks.filter(([, k]) => /^Dot|^marks|^lows|^falls|^brings/.test(k)).map(([c]) => c), q.c]; for (let k = 1; k < asks.length; k++) assert.ok(asks[k] - asks[k - 1] < 20, `${who}: nothing from ${asks[k - 1].toFixed(1)} to ${asks[k].toFixed(1)}`);
    if (i === 1) { const at = q.asks.find(([, k]) => k === 'tired')![0], dot = q.asks.find(([c, k]) => c > at && k.startsWith('Dot'))![0]; assert.ok(dot - at < 12, `${who}: Dot after ${(dot - at).toFixed(1)}`); }
    if (i === 1 && s === 'normal') { const a = q.asks.map(([, k]) => k), r = a.indexOf('rested'); assert.ok(r > 0 && a.indexOf('marks', r) - r < 4 && a.slice(a.indexOf('tired'), r).every((k) => k !== 'marks'), 'she rests, and then she comes'); assert.ok(a.indexOf('Dot: Thumb up in the wind, and hold!') > r); }
    if (i === 1 && s === 'easy') { assert.ok(q.t.q.g.count[1].given); q.t.run(2); assert.ok(q.t.S.h < SKY.sits + 8, `down she comes: ${q.t.S.h}`); assert.ok(Math.abs(q.t.S.x - q.t.p.x) > 170, 'beside him'); assert.ok(q.t.q.g.hasSaid('There. I was landing anyway.')); }
    if (i === 2) { assert.equal(q.t.S.egg.mode, 'his'); assert.ok(q.t.q.g.hasSaid('Here. Like this. Carefully.')); assert.equal(q.asks.filter(([, k]) => k === 'falls').length, SKY.sets); }
  }
});
test('EASY: with every wind he misses she sinks, till a hop from beside her is nearly enough', () => {
  const t = toy('easy', 1), high: number[] = []; t.run(60, () => { const m = t.S.mark; if (t.S.misses > high.length) high.push(t.S.h); return m && Math.abs(m.x - t.p.x) < 130 ? (m.x < 450 ? { right: true } : { left: true }) : {}; }, () => t.q.g.part === 'seam');
  assert.ok(high.length >= 5, `${high}`); for (let k = 3; k < 5; k++) assert.ok(high[k] < high[k - 1] - 15, `${high.map((h) => h.toFixed(0))}`);
});
test('WHAT RINGS, BLOWS (the lead, 12-30): no chime of round two is without its wind, whoever stands, walks or sits on her; she waits for it, and comes after it', () => {
  for (const s of BOTH) for (let seed = 1; seed <= 12; seed++) for (const hand of ['ordinary', 'child'] as const) { let S!: Sky; guardianPlay(EAGLE_TOY, eagleLayout, s, { ...GUARD_HANDS[hand], seed }, { from: 1, one: true, most: 60, watch: (_q, p) => { S = (p.g.rounds[0] as SkyRound).S; } }); whole(S.log, `${s} ${hand} ${seed}`); }
  for (const s of BOTH) whole(stands(s, 1, true).t.S.log, s);
});
function whole(log: readonly string[], who: string) { let rings = false; for (const k of log) { if (k === 'chime') { assert.ok(!rings, who); rings = true; } else if (k.startsWith('lane')) rings = false; else if (rings) assert.ok(k !== 'marks' && k !== 'lows', `${who}: she came before the wind that rang`); } }
test('SIDEWAYS HER WORDS NEVER LIE WHERE HE COMES DOWN (the lead, 12-30): not on her back, nor on the way to it, nor on him, wherever she flies and whichever way she looks', () => {
  const v = { x: 0, y: F - 440, w: 1040, h: 480, zoom: 1 }, c = { canvas: { clientWidth: 844 }, measureText: (q: string) => ({ width: q.length * 11 }) } as Record<string, unknown>; const ctx = new Proxy(c, { get: (o, k) => (k in o ? o[k as string] : () => {}), set: () => true }) as unknown as CanvasRenderingContext2D;
  const cast = GUARDIANS.eagle; for (const text of ['You are standing where I land.', 'Then I stay up here. Forever.', 'I am not tired. I am hovering.']) for (const d of [1, -1] as const) for (let x = 190; x <= 710; x += 40) for (const high of [230, 150, 110, 70]) for (const [off, up] of [[0, 90], [-80, 60], [80, 60], [-250, 0], [250, 0], [0, -200]]) {
    const t = toy('normal', 1), S = t.S, px = Math.max(62, Math.min(838, x + off)); S.x = x; S.h = high; S.d = d; Object.assign(t.p, { x: px, y: F - Math.max(0, S.h + up) }); t.q.g.word = { word: { when: 'cue', text }, left: 2, t: 1, secs: 3 }; cast.look!(t.q.g, t.p, v);
    const b = bubble(ctx, text, cast.mouth(t.q.g), v as PieceHost['view'], 1, t.p.x)!, hits = (x0: number, x1: number, y0: number, y1: number) => b.x0 < x1 && b.x1 > x0 && b.y0 < y1 && b.y1 > y0, who = `${text} ${d} ${x} ${off} ${up}: ${b.x0.toFixed(0)}..${b.x1.toFixed(0)}`; assert.ok(!hits(x - 90, x + 90, F - S.h - 90, F - S.h + 4), `her back: ${who}`); assert.ok(!hits(px - 26, px + 26, t.p.y - 86, t.p.y), `him: ${who}`); assert.ok(b.y1 < F + 12 && b.y0 > v.y, `in the picture: ${who} ${high} ${b.y0 - F} ${b.y1 - F}`);
  }
  // (and as she gives in and comes down beside him: every step of it, from the first word to the last)
  const t = toy('easy', 1); let seen = 0; t.run(80, {}, () => { cast.look!(t.q.g, t.p, v); const w = t.q.g.word; if (w && w.word.who !== 'Dot') { const b = bubble(ctx, w.word.text, cast.mouth(t.q.g), v as PieceHost['view'], 1, t.p.x)!; if (t.q.g.count[1].given) seen++; assert.ok(b.y1 < F + 12 && b.y0 > v.y, `${w.word.text} ${t.S.mode} ${t.S.h.toFixed(0)}: ${(b.y0 - F).toFixed(0)}..${(b.y1 - F).toFixed(0)}`); } return t.q.g.i === 2; }); assert.ok(seen > 40, `${seen}`);
});
test('HER WORDS STAND STILL (ENG-W5H, 12-30): sideways a line keeps the side of her it opened on, wherever she flies and whoever comes there; and what she says as she gives in stands where she will lie from its first letter, both ways up', () => {
  const cast = GUARDIANS.eagle, pen = (w: number) => new Proxy({ canvas: { clientWidth: w }, measureText: (q: string) => ({ width: q.length * 11 }) } as Record<string, unknown>, { get: (o, k) => (k in o ? o[k as string] : () => {}), set: () => true }) as unknown as CanvasRenderingContext2D;
  for (const way of ['sideways', 'upright'] as const) for (const hand of ['stands', 'ordinary', 'child'] as const) for (const s of BOTH) {
    const up = way === 'upright', v = (up ? { x: 100, y: F - 700, w: 620, h: 1340, zoom: 1 } : { x: -70, y: F - 440, w: 1040, h: 480, zoom: 1 }) as PieceHost['view'], c = pen(up ? 390 : 844); let trail = "", word: object | null = null, side = 0, x = NaN, y = NaN, given = 0, lines = 0;
    const looks = (g: Parameters<NonNullable<typeof cast.look>>[0], p: { x: number; y: number }, S: Sky) => {
      cast.look!(g, p, v); const w = g.word; if (!w || (w.word.who ?? 'guardian') !== 'guardian' || w.word.when === 'end') { word = null; return; } if (w !== word) { word = w; side = 0; x = NaN; lines++; trail = ""; }
      const b = bubble(c, w.word.text, cast.mouth(g), v, 1, p.x)!, mid = (b.x0 + b.x1) / 2, who = `${way} ${hand} ${s}: ${w.word.text} ${w.t.toFixed(2)}`;
      if (w.word.when === 'given' && g.i === 1) { given++; if (!Number.isNaN(x)) assert.ok(Math.hypot(mid - x, b.y0 - y) < 2, `${who} jumps`); x = mid; y = b.y0; }
      else if (!up && !S.rider && S.shy <= 0 && S.mode !== 'down') { const now = Math.sign(mid - S.x); assert.ok(!side || now === side, `${who}: the other side, ${mid.toFixed(0)} of ${S.x.toFixed(0)}, him ${p.x.toFixed(0)}, ${S.mode}; before: ${trail}`); side = now; trail = `${trail.slice(-160)} [${w.t.toFixed(1)} ${mid.toFixed(0)}/${S.x.toFixed(0)} ${S.mode} him ${p.x.toFixed(0)}]`; }
    };
    if (hand === 'stands') { const t = toy(s, 1); t.run(s === 'easy' ? 60 : 30, {}, () => { looks(t.q.g, t.p, t.S); return t.q.g.i === 2; }); if (s === 'easy') assert.ok(given > 40, `${given}`); }
    else for (let seed = 1; seed <= 3; seed++) guardianPlay(EAGLE_TOY, eagleLayout, s, { ...GUARD_HANDS[hand], seed }, { watch: (sim, q) => looks(q.g, sim.p, (q.g.rounds[0] as SkyRound).S) });
    assert.ok(lines > 1);
  }
});
test('WHO KEEPS STEERING BACK ON TO HER COMES DOWN ALL THE SAME (12-30: thrown off every 0.35 s for 190 s, on the page): she shrugs once, and he falls past her; on both settings, in every round, from every side', () => {
  for (const s of BOTH) for (const i of [0, 1, 2]) for (const dx of [-60, 0, 60]) {
    const t = toy(s, i); t.run(i === 2 ? 5 : 1.4); Object.assign(t.p, { x: t.S.x + dx, y: F - t.S.h - 60, vy: 50, vx: 0, grounded: false }); const after = (): Pad => ({ jump: true, ...(Math.abs(t.S.x - t.p.x) < 10 ? {} : t.S.x > t.p.x ? { right: true } : { left: true }) });
    if (i < 2) { t.run(2, after, () => !!t.S.rider); assert.ok(t.S.rider, `${s} ${i} ${dx}: on her`); t.run(5, after, () => !t.S.rider); }
    const n = t.S.log.length, secs = t.run(12, after, () => t.p.grounded && !t.S.rider); assert.ok(secs < 6, `${s} round ${i + 1} ${dx}: down after ${secs.toFixed(1)} s`); assert.ok(t.S.log.slice(n).filter((k) => k === 'shrug').length <= 1);
  }
});
/** a wind has him right under her, and carries him up as fast as they do (px/s) */
const butts = (t: T) => { const S = t.S; S.winds.length = 0; S.rings = null; S.winds.push({ x: S.x, t: 0, lasts: 6, top: S.h + 105, lane: 1, held: 0 }); Object.assign(t.p, { x: S.x + 6, y: F - S.h + 190, vx: 0, vy: -240, grounded: false }); }, carried = (t: T) => (): Pad => { if (t.S.bumped <= 0) t.p.vy = -240; return { jump: true }; };
test('A SMALL HAND IN ROUND TWO (the lead, 12-31): his first butt against her belly knocks him down; from the second on she shrinks from his head, looks at him, and the wind carries him up past her', () => {
  for (const s of BOTH) {
    const t = toy(s, 1); t.run(1.5); butts(t); t.run(1, carried(t), () => t.S.log.includes('bump')); assert.ok(t.S.log.includes('bump') && !t.S.log.includes('flinch')); t.run(0.1, { jump: true }); assert.ok(t.p.vy > 0, 'down he goes'); t.run(4, {}, () => t.p.grounded);
    butts(t); t.run(1, carried(t), () => !!t.S.flinch); assert.ok(t.S.flinch, `${s}: she shrinks`); const x = t.p.x; t.run(0.4, carried(t)); assert.ok(Math.abs(t.S.x - t.p.x) > SKY.body + 20, `aside ${Math.abs(t.S.x - t.p.x).toFixed(0)}`); assert.equal(t.S.d, t.p.x < t.S.x ? -1 : 1); assert.ok(Math.abs(t.p.x - x) < 40, 'and he goes straight up'); t.run(1, carried(t), () => t.S.above); assert.ok(t.S.above, `${s}: past her`); assert.equal(t.S.log.filter((k) => k === 'bump').length, 1); assert.ok(t.S.x >= EAGLE_SKY.x0 + SKY.wing - 1 && t.S.x <= EAGLE_SKY.x1 - SKY.wing + 1);
  }
});
test('TIRED STAYS TIRED (the lead, 12-31), to the end of round two: after a landing too she hovers low, comes once and not twice, passes low once and not back; over her head he sees her drift under him. Round three has her fresh', () => {
  const t = toy('normal', 1), fresh = SKY.flies[1]; t.S.landed = 3; t.run(40, () => { t.p.hp = 5; const m = t.S.mark; return m && Math.abs(m.x - t.p.x) < 130 ? (m.x < 450 ? { right: true } : { left: true }) : {}; }, () => t.S.tired); assert.ok(t.S.tired && t.S.worn);
  Object.assign(t.p, { x: t.S.x, y: F - t.S.h - 60, vx: 0, vy: 60, grounded: false }); t.run(2, { jump: true }, () => !!t.S.rider); assert.ok(t.S.rider); const n = t.S.log.length; t.run(4, {}, () => !t.S.rider); assert.ok(t.S.tired, 'and still is'); t.run(45, () => { t.p.hp = 5; return {}; }, () => t.S.log.slice(n).filter((k) => k === 'marks').length > 1); const did = t.S.log.slice(n); assert.ok(did.includes('lows') && did.includes('marks')); assert.ok(!did.includes('twice') && !did.includes('back'), `${did}`); assert.ok(t.S.h < fresh || t.S.mode !== 'glides');
  const u = toy('normal', 1); u.S.worn = true; u.S.misses = SKY.lower; u.run(1.5); Object.assign(u.p, { x: u.S.x + (u.S.x < 450 ? 180 : -180), y: F - u.S.h - 190, vx: 0, vy: 0, grounded: false }); const off = Math.abs(u.S.x - u.p.x); u.run(0.6, () => { u.p.vy = 0; return { jump: true }; }); assert.ok(Math.abs(u.S.x - u.p.x) < off - 30, 'she drifts under him'); u.S.sets(2); assert.ok(!u.S.worn);
});
test('THE SECOND STRIKE (the lead, 12-31): once it has hit him she comes once at a time; before that, as ever', () => {
  const t = toy('normal', 0); t.run(1); t.S.landed = 3; let twos = 0, n = 0; t.run(90, () => { t.p.hp = 5; for (const k of t.S.log.slice(n)) if (k === 'twice') twos++; n = t.S.log.length; const m = t.S.mark; return m && t.S.mode === 'marks' && Math.abs(m.x - t.p.x) < 120 ? (m.x < 450 ? { right: true } : { left: true }) : t.S.mode === 'turns' && m ? (Math.abs(m.x - t.p.x) < 12 ? {} : m.x > t.p.x ? { right: true } : { left: true }) : {}; }); assert.equal(twos, 1, 'the first of them hit him'); assert.equal(t.q.g.count[0].misses, 1); assert.ok(t.S.log.filter((k) => k === 'marks').length > 4);
});
test("DOT DOES NOT TELL HIM WHAT HE IS DOING (12-31, on the page: \"She is low now! Up her wind!\" 0.2 s before he sat on her): no line of hers in round two begins while a wind has him, or her shadow is out", () => {
  let lines = 0; for (const [hand, n] of [['child', 40], ['ordinary', 10]] as const) for (let seed = 1; seed <= n; seed++) { let was: object | null = null; guardianPlay(EAGLE_TOY, eagleLayout, 'normal', { ...GUARD_HANDS[hand], seed: seed * 7 }, { from: 1, one: true, most: 90, watch: (sim, q) => { const g = q.g, S = (g.rounds[0] as SkyRound).S; if (g.word !== was) { was = g.word; if (g.i === 1 && g.word?.word.who === 'Dot' && g.word.word.cue !== 'low') { lines++; assert.ok(sim.p.grounded || !S.within(sim.p.x, F - sim.p.y), `${hand} ${seed}: ${g.word.word.text}`); assert.ok(!S.mark, `${hand} ${seed}: her shadow`); } } } }); }
  assert.ok(lines > 8, `${lines}`);
});
test('WHOM THE WIND HAS CAUGHT IT CARRIES (12-31): who runs into it and hops, his thumb still pushing on, does not shoot out at the other side; he is carried up past her. On the ground it holds nobody, and above her his thumb is his own', () => {
  for (const s of BOTH) for (const d of [1, -1]) for (const late of [0.35, 0.6]) {
    const t = toy(s); t.run(1.2); t.S.winds.length = 0; t.S.x = t.S.place = d > 0 ? 200 : 700; t.S.winds.push({ x: 450, t: 0, lasts: 5, top: t.S.h + 105, lane: -1, held: 0 }); Object.assign(t.p, { x: 450 - d * 190, y: F, vx: 0, vy: 0, grounded: true }); const on: Pad = d > 0 ? { right: true } : { left: true };
    t.run(2, on, () => Math.abs(t.p.x - 450) < 90); t.run(DT * 1.5, { ...on, press: true, jump: true, up: true }); t.run(late, { ...on, jump: true }); let out = 0; t.run(1.4, { jump: true }, () => { if (!t.S.above && !t.p.grounded && Math.abs(t.p.x - 450) > SKY.lane) out++; return t.S.above; }); assert.equal(out, 0, `${s} ${d} ${late}: out at the side`); assert.ok(t.S.above, `${s} ${d} ${late}: over her`);
    const u = toy(s); u.run(1.2); u.S.winds.length = 0; u.S.winds.push({ x: 450, t: 0, lasts: 5, top: 330, lane: -1, held: 0 }); Object.assign(u.p, { x: 450 - d * 190, y: F, vx: 0, vy: 0, grounded: true }); u.run(2.2, on); assert.ok((u.p.x - 450) * d > SKY.lane, 'who runs through it on his feet is through');
  }
});
test("HIS LAST WORD LIES ON NOBODY (ENG-W5H's film, 12-31: \"I'm not your mama. ...Am I?\" on her face for 2.4 s, upright): not on her, not on the chick, not on him, wherever he stands, both ways up", () => {
  const cast = GUARDIANS.eagle, pen = (w: number, h: number) => new Proxy({ canvas: { clientWidth: w, clientHeight: h }, measureText: (q: string) => ({ width: q.length * 9 * (w > 500 ? 1.39 : 580 / w) }) } as Record<string, unknown>, { get: (o, k) => (k in o ? o[k as string] : () => {}), set: () => true }) as unknown as CanvasRenderingContext2D;
  for (const [w, h] of [[390, 844], [360, 740], [844, 390]]) for (let x = 70; x <= 830; x += 20) {
    const t = toy('easy', 2), S = t.S, up = h > w; t.run(1); t.p.x = x; S.lies(); S.x = x + (x > S.mid ? -190 : 190); S.d = S.x < x ? 1 : -1; S.h = SKY.sits; S.egg.x = x; S.egg.h = 78; t.q.g.part = 'end'; t.q.g.t = 7; t.q.g.word = { word: { when: 'end', text: "I'm not your mama. ...Am I?" }, left: 2, t: 1, secs: 3 };
    // (the picture as the engine sets it: what is asked for, in its own shape, and upright 30 px into the level's walls at the most, as on the page)
    const v0 = { x: 0, y: 0, w: up ? 580 : 1170, h: up ? 1255 : 540, zoom: 1 }, b = cast.look!(t.q.g, t.p, v0)!, vw = v0.w, vx = up ? Math.max(-30, Math.min(930 - vw, (b.x0 + b.x1 - vw) / 2)) : 450 - vw / 2, v = { ...v0, x: vx, y: F + 60 - v0.h } as PieceHost['view'];
    const q = bubble(pen(w, h), "I'm not your mama. ...Am I?", cast.mouth(t.q.g), v, 1, x)!, on = (x0: number, x1: number, y0: number, y1: number) => q.x0 < x1 && q.x1 > x0 && q.y0 < y1 && q.y1 > y0, who = `${w} x ${h} at ${x}: ${q.x0.toFixed(0)}..${q.x1.toFixed(0)}, ${(q.y0 - F).toFixed(0)}..${(q.y1 - F).toFixed(0)}`;
    assert.ok(!on(S.x - 100, S.x + 100, F - 74, F), `her: ${who}`); assert.ok(!on(x - 22, x + 22, F - 150, F - 82), `the chick: ${who}`); assert.ok(!on(x - 18, x + 18, F - 80, F), `him: ${who}`);
  }
});
test('AS A ROUND OPENS (the lead, 12-31) the last one dies away for the eye alone: its wind lifts nobody, its shadow strikes nobody, the chimes come up out of the floor, and what the round asks begins as ever', () => {
  for (const s of BOTH) {
    const t = toy(s); t.run(1.2); t.S.winds.push({ x: t.p.x, t: 0.5, lasts: 5, top: 330, lane: -1, held: 0 }); t.S.mark = { x: t.p.x, fixed: true }; t.S.sets(1); assert.equal(t.S.winds.length, 0); assert.equal(t.S.mark, null); assert.equal(t.S.gone.winds.length, 1); assert.ok(!t.S.lifts(t.p.x, 80) && !t.S.within(t.p.x, 80)); assert.equal(t.S.posts, 0);
    const p: number[] = []; for (let i = 0; i < 20; i++) { t.S.step(DT, { x: t.p.x, y: F, vx: 0, vy: 0, grounded: true, facing: 1, thumb: false, pushes: 0 } as Parameters<Sky['step']>[1], null); p.push(t.S.posts); } assert.ok(p.every((q, i) => !i || q >= p[i - 1]) && p[4] > 0 && p[4] < 0.5 && p.at(-1) === 1); assert.equal(t.S.gone.left, 0);
    const u = toy(s, 1); const at = u.run(6, {}, () => !!u.S.rings); assert.ok(at < 1.4, `the first chime as before: ${at.toFixed(2)}`);
  }
});
