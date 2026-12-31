// The lists that are written from the game itself, once a release, by whoever makes the join, as the last step before the hash is named
// (the lead, 12-30: one command for the joiner). Each step says for itself when its list is stale; CI is red on it, and a player only
// waits a little longer meanwhile.
//   node tools/joinlists.mjs            write every list anew, in order; stops at the first step that fails
//   node tools/joinlists.mjs --check    which are stale? seconds, nothing written; exit 1 if any
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** a list: its name, the command that writes it and the quick one that says whether it is stale (none: its own gate says) */
const STEPS = [
  // (the next list: a line here, and its gate named in reference/methods/gates.md 8a)
  { name: "the rolled stages' kept plans (src/game/gen2/proven; about 6 minutes on 4 cores)", write: 'npx tsx tools/engine/provenKept.ts --write', check: 'npx tsx tools/engine/provenKept.ts' },
];
const check = process.argv.includes('--check'), cwd = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), red = [];
for (const s of STEPS) {
  const run = check ? s.check : s.write;
  if (!run) { console.log(`== ${s.name}: no quick check, its own gate says`); continue; }
  console.log(`== ${s.name}: ${run}`);
  if (spawnSync('bash', ['-c', run], { cwd, stdio: 'inherit' }).status === 0) continue;
  red.push(s.name);
  if (!check) break;
}
console.log(red.length ? `joinlists: ${check ? 'STALE' : 'FAILED'}: ${red.join('; ')}${check ? '. Write them: node tools/joinlists.mjs' : ''}` : `joinlists: ${check ? 'none stale' : 'all written; commit them'}`);
process.exit(red.length ? 1 : 0);
