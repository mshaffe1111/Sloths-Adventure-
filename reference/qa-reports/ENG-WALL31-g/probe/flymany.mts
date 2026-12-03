// ENG-WALL31-g: ENG-WALL31-e's probe/flymany.mts with the piece search fixed (R-165.684, f's step 3 / the lead's note (2)).
// The bug (e's L64 Easy trace, logs/fly-L64-easy-trace-fix.txt): the landed piece was searched within a FIXED 12 px of his middle, but the
// engine stands him while his middle hangs past an end by up to p.width * (STAND_SIDE + ASSIST.landSide * assist) (engine.ts:2951 on the kit merge,
// onFloor's `side`; physics.ts:77 STAND_SIDE 0.26, physics.ts:84 ASSIST.landSide 0.1; assist = the engine's own assistNow(), 1 on Easy):
// 11.4 px on Normal, 15.8 px with the help (= tower.ts:286 HANG.off). L64 Easy came down grounded 14.8 px past a block's end and the
// fixed 12 px read it as "not landed in 240 frames".
// The fix: the piece is the one the ENGINE stood him on (the count is by it) (its standingOnId, set with p.y = plat.y at engine.ts:2985 on the kit merge 3fbbdc2bc, 2976 on this branch), cross-checked
// by the stand-off search (feet within 2 px of its top, his middle within the engine's side of it); both must agree or the line says so.
// Every landing is then SETTLED by physics (15 more frames, no input) and dumped: feet y = player.y (landings set p.y = plat.y,
// engine.ts:2985 on the kit merge, 2976 on this branch), grounded, the piece's top, |feet - top| (within 2 px), his middle and the piece's ends.
// Same flight as e's: stand 120 px in, walk off, let go off the end, until grounded below or 240 frames.
// usage: npx tsx flymany.mts <tree> <stage> <normal|easy|after-easy> <trims log> [--old] [--only L<n>]
//   --old: e's fixed 12 px search (the RED); --only L64: that end only
import path from 'node:path';
import fs from 'node:fs';
const args = process.argv.slice(2);
const old = args.includes('--old');
const oi = args.indexOf('--only'); const only = oi >= 0 ? Number(args[oi + 1].replace(/^L/, '')) : undefined;
const [rootA, id, diff, trimsFile] = args.filter((a, i) => !a.startsWith('--') && !(oi >= 0 && i === oi + 1));
const root = path.resolve(rootA);
await import(path.join(root, 'src/game/headlessDom.ts'));
const { setDifficulty, switchDifficulty } = await import(path.join(root, 'src/game/difficulty.ts'));
if (diff === 'after-easy') { setDifficulty('easy'); switchDifficulty('normal'); } else setDifficulty(diff as 'easy' | 'normal');
const { RealPlay } = await import(path.join(root, 'src/game/realPlay.ts'));
const { walledEnd, HANG } = await import(path.join(root, 'src/game/gen2/tower.ts'));
const { STAND_SIDE, ASSIST } = await import(path.join(root, 'src/game/physics.ts'));
const lay = diff === 'easy' ? 'easy' : 'normal';
const rx = /^L(\d+) (normal|easy): (trim|slide) x (-?\d+)-(-?\d+) -> (-?\d+)-(-?\d+) @(-?\d+)/;
const ends = fs.readFileSync(trimsFile, 'utf8').split('\n').map((l) => l.match(rx)).filter((m): m is RegExpMatchArray => !!m && m[2] === lay)
  .map((m) => { const a0 = +m[4], b0 = +m[6], b1 = +m[7]; const left = a0 !== b0; return { L: +m[1], end: left ? b0 : b1, y: +m[8], dir: (left ? -1 : 1) as -1 | 1 }; })
  .filter((x) => only === undefined || x.L === only);
type Q = { id: number; x: number; y: number; width: number; height: number; type: string; broken?: boolean; decorative?: boolean };
let n = 0, onJudged = 0, other = 0, walled = 0, notLanded = 0, missing = 0, disagree = 0, unsettled = 0, flushJudged = 0;
for (const { L, end, y, dir } of ends) {
  const r = new RealPlay(id, L);
  const e = (r as any).e;
  const P = e.platforms as Q[];
  const run = P.find((q) => !q.decorative && Math.abs(q.y - y) <= 1 && Math.abs((dir < 0 ? q.x : q.x + q.width) - end) <= 1);
  if (!run) { missing++; console.log(`L${L} ${diff}: end x ${end} @${y} dir ${dir}: RUN NOT FOUND`); continue; }
  const fx = end + dir * HANG.fall;
  const judged = P.filter((q) => !q.decorative && q !== run && q.type !== 'decor' && q.y > y + 1 && q.x <= fx && q.x + q.width >= fx).sort((a, b) => a.y - b.y)[0];
  r.stand(end - dir * 120, y);
  const assist = e.assistNow() as number;
  // (the engine's stand-off, engine.ts:2951 on the kit merge, 2942 on this branch: how far his middle may hang past a piece's end and still stand on it)
  const side = (q: Q) => e.player.width * (STAND_SIDE + ASSIST.landSide * assist);
  const within = (q: Q, x: number) => old ? q.x <= x + 12 && q.x + q.width >= x - 12 : x + side(q) > q.x && x - side(q) < q.x + q.width;
  let left = false, landed: Q | undefined, byEngine: Q | undefined, i = 0, up = false;
  for (; i < 240; i++) {
    r.frame(left ? {} : dir < 0 ? { left: true } : { right: true });
    const p = e.player;
    if (p.y < y - 1 && !left) { up = true; break; }
    if (p.y > y + 9) left = true;
    if (left && p.grounded) {
      landed = P.filter((q) => !q.decorative && Math.abs(q.y - p.y) <= 2 && within(q, p.x))[0];
      byEngine = P.find((q) => q.id === e.standingOnId);
      break;
    }
  }
  const p = e.player;
  n++;
  const at = { x: p.x, y: p.y, g: p.grounded };
  let dump = '';
  if (left && p.grounded) {
    // settled by physics: 15 more frames, no input; still grounded, feet unmoved, on the same piece
    for (let k = 0; k < 15; k++) r.frame({});
    const q = byEngine;
    // (settled: still grounded, feet unmoved, and the piece he stands on then has its top at his feet; a slide onto a FLUSH neighbour, the
    // same top, is still settled and named)
    const q2 = P.find((z) => z.id === e.standingOnId);
    const settled = p.grounded && Math.abs(p.y - at.y) < 0.01 && !!q2 && Math.abs(q2.y - p.y) <= 2;
    if (!settled) unsettled++;
    if (!old && landed !== byEngine) disagree++;
    dump = ` | DUMP frame ${i}: feet y ${at.y.toFixed(1)} (= player.y), grounded ${at.g}, middle x ${at.x.toFixed(1)}; engine's piece ${q ? `${q.type} id ${q.id} x ${Math.round(q.x)}-${Math.round(q.x + q.width)} top ${q.y.toFixed(1)}, |feet - top| ${Math.abs(at.y - q.y).toFixed(1)} px, middle ${at.x < q.x ? `${(q.x - at.x).toFixed(1)} px past its left end` : at.x > q.x + q.width ? `${(at.x - q.x - q.width).toFixed(1)} px past its right end` : 'over it'} (stand-off ${side(q).toFixed(1)} px)` : 'NONE'}; search ${old ? '(old, 12 px)' : '(stand-off)'} ${landed === byEngine ? 'AGREES' : `DISAGREES (${landed ? `id ${landed.id}` : 'none'})`}; +15 frames: feet y ${p.y.toFixed(1)}, grounded ${p.grounded}, x ${p.x.toFixed(1)}, on id ${q2?.id ?? 'none'}${q2 && q2 !== q ? ` (flush neighbour x ${Math.round(q2.x)}-${Math.round(q2.x + q2.width)} top ${q2.y.toFixed(1)})` : ''}, ${settled ? 'SETTLED' : 'NOT SETTLED'}`;
  }
  if (!old && byEngine) landed = byEngine;
  const flush = (a?: Q, b?: Q) => !!a && !!b && Math.abs(a.y - b.y) <= 1 && (Math.abs(a.x + a.width - b.x) <= 1 || Math.abs(b.x + b.width - a.x) <= 1);
  const same = landed && judged && landed === judged;
  const flushJ = !same && flush(landed, judged);
  if (flushJ) flushJudged++;
  if (!left) walled++; else if (!landed) notLanded++; else if (same) onJudged++; else other++;
  console.log(`L${L} ${diff} easy=${e.easy} assist=${assist}: end x ${end} @${y} dir ${dir} run ${run.x}-${run.x + run.width}; walledEnd fall=${walledEnd(P, end, dir, y)}: ${!left ? (up ? 'WALLED: steps up' : 'WALLED: never leaves') : landed ? `OPEN: lands frame ${i} x ${at.x.toFixed(0)} on ${landed.type} x ${Math.round(landed.x)}-${Math.round(landed.x + landed.width)} top ${Math.round(landed.y)}${same ? ' LANDED ON JUDGED' : flushJ ? ' FLUSH WITH THE JUDGED PIECE (same top, abutting; counted as another piece)' : ` NOT THE JUDGED PIECE (judged ${judged ? `${Math.round(judged.x)}-${Math.round(judged.x + judged.width)} top ${Math.round(judged.y)}` : 'none'})`}` : `OPEN: not landed${p.grounded || at.g ? ' (by the search; grounded)' : ' in 240 frames'} x ${at.x.toFixed(1)} y ${at.y.toFixed(1)}`}${dump}`);
}
console.log(`${id} ${diff}${old ? ' (OLD 12 px search)' : ''}: ends ${ends.length}, flown ${n}, run not found ${missing}; on the judged piece ${onJudged}, another piece ${other}, walled ${walled}, not landed ${notLanded}; of those, flush with the judged ${flushJudged}; search vs engine disagree ${disagree}, not settled ${unsettled} (classified by the engine's standingOnId${old ? '; OLD: by the 12 px search' : ''})`);
console.log('EXIT 0');
