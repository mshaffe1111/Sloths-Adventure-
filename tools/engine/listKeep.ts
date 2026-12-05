/**
 * THE LIST'S KEEP RULE: is this seed one the seed-list search keeps? ONE rule (ENG-REDS 12-04), read by the search itself
 * (tools/engine/seedlist.ts) and by the one roll tool (tools/engine/libstage.ts: its 'clean on both' is the list's 'kept'). libstage
 * held a copy of the first half only (no errors, every verdict accepted), so when the search gained the help-room rule, the quiet line
 * and the finish probe, libstage called seeds clean that no list holds (libstage.test.ts 'clean on both = listed', red on 3-1).
 *
 * In the search's own order, the dearest last, each refusal by the name the yield counts:
 *   1. Normal lays with no gen2.errors (the pipeline's verdicts and the list's judge, listRules.ts listJudge, land there); then Easy;
 *   2. every verdict accepted on each setting, by name;
 *   3. room for help as played on each setting (listRules.ts helpRoomBreaches);
 *   4. the quiet line (listRules.ts quietOf, at most `quietMax` s);
 *   5. the finish probe on a stage it judges (finishProbe.ts: no way to the exit, or a first climb-down that is no introduce).
 * `lay` builds one setting, or returns null where the build threw (the caller names the throw). A row's own extra rules (squirrels, the
 * first run) are not here: they judge the list, not a roll.
 */
import { keptFoes } from '../../src/game/gen2/pipeline.ts';
import type { Gen2Stage } from '../../src/game/gen2/types.ts';
import type { LevelConfig } from '../../src/game/types.ts';
import { finishVerdict, probesFinish } from './finishProbe.ts';
import { helpRoomBreaches, quietOf, type RollFinish } from './listRules.ts';

type Setting = 'normal' | 'easy';
export type KeepBy = 'threw' | 'errors' | 'verdict' | 'help room' | 'quiet line' | 'finish probe';
export interface ListKeep {
  kept: boolean;
  /** the rule that refused it (undefined when kept) and its lines, as the search's yield counts them */
  by?: KeepBy;
  lines: string[];
  /** the Normal roll (undefined only when its build threw) */
  n?: Gen2Stage;
  /** a kept seed's quiet line, its proven plan, and whether each setting has a closed floor left only by a climb down (REPORTED) */
  quiet?: { quiet: number; outro: number; x: number };
  replay?: { seed: number; rerolls: number; plan: Gen2Stage['gen2']['plan']; foes: Array<[string, string]> };
  climbDown?: Record<Setting, boolean>;
}

export function listKeep(cfg: LevelConfig, played: RollFinish, quietMax: number, lay: (d: Setting) => Gen2Stage | null | undefined): ListKeep {
  const n = lay('normal');
  if (!n) return { kept: false, by: 'threw', lines: [] };
  if (n.gen2.errors?.length) return { kept: false, by: 'errors', lines: n.gen2.errors, n };
  const e = lay('easy');
  if (!e) return { kept: false, by: 'threw', lines: [], n };
  if (e.gen2.errors?.length) return { kept: false, by: 'errors', lines: e.gen2.errors, n };
  // (1-1's player promises, the lead 11-06, and every verdict, R-165.61: judged by the pipeline on each setting, PROMISES_11 among them,
  // so a refused roll already carries them in gen2.errors above; read here by name, never by a substring)
  const vf = [n, e].flatMap((s, i) => { const d = i ? 'easy' : 'normal', v = s.gen2.verdicts?.[d]; return v && !v.accepted ? [`verdict ${v.failed[0].name} (${d})`] : []; });
  if (vf.length) return { kept: false, by: 'verdict', lines: vf, n };
  // (a roll whose row's finish throws on a setting (a squirrels row's too few spots among them, the lead 11-06) is never listed: the
  // search's own judge refused it above, in gen2.errors, by name (listJudge, ENG-DR (1)). Room for help on a no-lethal stage, as played
  // on each setting, the row's whole finish on its own copy: the relay test's (b), now the list's own rule; POLISH-9b)
  const hr = [...helpRoomBreaches(n, 'normal', played), ...helpRoomBreaches(e, 'easy', played)];
  if (hr.length) return { kept: false, by: 'help room', lines: hr, n };
  const quiet = quietOf(cfg, n, played);
  if (quiet.quiet > quietMax) return { kept: false, by: 'quiet line', lines: ['the quiet line'], n };
  // (R-165.662, the finish probe, last (the dearest: the real engine from the start, ~3-7 s a setting): a roll with no way to the exit,
  // even with the climb down, on either setting, is refused by name; a kept roll's closed floors left only by a climb down are counted)
  const replay = { seed: n.gen2.seed, rerolls: n.gen2.rerolls, plan: n.gen2.plan, foes: [...keptFoes(n)] };
  const climbDown = { normal: false, easy: false };
  if (probesFinish(cfg)) {
    const fv = (['normal', 'easy'] as const).map((d) => finishVerdict({ ...cfg, unlocked: true }, replay, d));
    const fr = fv.flatMap((v) => v.refuse);
    if (fr.length) return { kept: false, by: 'finish probe', lines: fr, n };
    fv.forEach((v, i) => { if (v.climbDown) climbDown[i ? 'easy' : 'normal'] = true; });
  }
  return { kept: true, lines: [], n, quiet, replay, climbDown };
}
