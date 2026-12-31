/** THE KNOT, the whole of him on the engine (knotRounds.ts, direct/leashHarness.ts on guardian.ts; ENG-W6LIGHTS, 12-29): who gets home, who never may, and nobody stuck */
import test from 'node:test';
import assert from 'node:assert/strict';
import { guardianFaults, GUARDIANS, type GuardHim, type GuardTell } from './guardian.ts';
import { GUARD_HANDS, guardianPlay, guardianToy } from './guardianPlay.ts';
import { bubble } from './pieces/guardianPiece.ts';
import { COMES, pulled, ThroughHim, UpHim } from './knotRounds.ts';
import { KNOT_GUARD, KNOT_ROW, LEASH_TOY, leashLayout, THROUGH_ROW, UP_ROW } from './direct/leashHarness.ts';
import { BOSS_STORIES } from './storyBosses.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';

const him = (x: number, o: Partial<GuardHim> = {}): GuardHim => ({ x, y: 1000, vx: 0, vy: 0, grounded: true, facing: 1, thumb: false, pushes: 0, ...o });
const tells = () => { const log: string[] = [], tell: GuardTell = { got: (n = 1) => { log.push(`got${n}`); }, missed: () => { log.push('missed'); return 'heart'; }, cue: (n) => { log.push(n); }, told: () => true, help: () => {}, hush: () => {} }; return { log, tell }; };

test('his row is in order, his card says what the game says, and the toy is found by its name', () => { assert.deepEqual(guardianFaults(KNOT_GUARD, BOSS_STORIES[1]), []); assert.equal(threadFixtureLevel(LEASH_TOY).name, 'The Knot'); assert.ok(GUARDIANS.knot); for (const w of KNOT_GUARD.words) if (w.who === 'Dot') assert.ok(w.text.split(' ').length <= 8, w.text); });
test('who knows it, an ordinary hand and a child of six get home on both settings, and on Easy without a heart lost', () => {
  for (const set of ['normal', 'easy'] as const) for (const [name, h] of Object.entries(GUARD_HANDS)) for (const seed of [1, 2]) { const r = guardianPlay(LEASH_TOY, leashLayout, set, { ...h, seed }, { most: 200 }); assert.ok(r.won, `${set} ${name} ${seed}`); if (set === 'easy') assert.equal(r.hp, 5); }
});
test('a finger later by 0.10 s on Normal and by 0.17 s on Easy gets home', () => { for (const [set, more] of [['normal', 0.1], ['easy', 0.17]] as const) for (const h of Object.values(GUARD_HANDS)) assert.ok(guardianPlay(LEASH_TOY, leashLayout, set, { ...h, late: h.late + more }, { most: 200 }).won, `${set} ${h.late + more}`); });
/** a pad pressed by the clock alone, in one round */
function blind(round: number, pad: (f: number) => Record<string, boolean>, secs: number, set: 'normal' | 'easy' = 'normal') { const T = guardianToy(LEASH_TOY, leashLayout, set), h = (T.sim.e as unknown as { pieceHost: Parameters<typeof T.q.resume>[0] }).pieceHost; if (round) T.q.resume(h, [round]); let lives = 0; for (let f = 0; f < secs * 30 && T.q.g.i === round && T.q.g.part !== 'end' && T.q.g.part !== 'seam'; f++) { const p = pad(f); T.glass(Object.values(p).some(Boolean)); T.sim.p.hp = Math.max(1, T.sim.p.hp); const hp = T.sim.p.hp; T.sim.frame(p as never); if (T.sim.p.hp < hp) lives++; } return { through: T.q.g.i !== round || T.q.g.part === 'end' || T.q.g.part === 'seam', have: T.q.g.have, T }; }
test('THE BLIND THUMB gets through none of the three on Normal: right held with a flick now and then, right held, left held, no thumb at all', () => {
  const flick = (d: 'left' | 'right') => (f: number) => { const k = f % 83; return { [d]: true, press: k === 60 || k === 74, jump: (k >= 60 && k < 68) || (k >= 74 && k < 82) }; };
  for (const round of [0, 1, 2]) for (const [name, pad] of [['right and flicks', flick('right')], ['left and flicks', flick('left')], ['right', () => ({ right: true })], ['left', () => ({ left: true })], ['none', () => ({})]] as Array<[string, (f: number) => Record<string, boolean>]>) assert.ok(!blind(round, pad, 120).through, `round ${round + 1}, ${name}`);
});
test('TWO: he bears who walks up him, a pushed thumb and nothing else: from the ground to the high bough, and down again; and one goes under him to the foot of the way', () => {
  const T = guardianToy(LEASH_TOY, leashLayout, 'normal'), h = (T.sim.e as unknown as { pieceHost: Parameters<typeof T.q.resume>[0] }).pieceHost, p = T.sim.p; T.q.resume(h, [1]); for (let i = 0; i < 40; i++) T.sim.frame({}); const U = T.q.g.round as UpHim, [l, hi] = UP_ROW.boughs, F = UP_ROW.floor, at = (x: number) => { p.x = x; p.y = F; p.vx = p.vy = 0; for (let i = 0; i < 10; i++) T.sim.frame({}); }; U.part = 'bears'; U.t = 1;
  at(l.x0 - 30); for (let i = 0; i < 60; i++) { T.glass(true); T.sim.frame({ right: true }); } assert.ok(p.x > U.foot && Math.abs(p.y - F) < 2, `under him he is stopped at ${p.x - UP_ROW.x0}`);
  for (let i = 0; i < 90 && p.x > hi.x1 - 16; i++) { const was = p.y; T.sim.frame({ left: true }); assert.ok(p.y <= was + 3, `down at ${p.x - UP_ROW.x0}`); } assert.ok(Math.abs(p.y - hi.y) < 4 && p.x <= hi.x1 - 16, `${1000 - p.y} up, at ${p.x - UP_ROW.x0}`);
  for (let x = l.x0 + 8; x < l.x1; x += 12) { p.x = x; p.y = l.y; p.vx = p.vy = 0; p.grounded = true; for (let i = 0; i < 6; i++) T.sim.frame({}); for (let i = 0; i < 60 && p.x > hi.x1 - 16; i++) T.sim.frame({ left: true }); assert.ok(Math.abs(p.y - hi.y) < 4, `from ${x - l.x0} on the low bough, walking left, he is ${1000 - p.y} up`); }
  p.x = hi.x1 - 20; p.y = hi.y; p.vx = p.vy = 0; for (let i = 0; i < 6; i++) T.sim.frame({});
  for (let i = 0; i < 90 && p.x < U.foot + 10; i++) T.sim.frame({ right: true }); for (let i = 0; i < 12; i++) T.sim.frame({}); /* (he may have come by the stump, and stepped off it) */ assert.ok(Math.abs(p.y - F) < 4, `${1000 - p.y} up, at ${p.x - UP_ROW.x0}`);
});
test('TWO: who gets up to the high bough by hopping, before he is wound, is put out of his bedroom again: no heart, never through, and never held there', () => {
  const T = guardianToy(LEASH_TOY, leashLayout, 'normal'), h = (T.sim.e as unknown as { pieceHost: Parameters<typeof T.q.resume>[0] }).pieceHost, p = T.sim.p, hi = UP_ROW.boughs[1]; T.q.resume(h, [1]); for (let i = 0; i < 40; i++) T.sim.frame({}); const hp = p.hp;
  for (let go = 0; go < 3; go++) { p.x = hi.x0 + 40; p.y = hi.y; p.vx = p.vy = 0; let f = 0; for (; f < 90 && (f < 5 || p.y < hi.y + 30); f++) { T.glass(true); T.sim.frame({ left: true }); } assert.ok(f < 75, `${go}: still up there after ${f / 30} s`); for (let i = 0; i < 40; i++) T.sim.frame({}); assert.equal(p.y, UP_ROW.floor); }
  assert.equal(T.q.g.have, 0); assert.equal(p.hp, hp); assert.ok(T.q.g.hasSaid('Out! Thiss iss my bedroom!'));
});
test('THREE: he comes while Pokey stands, step by step, shrinks back as soon as he stirs, and never comes to a thumb that pushes', () => {
  for (const easy of [false, true]) { const q = new ThroughHim(THROUGH_ROW, easy), { log, tell } = tells(), x = THROUGH_ROW.start, far = () => Math.abs(q.head.x - x); let was = far(); const at: number[] = []; for (let f = 0; f < 78; f++) { q.step(1 / 30, him(x), tell); if (f % 26 === 25) at.push(far()); } assert.ok(at[0] < was && at[1] < at[0] && at[2] < at[1], `${was} ${at}`);
    was = far(); for (let f = 0; f < 20; f++) q.step(1 / 30, him(x, { vx: 200, pushes: 1 }), tell); assert.ok(far() > was, 'he did not shrink back'); for (let f = 0; f < 400 && q.part === 'home'; f++) q.step(1 / 30, him(x), tell); assert.equal(q.part, 'nose'); assert.ok(log.includes('nose')); }
  const q = new ThroughHim(THROUGH_ROW, false), { log, tell } = tells(); for (let f = 0; f < 60 * 30; f++) q.step(1 / 30, him(THROUGH_ROW.x1 - 19, { pushes: 1 }), tell); assert.equal(q.part, 'home'); assert.equal(q.n, 0); assert.ok(log.includes('still'), 'Dot says it'); assert.ok(COMES.line <= 6);
});
test('THREE: a child who fidgets gets there too: a twitch of a quarter of a second every 1.4 s only makes him hold still, and he comes on Normal within 9 s', () => {
  for (const easy of [false, true]) { const q = new ThroughHim(THROUGH_ROW, easy), { tell } = tells(); let f = 0; for (; f < 30 * 60 && q.part === 'home'; f++) { const t = f % 42 < 7; q.step(1 / 30, him(THROUGH_ROW.start, t ? { vx: 150, pushes: 1 } : {}), tell); } assert.equal(q.part, 'nose'); assert.ok(f < 9 * 30, `${f / 30} s`); }
});
test('THREE: on Normal he knows a branch that stands there too long: he rears for more than 0.9 s first, and who has gone by then is not bitten; on Easy he only looks', () => {
  const run = (easy: boolean, goes: boolean) => { const q = new ThroughHim(THROUGH_ROW, easy), { log, tell } = tells(); let x: number = THROUGH_ROW.start, reared = 0, least = 1e9, strikes = 0; for (let f = 0; f < 30 * 40; f++) { const r = q.part === 'rears'; if (r) reared++; if (goes && r && q.t > 0.4) x += strikes % 2 ? 4 : -4; const was = q.part; q.step(1 / 30, him(Math.max(THROUGH_ROW.x0 + 19, x)), tell); if (was !== 'strikes' && q.part === 'strikes') { strikes++; least = Math.min(least, reared); reared = 0; } } return { log, least, strikes }; };
  const s = run(false, false); assert.ok(s.log.includes('missed') && s.strikes >= 2 && s.least >= 27, `${s.strikes} strikes, the shortest rear ${s.least} frames`); assert.equal(run(false, true).log.filter((e) => e === 'missed').length <= 1, true); assert.equal(run(true, false).strikes, 0);
});
test('THREE: nobody runs through the hoop in vain without an answer: it swings, he puts out his tongue, says so once, and the second time Dot says what to do; and as his nose comes the hoop opens (DIRECT-65, played cold 12-29)', () => {
  for (const easy of [false, true]) { const q = new ThroughHim(THROUGH_ROW, easy), { log, tell } = tells(), R = THROUGH_ROW; let x: number = R.start, d = 1, runs = 0; const answers: number[] = []; for (let f = 0; f < 30 * 12 && runs < 4; f++) { const was = x; x += (d * 285) / 30; if (x > R.x1 - 30 || x < R.x0 + 30) d = -d; q.step(1 / 30, him(x, { vx: d * 285, pushes: d as 1 | -1 }), tell); if ((was - R.loop) * (x - R.loop) < 0) { runs++; assert.equal(q.view.head, 'bleh', `run ${runs}`); const w0 = q.view.loop!.x; let sways = 0; for (let k = 0; k < 9; k++) { x += (d * 285) / 30; q.step(1 / 30, him(x, { vx: d * 285, pushes: d as 1 | -1 }), tell); sways = Math.max(sways, Math.abs(q.view.loop!.x - w0)); } answers.push(sways); } }
    assert.equal(runs, 4); assert.ok(answers.every((a) => a > 6), `it swings: ${answers}`); assert.ok(log.indexOf('vain') >= 0 && log.indexOf('still') > log.indexOf('vain')); const shut = q.view.loop!.w; for (let f = 0; f < 300 && q.part !== 'nose'; f++) q.step(1 / 30, him(R.start), tell); for (let f = 0; f < 12; f++) q.step(1 / 30, him(R.start), tell); assert.equal(q.part, 'nose'); assert.ok(q.view.loop!.w > shut + 12 && q.view.open === 1, `${shut} ${q.view.loop!.w}`); }
});
test('TWO ends with an answer: his face falls, tied to the low bough as he is, and he has a word for it; and he shivers under who dawdles on him', () => {
  const T = guardianToy(LEASH_TOY, leashLayout, 'normal'), h = (T.sim.e as unknown as { pieceHost: Parameters<typeof T.q.resume>[0] }).pieceHost, p = T.sim.p; T.q.resume(h, [1]); for (let i = 0; i < 40; i++) T.sim.frame({}); const U = T.q.g.round as UpHim, [, hi] = UP_ROW.boughs; U.part = 'bears'; U.t = 1; const y = new Set<number>(); for (let i = 0; i < 30 * 9; i++) { T.sim.frame({}); y.add(Math.round(U.view.pts[2].y * 10)); } assert.ok(y.size > 3, 'he is still as a plank');
  p.x = hi.x0 + 60; p.y = hi.y; p.vx = p.vy = 0; const parts = new Set<string>(); let falls = 0; for (let i = 0; i < 30 * 9 && T.q.g.i === 1; i++) { const up = parts.has('there'); T.glass(up); T.sim.frame(up ? { right: true } : {}); parts.add(U.part); if ((U.part as string) === 'gk' && U.view.head === 'sorry') falls++; } assert.ok(parts.has('there') && falls > 20, `${[...parts]} ${falls}`); assert.ok(p.hp === (p.maxHp ?? 5) || p.hp === 5, 'who runs down him in time is not bitten'); assert.ok(T.q.g.hasSaid(KNOT_GUARD.words.find((w) => w.cue === 'here')!.text));
});
test('TWO: who stays upstairs is reared at for more than 0.9 s before every bite, and the round is not won for him: it asks a step of his own (the lead, 12-30); on Easy he is never bitten, and let go', () => {
  for (const easy of [false, true]) { const U = new UpHim(UP_ROW, easy), { log, tell } = tells(), hi = UP_ROW.boughs[1], at = him(hi.x0 + 40, { y: hi.y }); U.part = 'bears'; U.t = 1; let rears = 0, least = 1e9, n = 0; for (let f = 0; f < 30 * 14 && !log.includes('got9'); f++) { U.step(1 / 30, at, tell); if (U.view.head === 'rears') rears++; const k = log.filter((l) => l === 'missed').length; if (k > n) { n = k; least = Math.min(least, rears); rears = 0; } }
    if (easy) { assert.ok(log.includes('got9'), 'he is let go'); assert.equal(n, 0); continue; } assert.ok(!log.includes('got9'), 'it won itself'); assert.ok(n >= 2 && least >= 27, `${n} bites, reared ${least} frames before the soonest`); for (let f = 0; f < 200 && !log.includes('got9'); f++) U.step(1 / 30, him(hi.x1 + 60, { y: hi.y + 60, pushes: 1 }), tell); assert.ok(log.includes('got9'), 'one step down, and it is done'); }
});
test('his sheet is whole: every piece lies on it (the collar fell off its foot once, 12-29)', async () => {
  const { KNOT_SHEET } = await import('./knotSheet.ts'), fs = await import('node:fs'), b = fs.readFileSync(new URL('../assets/enemies/knot.webp', import.meta.url)), at = b.indexOf('VP8X'); assert.ok(at > 0); const w = 1 + b.readUIntLE(at + 12, 3), h = 1 + b.readUIntLE(at + 15, 3); for (const [n, p] of Object.entries(KNOT_SHEET)) assert.ok(p.x + p.w <= w && p.y + p.h <= h, `${n} is off the sheet of ${w}x${h}`);
});
test('DOT\'S LINES never outstay their moment: each is taken down as he has done it (but stands 2.5 s) or as she says the next, so none waits behind a stale one (in the real game "He\'s a bridge!" stood when he had long been up, 12-30)', () => {
  for (const h of [GUARD_HANDS.child, GUARD_HANDS.ordinary]) {
    const up: string[] = [], since: Record<string, number> = {}; let sent = 0, on = false, now = 0; const parts: Record<string, string[]> = { 'He\'s a bridge! Walk up him!': ['bears'], 'Stand still. He\'ll come and look.': ['home'] };
    const r = guardianPlay(LEASH_TOY, leashLayout, 'normal', { ...h, seed: 3 }, { most: 200, watch: (sim, q) => {
      const H = (sim.e as unknown as { pieceHost: { says?: (t: string, w: string) => void; passTip?: (t: string) => void } }).pieceHost; now = (sim.e as unknown as { gameTime: number }).gameTime; if (!on) { on = true; H.says = (t) => { up.push(t); since[t] = now; sent++; }; H.passTip = (t) => { const i = up.indexOf(t); if (i >= 0) up.splice(i, 1); }; return; }
      assert.ok(up.length <= 1, up.join(' | ')); const want = parts[up[0]]; if (want && now - since[up[0]] > 2.6) assert.ok(want.includes((q.g.round as unknown as { part: string }).part), up[0]); if (q.g.part !== 'plays') assert.deepEqual(up, []); } });
    assert.ok(r.won && sent >= 1, `${sent}`);
  }
});
test('TWO, WITHOUT A WORD: Dot flies up along him when nobody goes up, again and again; and the moment his head comes over the edge she flies down along him, and waits at his chin', () => {
  const T = guardianToy(LEASH_TOY, leashLayout, 'normal'), h = (T.sim.e as unknown as { pieceHost: Parameters<typeof T.q.resume>[0] }).pieceHost; T.q.resume(h, [1]); for (let i = 0; i < 40; i++) T.sim.frame({}); const U = T.q.g.round as UpHim;
  const fly = (part: UpHim['part'], secs: number) => { U.part = part; const xs: number[] = []; for (let i = 0; i <= secs * 30; i++) { U.t = i / 30; const d = U.leads; assert.equal(T.q.dotOut(), !!d, 'one Dot, not two'); if (d) { xs.push(d[0].x); assert.ok(Math.abs(d[0].y - (U.bears(d[0].x) - 46)) < 1e-9, 'over him all the way'); } } return xs; };
  const up = fly('bears', 6.4), more = fly('bears', 12); assert.ok(up.length > 25 && up[0] > up.at(-1)! + 250, 'up'); assert.ok(more.length > up.length * 1.5, 'and again'); assert.deepEqual(fly('bears', 4.9), []);
  const down = [...fly('over', 0.9), ...fly('there', 1)]; assert.ok(down[0] < UP_ROW.boughs[1].x1 && down.at(-1)! > UP_ROW.boughs[0].x1 + 60, 'down'); for (let i = 1; i < down.length; i++) assert.ok(down[i] >= down[i - 1] - 1e-9);
});
test('ONE THUMB PLAYS ALL OF IT: it steers, or it flicks, never both, and steers again 0.27 to 0.47 s after a flick. An ordinary one is home within 100 s without a heart lost; one half a second late gets home too (on the real page, 12-30: round two took 40 s, for a stump had to be cleared on the way back)', () => {
  const run = (late: number, off: number, seed: number) => {
    const T = guardianToy(LEASH_TOY, leashLayout, 'normal'), g = T.q.g, p = T.sim.p, K = GUARDIANS.knot; let s = seed * 7919, now: ReturnType<NonNullable<typeof K.knows>> = {}, was = '', hop = -9, t = 0; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, due: Array<{ at: number; d: typeof now }> = []; rnd();
    for (; t < 200 && g.part !== 'over'; t += 1 / 30) {
      const d = K.knows!(g, { x: p.x, y: p.y, vx: p.vx, vy: p.vy, grounded: p.grounded, facing: p.facing, thumb: true, pushes: 0 }), k = `${d.goes ?? 0}${+!!d.jump}`; if (k !== was) { was = k; due.push({ at: t + Math.max(0.05, late + 0.16 * (rnd() + rnd() - 1)), d }); } while (due.length && due[0].at <= t) now = due.shift()!.d;
      const goes = now.goes && d.goes && now.goes !== d.goes ? 0 : now.goes; if (now.jump && d.jump && p.grounded && t - hop > 0.9) hop = t; const f = Math.round((t - hop) * 30);
      T.glass(!!goes || f < 8); T.sim.frame(f < off ? { press: f === 3, jump: f >= 3 && f < 8 } : goes ? { left: goes < 0, right: goes > 0 } : {});
    } return { t, hp: p.hp, won: g.part === 'over' };
  };
  for (const [late, off] of [[0.12, 8], [0.3, 11], [0.3, 14]]) for (let seed = 1; seed <= 6; seed++) { const r = run(late, off, seed); assert.ok(r.won && r.t < 100 && r.hp === 5, `${late} s late, ${off} frames off, ${seed}: ${r.t.toFixed(0)} s, ${r.hp} hearts`); }
  for (let seed = 1; seed <= 6; seed++) assert.ok(run(0.5, 14, seed).won, `the slow one, ${seed}`);
});
test('FROM TREE TO TREE he walks in the light: never dark, within 7 s of a push to the right, the old Venom Fang back in his hollow before the new one is to be seen, and nobody is held at the last stump (the lead, 12-30)', () => {
  const T = guardianToy(LEASH_TOY, leashLayout, 'normal'), g = T.q.g, p = T.sim.p; for (const i of [0, 1]) {
    for (let f = 0; f < 300 && g.part !== 'plays'; f++) T.sim.frame({}); (g.round as unknown as { given(): void }).given(); g.have = g.need; for (let f = 0; f < 300 && g.part !== 'walks'; f++) { T.sim.frame({}); assert.equal(g.dims, 0); }
    assert.equal(g.i, i + 1); assert.equal(T.q.dotOut(), true); let n = 0; for (; n < 300 && g.part === 'walks'; n++) { T.glass(true); T.sim.frame({ right: true }); assert.equal(g.dims, 0); } assert.ok(n < 210, `${(n / 30).toFixed(1)} s to tree ${i + 2}, at ${p.x}`); }
  const v = (T.q.g.rounds[0] as unknown as { view: Parameters<typeof pulled>[0] }).view; let was = 1e9; for (let u = 0; u <= 1.001; u += 0.1) { const q = pulled(v, u), far = q.pts.reduce((s, a, i) => (i ? s + Math.hypot(a.x - q.pts[i - 1].x, a.y - q.pts[i - 1].y) : 0), 0); assert.ok(far <= was + 1e-6); was = far; } assert.ok(was < 3, 'all of him is in');
});
test('THREE HELPS (the lead, 12-30: one stood there for 39 s): within 7 s Dot flies through the ring, and again every 8 s, on both settings, words only after her second flight; and who has gone both ways and got nowhere sees him go after her, and through himself', () => {
  for (const easy of [false, true]) { const q = new ThroughHim(THROUGH_ROW, easy), { log, tell } = tells(), R = THROUGH_ROW, flights: number[] = []; let helps = -1, was = -1; (tell as { help: () => void }).help = () => { if (helps < 0) helps = flights.length; };
    // (he stands before the ring and only shuffles: never both ways)
    for (let f = 0; f < 30 * 40; f++) { q.step(1 / 30, him(R.start, { pushes: f % 90 < 5 ? 1 : 0 }), tell); if (q.fly >= 0 && was < 0) { flights.push(f / 30); let l = 0, r = 0; for (let u = 0; u <= 1; u += 0.05) { const d = q.dotAt(u); if (d.x < R.loop - 60) l++; if (d.x > R.loop + 60) r++; } assert.ok(l && r, 'from one side to the other'); const m = q.dotAt(0.5); assert.ok(Math.abs(m.x - R.loop) < 20 && m.y > R.bough.y + 40 && m.y < R.floor - 40, 'through the middle of it'); } was = q.fly; if (easy && q.times) break; }
    assert.ok(flights[0] < 7.5, `${flights}`); assert.ok(flights[1] - flights[0] < 9.5, `${flights}`); assert.equal(helps, 2); if (!easy) assert.equal(q.times, 0, 'who never goes the other way has not tried');
    const p = new ThroughHim(THROUGH_ROW, easy), T = tells(); let x: number = R.start, d = 1, f = 0; for (; f < 30 * 90 && !T.log.includes('got9'); f++) { x += d * 4; if (x > R.start + 40 || x < R.start - 40) d = -d; p.step(1 / 30, him(x, { vx: d * 120, pushes: d as 1 | -1 }), T.tell); } assert.ok(T.log.includes('got9'), `${easy}: ${f / 30} s and he is not through himself`); assert.ok(!T.log.includes('missed')); }
});
test('HE IS HIT: the first time he winces and says his dry word, the second time he only winces, then nothing; a fist in the air is none; it costs nobody anything and wins nothing', () => {
  const q = new ThroughHim(THROUGH_ROW, false), { log, tell } = tells(), h = q.head; let swings = 0; const at = (far: number) => him(h.x - 40 - far, { y: h.y + 44, facing: 1, swings }); q.step(1 / 30, at(300), tell); swings++; q.step(1 / 30, at(300), tell); assert.ok(!q.felt.winces && !log.includes('hit'));
  const seen: boolean[] = []; for (let i = 0; i < 4; i++) { swings++; q.step(1 / 30, at(0), tell); seen.push(q.felt.winces); for (let f = 0; f < 30; f++) q.step(1 / 30, at(0), tell); } assert.deepEqual(seen, [true, true, false, false]); assert.equal(log.filter((l) => l === 'hit').length, 1); assert.ok(!log.some((l) => l.startsWith('got')));
  assert.equal(KNOT_GUARD.words.find((w) => w.cue === 'hit')!.text, 'Do you mind?'); assert.equal(GUARDIANS.knot.fists, true); assert.equal(KNOT_GUARD.words[0].text, 'He is only so long. Go round him.', 'his key is the first thing said');
});
