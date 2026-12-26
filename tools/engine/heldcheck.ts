/**
 * What holds this up? (heldUp.ts has the rule, in Matt's words.) Seconds; no browser.
 *   npx tsx tools/engine/heldcheck.ts 5-5 6-1        these levels, both settings
 *   npx tsx tools/engine/heldcheck.ts                every hand-made level
 *   ... --all                                        every thing, and what holds it
 * From 5-5 on a RED fails the run (exit 1); the levels before it are live and are only listed.
 */
import '../../src/game/headlessDom.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import { heldUp, reds, type HeldStage } from './heldUp.ts';

const args = process.argv.slice(2), every = args.includes('--all'), asked = args.filter((a) => !a.startsWith('--'));
const num = (id: string) => { const [w, n] = id.split('-').map(Number); return w * 100 + n; };
/** the first level that is held to it */
const FROM = num('5-5');
const drafts = asked.filter((id) => !DIRECT_LEVELS[id]);
if (drafts.length) { console.log(`${drafts.join(', ')}: not in src/game/direct/registry.ts here, so the game would still build the old generated stage: nothing read. Add it there first`); process.exit(2); }
let bad = 0;
for (const id of asked.length ? asked : Object.keys(DIRECT_LEVELS).sort((a, b) => num(a) - num(b))) for (const setting of ['normal', 'easy'] as const) {
  setDifficulty(setting);
  const r = heldUp(new RealPlay(id, 1).stage as unknown as HeldStage), red = reds(r), air = r.all.filter((h) => h.by === null && h.kind === 'platform'), live = num(id) < FROM;
  if (!live) bad += red.length;
  console.log(`${id} ${setting}: ${r.all.length} things, ${red.length} ${live ? 'to look at (live: listed only)' : 'RED'}, ${air.length} float and may${r.unknown.length ? `; NOT LOOKED AT, this check does not know them: ${r.unknown.join(', ')}` : ''}`);
  for (const h of red) console.log(`  ${live ? 'look' : 'RED '} ${h.what} at x ${h.x}, y ${h.y}: ${h.kind === 'skinny' ? 'nothing holds it' : 'no floor under its foot'}`);
  for (const h of air) if (every || !live) console.log(`  floats, allowed: ${h.what} at x ${h.x}, y ${h.y}`);
  if (every) for (const h of r.all) if (h.by !== null) console.log(`  ${h.what} at x ${h.x}, y ${h.y}: ${h.by}`);
}
console.log(bad ? `RED: ${bad}` : 'PASS');
process.exit(bad ? 1 : 0);
