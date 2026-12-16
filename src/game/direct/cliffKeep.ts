/**
 * direct/cliffKeep — THE GENERAL'S CAPUCHINS a level lays (ENG-48A; World 4's mix, 4-8 "Her Cliff, Floor by Floor": every floor has one of
 * his lookouts to get past). Rows (lay.ts Beat.monkeys) turned into capuchin.ts's own records, and the checks a laid one must pass:
 *   guard   paces its beat on its ledge (x0..x1 at `floor`); a gust knocks it over and it tumbles aside along that same ledge (capuchin.ts
 *           tumbleX). Checked: its beat is over floor all the way (so the tumble never goes over a drop), and a gust lane covers it.
 * No stage id, world number, seed or x of its own: all of it from the level's rows.
 */
import type { Capuchin } from '../capuchin.ts';
import type { Zone } from '../zones.ts';

/** a capuchin row: its job, where it sits or paces (x, the floor's y), and its beat (x0..x1) */
export interface MonkeyRow { job: 'guard'; x: number; floor: number; x0: number; x1: number }

/** the step a floor is sampled at under a guard's beat (px) */
const SAMPLE = 10;

/** a guard row's faults (none: it may be laid), in words */
export function guardFaults(r: MonkeyRow, platforms: ReadonlyArray<{ x: number; y: number; width: number }>, zones: readonly Zone[]): string[] {
  const out: string[] = [];
  const at = `guard at x ${r.x}`;
  if (!(r.x0 < r.x1) || r.x < r.x0 || r.x > r.x1) out.push(`${at}: its beat ${r.x0}..${r.x1} does not hold it`);
  const on = (x: number) => platforms.some((p) => x >= p.x && x <= p.x + p.width && Math.abs(p.y - r.floor) < 1);
  for (let x = r.x0; x <= r.x1 + 0.5; x += SAMPLE) {
    const xx = Math.min(x, r.x1);
    if (!on(xx)) {
      out.push(`${at}: its beat runs over no floor at x ${Math.round(xx)} (a knocked-over guard tumbles along its beat: never over a drop)`);
      break;
    }
  }
  if (!zones.some((z) => z.kind === 'wind' && z.x0 <= r.x0 && z.x1 >= r.x1 && z.top <= r.floor && z.bottom >= r.floor)) out.push(`${at}: no gust lane covers its beat ${r.x0}..${r.x1} (only the wind gets it out of the way)`);
  return out;
}

/** the level's capuchins, laid: capuchin.ts's records, and every row's faults (a level with a fault is not laid) */
export function layMonkeys(rows: ReadonlyArray<MonkeyRow & { beat: string }>, platforms: ReadonlyArray<{ x: number; y: number; width: number }>, zones: readonly Zone[]): { monkeys: Capuchin[]; faults: string[] } {
  const monkeys: Capuchin[] = [], faults: string[] = [];
  for (const r of rows) {
    faults.push(...guardFaults(r, platforms, zones).map((f) => `${f} (beat '${r.beat}')`));
    monkeys.push({ job: r.job, x: r.x, y: r.floor, x0: r.x0, x1: r.x1 });
  }
  return { monkeys, faults };
}
