// What a proven list keeps of its plans' check (src/game/gen2/kept.ts), made and proved: a seed's build the long way (its plan laid,
// checked, repaired and judged) beside the short way Play takes under the generator's stamp, alike in every part, as laid and as
// finished for Play. tools/engine/provenKept.ts writes with it; seedlist.ts --check and provenKept.ts --check hold every listed seed to it.
import { isDeepStrictEqual } from 'node:util';
import { listedStage, playFinish } from '../../src/game/gen2/listed.ts';
import { buildGen2Stage } from '../../src/game/gen2/pipeline.ts';
import { provenList, provenPlan, type PackedList } from '../../src/game/gen2/seedList.ts';
import type { Kept } from '../../src/game/gen2/kept.ts';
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

/** one listed seed built the long way and the short way (`kept`: what its list holds of it; undefined: made here), on both settings.
 *  `kept` null: this seed cannot be kept, and goes the long way at play. `bad`: what is wrong, by name */
export function keptSeed(id: string, seed: number, had?: KeptPair): { kept: KeptPair; bad: string[] } {
  const config = levels.find((l) => l.id === id)!, row = listedStage(id)!, plan = provenPlan(id, seed)!;
  const bad: string[] = [], out = {} as Record<(typeof SETTINGS)[number], Kept | null>;
  for (const d of SETTINGS) {
    const build = (more: object) => buildGen2Stage({ config, kit: row.kit(), seed, difficulty: d, replay: { ...plan, ...more } });
    let made: Kept | null = null;
    const long = build({ keep: (k: Kept | null) => { made = k; } });
    if (long.gen2.errors?.length) { bad.push(`${id} seed ${seed} ${d}: its plan fails its own check: ${long.gen2.errors[0]}`); continue; }
    out[d] = made;
    if (had && !isDeepStrictEqual(had[d], made)) bad.push(`${id} seed ${seed} ${d}: its list keeps another record than its check makes`);
    if (!made) continue;
    const short = build({ proven: true, kept: JSON.parse(JSON.stringify(made)) });
    const apart = [...partsApart(long, short), ...(short.gen2.errors?.length ? [`errors: ${short.gen2.errors[0]}`] : [])];
    const played = apart.length ? [] : partsApart(playFinish(row, long, d) as Gen2Stage, playFinish(row, short, d) as Gen2Stage).map((k) => `as played ${k}`);
    if (apart.length + played.length) { bad.push(`${id} seed ${seed} ${d}: the short way builds another stage (${[...apart, ...played].slice(0, 6).join(', ')})`); out[d] = null; }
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
