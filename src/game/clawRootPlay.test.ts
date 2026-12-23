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
import { CLAW_CLIMB_TOY, CLAW_LIANA_TOYS, clawLianaLayout, clawLianaRow, CLAW_ROOT_TOY, CLAW_ROOT_WORDS, clawClimbLayout, clawClimbRow, clawRow, clawRootToyLayout } from './direct/clawRootHarness.ts';
import { CLAW, clawSpan } from './clawRoot.ts';
import { HANG_DROP } from './rope.ts';
import { clawLinks, lianaRoots } from './clawReach.ts';
import { TIMED, vineAngle, vineOmega } from './physics.ts';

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
test('from below: hopped up to from lower footing it is `claw-below` as well as a catch; fallen or glided on to it is a catch alone (6-2)', () => each((s, k, T, r) => {
  const did = (q: RealPlay): string[] => { const e = q.e as unknown as { waterDid(w: string): void }, was = e.waterDid.bind(q.e), out: string[] = []; e.waterDid = (w) => { out.push(w); was(w); }; return out; };
  const saw = (b: string[]) => b.filter((w) => w === 'claw-catch' || w === 'claw-below');
  // (run off a ledge higher than its underside, falling on to its end: from some way off he takes it)
  const above = [90, 120, 150, 180, 210].map((off) => {
    const c = off === 90 ? r : new RealPlay(CLAW_ROOT_TOY, 1), b = did(c);
    c.platforms.push({ ...c.platforms[0], id: 9998, x: T.c.x0 - off - 160, y: T.c.y, width: 160, height: 24 });
    c.stand(T.c.x0 - off - 90, T.c.y);
    hold(c, { right: true }, () => hangs(c) || c.p.y > T.c.y + 240, 90);
    return hangs(c) ? saw(b) : null;
  }).filter((q) => q !== null);
  assert.ok(above.length > 0, `${s} ${k}: caught in a fall`);
  for (const q of above) assert.deepEqual(q, ['claw-catch']);
  // (a floor under the same root, a hop beneath it)
  const q = new RealPlay(CLAW_ROOT_TOY, 1), b = did(q), root = (q.e as unknown as { clawRoots: Array<{ x0: number; y: number; thick: number }> }).clawRoots.find((c) => c.x0 === T.c.x0)!, y = root.y + root.thick + 170;
  q.platforms.push({ ...q.platforms[0], id: 9999, x: T.c.x0 + 90, y, width: 140, height: 24 });
  q.stand(T.c.x0 + 160, y);
  hold(q, {}, () => q.p.grounded, 20);
  flickUp(q);
  assert.ok(hold(q, { jump: true }, () => hangs(q), 60) > 0, 'he takes hold');
  assert.deepEqual(saw(b), ['claw-catch', 'claw-below']);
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

// A ROOT IN MID-CLIMB: grown out of a stilt (or a big root's side) beside it, high among storeys (toy 6-66)
const onClimb = (fn: (setting: 'normal' | 'easy', T: ReturnType<typeof clawClimbRow>, r: RealPlay) => void) => {
  DIRECT_LEVELS[CLAW_CLIMB_TOY] = { id: CLAW_CLIMB_TOY, layouts: [{ normal: clawClimbLayout('normal'), easy: clawClimbLayout('easy') }] };
  try { withFixtureConfig(threadFixtureLevel(CLAW_CLIMB_TOY), () => { for (const s of ['normal', 'easy'] as const) { setDifficulty(s); fn(s, clawClimbRow(s), new RealPlay(CLAW_CLIMB_TOY, 1)); } }); } finally { delete DIRECT_LEVELS[CLAW_CLIMB_TOY]; }
};
test('in mid-climb: glide, catch, creep, round the end, glide on, twice, over nothing; and the level check passes it, but not with a catch taken away', () => onClimb((s, T, r) => {
  assert.deepEqual(validateStage(r.stage).errors, []);
  for (const q of r.stage.clawRoots!) assert.ok(validateStage({ ...r.stage, clawRoots: r.stage.clawRoots!.map((c) => (c === q ? { ...c, catch: undefined } : c)) }).errors.some((e) => /not reachable/.test(e)), `the catch at x ${q.x0} taken away`);
  r.stand(T.lip - 90, T.y);
  for (const [lip, to] of [[T.lip, T.a], [T.a.x1, T.b]] as const) {
    hold(r, { right: true }, () => r.p.x > lip - 14, 60); r.frame({ right: true, jump: true, press: true });
    assert.ok(hold(r, { right: true, jump: true }, () => hangs(r) || r.p.y > to.y + 300, 200) > 0 && hangs(r), `${s}: holds on at x ${to.x0}`);
    assert.ok(hold(r, { right: true }, () => r.p.grounded, 400) > 0, 'round its end, one thumb held'); assert.equal(Math.round(r.p.y), to.y); r.frame({});
  }
}));
test('in mid-climb: nothing solid above it or below it, whatever storeys are there; its stilt is solid nowhere', () => onClimb((_s, T, r) => {
  const bare = clawClimbLayout('normal'), boxes = (st: typeof r.stage) => st.platforms.filter((q) => q.art !== 'claw').map((q) => [q.x, q.y, q.width, q.height].join());
  setDifficulty('normal'); bare.beats = bare.beats.map((b) => ({ ...b, clawRoots: undefined, stiltRoots: undefined }));
  const without = layDirect(threadFixtureLevel(CLAW_CLIMB_TOY), bare, 'normal'), withRoots = layDirect(threadFixtureLevel(CLAW_CLIMB_TOY), clawClimbLayout('normal'), 'normal');
  assert.deepEqual(boxes(withRoots), boxes(without));
  assert.deepEqual(withRoots.platforms.filter((q) => q.art === 'claw').map((q) => q.y), withRoots.clawRoots!.map((q) => q.y), 'each root adds its own top and no more');
  // (he walks the storey over the first root from end to end, straight past the stilt's head)
  r.stand(T.over.x0 + 30, T.over.y); assert.ok(hold(r, { right: true }, () => r.p.x > T.over.x1 - 30, 300) > 0); assert.equal(Math.round(r.p.y), T.over.y);
}));
test('in mid-climb: a root that grows out of nothing is refused by name; out of a stilt, or the side of a big root or a cliff, it is laid', () => {
  const T = clawClimbRow('normal'), L = clawClimbLayout('normal');
  const lay = (root: object, stilts: Array<{ x: number; top?: number; w?: number }> = []) => () => layDirect(threadFixtureLevel(CLAW_CLIMB_TOY), { ...L, beats: [...L.beats, { name: 'one more', x0: 0, x1: T.width, clawRoots: [{ x0: 1100, x1: 1300, y: 60, roll: true, catch: true, ...root }], stiltRoots: stilts }] }, 'normal');
  const at = (x: number) => [{ x }];
  assert.equal(lay({ grows: 'left' }, at(1080))().clawRoots!.at(-1)!.grown![0].on, 'stilt');
  lay({ grows: 'both' }, [...at(1080), ...at(1320)])();
  assert.throws(lay({ grows: 'left' }), /its left end \(x 1100\) grows out of nothing/);
  assert.throws(lay({ grows: 'both' }, at(1080)), /its right end \(x 1300\) grows out of nothing/);
  assert.throws(lay({ grows: 'left' }, at(1000)), /grows out of nothing/, 'a stilt too far off');
  assert.throws(lay({ grows: 'left' }, [{ x: 1080, top: -300 }]), /its top, y -300, is bare in the open/);
  assert.throws(lay({ grows: 'left', round: 'left' }, at(1080)), /cannot both grow out of something and be round/);
  assert.throws(lay({ grows: 'left', from: 'left' }, at(1080)), /cannot both grow out of something and arch down/);
  assert.throws(lay({ grows: 'left' }, [{ x: 1080, w: 20 }]), /20 px thick/);
  // (the near cliff's side, under its lip)
  assert.equal(lay({ x0: T.lip + 4, x1: T.lip + 220, y: T.y + 120, grows: 'left' })().clawRoots!.at(-1)!.grown![0].on, 'wall');
});

// THE LEVEL CHECK'S SECOND JUMP TO AN UNDERSIDE (clawReach.ts), held against the engine: a root over a ledge, `up` px from the ledge to the root's top, one end `gap` px past its lip
const secondJump = (up: number, gap: number, twice: boolean): { check: boolean; frames: number } => {
  let frames = 0, check = false;
  onClimb((s, T, q) => {
    if (s !== 'normal') return;
    const x0 = T.lip + gap, root = { ...q.stage.clawRoots![0], id: 900, x0, x1: x0 + 300, y: T.y - up, catch: true as const, roll: undefined, round: undefined, tops: [] };
    const near = q.stage.platforms.filter((p) => p.x + p.width <= T.lip + 1), lip = near.find((p) => p.y === T.y)!;
    check = clawLinks([root], near, false, twice).some(([a, b]) => a === `p${lip.id}` && b === 'c900');
    // (the engine: off the lip at a run, and again so many frames on, the thumb up one frame before; no leaf: let go once he falls)
    for (let k = 3; k < 24; k++) {
      const r = new RealPlay(CLAW_CLIMB_TOY, 1); (r.e as unknown as { clawRoots: unknown[] }).clawRoots = [root];
      r.stand(T.lip - 90, T.y); hold(r, { right: true }, () => r.p.x > T.lip - 14, 60);
      r.frame({ right: true, jump: true, press: true });
      for (let i = 1; i < 80 && !hangs(r) && r.p.y < T.y + 200; i++) r.frame({ right: true, jump: i !== k - 1 && (i < k ? r.p.vy < 0 : i === k || r.p.vy < 0), press: twice && i === k });
      if (hangs(r)) frames++;
    }
  });
  return { check, frames };
};
test('the level check flies a second jump to an underside where the engine makes it, and not where it does not', () => {
  let made = 0, not = 0;
  for (const up of [150, 200, 240, 270, 300, 330]) for (const gap of [120, 220, 320, 420, 520]) {
    const two = secondJump(up, gap, true), one = secondJump(up, gap, false);
    if (two.check) assert.ok(two.frames >= 3, `${up} up, ${gap} on: credited, but the engine makes it at ${two.frames} moments`);
    if (two.frames >= 8) assert.ok(two.check, `${up} up, ${gap} on: the engine makes it at ${two.frames} moments, not credited`);
    if (two.check && !one.check) { made++; assert.equal(one.frames, 0, `${up} up, ${gap} on: one jump was enough, and the check said not`); }
    if (!two.check) not++;
  }
  assert.ok(made >= 3 && not >= 3, `the row proves nothing: ${made} only by a second jump, ${not} out of reach`);
});
test('a tall stump is a tree: solid as high as it is drawn, to the first storey over it or out of the picture; a short one stays as laid', () => {
  const T = clawClimbRow('normal'), L = clawClimbLayout('normal'), row = { x0: 1100, x1: 1500, y: 60, roll: true as const, grows: 'left' as const, stumps: [{ x0: 1200, x1: 1260, up: 300 }, { x0: 1350, x1: 1400, up: 90 }] };
  const lay = (floors: Array<{ x0: number; x1: number; y: number; thin: number }>) => layDirect(threadFixtureLevel(CLAW_CLIMB_TOY), { ...L, beats: [...L.beats, { name: 'one more', x0: 0, x1: T.width, clawRoots: [row], stiltRoots: [{ x: 1080 }], floors }] }, 'normal');
  const wood = (st: ReturnType<typeof lay>, x: number) => { const p = st.platforms.find((q) => q.art === 'claw' && q.x === x && q.y < 60)!; return [p.y, p.y + p.height]; };
  for (const [floors, top] of [[[], -600], [[{ x0: 1150, x1: 1450, y: -420, thin: 34 }], -386], [[{ x0: 1150, x1: 1450, y: -420, thin: 34 }, { x0: 1190, x1: 1300, y: -204, thin: 34 }], -170], [[{ x0: 1300, x1: 1500, y: -420, thin: 34 }], -600]] as const) {
    const st = lay([...floors]);
    assert.deepEqual(wood(st, 1200), [top, 98]); assert.deepEqual(wood(st, 1350), [-30, 98]);
    assert.equal(st.clawRoots!.at(-1)!.stumps![0].up, 60 - top, 'the picture is told');
  }
  assert.equal(row.stumps[0].up, 300, 'the row he wrote is left alone');
});
test('over a tide a stilt, a trunk\'s legs and an arching end go down to the water at its LOWEST, never to where its highest mark is', () => {
  const T = clawClimbRow('normal'), L = clawClimbLayout('normal'), low = 1500, high = 900;
  const tide = { id: 'gray', x0: T.lip, x1: T.far, bed: T.water + 260, from: low, gray: true as const, follows: { gap: 300, top: high }, moves: [] };
  const st = layDirect(threadFixtureLevel(CLAW_CLIMB_TOY), { ...L, beats: L.beats.map((b) => (b.water ? { ...b, water: undefined, tides: [tide], floors: [{ ...T.over, thin: 34 }, { x0: T.lip, x1: T.far, y: T.water + 260 }], clawRoots: [...b.clawRoots!, { x0: 1560, x1: 1700, y: 1240, roll: true as const, from: 'left' as const, trunk: { x0: 1600, x1: 1680 } }] } : b)) }, 'normal');
  const at = st.tides![0].water;
  assert.equal(st.openWater![at].y, high, 'the stage lays it at its highest');
  for (const s of st.stiltRoots!) assert.deepEqual([s.water!.y, s.water!.tide], [low, at]);
  const r = st.clawRoots!.at(-1)!;
  assert.deepEqual(r.feet!.map((q) => q.y), [low]); assert.ok(r.stilts!.every((q) => q.water!.y === low && q.water!.tide === at));
});
test('off a swinging liana to a root 500 px on, the leaf held, to the right and to the left: the engine does it, the level check credits it, and without the root or its catch the way is shut', () => {
  CLAW_LIANA_TOYS.forEach((id, i) => {
    const dir = i ? -1 : 1 as const, cfg = threadFixtureLevel(id);
    DIRECT_LEVELS[id] = { id, layouts: [{ normal: clawLianaLayout('normal', dir), easy: clawLianaLayout('easy', dir) }] };
    try {
      withFixtureConfig(cfg, () => {
        for (const s of ['normal', 'easy'] as const) {
          setDifficulty(s);
          const q = new RealPlay(id, 1), v = q.vines[0], st = q.stage, root = st.clawRoots![0], T = clawLianaRow(dir);
          assert.deepEqual(validateStage(st).errors, []);
          for (const without of [layDirect(cfg, clawLianaLayout(s, dir, true), s), { ...st, clawRoots: [{ ...root, catch: undefined }] }]) assert.ok(validateStage(without).errors.some((e) => /not reachable/.test(e)), `${id} ${s}`);
          let made = 0;
          for (let k = 0; k < Math.round(TIMED.period * 30); k++) {
            const r = new RealPlay(id, 1), t = k / 30, on: Pad = dir > 0 ? { right: true } : { left: true }; r.vineClock = t;
            r.swing(v, { angle: vineAngle(v, t), omega: vineOmega(v, t), len: (v.bottomY - v.topY) * 0.95, t }); r.frame({ ...on, jump: true, press: true });
            for (let n = 0; n < 150 && !hangs(r) && !r.p.grounded && r.p.y < T.water; n++) r.frame({ ...on, jump: true });
            if (hangs(r)) made++;
          }
          const lines = lianaRoots(v, dir, st.clawRoots!, st.platforms, true).get(`c${root.id}`) ?? 0;
          assert.ok(lines >= 6 && lines <= made, `${id} ${s}: the check says ${lines} frames of a swing, the engine ${made}`);
        }
      });
    } finally { delete DIRECT_LEVELS[id]; }
  });
});
test('a tall stump under another marked root stops as it was laid, broken off: the way he hangs over it stays open', () => {
  const T = clawClimbRow('normal'), L = clawClimbLayout('normal');
  const lay = (up: number) => layDirect(threadFixtureLevel(CLAW_CLIMB_TOY), { ...L, beats: [...L.beats, { name: 'two more', x0: 0, x1: T.width, stiltRoots: [{ x: 1080 }], clawRoots: [
    { x0: 1100, x1: 1500, y: 60, roll: true, grows: 'left', stumps: [{ x0: 1200, x1: 1300, up }] }, { x0: 1100, x1: 1500, y: -290, roll: true, catch: true, grows: 'left' }] }] }, 'normal');
  const st = lay(210), q = st.clawRoots!.at(-2)!.stumps![0], wood = st.platforms.find((p) => p.art === 'claw' && p.x === 1200 && p.y < 60)!;
  assert.deepEqual([q.up, q.broken, wood.y, wood.y + wood.height], [210, true, -150, 98]);
  assert.throws(() => lay(280), /no room to hang/, 'laid too high it is still refused');
});
