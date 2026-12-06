/**
 * A row's World 3 start pictures (stageTable.ts `w3decor`, listed.ts withStartDecor; the lead's ruling 12-03, REL-0106): 3-1's grotto
 * mouth, as the hand-built 3-1 began, on the REAL built stage (stageGenerator.ts generateStage, as Play and lockall build it), both
 * settings: one grottoMouth row in proto.w3decor, behind him (not front), its centre the row's dx from his spawn and its bottom the row's
 * db below the top of the piece he spawns on; and it is a picture only: the roll finished as Play finishes it differs from the bare roll
 * only by proto.w3decor (seedList.ts stageParts, the parts the lock and the list compare). A row that declares no start pictures gets none (1-1).
 * PLANT (run before commit): take `w3decor` off 3-1's row in stageTable.ts -> tests 1 and 2 red ('no start pictures').
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from '../../worldsData.ts';
import { generateStage, setLayoutVariant } from '../../stageGenerator.ts';
import { STAGE_TABLE } from './stageTable.ts';
import { LISTED, playFinish } from '../listed.ts';
import { buildGen2Stage } from '../pipeline.ts';
import { stageParts } from '../seedList.ts';

const ID = '3-1';
const cfg = generateAllLevels().find((c) => c.id === ID && !c.secret)!;
type Built = ReturnType<typeof generateStage> & { proto?: { w3decor?: Array<{ n: string; x: number; b: number; w: number; front?: boolean }> } };
const build = (id: string, v: number, d: 'normal' | 'easy'): Built => {
  setLayoutVariant(v);
  try { return generateStage({ ...generateAllLevels().find((c) => c.id === id && !c.secret)!, unlocked: true }, d) as Built; } finally { setLayoutVariant(null); }
};

test("3-1's row declares the grotto mouth, and every built 3-1 (both settings) lays it at his start, behind him", () => {
  const decl = STAGE_TABLE[ID].w3decor ?? [];
  assert.equal(decl.filter((d) => d.n === 'grottoMouth').length, 1, `3-1's row declares ${decl.length} start pictures (no start pictures: want the grotto mouth)`);
  const row = decl.find((d) => d.n === 'grottoMouth')!;
  for (const d of ['normal', 'easy'] as const) for (const v of [1, 2]) {
    const st = build(ID, v, d);
    const got = (st.proto?.w3decor ?? []).filter((q) => q.n === 'grottoMouth');
    assert.equal(got.length, 1, `${d} layout ${v}: ${got.length} grotto mouths laid (no start pictures)`);
    const under = st.platforms.filter((p) => p.x <= st.spawnX && st.spawnX <= p.x + p.width && p.y >= st.spawnY - 4).sort((a, b) => a.y - b.y)[0];
    assert.ok(under, `${d} layout ${v}: no piece under his spawn`);
    assert.equal(got[0].x, st.spawnX + row.dx, `${d} layout ${v}: its centre`);
    assert.equal(got[0].b, under.y + row.db, `${d} layout ${v}: its bottom on the start piece`);
    assert.equal(got[0].w, row.w);
    assert.ok(!got[0].front, `${d} layout ${v}: drawn over him`);
    assert.ok(got[0].x - got[0].w / 2 >= 0 && got[0].x + got[0].w / 2 <= cfg.levelWidth, `${d} layout ${v}: the mouth runs off the stage (${got[0].x - got[0].w / 2}..${got[0].x + got[0].w / 2} of ${cfg.levelWidth})`);
  }
});

test("the start pictures are pictures only: 3-1's roll finished as Play finishes it differs from the bare roll only by proto.w3decor", () => {
  for (const d of ['normal', 'easy'] as const) {
    const raw = buildGen2Stage({ config: cfg, kit: LISTED[ID].kit(), seed: 4, difficulty: d });
    const bare = stageParts(JSON.parse(JSON.stringify(raw)));
    const done = stageParts(playFinish(LISTED[ID], JSON.parse(JSON.stringify(raw)), d));
    assert.ok(done['proto.w3decor']?.includes('grottoMouth'), `${d}: no start pictures`);
    const moved = [...new Set([...Object.keys(bare), ...Object.keys(done)])].filter((k) => k !== 'proto.w3decor' && bare[k] !== done[k]);
    assert.deepEqual(moved, [], `${d}: the finish moved more than the pictures`);
  }
});

test('a row that declares no start pictures gets none (1-1)', () => {
  assert.equal(STAGE_TABLE['1-1'].w3decor, undefined);
  const st = build('1-1', 1, 'normal');
  assert.equal((st.proto?.w3decor ?? []).length, 0);
});
