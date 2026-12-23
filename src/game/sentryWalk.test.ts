/** STONE SENTRIES (sentryWalk.ts, pieces/sentryPiece.ts; ENG-W7SENTRY), on the real engine and its toy (7-85). */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { LANE, SENTRY_TOY, sentryToyLayout } from './direct/sentryHarness.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { setDifficulty } from './difficulty.ts';
import { SENTRIES_COME, type SentryPiece } from './pieces/sentryPiece.ts';

const BOTH = ['normal', 'easy'] as const, T = LANE;
function onToy<R>(s: (typeof BOTH)[number], fn: () => R): R { setDifficulty(s); DIRECT_LEVELS[SENTRY_TOY] = { id: SENTRY_TOY, layouts: [{ normal: sentryToyLayout('normal'), easy: sentryToyLayout('easy') }] }; try { return withFixtureConfig(threadFixtureLevel(SENTRY_TOY), fn); } finally { delete DIRECT_LEVELS[SENTRY_TOY]; setDifficulty('normal'); SENTRIES_COME.now = 'always'; } }
function play() {
  const r = new RealPlay(SENTRY_TOY, 1), k = (r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'sentry') as unknown as SentryPiece;
  r.safe = false;
  const go = (secs: number, pad: Pad = {}, each?: () => void) => { for (let i = 0; i < Math.round(secs * 30); i++) { r.frame(pad); each?.(); } };
  const put = (x: number) => { Object.assign(r.p, { x, y: T.floor, vx: 0, vy: 0, grounded: true, facing: 1 }); };
  const till = (f: () => boolean, pad: Pad = {}, secs = 20) => { let n = 0; while (!f() && n++ < secs * 30) r.frame(pad); assert.ok(f(), `within ${secs} s: him at ${Math.round(r.p.x)}, the sentry ${k.halls[0].who[0].phase} at ${Math.round(k.halls[0].who[0].x)}, the face ${k.halls[0].faces[0].phase}`); return n / 30; };
  return { r, k, go, put, till, s: () => k.halls[0].who[0], f: () => k.halls[0].faces[0], knock: () => { r.frame({ punch: true }); r.frame({}); }, did: (w: string) => k.log.filter((q) => q.what === w).length };
}

test('BEAT 3: he knocks in time, stands, the sentry goes in up to his hat, he runs over it, and out behind him', () => {
  for (const s of BOTH) onToy(s, () => {
    const q = play(); q.put(T.face - 80);
    q.till(() => q.s().phase === 'walks'); q.till(() => q.s().x < T.face + 330); q.knock(); assert.equal(q.f().phase, 'breath');
    q.till(() => q.s().phase === 'in');
    q.go(0.5); assert.equal(q.s().x, T.face); const from = q.r.p.x; q.till(() => q.r.p.x > T.face + 90, { right: true }, 3); assert.ok(q.r.p.x > from && q.did('over the hat') === 1 && !q.k.caught);
    q.till(() => q.r.p.x > T.exit - 60, { right: true }, 5);
    assert.equal(q.did('has him'), 0);
  });
});

/** knocks with the sentry this many px from the stone, stands beside it, and says what came of it */
function ask(s: (typeof BOTH)[number], off: number): string {
  const q = play(); q.put(T.face - 80); Object.assign(q.s(), { x: T.face + off, phase: 'walks', dir: -1, t: 1 }); q.go(0.8 - 0.8); q.knock();
  const n = q.k.log.length; q.till(() => q.k.log.slice(n).some((e) => ['in', 'has him', 'shut'].includes(e.what)), {}, 14);
  return q.k.log.slice(n).find((e) => ['in', 'has him', 'shut'].includes(e.what))!.what;
}
test('WHEN TO KNOCK: two stripes off or more, up to four and a half (Easy the same count): in he goes; nearer, he has him first; farther, it has shut again', () => {
  for (const s of BOTH) onToy(s, () => {
    const got = Object.fromEntries([90, 130, 220, 250, 330, 440, 480, 600].map((d) => [d, ask(s, d)]));
    for (const d of [220, 250, 330, 440, ...(s === 'easy' ? [] : [480])]) assert.equal(got[d], 'in', `${s}: ${d} px, ${JSON.stringify(got)}`);
    const w = play(); w.put(T.face - 160); w.knock(); assert.equal(w.f().phase, 'shut', 'from 160 px off he hears nothing'); const v = play(); v.put(T.face - 130); v.knock(); assert.equal(v.f().phase, 'breath');
    assert.equal(got[600], 'shut', JSON.stringify(got)); assert.notEqual(got[90], 'in', `${s}: ${JSON.stringify(got)}`);
    console.log(`    ${s}: ${JSON.stringify(got)}`);
  });
});

test('NOBODY GETS PAST ONE WHO STANDS, and whoever only runs is taken back: no heart, the flag, everybody where he was', () => {
  for (const s of BOTH) onToy(s, () => {
    for (const pad of [{ right: true }, { right: true, jump: true }] as Pad[]) for (const flick of [0, 9, 14, 20]) {
      const q = play(), hp = q.r.p.hp; q.put(T.spawn); let far = 0;
      for (let i = 0; i < 30 * 8 && !q.k.caught; i++) { q.r.frame({ ...pad, ...(flick && i % flick === 0 ? { press: true, jump: true } : {}) }); far = Math.max(far, q.r.p.x); assert.ok(q.r.p.x < q.s().x + 5, `${s}: past him at ${Math.round(q.r.p.x)}`); }
      assert.ok(q.k.caught, `${s}: he had him`); q.go(1.6);
      assert.ok(!q.k.caught && Math.abs(q.r.p.x - T.spawn) < 60 && q.r.p.hp === hp && q.f().phase === 'shut' && q.s().x > T.sentry - 90, `${s}: back at ${Math.round(q.r.p.x)}, he at ${Math.round(q.s().x)}`);
    }
  });
});

test('HE COMES LATE: he sets off a moment after Pokey is in sight, his hat up first, every time; past him he stops, thinks, turns; one stripe a second', () => {
  onToy('normal', () => {
    const q = play(); q.put(T.sentry - 700); const d = q.till(() => q.s().phase === 'hat'); assert.ok(d > 0.15 && d < 1.2);
    assert.ok(Math.abs(q.till(() => q.s().phase === 'walks') - 0.6) < 0.1);
    const x = q.s().x; q.go(2); assert.ok(Math.abs(x - q.s().x - 220) < 8, `${Math.round(x - q.s().x)} px in 2 s`);
    // (over to his other side, as if over the hat: his head turns 0.7 s late, then he stops and thinks, and only then turns)
    q.put(q.s().x + 200); q.go(0.5); assert.ok(q.s().head === -1 && q.s().phase === 'walks', 'he has not seen it yet');
    q.go(0.35); assert.ok(q.s().head === 1 && q.s().phase === 'thinks' && q.s().dir === -1, `${q.s().phase}`); q.go(0.75); assert.equal(q.s().phase, 'hat'); assert.equal(q.s().dir, 1);
  });
});

test('SIX SECONDS (Easy eight), then the floor heals and lifts him out, he gets his breath, and comes again; open and nobody in it, it shuts after two and a half', () => {
  for (const s of BOTH) onToy(s, () => {
    const q = play(); q.put(T.face - 80); Object.assign(q.s(), { x: T.face + 330, phase: 'walks', dir: -1, t: 1 }); q.knock(); q.till(() => q.s().phase === 'in');
    q.till(() => q.r.p.x > T.face + 300, { right: true }); const held = q.till(() => q.s().phase === 'rises', {}, 9); assert.ok(held > (s === 'easy' ? 5.5 : 3.5) && held < (s === 'easy' ? 8 : 6));
    q.till(() => q.s().phase === 'rests', {}, 2); assert.ok(q.s().sunk === 0 && q.f().phase === 'shut'); const rest = q.till(() => q.s().phase === 'hat' || q.s().phase === 'walks', {}, 3); assert.ok(Math.abs(rest - 1.5) < 0.15, `${rest}`);
    const e = play(); e.put(T.face - 80); Object.assign(e.s(), { x: T.x1 - 30 }); e.k.halls[0].who[0].phase = 'rests'; e.s().t = -99; e.knock(); e.till(() => e.f().phase === 'rest'); const open = e.till(() => e.f().phase === 'back'); assert.ok(Math.abs(open - 2.5) < 0.1);
  });
});

test('IN IT HIMSELF: the face opens under him, he is in to his waist, hops out, or it lifts him out; it never holds him', () => {
  onToy('normal', () => {
    for (const hop of [true, false]) {
      const q = play(); Object.assign(q.s(), { phase: 'rests', t: -99 }); q.put(T.face); q.knock(); q.till(() => q.f().up > 0); let air = 0; while (q.f().phase !== 'rest') { q.r.frame({}); if (!q.r.p.grounded) air++; } assert.equal(air, 0, `${air} frames in the air on the way down`); q.go(0.2); assert.ok(Math.abs(q.r.p.y - T.floor - 46) < 2 && q.r.p.grounded, `at ${q.r.p.y}`);
      if (hop) { q.r.frame({ press: true, jump: true, right: true }); q.go(0.8, { right: true, jump: true }); assert.ok(q.r.p.x > T.face + 60 && q.r.p.y <= T.floor + 1, `hop: ${Math.round(q.r.p.x)}, ${Math.round(q.r.p.y)}`); }
      else { q.till(() => q.f().phase === 'shut', {}, 6); assert.ok(q.r.p.grounded && Math.abs(q.r.p.y - T.floor) < 2); }
    }
  });
});

test("'WHEN HE STANDS' (the page's second way): he comes while Pokey stands, and stops to think while Pokey runs", () => {
  onToy('normal', () => {
    SENTRIES_COME.now = 'still';
    const q = play(); q.put(T.spawn + 150); q.till(() => q.s().phase === 'walks', {}, 4); const x = q.s().x; let i = 0;
    q.go(3, {}, () => 0); assert.ok(x - q.s().x > 250);
    const y = q.s().x; const run = () => { for (; i < 90; i++) q.r.frame(Math.floor(i / 12) % 2 ? { left: true } : { right: true }); }; run(); assert.ok(y - q.s().x < 110, `he went on ${Math.round(y - q.s().x)} px while he ran`);
    q.go(1.6); const z = q.s().x; q.go(1); assert.ok(z - q.s().x > 40, 'and comes again');
  });
});

test('a bad hall throws, in words', async () => {
  const { layDirect } = await import('./direct/lay.ts'), bad = (f: (L: ReturnType<typeof sentryToyLayout>) => void, say: RegExp) => { const L = sentryToyLayout('normal'); f(L); assert.throws(() => layDirect(threadFixtureLevel(SENTRY_TOY), L, 'normal'), say); };
  assert.doesNotThrow(() => layDirect(threadFixtureLevel(SENTRY_TOY), sentryToyLayout('normal'), 'normal'));
  bad((L) => { L.beats[0].sentries![0].faces[0].x += 30; }, /a floor is laid over the face/); bad((L) => { L.beats[0].sentries![0].sentries[0].x = T.spawn + 200; }, /200 px from where the elbows put him down/);
  bad((L) => { L.beats[0].sentries![0].sentries[0].on = 3; }, /on floor 3 of 1/); bad((L) => { L.beats[0].sentries![0].faces[0].x = T.x1 - 20; }, /is not in it/);
});
