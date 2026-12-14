// E3: every stage the engine builds from its spec stands up on every layout and both settings: no piece that never floats with open
// air under its drawn body, no tree piece without a trunk, no water piece off drawn water (support.ts, on terrain's own footing)
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import { generateAllLevels } from '../worldsData.ts';
import { generateStage, setLayoutVariant } from '../stageGenerator.ts';
import { easyStage } from '../easyMode.ts';
import { withGoals } from '../goals.ts';
import { SPECS } from './stages.ts';
import { supportBreaches } from './support.ts';
import { footingsFor } from '../terrain.ts';
import { mayFloatIn } from './catalog.ts';

test('every engine-built stage stands up: 16 layouts, Normal and Easy', () => {
  const levels = generateAllLevels();
  for (const { id } of SPECS) {
    const c = levels.find((l) => l.id === id)!;
    for (const setting of ['normal', 'easy'] as const) for (let v = 1; v <= 16; v++) {
      setLayoutVariant(v);
      const st: any = setting === 'easy' ? easyStage(withGoals(generateStage({ ...c, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...c, unlocked: true }, 'normal'));
      setLayoutVariant(null);
      const b = supportBreaches(st, c.worldIndex);
      assert.equal(b.length, 0, `${id} ${setting} layout ${v}: ${b.slice(0, 3).map((x) => `${x.kind} x ${Math.round(x.x)} (${x.drawn}, air ${x.air}): ${x.why}`).join('; ')}`);
    }
  }
});

// (PLANTED, ENG-CI 12-12. This read a stone gen2 1-1's rolls drew as a floating island's earth, its earth sunk into the bank it sat on;
// since 9d9ebc947 (11-12, INT-E: hop rocks are walls, gen2/pipeline.ts) no World 1 roll draws a stone that way, so the search of seeds
// 1-24 found none and the test read nothing. The rule is live elsewhere (3-9 layout 2's moss stone 100 on bank 102, and 16 more seated
// cases in a scan of every stage's layouts 1-2, ENG-CI logs/seated-scan.txt), but a stage in flight is no fixture. The drawn body comes
// from the stage-wide look plan, which a small stage does not pick, so the stone's footing is planted as terrain draws an island's earth
// (terrain.ts footingOf 'island-earth': 24-40 px under its foot), and the check's own rule is what is judged.)
test('a stone step seated on a deep bank stands; the same stone moved over air still FAILS (planted)', () => {
  const bank = { id: 2, x: 1000, y: 710, width: 220, height: 400, type: 'solid', style: 'moss_stone' } as const;
  const stone = { id: 3, x: 1000, y: 670, width: 60, height: 44, type: 'solid', style: 'moss_stone', soil: true } as const;
  const stage = (ps: any[]) => ({ platforms: [{ id: 1, x: 0, y: 1110, width: 3000, height: 200, type: 'solid', style: 'moss_stone' }, ...ps] as any[], proto: {}, config: { levelHeight: 1400 } });
  const planted = (st: ReturnType<typeof stage>) => {
    const feet = footingsFor(st as never, 1);
    const s = st.platforms.find((q) => q.id === stone.id)!;
    feet.set(stone.id, { drawn: 'island-earth', bodyBottom: s.y + s.height + 30 });
    return feet;
  };
  const seated = stage([bank, stone]);
  assert.equal(mayFloatIn(stone as never, 1), 'no', 'the fixture is a stone that may not float');
  assert.deepEqual(supportBreaches(seated, 1, [], planted(seated)).filter((b) => b.id === stone.id), [], 'the seated stone stands');
  // (the same stone lifted 60 px off its bank, its drawn earth with it, open air under it: a breach)
  const lifted = stage([bank, { ...stone, y: stone.y - 60 }]);
  assert.deepEqual(supportBreaches(lifted, 1, [], planted(lifted)).filter((b) => b.id === stone.id).map((b) => b.id), [stone.id], 'lifted, it floats');
  // (and its earth sunk only 4 px short of the bank's foot is still held: the rule is the bank's body reaching the drawn bottom)
  const shallow = stage([{ ...bank, height: 30 }, stone]);
  assert.deepEqual(supportBreaches(shallow, 1, [], planted(shallow)).filter((b) => b.id === stone.id).map((b) => b.id), [stone.id], 'a bank too shallow for its earth does not hold it');
});
