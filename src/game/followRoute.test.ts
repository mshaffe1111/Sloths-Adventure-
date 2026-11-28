// R-165.587 (ENG-OUTBACK-b): THE FOLLOWABILITY CHECK. On every listed stage that lays a follow line (proto.follow), both settings, the
// listed layouts: from every cage the little ones' line can reach the families' jetty with every drop within the stage's own follow step
// (followRoute.ts; follow.ts record:130-137 holds the line at any deeper drop). RED on 2-8's far turn as laid on be2ebe7d2 / e10e208f5
// (the 225 px drop off the out leg, ENG-OUTBACK REPORT 3a); GREEN on 2-3. The plant (last test): the same check with the step widened past
// every drop passes every stage, so the RED is the drop and nothing else. Every listed stage: `npx tsx --test src/game/followRoute.test.ts` (~40 s);
// one stage in seconds: `FOLLOW_STAGES=2-8 npx tsx --test src/game/followRoute.test.ts`; more layouts: FOLLOW_LAYOUTS=n.
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { generateAllLevels } from './worldsData.ts';
import { generateStage, setLayoutVariant } from './stageGenerator.ts';
import { loadSeedList } from './gen2/seedList.ts';
import { LISTED } from './gen2/listed.ts';
import { setDifficulty } from './difficulty.ts';
import { followRoute } from './followRoute.ts';

const levels = generateAllLevels();
const SETTINGS = ['normal', 'easy'] as const;
/** the layouts each listed stage is built on (layout n plays the list's seed n % its length; FOLLOW_LAYOUTS=n widens it) */
const LAYOUTS = Array.from({ length: Number(process.env.FOLLOW_LAYOUTS ?? 3) }, (_, i) => i + 1);
/** FOLLOW_STAGES=a,b: only those listed stages (a builder's few-second run on its own stage); unset: every listed stage */
const ONLY = process.env.FOLLOW_STAGES ? new Set(process.env.FOLLOW_STAGES.split(',')) : null;

type Built = { id: string; setting: 'normal' | 'easy'; layout: number; st: any; dir: 1 | -1 };
let cache: Built[] | null = null;
/** every listed stage that lays a follow line, by its built rolls */
async function followStages(): Promise<Built[]> {
  if (cache) return cache;
  const out: Built[] = [];
  for (const id of Object.keys(LISTED)) {
    if (ONLY && !ONLY.has(id)) continue;
    const cfg = levels.find((l) => l.id === id && !(l as { secret?: boolean }).secret);
    if (!cfg) continue;
    await loadSeedList(id);
    for (const setting of SETTINGS) for (const layout of LAYOUTS) {
      setDifficulty(setting);
      setLayoutVariant(layout);
      const st: any = generateStage(cfg, setting);
      setLayoutVariant(null);
      // (the engine's own reading of the way home: engine.ts mode = MODES[config.travel], followPlay dir)
      if (st.proto?.follow) out.push({ id, setting, layout, st, dir: st.config?.travel === 'left' ? -1 : 1 });
    }
  }
  return (cache = out);
}

/** every build's faults: a cage the line cannot bring home on drops within the step, with the shallowest drop that blocks it */
function faults(stages: Built[], widen = 0): Map<string, string[]> {
  const by = new Map<string, string[]>();
  for (const { id, setting, layout, st, dir } of stages) {
    const s = widen ? { ...st, proto: { ...st.proto, follow: { ...st.proto.follow, step: st.proto.follow.step + widen } } } : st;
    const bad = followRoute(s, dir).filter((r) => !r.ok).map((r) => {
      const b = r.blocking[0];
      return `${setting} layout ${layout}: cage x ${Math.round(r.from.x)} ` + (b ? `held at the lip x ${Math.round(b.x)} y ${Math.round(b.y)}: a ${Math.round(b.drop)} px drop to y ${Math.round(b.to)} (step ${s.proto.follow.step})` : 'stands on no ground');
    });
    if (!by.has(id)) by.set(id, []);
    by.get(id)!.push(...bad);
  }
  return by;
}

test('R-165.587: every listed follow stage, both settings: the line can follow him from every cage home on drops within the follow step', async () => {
  const stages = await followStages();
  assert.ok(stages.length > 0, 'no listed stage lays a follow line: the test proves nothing');
  const by = faults(stages);
  const counts = [...by.keys()].map((id) => `${id}: ${stages.filter((s) => s.id === id).length} builds, ${by.get(id)!.length} cages held`);
  console.log(counts.join('; '));
  const bad = [...by.entries()].flatMap(([id, f]) => f.map((l) => `${id} ${l}`));
  assert.deepEqual(bad, []);
});

test('R-165.587 PLANT: the step widened past every drop on the stage turns the check green (the RED above is the drop, nothing else)', async () => {
  const stages = await followStages();
  const bad = [...faults(stages, 2000).entries()].flatMap(([id, f]) => f.map((l) => `${id} ${l}`));
  assert.deepEqual(bad, []);
});
