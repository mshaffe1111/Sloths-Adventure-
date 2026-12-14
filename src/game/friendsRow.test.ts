// THE FRIENDS' CHIMNEY AND THE OUTFLOW PARADE ON THEIR TOY ROW (ENG-39C; direct/friendsHarness.ts 3-77; friends.ts, parade.ts,
// pieces/friendsPiece.ts, pieces/paradePiece.ts), as laid and on the REAL engine (RealPlay): the toy lays CLEAN on both settings and the
// chimney cannot be climbed without its friends; the softlock guard refuses a piece on a want the way does not require; the friends come
// bottom to top on the bat's want, each piece real the step it lands (a step whole, a root in the ENGINE's own ropes with its own id, the
// light up and its ledge whole), kept through a respawn, gone again on a fresh start; the parade runs against him, looks back once, never
// touches him, and runs again after a respawn behind its trigger.
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type Setting } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { FRIENDS_ROW, FRIENDS_TOY, friendsChimney, friendsToyLayout } from './direct/friendsHarness.ts';
import { validateStage } from './levelCheck.ts';
import { FRIENDS, friendsFaults, friendsStep, newFriendsRun, type FriendsLaid } from './friends.ts';
import { PARADE, newParadeRun, paradeStep, type ParadeRow } from './parade.ts';
import type { WantPlay } from './wantPlay.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Platform, Rope } from './types.ts';
import type { StagePiece } from './stagePiece.types.ts';
import type { FriendsPiece } from './pieces/friendsPiece.ts';
import type { ParadePiece } from './pieces/paradePiece.ts';

const T = FRIENDS_ROW;
const cfg = () => threadFixtureLevel(FRIENDS_TOY);
const lay = (s: Setting, L = friendsToyLayout(s)): GeneratedStage => withFixtureConfig(cfg(), () => layDirect(cfg(), L, s));

for (const s of ['normal', 'easy'] as const) {
  test(`3-77 ${s}: lays CLEAN (validateStage []); its step and lit ledge laid broken, its root not hung; alone, the chimney is not climbed`, () => {
    const st = lay(s);
    assert.deepEqual(validateStage(st).errors, [], s);
    const f = st.friends![0];
    assert.equal(f.pieces.length, 3);
    for (const p of f.pieces) if (p.plat !== undefined) assert.equal(st.platforms.find((q) => q.id === p.plat)!.broken, true, `${p.kind} not there at the start`);
    assert.ok(!(st.ropes ?? []).some((r) => r.x0 === T.root.x0), 'the root is not hung at the start');
    // (alone: the same stage with no friend coming, its pieces as laid: the door cannot be reached)
    const alone = validateStage({ ...st, friends: undefined }).errors;
    assert.ok(alone.some((e) => /exit platform \d+ is not reachable/.test(e)), `without its friends the chimney is a wall: ${alone.join('; ')}`);
    // (and with any ONE piece missing it is a wall too: every piece is needed)
    for (let k = 0; k < f.pieces.length; k++) {
      const one = { ...st, friends: [{ ...f, pieces: f.pieces.filter((_, i) => i !== k) }], platforms: st.platforms };
      const errs = validateStage(one).errors;
      assert.ok(errs.some((e) => /not reachable/.test(e)), `piece ${k + 1} (${f.pieces[k].kind}) is needed: ${errs.join('; ')}`);
    }
  });
}

test('THE SOFTLOCK GUARD: a piece on a want the stage does not lay, on a want with no wall on the way, or with its wall past the foot, is refused', () => {
  const bad = (on: string, mut?: (L: ReturnType<typeof friendsToyLayout>) => void) => {
    const L = friendsToyLayout('normal', { ...friendsChimney('normal'), pieces: friendsChimney('normal').pieces.map((p, i) => (i === 1 ? { ...p, on } : p)) });
    mut?.(L);
    return () => lay('normal', L);
  };
  assert.throws(bad('want:nobody'), /piece 2 \(root\) is on want 'nobody', which the stage does not lay/);
  // (the bat's wall taken away: nothing stops him reaching the foot with the bat uncalmed: its want is skippable)
  assert.throws(bad('want:bat', (L) => { for (const b of L.beats) for (const w of b.wants ?? []) delete w.opens; }), /which the way does not require before the chimney \(its opens wall is not laid\)/);
  // (its wall past the foot: he meets the chimney first)
  const st = lay('normal');
  const row = friendsChimney('normal');
  const world = { platforms: st.platforms, zones: st.zones ?? [], spawnX: T.spawn, width: T.width };
  const others = [{ id: 'mum', opens: { x: T.mumWall } }, { id: 'sal', opens: { x: T.salWall } }];
  assert.match(friendsFaults(row, { ...world, wants: [{ id: 'bat', opens: { x: T.foot + 400 } }, ...others] }).join(), new RegExp(`at x ${T.foot + 400} is not between the start \\(x ${T.spawn}\\) and the foot \\(x ${T.foot}\\)`));
  assert.deepEqual(friendsFaults(row, { ...world, wants: [{ id: 'bat', opens: { x: T.wall } }, ...others] }), []);
  assert.throws(bad('lever'), /a chimney piece is on a want/);
  // (and the toy as written passes it)
  assert.doesNotThrow(() => lay('normal'));
});

test('friendsStep: the first lands FRIENDS.come s after he reaches the foot, each next FRIENDS.gap s after the one under it; none before its want', () => {
  const f: FriendsLaid = { foot: 100, dir: 1, pieces: [0, 1, 2].map((i) => ({ kind: 'steps', on: 'want:a', x: 200 + i, floor: 0, from: -1 }) as FriendsLaid['pieces'][number]) };
  const run = newFriendsRun(f), landed: number[] = [], at: Array<[number, number]> = [];
  let on = false;
  for (let t = 0; t < 8; t += 1 / 30) {
    if (t > 2) on = true;
    friendsStep(f, run, t, t < 1 ? 50 : 120, () => on, landed);
    for (const i of landed) at.push([i, +t.toFixed(2)]);
  }
  // (he reached the foot at 1 s, but the want was off until 2 s: the first begins then)
  assert.deepEqual(at.map(([i]) => i), [0, 1, 2]);
  assert.ok(Math.abs(at[0][1] - (2 + FRIENDS.come)) < 0.05, `first at ${at[0][1]}`);
  assert.ok(Math.abs(at[1][1] - at[0][1] - FRIENDS.gap) < 0.05 && Math.abs(at[2][1] - at[1][1] - FRIENDS.gap) < 0.05, JSON.stringify(at));
  assert.ok(FRIENDS.come <= 2, 'never more than 2 s at the first step');
});

/** the toy on the real engine, its wants calmed (their own tests are ENG-39A's and ENG-39B's) and him set down before the foot */
function play(s: Setting) {
  setDifficulty(s);
  DIRECT_LEVELS[FRIENDS_TOY] = { id: FRIENDS_TOY, layouts: [{ normal: friendsToyLayout('normal'), easy: friendsToyLayout('easy') }] };
  const r = withFixtureConfig(cfg(), () => new RealPlay(FRIENDS_TOY, 1));
  const e = r.e as unknown as { wants: WantPlay; pieces: StagePiece[]; ropes: Rope[]; platforms: Platform[]; player: { x: number; y: number; vx: number; vy: number; hp: number; hanging?: boolean; grounded: boolean }; currentStage: GeneratedStage; respawnAtCheckpoint(w: string): void; checkpoint: { x: number; y: number }; stop(): void };
  const n = (k: number, pad = {}) => { for (let i = 0; i < k; i++) r.frame(pad); };
  const calm = () => { for (const w of e.wants.runs) { w.s.phase = 'calm'; w.calmAt = 0; if (w.wall) w.wall.broken = true; } };
  const put = (x: number, y: number) => { e.player.x = x; e.player.y = y; e.player.vx = 0; e.player.vy = 0; };
  const friends = () => e.pieces.find((q) => q.kind === 'friends') as unknown as FriendsPiece;
  const parade = () => e.pieces.find((q) => q.kind === 'parade') as unknown as ParadePiece;
  return { r, e, n, calm, put, friends, parade, done() { e.stop(); delete DIRECT_LEVELS[FRIENDS_TOY]; setDifficulty('normal'); } };
}

for (const s of ['normal', 'easy'] as const) {
  test(`3-77 ${s} on the engine: the friends come at the foot, bottom to top; the root is in the ENGINE's ropes with its own id (even on a stage laid with none); kept through a respawn; a fresh start has none`, () => {
    const { e, n, calm, put, friends, done } = play(s);
    try {
      const c = friends().chimneys[0];
      const [step, root, light] = c.f.pieces;
      // (plant (a): a stage laid with no ropes: the engine's list is its OWN (engine.ts `?? []`), never the stage's)
      e.ropes = [];
      calm();
      put(T.foot - 200, T.floor);
      n(30);
      assert.equal(c.run.started, false, 'nothing comes before the foot');
      put(T.foot + 20, T.floor);
      n(Math.ceil(FRIENDS.come * 30) + 2);
      assert.equal(e.platforms.find((q) => q.id === step.plat)!.broken, false, 'the step is there once the pangolins land');
      assert.ok(!e.ropes.some((q) => q.look === 'root'), 'the root not yet');
      n(Math.ceil(FRIENDS.gap * 30) + 2);
      const hung = e.ropes.find((q) => q.look === 'root' && q.x0 === (root as { x0: number }).x0);
      assert.ok(hung, "the root is in the engine's own ropes once the bats land");
      assert.equal(e.ropes.filter((q) => q.id === hung!.id).length, 1, 'its id is its own');
      const ledge = e.platforms.find((q) => q.id === light.plat)!;
      assert.equal(ledge.broken, true, 'the lit ledge not yet');
      n(Math.ceil(FRIENDS.gap * 30) + 2);
      assert.equal(ledge.broken, false, "the ledge is whole once the salamander's light is up");
      n(30);
      const lit = (e.currentStage.zones ?? []).flatMap((z) => z.lights ?? []).find((l) => l.x === (light as { x: number }).x && l.y === (light as { floor: number }).floor - FRIENDS.crackUp);
      assert.ok(lit && lit.r === (light as { r: number }).r, `its light is up (r ${lit?.r})`);
      // (a lost heart: every piece still in place, the root kept, nothing twice)
      e.respawnAtCheckpoint('pit');
      n(5);
      assert.equal(e.platforms.find((q) => q.id === step.plat)!.broken, false, 'step kept');
      assert.equal(e.ropes.filter((q) => q.look === 'root' && q.x0 === hung!.x0).length, 1, 'root kept, once');
      assert.equal(ledge.broken, false, 'ledge kept');
    } finally {
      done();
    }
  });
}

test('3-77 on the engine: a fresh start lays the chimney empty again (its step broken, its root down)', () => {
  const a = play('normal');
  const c = a.friends().chimneys[0];
  try {
    a.calm();
    a.put(T.foot + 20, T.floor);
    a.n(150);
    assert.ok(a.e.ropes.some((q) => q.look === 'root' && q.x0 === T.root.x0));
  } finally {
    a.done();
  }
  const b = play('normal');
  try {
    const c2 = b.friends().chimneys[0];
    assert.equal(b.e.platforms.find((q) => q.id === c2.f.pieces[0].plat)!.broken, true);
    assert.ok(!b.e.ropes.some((q) => q.look === 'root' && q.x0 === T.root.x0));
    assert.notEqual(c, c2);
  } finally {
    b.done();
  }
});

test('paradeStep: its runners start once he is past the trigger, run against him, each look back once as they pass him, and finish at x1', () => {
  const row: ParadeRow = { id: 1, x0: 1000, x1: 0, floor: 0, trigger: 200, speed: 200, gap: 0.5, look: true, runners: [{ look: 'cub' }, { look: 'mum' }] };
  const run = newParadeRun(row);
  paradeStep(row, run, 1 / 30, 0, 100, true);
  assert.equal(run.started, false, 'not before the trigger');
  let looks = 0, faced = 0;
  for (let t = 0; t < 12; t += 1 / 30) {
    const was = run.runners.map((q) => q.phase);
    paradeStep(row, run, 1 / 30, t, 300, true);
    run.runners.forEach((q, i) => { if (q.phase === 'look' && was[i] !== 'look') looks++; if (q.phase === 'look' && q.facing === 1) faced++; });
  }
  assert.equal(looks, 2, 'each looks back once');
  assert.ok(faced > 0, 'turned to face him (back along its run) while it looked');
  assert.ok(run.runners.every((q) => q.phase === 'done' && q.x === 0), 'all ran out to x1');
  assert.ok(PARADE.secs >= 0.5);
});

for (const s of ['normal', 'easy'] as const) {
  test(`3-77 ${s} on the engine: the parade never touches him (no hurt, no push, nothing laid), and runs again after a respawn behind its trigger`, () => {
    const { e, n, put, parade, done } = play(s);
    try {
      // (nothing laid for it: the stage's platforms and animals as without the rows)
      const st = lay(s), L = friendsToyLayout(s);
      for (const b of L.beats) delete b.parades;
      const bare = lay(s, L);
      assert.equal(st.platforms.length, bare.platforms.length, 'a parade lays no platform');
      assert.equal(st.enemies.length, bare.enemies.length, 'a parade lays no animal');
      assert.equal(typeof (parade() as unknown as { hurts?: unknown }).hurts, 'undefined', 'a parade has no hurt');
      const hp = e.player.hp;
      put(T.crowd.trigger + 40, T.floor);
      const p0 = parade();
      let most = 0;
      for (let i = 0; i < 300; i++) {
        const x = e.player.x;
        n(1);
        most = Math.max(most, Math.abs(e.player.x - x));
        assert.ok(most < 1, `he is never pushed by a runner (moved ${most.toFixed(2)})`);
      }
      assert.equal(e.player.hp, hp, 'never a heart');
      assert.ok(p0.runs[0].started && p0.runs[0].runners.some((q) => q.phase !== 'wait'));
      // (a respawn back at the start, behind the trigger: the crowd is put back, and comes again when he passes it)
      e.checkpoint = { x: T.spawn, y: T.floor };
      e.respawnAtCheckpoint('pit');
      n(3);
      assert.equal(p0.runs[0].started, false, 'put back behind its trigger');
      put(T.crowd.trigger + 40, T.floor);
      n(3);
      assert.equal(p0.runs[0].started, true, 'and runs again');
    } finally {
      done();
    }
  });
}
