/**
 * The down tower never lays a catch in the walk-under band (gen2/tower.ts `slotted`, walkBand.ts walkUnder; ENG-TOOLS 12-12). 3-1's down
 * tower laid a 180 px catch bough with its bottom flush with (or 15-25 px under the top of) a stair stone's end beside it: walking along
 * the stone into the bough's side he neither walks up onto it nor meets a wall, passes under it and falls (rollGuard's roll ?layout=217225
 * x397; base layouts Normal 9, 11, 13, 14 and Easy 11, 13, 14, ENG-FALL's fallScan). Each of those builds, as the game builds it: no piece
 * whose side meets another's end, within the crack he walks straight across (SLOT.walk), in the band. With the rule taken out of
 * `slotted`, this is RED on every one of them.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import { generateAllLevels } from '../worldsData.ts';
import { generateStage, setLayoutVariant } from '../stageGenerator.ts';
import { easyStage } from '../easyMode.ts';
import { withGoals } from '../goals.ts';
import { walkUnderSlotsAll } from '../levelCheck.ts';
import { SLOT, walkUnder } from '../walkBand.ts';
import { buildRoll } from '../../../tools/inspect/eraRoll.ts';
import type { Platform } from '../types.ts';

/** every place a floor's end meets a thin piece's side (or comes within the crack he walks across of it) in the walk-under band */
function bandJoints(platforms: readonly Platform[]): string[] {
  const P = platforms.filter((p) => !p.broken && p.type === 'solid');
  const out: string[] = [];
  for (const f of P) for (const s of P) {
    if (s === f || !walkUnder(s, f.y)) continue;
    const right = s.x >= f.x + f.width - SLOT.joint && s.x - (f.x + f.width) <= SLOT.walk;
    const left = s.x + s.width <= f.x + SLOT.joint && f.x - (s.x + s.width) <= SLOT.walk;
    if (right || left) out.push(`floor ${f.x}-${f.x + f.width} @${f.y} -> shelf ${s.x}-${s.x + s.width} @${s.y}`);
  }
  return out;
}

const cfg = generateAllLevels().find((c) => c.id === '3-1')!;
const built = (setting: 'normal' | 'easy', v: number) => {
  setLayoutVariant(v);
  try { return setting === 'easy' ? easyStage(withGoals(generateStage({ ...cfg, unlocked: true }, 'easy'))) : withGoals(generateStage({ ...cfg, unlocked: true }, 'normal')); }
  finally { setLayoutVariant(null); }
};

test("3-1's down tower lays no catch in the walk-under band (the builds that carried one on main)", () => {
  const bad: string[] = [];
  const cases: Array<['normal' | 'easy', number]> = [['normal', 9], ['normal', 11], ['normal', 13], ['normal', 14], ['easy', 11], ['easy', 13], ['easy', 14]];
  for (const [s, v] of cases) {
    const st = built(s, v);
    for (const j of bandJoints(st.platforms)) bad.push(`${s} L${v}: ${j}`);
    for (const w of walkUnderSlotsAll(st)) bad.push(`${s} L${v}: ${w.text}`);
  }
  const roll = buildRoll(cfg, 217226);
  for (const j of bandJoints(roll.platforms)) bad.push(`roll ?layout=217225: ${j}`);
  assert.deepEqual(bad, []);
});
