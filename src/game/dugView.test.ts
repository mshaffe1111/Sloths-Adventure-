/** WHAT THE LEVEL CHECK SEES OF 7-6 (dugView.ts, faceView.ts; ENG-W7DIG): the whole level passes, and it goes red where he could really not get on */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { level76Layout, LEVEL_76 } from './direct/level76.ts';
import { digHallLayout } from './direct/digHarness.ts';
import { layDirect } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { validateStage } from './levelCheck.ts';
import { digsTo, dugThrough, dugView } from './dugView.ts';
import { rockAt, type Dug, type DugHall } from './dugHall.ts';
import type { FaceLaid } from './faceStone.ts';
import type { GeneratedStage } from './stageGenerator.ts';

const SETS = ['normal', 'easy'] as const;
const stage = (s: (typeof SETS)[number]) => layDirect({ ...threadFixtureLevel(LEVEL_76), objectiveType: 'sprint' }, level76Layout(s), s) as GeneratedStage & { dug: DugHall[]; faces: FaceLaid[] };
const errors = (st: GeneratedStage) => validateStage(st).errors;
const row = (y: number, but: number[] = []): Dug[] => Array.from({ length: 9 }, (_, x) => ({ x, y })).filter((q) => !but.includes(q.x));

test('7-6 whole, both settings: through its three halls as he digs them, out of the hole by the hand, up by the palm, every petal and what Dot lost within reach', () => {
  for (const s of SETS) assert.deepEqual(errors(stage(s)), [], s);
});

test('planted, each in its own words: hard rock across a hall shuts the way on; a hole in it opens it again; what lies in hard rock is a fault; and without the palm there is no way on', () => {
  for (const s of SETS) {
    for (const k of [0, 1, 2]) {
      const shut = stage(s), f = shut.dug[k].falls!; shut.dug[k] = { ...shut.dug[k], falls: { ...f, rock: [...(f.rock ?? []), ...row(1)] } };
      assert.ok(errors(shut).some((e) => /exit platform \d+ is not reachable/.test(e)), `${s}, hall ${k + 1} shut`);
      const open = stage(s); open.dug[k] = { ...open.dug[k], falls: { ...f, rock: [...(f.rock ?? []), ...row(1, [1, 6 /* (hall 3's first seed lies in this row) */])] } };
      assert.deepEqual(errors(open), [], `${s}, hall ${k + 1}: soft at his claw marks`);
    }
    // (hall 3's first seed, the rock closed round it; the find in hall 2 the same)
    for (const [k, at, what] of [[2, (h: DugHall) => h.falls!.seedsAt![0], 'flower'], [1, (h: DugHall) => h.falls!.prizeAt!, 'find']] as const) {
      const st = stage(s), h = st.dug[k], q = at(h), id = h.finds![what === 'find' ? h.finds!.length - 1 : h.falls!.finds ?? 0];
      st.dug[k] = { ...h, falls: { ...h.falls!, rock: [...(h.falls!.rock ?? []), q] } };
      assert.ok(errors(st).some((e) => e.includes(`${what} #${id}`)), `${s}: the ${what} in hard rock: ${errors(st).join('; ')}`);
    }
    // (the palm of the last floor. Not the friend's hand: the check reads no low roof, and takes the leap over its hole for good; directLevel76.test.ts plays that nobody makes it)
    { const st = stage(s); st.faces = st.faces.slice(0, -1); assert.ok(errors(st).some((e) => /exit platform/.test(e)), `${s}: no palm`); }
  }
});

test('he digs only as he can: down from the claw marks, square by square, never through hard rock; to the door and to everything that lies in the three carvings', () => {
  for (const kind of ['dig-short', 'dig-second', 'dig-deep']) {
    const h = digHallLayout('normal', kind, 1).beats[0].dug!, f = h.falls!, hard = new Set((f.rock ?? []).map((q) => `${q.x},${q.y}`)), lies = [...(f.seedsAt ?? []), ...(f.prizeAt ? [f.prizeAt] : [])], d = dugThrough(h, lies)!;
    assert.ok(d && d.got.every(Boolean) && d.got.length === (f.seeds ?? 0) + (f.prize ? 1 : 0), kind);
    assert.ok(!rockAt(d.hall, f.door.c, f.door.r));
    d.hall.rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '.' && !(y === f.door.r && x > f.door.c)) assert.ok(!hard.has(`${x},${y}`), `${kind}: ${x},${y} is hard`); }));
    for (const to of lies) { const way = digsTo(h, new Set(['0,0']), to)!; way.forEach((q, i) => { if (i) assert.equal(Math.abs(q.x - way[i - 1].x) + Math.abs(q.y - way[i - 1].y), 1); }); }
  }
  const h = digHallLayout('normal', 'dig-short', 1).beats[0].dug!;
  assert.equal(dugThrough({ ...h, falls: { ...h.falls!, rock: row(2) } }), null);
});

test('it never touches the stage it is given, and one without such a hall is handed back as it is', () => {
  const st = stage('normal'), was = JSON.stringify([st.platforms, st.collectibles, st.dug]);
  assert.notEqual(dugView(st), st); assert.equal(JSON.stringify([st.platforms, st.collectibles, st.dug]), was);
  const none = { ...st, dug: undefined }; assert.equal(dugView(none), none);
});
