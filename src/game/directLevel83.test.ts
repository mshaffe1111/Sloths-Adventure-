/** 8-3 in its place (direct/level83.ts): that it is the painted level and nothing else, what ends it, what its third star asks, that every fall ends on his last bough, and that the level check counts only what the monkeys can throw. How it plays: troop.test.ts, troopLevel.test.ts (ENG-W5E) */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { goalInfo } from '../components/hud/goalInfo.ts';
import { setDifficulty } from './difficulty.ts';
import { LEVEL_83, troopPainted } from './direct/level83.ts';
import { validateStage } from './levelCheck.ts';
import { levelConfig, RealPlay } from './realPlay.ts';
import { calculateLevelStars } from './rules.ts';
import { stageBackdropStem } from './stageBackdrops.ts';
import { generateStage } from './stageGenerator.ts';
import type { StagePiece } from './stagePiece.types.ts';
import { BABIES } from './babies.ts';
import { troopLevelLayout } from './direct/troopHarness.ts';
import { busiestScreen, PER_SCREEN } from './petals.ts';
import { onAThrow } from './troopView.ts';
import { playCatch } from '../../tools/difficulty/catchHand.ts';
import type { BabiesPiece } from './pieces/babiesPiece.ts';

const ID = '8-3';
for (const s of ['normal', 'easy'] as const) test(`${s}: the level is the painted one, whole, with no gray left and nobody of the old swings in it`, () => {
  const st = generateStage(levelConfig(ID), s); assert.equal(st.gray, undefined); assert.ok(st.troop?.level && st.babies?.level); assert.equal(st.enemies.length, 0); assert.equal(st.vines.length, 0);
  assert.deepEqual([...new Set(st.collectibles.map((q) => q.type))].sort(), ['exit_totem', 'find', 'flower']);
  assert.deepEqual(JSON.parse(JSON.stringify(LEVEL_83.layouts[0][s])), JSON.parse(JSON.stringify({ ...troopPainted(s), lean: true }))); // (`lean`: all of World 8, world8.ts)
});
test('the door is open and nothing is counted; no clock; its card says what he is here for, and the night is its sky', () => {
  const c = levelConfig(ID); assert.equal(c.timeLimit, 0); assert.equal(goalInfo(c).line, 'This stage: let the monkeys throw\u00a0you'); assert.equal(stageBackdropStem(ID), 'w8night');
});
test('the third star: he let no little one fall. One fallen, and it is two', () => {
  setDifficulty('normal'); const c = levelConfig(ID);
  const plays = (falls: boolean) => {
    const r = new RealPlay(ID, 1), b = (r.e as unknown as { pieces: StagePiece[] }).pieces.find((q) => q.kind === 'babies') as BabiesPiece; assert.equal(b.star, false);
    Object.assign(r.p, { x: b.row.x, y: b.row.floor - 1, vx: 0, vy: 0, grounded: true }); let let_ = !falls, asked = -1, held = false;
    for (let f = 0; f < 9000 && b.part !== 'carries' && b.part !== 'home'; f++) {
      if (!b.asks) asked = -1; else if (asked < 0) asked = f;
      const last = b.caught === b.row.count - 1, wrong = !let_ && b.part === 'throws' && (b as unknown as { fly: unknown; got: number }).fly === null && (b as unknown as { got: number }).got > 0.4 && !b.asks, press = wrong || (last ? f % 20 === 0 : asked >= 0 && f - asked === 6); if (wrong) let_ = b.log.some((q) => q.what === 'dropped' || q.what === 'bonk');
      held = b.open >= 2 && !last; r.frame({ press, right: held && !wrong });
    }
    assert.equal(b.part, 'carries', `he is through: ${b.part}, ${b.caught} of ${b.row.count}`); return { star: b.star, fell: b.log.filter((q) => q.what === 'dropped' || q.what === 'bonk').length };
  };
  const good = plays(false), bad = plays(true); assert.deepEqual(good, { star: true, fell: 0 }); assert.ok(bad.fell >= 1 && !bad.star, JSON.stringify(bad));
  assert.equal(calculateLevelStars(900, c.timeLimit, 1, good.star ? 1 : 0, 0), 3); assert.equal(calculateLevelStars(900, c.timeLimit, 1, bad.star ? 1 : 0, 0), 2); assert.ok(BABIES.does > 0);
});
test('no fall leaves the world: dropped into every gap between the boughs, at any speed, he is set down on the last one he stood on, for one heart and never a second at the same (Easy: for none)', () => {
  for (const s of ['normal', 'easy'] as const) {
    setDifficulty(s); const st = generateStage(levelConfig(ID), s), r = new RealPlay(ID, 1), rests = st.troop!.rests!; let drops = 0; const floors = st.platforms.filter((q) => q.type === 'solid'); assert.equal(st.waterY, undefined);
    for (let i = 0; i < 20; i++) r.frame({});
    rests.forEach((h, i) => {
      const to = rests[i + 1]?.x0 ?? st.config.levelWidth, gaps = Array.from({ length: 9 }, (_, k) => h.x1 + 30 + ((to - h.x1 - 60) * k) / 8).filter((x) => !floors.some((f) => x > f.x - 30 && x < f.x + f.width + 30 && f.y > h.y)); let paid = 0;
      for (const x of gaps) for (const vy of [0, 900]) {
        Object.assign(r.p, { x: h.at, y: h.y - 1, vx: 0, vy: 0, hanging: false, climbing: false, hp: 5 }); for (let k = 0; k < 6; k++) r.frame({}); assert.ok(r.p.grounded, `he stands on bough ${i + 1}`); drops++;
        r.safe = false; r.p.invincibleTimer = 0; const hp = r.p.hp; Object.assign(r.p, { x, y: h.y + 40, vx: 0, vy, grounded: false }); let f = 0; for (; f < 150 && !(f > 5 && r.p.grounded); f++) r.frame({});
        const at = `${s}: from bough ${i + 1}, at ${Math.round(x)}, ${vy} px/s`; assert.ok(r.p.grounded, `${at}: he is still falling at ${Math.round(r.p.y)}`); assert.ok(Math.abs(r.p.y - h.y) < 8 || floors.some((q) => Math.abs(q.y - r.p.y) < 8), at); paid += hp - r.p.hp;
      }
      assert.equal(paid, s === 'easy' ? 0 : i ? 1 : paid, `${s}: bough ${i + 1} took ${paid} hearts`);
    });
    assert.ok(drops > 100, `${s}: only ${drops} drops`);
  }
});
test('the level check counts a climb only as far as they can throw him: one of them moved out of reach, and the door is not to be come to', () => {
  const st = generateStage(levelConfig(ID), 'normal'); assert.deepEqual(validateStage(st).errors, []);
  for (const i of [3, 8, 18, 24, 42]) { const m = st.troop!.monkeys.map((q, k) => (k === i ? { ...q, y: q.y - 420 } : q)); assert.ok(validateStage({ ...st, troop: { ...st.troop!, monkeys: m } }).errors.some((e) => /exit platform/.test(e)), `monkey ${i + 1} out of reach`); }
});
test('its petals: every one laid is there; in the air each hangs on the way of a throw a friend catches (one moved off it, and the level check calls it out of reach); six at most on a screen', () => {
  for (const s of ['normal', 'easy'] as const) {
    const st = generateStage(levelConfig(ID), s), b = LEVEL_83.layouts[0][s].beats[0], all = st.collectibles.filter((c) => c.type === 'flower'), air = all.filter((c) => c.thrown); assert.equal(air.length, b.troop!.petals!.length); assert.equal(all.length - air.length, b.petals!.length);
    assert.deepEqual(air.filter((c) => !onAThrow(st.troop!, c)).map((c) => `${c.x}, ${c.y}`), []); assert.ok(busiestScreen(all).n <= PER_SCREEN); assert.deepEqual(validateStage(st).errors, []);
    const c = air[10], off = { ...c, y: c.y - 420 }; assert.equal(onAThrow(st.troop!, off), false); assert.ok(validateStage({ ...st, collectibles: st.collectibles.map((q) => (q === c ? off : q)) }).errors.some((e) => e.includes(`#${c.id}`)), 'one that hangs on no throw is red');
  }
});
test('no throw knows of a petal (Matt, 12-25: the wide ones must not fling him): the same hand on the level with them and without is, at every frame, in the same place; and it takes nearly all of them', () => {
  const bare = (s: 'normal' | 'easy') => { const l = troopLevelLayout(s); return { ...l, beats: l.beats.map((b) => ({ ...b, petals: undefined, troop: { ...b.troop!, petals: undefined } })) }; };
  for (const s of ['normal', 'easy'] as const) for (const [w, seed] of [['quick', 1], ['typical', 2]] as const) {
    const a = playCatch(s, w, seed), b = playCatch(s, w, seed, bare); assert.ok(a.out && b.out, `${a.at}; ${b.at}`); assert.deepEqual(b.took, []); assert.deepEqual(a.log, b.log); assert.deepEqual(a.way, b.way);
    const all = troopLevelLayout(s).beats[0], n = all.troop!.petals!.length + all.petals!.length; assert.ok(a.took.length >= n - 4, `${s} ${w}: ${a.took.length} of ${n}`);
  }
});
