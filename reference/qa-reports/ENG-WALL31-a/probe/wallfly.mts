// ENG-WALL31-a (R-165.672): fly each shape walledEnd judges on the real engine (realPlay, Normal, a stage past the early help: 3-1)
// and print where he stops or that he falls, next to walledEnd's verdict on the tree given. Stood on a run 678-904 @1331, walking LEFT
// off its left end 678, with one other piece past that end. usage: npx tsx probe/wallfly.mts <tree root>
import path from 'node:path';
const root = path.resolve(process.argv[2]);
await import(path.join(root, 'src/game/headlessDom.ts'));
const { RealPlay } = await import(path.join(root, 'src/game/realPlay.ts'));
const { walledEnd } = await import(path.join(root, 'src/game/gen2/tower.ts'));
const P = (id: number, x: number, y: number, w: number, h = 24) => ({ id, x, y, width: w, height: h, type: 'solid' });
// [name, other piece's x0, x1, top, height]: the run's end is 678, his feet at 1331
const shapes: Array<[string, number, number, number, number]> = [
  ['ENG-LINE31-h 40 px bough, top 31 up, flush (its bottom 9 px under his feet)', 549, 677, 1300, 40],
  ['ENG-LINE31-h 90 px log, top 31 up, flush', 549, 677, 1300, 90],
  ['tower.test pin: 90 px log 73 px up, 17 px off the end', 549, 661, 1258, 90],
  ['tower.test pin: 24 px bough 62 px up, flush', 549, 678, 1269, 24],
  ['tower.test pin: 24 px bough 62 px up, 28 px off', 549, 650, 1269, 24],
  ['49 px block, top 31 up, flush (one under the wall height)', 549, 677, 1300, 49],
  ['50 px block, top 31 up, flush (the wall height)', 549, 677, 1300, 50],
  ['90 px log, 30 px off the end (inside 19 + 11.4)', 549, 648, 1300, 90],
  ['90 px log, 31 px off the end (past 19 + 11.4)', 549, 647, 1300, 90],
  ['90 px log, its bottom 1 px over his head (top 91+48 up)', 549, 677, 1192, 90],
  ['90 px log, its bottom 1 px into his head', 549, 677, 1194, 90],
  ['90 px log, its bottom 3 px into his head', 549, 677, 1196, 90],
  ['24 px bough 10 px up, flush (the floor catches his feet: a step up)', 400, 678, 1321, 24],
  ['40 px bough 14 px up, 20 px off (a step up)', 400, 658, 1317, 40],
  ['24 px bough 18 px up, flush (past the 14 px catch)', 400, 678, 1313, 24],
  ['24 px bough 9 px up, 30 px off (past 2 x his hang)', 400, 648, 1322, 24],
];
for (const [name, x0, x1, top, h] of shapes) {
  const other = P(53, x0, top, x1 - x0, h);
  const r = new RealPlay('3-1', 1);
  r.bare([other, P(1, 678, 1331, 226), P(99, 0, 2600, 1280)] as never);
  r.stand(800, 1331);
  // (OPEN: he falls off the run's end, under the other piece; a step up onto the other piece, or a stop, is no way off this end)
  let fell = false, up = false, minX = Infinity;
  for (let i = 0; i < 120 && !fell && !up; i++) { r.frame({ left: true }); const p = (r as any).e.player; minX = Math.min(minX, p.x); if (p.y > 1340) fell = true; if (p.y < 1330) up = true; }
  const p = (r as any).e.player;
  const engine = fell ? `OPEN (he falls: at x ${p.x.toFixed(1)} his feet are 9 px under the run)` : up ? `WALLED (no way off: he goes up onto it at x ${p.x.toFixed(1)})` : `WALLED (stops at x ${p.x.toFixed(1)}, y ${p.y.toFixed(1)})`;
  const judged = walledEnd([other], 678, -1, 1331) ? 'WALLED' : 'OPEN';
  console.log(`${engine.startsWith(judged) ? 'AGREE ' : 'DIFFER'} engine ${engine} | walledEnd ${judged} | ${name}`);
}
