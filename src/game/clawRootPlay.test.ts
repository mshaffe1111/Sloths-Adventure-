/** THE CLAW on the real engine (clawRoot.ts, engine.ts clawMove) and its toy (direct/clawRootHarness.ts): each of the four moves, over clear and over gray, on both settings */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { RealPlay, withFixtureConfig, type Pad } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { setDifficulty } from './difficulty.ts';
import { CLAW_ROOT_TOY, CLAW_ROOT_WORDS, clawRow, clawRootToyLayout } from './direct/clawRootHarness.ts';
import { CLAW, clawSpan } from './clawRoot.ts';
import { HANG_DROP } from './rope.ts';

function onToy<T>(fn: () => T): T {
  DIRECT_LEVELS[CLAW_ROOT_TOY] = { id: CLAW_ROOT_TOY, layouts: [{ normal: clawRootToyLayout('normal'), easy: clawRootToyLayout('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(CLAW_ROOT_TOY), fn); } finally { delete DIRECT_LEVELS[CLAW_ROOT_TOY]; }
}
const each = (fn: (setting: 'normal' | 'easy', kind: 'clear' | 'gray', T: ReturnType<typeof clawRow>['clear'], r: RealPlay) => void) => onToy(() => {
  for (const setting of ['normal', 'easy'] as const) for (const kind of ['clear', 'gray'] as const) { setDifficulty(setting); fn(setting, kind, clawRow(setting)[kind], new RealPlay(CLAW_ROOT_TOY, 1)); }
});
/** holds `pad` until `done`, at most `max` frames; how many it took (-1: never). He may never jump in one frame */
const hold = (r: RealPlay, pad: Pad, done: () => boolean, max = 240): number => {
  for (let i = 0; i < max; i++) {
    if (done()) return i;
    const x = r.p.x, y = r.p.y; r.frame(pad);
    assert.ok(Math.hypot(r.p.x - x, r.p.y - y) < 40, `a jump of ${Math.round(Math.hypot(r.p.x - x, r.p.y - y))} px in a frame at x ${Math.round(x)}`);
  }
  return -1;
};
const flickUp = (r: RealPlay) => r.frame({ jump: true, press: true });
const hangs = (r: RealPlay): boolean => !!r.p.hanging && !r.p.grounded;

test('the toy is a stage that passes the level check, both settings', () => onToy(() => {
  for (const s of ['normal', 'easy'] as const) { setDifficulty(s); const v = validateStage(new RealPlay(CLAW_ROOT_TOY, 1).stage); assert.deepEqual(v.errors, []); }
}));
test('1. ROLL UNDER and UP: past a stump no jump clears, back on top at the same x; a quick duck stays a duck', () => each((s, k, T, r) => {
  r.stand(T.a.x0 + 120, T.a.y);
  for (let i = 0; i < Math.floor(CLAW.press * 30) - 1; i++) r.frame({ down: true });
  assert.ok(r.p.ducking && !r.p.hanging, 'a duck first');
  r.frame({}); assert.ok(!r.p.hanging);
  assert.ok(hold(r, { down: true }, () => hangs(r) && r.p.y === T.a.y + 38 + HANG_DROP, 40) > 0, `${s} ${k}: under`);
  assert.equal(Math.round(r.p.x), T.a.x0 + 120);
  assert.equal(hold(r, { down: true }, () => !hangs(r), 120), -1, 'the thumb that brought him never drops him');
  assert.ok(hold(r, { right: true }, () => r.p.x > T.treeA[1] + 40) > 0, 'past the stump');
  r.frame({}); const x = r.p.x; flickUp(r);
  assert.ok(hold(r, {}, () => r.p.grounded, 40) > 0, 'on top');
  assert.equal(r.p.x, x); assert.equal(Math.round(r.p.y), T.a.y);
}));
test('a flick up under a stump leaves him hanging: he never comes up inside it', () => each((_s, _k, T, r) => {
  r.stand(T.a.x0 + 120, T.a.y); hold(r, { down: true }, () => hangs(r), 40); hold(r, { right: true }, () => r.p.x > T.treeA[0] + 40);
  flickUp(r); for (let i = 0; i < 30; i++) r.frame({}); assert.ok(hangs(r));
}));
test('2. ROUND: under the stumps and up round the end, one thumb held, no stop in it', () => each((s, k, T, r) => {
  r.stand(T.b.x0 + 80, T.b.y);
  assert.ok(hold(r, { down: true }, () => hangs(r), 40) > 0);
  let still = 0, worst = 0, was = { x: 0, y: 0 };
  assert.ok(hold(r, { right: true }, () => { const v = Math.hypot(r.p.x - was.x, r.p.y - was.y); still = v < 0.5 ? still + 1 : 0; worst = Math.max(worst, still); was = { x: r.p.x, y: r.p.y }; return r.p.grounded && r.p.x >= T.b.x1 - 1; }, 400) > 0, `${s} ${k}: up on the end`);
  assert.ok(worst <= 12, `stood still ${worst} frames`);
  assert.ok(r.p.x < T.bankC[1]);
}));
/** off the cliff toward C with the leaf held open; ends as he holds on, or falls past */
const glideToC = (r: RealPlay, T: ReturnType<typeof clawRow>['clear'], steer: Pad): boolean => {
  r.stand(T.cliff - 90, T.c.y + 80); hold(r, { right: true }, () => r.p.x > T.cliff - 14, 60);
  r.frame({ right: true, jump: true, press: true });
  return hold(r, { right: true, jump: true }, () => hangs(r) || r.p.x > T.c.x0 - 60 || r.p.y > T.c.y + 200, 200) >= 0 && (hangs(r) || (hold(r, steer, () => hangs(r) || r.p.y > T.c.y + 200, 200) >= 0 && hangs(r)));
};
test('3. THE CATCH: out of a glide he takes the root by its end, his leaf shut; steering back or down held he goes by', () => each((s, k, T, r) => {
  assert.ok(glideToC(r, T, { right: true, jump: true }), `${s} ${k}: caught`);
  assert.equal((r.e as unknown as { glide: { on: boolean } }).glide.on, false, 'the leaf is shut');
  assert.ok(hold(r, { right: true }, () => r.p.x > T.c.x0 + 60, 60) > 0);
  for (const no of [{ down: true }, { left: true, jump: true }] as Pad[]) assert.equal(glideToC(new RealPlay(CLAW_ROOT_TOY, 1), T, no), false, `${s} ${k}: never against his wish`);
}));
test('4. UNDER TO UNDER: a fresh slide down lets go, the thumb lifted: the same root never takes him back, the one below does', () => each((s, k, T, r) => {
  glideToC(r, T, { right: true, jump: true }); hold(r, { right: true }, () => r.p.x >= clawSpan({ ...T.c, id: 0, thick: 38 })[1] - 1, 200); r.frame({});
  let back = false; r.frame({ down: true });
  assert.ok(!hangs(r), 'let go');
  assert.ok(hold(r, { right: true }, () => { if (hangs(r) && r.p.y < T.d.y + 100) back = true; return hangs(r); }, 60) >= 0, `${s} ${k}: the next one`);
  assert.equal(back, false); assert.equal(Math.round(r.p.y), T.d.y + 38 + HANG_DROP);
  hold(r, { right: true }, () => r.p.x > T.treeD[1] + 40, 200); r.frame({}); flickUp(r);
  assert.ok(hold(r, {}, () => r.p.grounded, 40) > 0, 'up on D');
}));
test('let go of on purpose in mid-root, thumb lifted at once: he falls, the same root does not take him back', () => each((_s, _k, T, r) => {
  r.stand(T.a.x0 + 80, T.a.y); hold(r, { down: true }, () => hangs(r) && r.p.y === T.a.y + 38 + HANG_DROP, 40); r.frame({}); r.frame({ down: true });
  assert.ok(!hangs(r)); for (let i = 0; i < 40; i++) { r.frame({}); assert.ok(!hangs(r), `frame ${i}`); }
}));
test('the level check stands on the Claw: over gray, with either catch taken away, the toy cannot be finished (over clear a miss is a swim)', () => onToy(() => {
  setDifficulty('normal'); const st = new RealPlay(CLAW_ROOT_TOY, 1).stage, roots = st.clawRoots!;
  assert.equal(roots.length, 8);
  assert.deepEqual(validateStage(st).errors, [], 'whole, it can');
  for (const catches of roots.filter((r) => r.catch && r.x0 > clawRow('normal').clear.end)) {
    const without = { ...st, clawRoots: roots.map((r) => (r === catches ? { ...r, catch: undefined } : r)) };
    assert.ok(validateStage(without).errors.some((e) => /not reachable/.test(e)), `the catch at x ${catches.x0} taken away`);
  }
}));
test('a liana in reach on the same step wins over a marked root (ENG-W6LEAF)', () => onToy(() => {
  setDifficulty('normal'); const r = new RealPlay(CLAW_ROOT_TOY, 1), T = clawRow('normal').clear, e = r.e as unknown as { vines: unknown[]; claw: unknown };
  const x = T.c.x0 - 20, y = T.c.y + 38 + 70;
  const drop = () => { Object.assign(r.p, { x, y: y - 60, vx: 0, vy: 100, grounded: false }); hold(r, { jump: true }, () => r.p.isVineSwinging || hangs(r) || r.p.y > y + 200, 60); };
  drop(); assert.ok(hangs(r) && e.claw, 'the root alone takes him');
  const q = new RealPlay(CLAW_ROOT_TOY, 1); (q.e as unknown as { vines: unknown[] }).vines.push({ id: 900, x, topY: y - 260, bottomY: y + 40, vineType: 'swing_liana', swingAmp: 0, swingPhase: 0, swingAngle: 0, swingSpeed: 0, length: 300, width: 8 });
  Object.assign(q.p, { x, y: y - 60, vx: 0, vy: 100, grounded: false }); hold(q, { jump: true }, () => q.p.isVineSwinging || hangs(q) || q.p.y > y + 200, 60);
  assert.ok(q.p.isVineSwinging && !q.p.hanging, 'the vine');
}));
test('a flag, a fern, a cloth or the door on a marked root is refused by name, and so is a floor too close under one', () => {
  const T = clawRow('normal').clear, at = { x: T.a.x0 + 60, floor: T.a.y };
  const lay = (more: Partial<DirectLayout['beats'][number]>, exit?: DirectLayout['exit']) => () => { const L = clawRootToyLayout('normal'); return layDirect(threadFixtureLevel(CLAW_ROOT_TOY), { ...L, ...(exit ? { exit } : {}), beats: [...L.beats, { name: 'one more', x0: T.a.x0, x1: T.a.x1, ...more }] }, 'normal'); };
  lay({})();
  assert.throws(lay({ flags: [at] }), /a flag at x .* stands on it/);
  assert.throws(lay({ ferns: [at] }), /a fern at x .* stands on it/);
  assert.throws(lay({ cloths: [{ x0: at.x, x1: at.x + 40, floor: at.floor }] as never }), /a cloth at x .* stands on it/);
  assert.throws(lay({}, at), /the door at x .* stands on it/);
  assert.throws(lay({ floors: [{ x0: at.x, x1: at.x + 80, y: T.a.y + 38 + 60, thin: 20 }] }), /no room to hang/);
  assert.throws(lay({ clawRoots: [{ x0: 200, x1: 400, y: 500, roll: true, from: 'left', stumps: [{ x0: 380, x1: 440, up: 100 }] }] }), /its stump at x 380 to 440/);
  // (nothing floats: ruling of 10:24 AM, 12-23)
  const root = (o: object) => lay({ clawRoots: [{ x0: 200, x1: 400, y: 500, roll: true, ...o }] });
  root({ from: 'left' })(); root({ trunk: { x0: 250, x1: 330 } })();
  assert.throws(root({}), /held up by nothing/);
  assert.throws(lay({ clawRoots: [{ x0: 200, x1: 400, y: 100, roll: true, from: 'both' }] }), /arches down at its ends onto nothing/);
  assert.throws(root({ from: 'left', round: 'left' }), /cannot both arch down and be round/);
});
test('is he hanging still: seconds of it, 0 while he creeps, unset on top, going round, and let go', () => each((_s, _k, T, r) => {
  r.stand(T.a.x0 + 80, T.a.y); r.frame({}); assert.equal(r.p.clawStill, undefined);
  hold(r, { down: true }, () => r.p.clawTurn !== undefined, 20); assert.equal(r.p.clawStill, undefined);
  hold(r, {}, () => r.p.clawStill !== undefined, 40); for (let i = 0; i < 30; i++) r.frame({});
  assert.ok(Math.abs(r.p.clawStill! - 1) < 0.1, `${r.p.clawStill}`);
  r.frame({ right: true }); r.frame({ right: true }); assert.equal(r.p.clawStill, 0);
  r.frame({}); r.frame({ down: true }); assert.equal(r.p.clawStill, undefined);
}));
test('nobody gets inside a tree that stands on a root: at it from either side, on top and in the air, the kinder landings of Easy too', () => each((s, k, T, r) => {
  const walls = [T.treeA, T.treeB, [T.trunkC.x0, T.trunkC.x1] as const, T.treeD], ys = [T.a.y, T.b.y, T.c.y, T.d.y];
  walls.forEach(([x0, x1], i) => {
    for (const [from, dir] of [[x0 - 40, 1], [x1 + 40, -1]] as const) for (const up of [-60, -10, 0, 14, 40]) for (const vx of [0, 280]) {
      Object.assign(r.p, { x: from, y: ys[i] + up, vx: dir * vx, vy: 100, grounded: false, hanging: false, swim: undefined });
      for (let f = 0; f < 20; f++) { r.frame(dir > 0 ? { right: true } : { left: true }); assert.ok(r.p.y > ys[i] + 38 || r.p.x <= x0 - 15 || r.p.x >= x1 + 15, `${s} ${k}: inside tree ${i} at x ${Math.round(r.p.x)}, from ${from}, ${up} px up, ${vx} px/s`); }
    }
  });
}));
test("Dot's line about a move goes the moment he has done it, hanging or not, and is never said once he has", () => onToy(() => {
  setDifficulty('normal'); const T = clawRow('normal').clear, r = new RealPlay(CLAW_ROOT_TOY, 1), said: Array<[string, boolean]> = [];
  const cb = (r.e as unknown as { callbacks: { onGuide?: (t: string, s: number, gone?: boolean, ...o: unknown[]) => void } }).callbacks, was = cb.onGuide;
  cb.onGuide = (t, s, gone, ...o) => { said.push([t, !!gone]); was?.(t, s, gone, ...o); };
  const gone = (t: string) => said.some(([q, g]) => q === t && g), up = (t: string) => said.some(([q, g]) => q === t && !g);
  // the catch: said on the cliff, gone while he still hangs
  r.stand(T.step + 40, T.c.y + 80); hold(r, { right: true }, () => up(CLAW_ROOT_WORDS.catch), 90);
  assert.ok(up(CLAW_ROOT_WORDS.catch) && !gone(CLAW_ROOT_WORDS.catch), 'said, and up');
  assert.ok(glideToC(r, T, { right: true, jump: true })); assert.ok(gone(CLAW_ROOT_WORDS.catch) && hangs(r), 'gone as he hangs');
  // rolled under before its line was ever said: it never is
  const q = new RealPlay(CLAW_ROOT_TOY, 1), heard: string[] = [], c2 = (q.e as unknown as { callbacks: { onGuide?: (t: string, ...o: unknown[]) => void } }).callbacks; c2.onGuide = (t) => { heard.push(t); };
  Object.assign(q.p, { x: 200 }); const hint = (q.e as unknown as { proto: { hints: Array<{ text: string; done?: boolean }> } }).proto.hints.find((h) => h.text === CLAW_ROOT_WORDS.under)!;
  assert.ok(!hint.done); q.stand(T.b.x0 + 80, T.b.y); hold(q, { down: true }, () => q.p.clawStill !== undefined, 60); assert.ok(hint.done);
}));
