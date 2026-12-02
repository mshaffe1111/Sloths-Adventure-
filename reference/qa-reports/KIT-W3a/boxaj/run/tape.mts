// The finish probe's found way for a listed 3-1 seed, played straight through from the start on the real engine (no harness move), as a
// per-frame thumb tape the built page can play back (runTape.mjs).  npx tsx tape.mts <seed> <normal|easy> <out.json>
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import fs from 'node:fs';
import { finishProbe } from '/home/user/Sloths-Adventure-/tools/engine/finishProbe.ts';
import { loadSeedList, provenPlan, provenSeeds } from '/home/user/Sloths-Adventure-/src/game/gen2/seedList.ts';
import { levelConfig } from '/home/user/Sloths-Adventure-/src/game/realPlay.ts';
await loadSeedList('3-1');
const [seedArg, d, out] = process.argv.slice(2) as [string, 'normal' | 'easy', string];
const seed = Number(seedArg);
const rep = provenPlan('3-1', seed);
if (!rep) { console.log(`seed ${seed} is not on 3-1's list`); process.exit(1); }
const cfg = levelConfig('3-1');
const found = finishProbe(cfg, rep, d, { climbDown: true });
const tape: Array<Record<string, boolean>> = [];
const run = finishProbe(cfg, rep, d, { climbDown: true, follow: found.way, tape });
// (each frame's thumbs as one letter set: L R U D J(held) P(press))
const enc = tape.map((p) => (p.left ? 'L' : '') + (p.right ? 'R' : '') + (p.up ? 'U' : '') + (p.down ? 'D' : '') + (p.jump ? 'J' : '') + (p.press ? 'P' : ''));
fs.writeFileSync(out, JSON.stringify({ seed, roll: rep.seed, index: provenSeeds('3-1').indexOf(seed), setting: d, finished: run.finished, start: run.start, marks: run.marks, tape: enc }));
console.log(`seed ${seed} (roll ${rep.seed}, list index ${provenSeeds('3-1').indexOf(seed)}) ${d}: search ${found.finished ? 'FINISHES' : 'NO'}; followed from the start: ${run.finished ? 'REACHES THE EXIT' : 'NO'}, ${tape.length} frames, ${run.marks?.filter((m) => m.move.startsWith('CLIMB DOWN')).length} climb-downs -> ${out}`);
