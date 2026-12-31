// What a proven list keeps of its plans' check (src/game/gen2/kept.ts), made and proved: a seed's stage as Play gets it the long way (its plan laid,
// checked, repaired and judged, finished) beside the short way Play takes under the generator's stamp, alike in every part. tools/engine/provenKept.ts writes with it; seedlist.ts --check and provenKept.ts --check hold every listed seed to it.
import { isDeepStrictEqual } from 'node:util';
import { listedStage } from '../../src/game/gen2/listed.ts';
import { plantGenStamp, provenList, provenPlan, type PackedList } from '../../src/game/gen2/seedList.ts';
import { listen, type Kept } from '../../src/game/gen2/kept.ts';
import { playStage } from '../../src/game/playStage.ts';
import { setLayoutVariant } from '../../src/game/stageGenerator.ts';
import type { Gen2Stage } from '../../src/game/gen2/types.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { genStamp } from './genStamp.mjs';

const SETTINGS = ['normal', 'easy'] as const;
type KeptPair = NonNullable<PackedList['kept']>[number];
/** the search's and the judges' own record on a built stage: no part of the level, and nothing in the game reads it */
const RECORD = new Set(['repairs', 'modelled', 'verdicts', 'drops', 'windowMiss', 'flagMiss', 'towerMiss', 'dialMiss']);
const levels = generateAllLevels();

/** the parts in which two builds of a stage differ, by name (a part: a field of the stage, of its proto, of its gen2 but for the record) */
export function partsApart(a: Gen2Stage, b: Gen2Stage): string[] {
  const of = (st: Gen2Stage) => {
    const { proto, gen2, ...rest } = st as unknown as { proto?: object; gen2: object } & Record<string, unknown>;
    return new Map<string, unknown>([...Object.entries(rest), ...Object.entries(proto ?? {}).map(([k, v]) => [`proto.${k}`, v] as const), ...Object.entries(gen2).filter(([k]) => !RECORD.has(k)).map(([k, v]) => [`gen2.${k}`, v] as const)]);
  };
  const A = of(a), B = of(b);
  return [...new Set([...A.keys(), ...B.keys()])].filter((k) => !isDeepStrictEqual(A.get(k), B.get(k)));
}

/** the stage Play gets for the list's i-th seed: as the engine does (playStage.ts). (The layout number that
 *  draws it is the index, and on the stage with the picker one more: testlink1_1.ts play11Seed. keptSeed holds it to the seed) */
function asPlayed(id: string, i: number, d: (typeof SETTINGS)[number]): Gen2Stage {
  setLayoutVariant(listedStage(id)!.pick ? i + 1 : i);
  try { return playStage(levels.find((l) => l.id === id)!, d) as unknown as Gen2Stage; } finally { setLayoutVariant(null); }
}

/** one listed seed as Play gets it, built the long way and the short way (`had`: what its list keeps of it; undefined: made here), on both
 *  settings. `kept` null: this seed cannot be kept, and goes the long way at play. `bad`: what is wrong, by name */
export function keptSeed(id: string, i: number, had?: KeptPair): { kept: KeptPair; bad: string[] } {
  const L = provenList(id)!, seed = L.seeds[i], plan = provenPlan(id, seed)!;
  const bad: string[] = [], out = {} as Record<(typeof SETTINGS)[number], Kept | null>, was = { stamp: L.stamp, kept: L.kept };
  for (const d of SETTINGS) {
    const say = (l: string) => { bad.push(`${id} seed ${seed} ${d}: ${l}`); out[d] = null; };
    const built: Array<Kept | null> = [], ends: Array<unknown[] | null> = [];
    const deaf = listen({ built: (k) => built.push(k), finished: (f) => ends.push(f) });
    try {
      L.stamp = undefined;
      const long = asPlayed(id, i, d);
      if (long.gen2.seed !== plan.seed) { say(`Play built the plan of ${long.gen2.seed}, not ${plan.seed}`); continue; }
      if (built.length !== 1 || ends.length !== 1) { say(`the long way was built ${built.length} and finished ${ends.length} times, once each wanted`); continue; }
      const made = out[d] = built[0] && ends[0] && { ...built[0], f: ends[0] };
      if (had && !isDeepStrictEqual(had[d], made)) bad.push(`${id} seed ${seed} ${d}: its list keeps another record than its check makes`);
      if (!made) continue;
      // (the short way by the game's own road: the list under a stamp, this seed's record in it, as its file would say it)
      const kept = JSON.parse(JSON.stringify(made)) as Kept;
      L.stamp = 'proof'; L.kept = L.seeds.map((_, j) => (j === i ? { normal: kept, easy: kept } : null));
      const back = plantGenStamp('proof');
      let short: Gen2Stage;
      try { short = asPlayed(id, i, d); } finally { back(); }
      if (built.length !== 1 || ends.length !== 1) { say('Play did not take the short way'); continue; }
      const apart = partsApart(long, short);
      if (apart.length) say(`the short way is another stage (${apart.slice(0, 6).join(', ')})`);
    } catch (e) { say(`threw: ${(e as Error).message}`); } finally { deaf(); L.stamp = was.stamp; L.kept = was.kept; }
  }
  return { kept: out.normal && out.easy ? { normal: out.normal, easy: out.easy } : null, bad };
}

/** the command that puts a stale list right */
export const REWRITE = 'npx tsx tools/engine/provenKept.ts --write';
/** what is wrong with a loaded list's stamp, or null: seconds, no build */
export function stampBreach(id: string, stamp = genStamp()): string | null {
  const l = provenList(id);
  if (!l) return `${id}: no list`;
  if (!l.stamp) return `${id}: its list carries no stamp, so the stage starts the slow way: ${REWRITE}`;
  if (l.stamp !== stamp) return `${id}: its list was written under generator ${l.stamp}, this one is ${stamp}, so the stage starts the slow way: ${REWRITE}`;
  if (l.kept?.length !== l.seeds.length) return `${id}: ${l.seeds.length} seeds but ${l.kept?.length ?? 0} kept records: ${REWRITE}`;
  return null;
}
