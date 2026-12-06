// KIT-W3a-aq: which LISTED 3-1 entries (the list's stored roll, as `seedlist --check` builds them) throw, by seed and setting.
//   npx tsx listedThrows.mts [seed ...]   (no seeds: every listed entry)
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { buildListed, listedEntries } from '/home/user/Sloths-Adventure-/tools/engine/libstage.ts';
const want = process.argv.slice(2).map(Number);
const all = listedEntries('3-1', 1000).filter((e) => !want.length || want.includes(e.seed));
let threw = 0;
for (const e of all) for (const d of ['normal', 'easy'] as const) {
  try { buildListed('3-1', e.i, d); console.log(`seed ${e.seed} (listed ${e.i}) ${d}: built`); }
  catch (err) { threw++; console.log(`seed ${e.seed} (listed ${e.i}) ${d}: THREW ${(err as Error).message.slice(0, 300)}`); }
}
console.log(`LISTEDTHROWS counts: ${threw} throws over ${all.length} listed seeds x 2 settings`);
