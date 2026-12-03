// ENG-WALL31-e: c's probe/flyend.mts over MANY ends in one process, ONE setting per process (set before the engine loads, as flyend does):
// every moved bough end in a trims log (d's probe/trims.py output: "L<n> <normal|easy>: trim|slide x a-b -> c-d @y"), the end that moved
// (the left end if x changed, else the right), flown on the lay of its own setting only (a Normal lay on 'normal' and 'after-easy', an
// Easy lay on 'easy'). Same flight as flyend: stand 120 px in, walk off, let go off the end, until grounded below or 240 frames.
// usage: npx tsx probe/flymany.mts <tree> <stage> <normal|easy|after-easy> <trims log>
import path from 'node:path';
import fs from 'node:fs';
const [rootA, id, diff, trimsFile] = process.argv.slice(2);
const root = path.resolve(rootA);
await import(path.join(root, 'src/game/headlessDom.ts'));
const { setDifficulty, switchDifficulty } = await import(path.join(root, 'src/game/difficulty.ts'));
if (diff === 'after-easy') { setDifficulty('easy'); switchDifficulty('normal'); } else setDifficulty(diff as 'easy' | 'normal');
const { RealPlay } = await import(path.join(root, 'src/game/realPlay.ts'));
const { walledEnd, HANG } = await import(path.join(root, 'src/game/gen2/tower.ts'));
const lay = diff === 'easy' ? 'easy' : 'normal';
const rx = /^L(\d+) (normal|easy): (trim|slide) x (-?\d+)-(-?\d+) -> (-?\d+)-(-?\d+) @(-?\d+)/;
const ends = fs.readFileSync(trimsFile, 'utf8').split('\n').map((l) => l.match(rx)).filter((m): m is RegExpMatchArray => !!m && m[2] === lay)
  .map((m) => { const a0 = +m[4], b0 = +m[6], b1 = +m[7]; const left = a0 !== b0; return { L: +m[1], end: left ? b0 : b1, y: +m[8], dir: (left ? -1 : 1) as -1 | 1 }; });
type Q = { x: number; y: number; width: number; height: number; type: string; broken?: boolean; decorative?: boolean };
let n = 0, onJudged = 0, other = 0, walled = 0, notLanded = 0, missing = 0;
for (const { L, end, y, dir } of ends) {
  const r = new RealPlay(id, L);
  const e = (r as any).e;
  const P = e.platforms as Q[];
  const run = P.find((q) => !q.decorative && Math.abs(q.y - y) <= 1 && Math.abs((dir < 0 ? q.x : q.x + q.width) - end) <= 1);
  if (!run) { missing++; console.log(`L${L} ${diff}: end x ${end} @${y} dir ${dir}: RUN NOT FOUND`); continue; }
  const fx = end + dir * HANG.fall;
  const judged = P.filter((q) => !q.decorative && q !== run && q.type !== 'decor' && q.y > y + 1 && q.x <= fx && q.x + q.width >= fx).sort((a, b) => a.y - b.y)[0];
  r.stand(end - dir * 120, y);
  let left = false, landed: Q | undefined, i = 0, up = false;
  for (; i < 240; i++) {
    r.frame(left ? {} : dir < 0 ? { left: true } : { right: true });
    const p = e.player;
    if (p.y < y - 1 && !left) { up = true; break; }
    if (p.y > y + 9) left = true;
    if (left && p.grounded) { landed = P.filter((q) => !q.decorative && Math.abs(q.y - p.y) <= 2 && q.x <= p.x + 12 && q.x + q.width >= p.x - 12)[0]; break; }
  }
  const p = e.player;
  n++;
  const same = landed && judged && landed === judged;
  if (!left) walled++; else if (!landed) notLanded++; else if (same) onJudged++; else other++;
  console.log(`L${L} ${diff} easy=${e.easy}: end x ${end} @${y} dir ${dir} run ${run.x}-${run.x + run.width}; walledEnd fall=${walledEnd(P, end, dir, y)}: ${!left ? (up ? 'WALLED: steps up' : 'WALLED: never leaves') : landed ? `OPEN: lands frame ${i} x ${p.x.toFixed(0)} on ${landed.type} x ${Math.round(landed.x)}-${Math.round(landed.x + landed.width)} top ${Math.round(landed.y)}${same ? ' LANDED ON JUDGED' : ` NOT THE JUDGED PIECE (judged ${judged ? `${Math.round(judged.x)}-${Math.round(judged.x + judged.width)} top ${Math.round(judged.y)}` : 'none'})`}` : `OPEN: not landed in 240 frames`}`);
}
console.log(`${id} ${diff}: ends ${ends.length}, flown ${n}, run not found ${missing}; on the judged piece ${onJudged}, another piece ${other}, walled ${walled}, not landed ${notLanded}`);
console.log('EXIT 0');
