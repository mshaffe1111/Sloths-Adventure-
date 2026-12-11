/**
 * DOT'S HELP WHEN HE IS LOST (ENG-37B P6; lostWatch.ts, pieces/lostPiece.ts) on the pure watch and the REAL engine on the door toy
 * (direct/doorHarness.ts, 3-85), both settings: a. lost = time with no NEW GROUND (a grid cell first stood in): rung 1 names the next
 * place, rung 2 flies a little way toward it (never past it), each once a place; new ground restarts the clock; Easy sooner than Normal;
 * a place reached moves "next" on; b. a WANDERER on the toy (pacing ground already seen) hears rung 1, then rung 2, with the place's own
 * words and a point toward it, through Dot's one queue (the engine's guide, struggle help in its own key); a quick walker never hears it;
 * c. one voice: the lines are struggle help that Tips and Help say and Quiet does not; the back-and-forth stuck watch keeps quiet where the
 * lost watch runs; the 1-1 help ladder never runs on such a stage; d. only the lost help points when its perch has no room (and is held):
 * every other pointing line keeps the old way.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LOST, LostWatch, type LostPlace } from './lostWatch.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { Setting } from './direct/lay.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { DOOR, DOOR_TOY, DOOR_TOY_SAYS, doorToyLayout } from './direct/doorHarness.ts';
import { engineGuideLine } from './dotLines.ts';
import { helpAllows } from './dotGuideHelp.ts';
import { emptyGuideView } from './dotGuideView.ts';
import { lostPointHolds, noRoomPoints } from './dotGuidePerch.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const DT = 1 / 30;
const PLACES: LostPlace[] = [{ x: 2000, y: 700, say: 'first', fly: 'first, flying' }, { x: 3000, y: 700, say: 'second' }];

/** pace between two x on one floor for `s` seconds (feet 770, grounded), collecting every rung */
function pace(w: LostWatch, s: number, a = 300, b = 700, t0 = 0) {
  const out: Array<{ t: number; r: NonNullable<ReturnType<LostWatch['step']>> }> = [];
  for (let i = 0; i < s / DT; i++) {
    const ph = ((i * DT * 150) % (2 * (b - a)));
    const x = a + (ph < b - a ? ph : 2 * (b - a) - ph);
    const r = w.step(DT, x, 770, true);
    if (r) out.push({ t: t0 + i * DT, r });
  }
  return out;
}

test('a. the pure watch: rung 1 then rung 2 on ground already seen, each once a place; new ground restarts the clock; Easy sooner', () => {
  for (const easy of [false, true]) {
    const C = easy ? LOST.easy : LOST.normal;
    const w = new LostWatch(PLACES, easy);
    const got = pace(w, C.rung1 + C.rung2 + 40);
    assert.equal(got.length, 2, `${easy ? 'Easy' : 'Normal'}: two rungs, then quiet (${got.map((g) => g.r.key).join(', ')})`);
    const [r1, r2] = got;
    assert.equal(r1.r.rung, 1); assert.equal(r1.r.text, 'first'); assert.equal(r1.r.key, 'struggle:lost:0:1'); assert.equal(r1.r.at, undefined, 'rung 1 only names it');
    // (the pacing's ground is all seen within its first trip across: 400 px at 150 px/s)
    assert.ok(r1.t > C.rung1 && r1.t < C.rung1 + 3.5, `rung 1 after ${C.rung1} s with no new ground (at ${r1.t.toFixed(1)} s)`);
    assert.ok(Math.abs(r2.t - r1.t - C.rung2) < 0.1, `rung 2 ${C.rung2} s after rung 1 (${(r2.t - r1.t).toFixed(2)})`);
    assert.equal(r2.r.rung, 2); assert.equal(r2.r.text, 'first, flying', 'rung 2 says its own words'); assert.equal(r2.r.key, 'struggle:lost:0:2');
    assert.ok(r2.r.at, 'rung 2: a point to fly to');
  }
  assert.ok(LOST.easy.rung1 < LOST.normal.rung1 && LOST.easy.rung2 < LOST.normal.rung2, 'Easy steps in sooner than Normal');
  // (the point: a little way toward the place, never past it; the place itself when it is nearer than that)
  const w = new LostWatch([{ x: 1500, y: 720, say: 'there' }], false);
  const got = pace(w, 60, 300, 500);
  const at = got.find((g) => g.r.rung === 2)!.r.at!;
  assert.ok(at.x > 300 && at.x < 1500, `toward the place (x ${at.x})`);
  const near = new LostWatch([{ x: 900, y: 720, say: 'near', r: 50 }], false);
  const n = pace(near, 60, 600, 800).find((g) => g.r.rung === 2)!.r.at!;
  assert.ok(Math.hypot(n.x - 900, n.y - 720) <= LOST.fly + 1 && n.x <= 900, `never past the place (${n.x}, ${n.y})`);
  // (new ground restarts the clock: walking on, a cell at a time, never lost)
  const on = new LostWatch(PLACES, false);
  for (let i = 0; i < 60 / DT; i++) assert.equal(on.step(DT, 100 + i * DT * 30, 770, true), null, 'walking on (slowly, 30 px/s) is never lost');
  // (lost again after new ground: the NEXT rung, after its own wait, not rung 1 again)
  const again = new LostWatch(PLACES, false);
  const first = pace(again, LOST.normal.rung1 + 4);
  assert.equal(first.length, 1);
  again.step(DT, 5000, 770, true);
  const second = pace(again, LOST.normal.rung2 + 1, 4900, 5100, 0);
  assert.equal(second.length, 1, 'one rung in the new spell');
  assert.equal(second[0].r.rung, 2, 'it is rung 2');
  // (in the air a cell is not stood in; reaching a place moves "next" on, and every place before it)
  const air = new LostWatch(PLACES, false);
  for (let i = 0; i < 30; i++) air.step(DT, 100 + i * 50, 600, false);
  assert.equal(air.lostFor > 0.9, true, 'in the air, no new ground');
  const reach = new LostWatch(PLACES, false);
  reach.step(DT, 3000, 770, true);
  assert.equal(reach.next, -1, 'at the second place: both reached');
});

function withToy<T>(setting: Setting, fn: (sim: RealPlay) => T): T {
  const id = DOOR_TOY;
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: doorToyLayout('normal'), easy: doorToyLayout('easy') }] };
  setDifficulty(setting);
  try {
    return withFixtureConfig(threadFixtureLevel(id), () => fn(new RealPlay(id, 1)));
  } finally {
    delete DIRECT_LEVELS[id];
    setDifficulty('normal');
  }
}
const lostSaid = (sim: RealPlay) => sim.said.filter((l) => l.o?.lost);

test('b. on the toy: a wanderer hears rung 1 then rung 2 (the place\'s words, a point toward it); a quick walker never does', () => {
  for (const setting of SETTINGS) {
    const C = setting === 'easy' ? LOST.easy : LOST.normal;
    withToy(setting, (sim) => {
      // (the wanderer: back and forth over the hall's first stretch, ground he has seen, a long while)
      let dir = 1;
      for (let i = 0; i < 30 * (C.rung1 + C.rung2 + 15); i++) {
        if (sim.p.x > 800) dir = -1;
        if (sim.p.x < 300) dir = 1;
        sim.frame(dir > 0 ? { right: true } : { left: true });
      }
      const said = lostSaid(sim);
      assert.equal(said.length, 2, `${setting}: rung 1 and rung 2 (${said.map((l) => l.text).join(' | ')})`);
      assert.equal(said[0].text, DOOR_TOY_SAYS.arch, 'rung 1 names the next place, in its words');
      assert.equal(said[0].o!.lost!.key, 'struggle:lost:0:1');
      assert.ok(said[0].t > C.rung1 && said[0].t < C.rung1 + 6, `${setting}: rung 1 at ${said[0].t.toFixed(1)} s`);
      assert.equal(said[1].text, DOOR_TOY_SAYS.archFly);
      const at = said[1].o!.lost!.at!;
      assert.ok(at && at.x > said[1].x && at.x <= DOOR.mouth, `${setting}: she flies toward the arch (to x ${at.x}, he at ${Math.round(said[1].x)})`);
      assert.ok(Math.abs(said[1].t - said[0].t - C.rung2) < 0.2, `${setting}: rung 2 ${C.rung2} s later`);
      // (the line the guide makes of it: struggle help with its point, Dot's)
      const l = engineGuideLine(said[1].text, DOOR_TOY, { dot: true, lost: said[1].o!.lost });
      assert.equal(l?.kind, 'struggle'); assert.equal(l?.source, 'struggle'); assert.deepEqual(l?.at, at); assert.equal(l?.who, 'Dot');
    });
    withToy(setting, (sim) => {
      // (the quick player: straight on to the exit)
      for (let i = 0; i < 30 * 40 && sim.p.x < DOOR.exit - 20; i++) sim.frame({ right: true });
      assert.equal(lostSaid(sim).length, 0, `${setting}: a quick walker never hears it`);
    });
  }
});

test('c. one voice: Tips and Help say it, Quiet does not; the stuck watch keeps quiet where it runs; a stage with no places has none', () => {
  const l1 = engineGuideLine('words', DOOR_TOY, { dot: true, lost: { key: 'struggle:lost:0:1' } })!;
  const l2 = engineGuideLine('words', DOOR_TOY, { dot: true, lost: { key: 'struggle:lost:0:2', at: { x: 1, y: 2 } } })!;
  for (const l of [l1, l2]) {
    assert.equal(helpAllows(l, 'teach', new Set()), true, 'Help says it');
    assert.equal(helpAllows(l, 'reminders', new Set()), true, 'Tips (Normal\'s default) says it');
    assert.equal(helpAllows(l, 'quiet', new Set()), false, 'Quiet does not');
  }
  assert.equal(engineGuideLine('words', DOOR_TOY, { dot: false, lost: { key: 'k' } }), null, 'Dot away: her words are not put in Pokey\'s mouth');
  // (the guide's view says the lost watch runs: DotGuide.tsx keeps StruggleWatch.step off then)
  withToy('normal', (sim) => {
    const v = (sim.e as unknown as { guideView(o: unknown): { lostWatch?: boolean } }).guideView(emptyGuideView());
    assert.equal(v.lostWatch, true, 'the toy names its places: the stuck watch keeps quiet');
    assert.ok((sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.some((p) => p.kind === 'lost'));
  });
  withToy('normal', (sim) => {
    const L = doorToyLayout('normal');
    delete L.places;
    DIRECT_LEVELS[DOOR_TOY] = { id: DOOR_TOY, layouts: [{ normal: L, easy: L }] };
    const bare = new RealPlay(DOOR_TOY, 1);
    assert.equal((bare.e as unknown as { pieces: Array<{ kind: string }> }).pieces.some((p) => p.kind === 'lost'), false, 'no places: no lost watch');
    assert.equal((bare.e as unknown as { guideView(o: unknown): { lostWatch?: boolean } }).guideView(emptyGuideView()).lostWatch, false);
    void sim;
  });
});

test('d. only Dot\'s LOST help points when its perch has no room, and is held there; every other pointing line hovers beside him as before', () => {
  const lost1 = engineGuideLine('w', DOOR_TOY, { dot: true, lost: { key: 'struggle:lost:0:1' } })!;
  const lost2 = engineGuideLine('w', DOOR_TOY, { dot: true, lost: { key: 'struggle:lost:3:2', at: { x: 1, y: 2 } } })!;
  for (const l of [lost1, lost2]) {
    assert.equal(noRoomPoints(l), true, `${l.key}: no room by its perch, she hovers by the place`);
    assert.equal(lostPointHolds(l), true, `${l.key}: held there, not pulled back beside him`);
  }
  // (the live stages' pointing lines, unchanged today: the stuck watch's, a death's, a puzzle's nudge and move)
  const others = [
    { key: 'struggle:stuck:12', kind: 'struggle', source: 'struggle' },
    { key: 'struggle:death:4', kind: 'struggle', source: 'struggle' },
    { key: 'engine:room.log:nudge', kind: 'struggle', step: 'nudge', source: 'struggle' },
    { key: 'engine:room.log:move', kind: 'struggle', step: 'move', source: 'struggle' },
  ];
  for (const l of others) {
    assert.equal(noRoomPoints(l), false, `${l.key}: no room by its perch, she hovers beside him as before`);
    assert.equal(lostPointHolds(l), false, `${l.key}: the follow pull as before`);
  }
});
