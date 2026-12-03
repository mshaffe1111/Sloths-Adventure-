// ENG-WALL31-c (R-165.684 condition 2): fly ONE mended run end on the real engine (RealPlay, the stage as Play builds it) on one setting:
// 'normal' (a fresh Normal), 'easy', or 'after-easy' (Normal right after a switch from Easy: setDifficulty('easy'), switchDifficulty('normal'),
// easeInShare 1 on the first stage after it). Stand him 120 px in from the end, walk off it, keep walking until he lands (grounded again,
// below the run) or 240 frames pass. Prints OPEN/WALLED, where he lands, and the wood the lay's fall line meets first under the end
// (the first solid/bough top under the end's fall line, his middle HANG.fall past the end): LANDED ON JUDGED when the two are the same piece.
// usage: npx tsx probe/flyend.mts <tree> <stage> <layout> <normal|easy|after-easy> <end x> <run y> <dir -1|1>
import path from 'node:path';
const [rootA, id, lay, diff, ex, ey, dr] = process.argv.slice(2);
const root = path.resolve(rootA), end = +ex, y = +ey, dir = +dr as -1 | 1;
await import(path.join(root, 'src/game/headlessDom.ts'));
const { setDifficulty, switchDifficulty } = await import(path.join(root, 'src/game/difficulty.ts'));
if (diff === 'after-easy') { setDifficulty('easy'); switchDifficulty('normal'); } else setDifficulty(diff as 'easy' | 'normal');
const { RealPlay } = await import(path.join(root, 'src/game/realPlay.ts'));
const { walledEnd, HANG } = await import(path.join(root, 'src/game/gen2/tower.ts'));
const r = new RealPlay(id, +lay);
const e = (r as any).e;
type Q = { x: number; y: number; width: number; height: number; type: string; broken?: boolean; decorative?: boolean };
const P = e.platforms as Q[];
const run = P.find((q) => !q.decorative && Math.abs(q.y - y) <= 1 && Math.abs((dir < 0 ? q.x : q.x + q.width) - end) <= 1);
const fx = end + dir * HANG.fall;
const judged = P.filter((q) => !q.decorative && q !== run && q.type !== 'decor' && q.y > y + 1 && q.x <= fx && q.x + q.width >= fx).sort((a, b) => a.y - b.y)[0];
const tag = `${id} L${lay} ${diff} seed ${e.currentStage?.gen2?.seed} easy=${e.easy}: end x ${end} y ${y} dir ${dir} run ${run ? `${run.x}-${run.x + run.width}` : 'NOT FOUND'}; walledEnd fall=${walledEnd(P, end, dir, y)} off=${walledEnd(P, end, dir, y, HANG.off)}; judged landing ${judged ? `${judged.type} x ${Math.round(judged.x)}-${Math.round(judged.x + judged.width)} top ${Math.round(judged.y)}` : 'none'}`;
r.stand(end - dir * 120, y);
let left = false, landed: Q | undefined, i = 0, up = false;
for (; i < 240; i++) {
  r.frame(left ? {} : dir < 0 ? { left: true } : { right: true }); // (off the end he lets go: the lay judges the drop, not a held run)
  const p = e.player;
  if (i < 40 || i % 40 === 0) console.log('F', i, JSON.stringify({ x: +p.x.toFixed(1), y: +p.y.toFixed(1), vy: Math.round(p.vy), g: p.grounded, h: p.hanging, left }));
  if (p.y < y - 1 && !left) { up = true; break; }
  if (p.y > y + 9) left = true;
  if (left && p.grounded) { landed = P.filter((q) => !q.decorative && Math.abs(q.y - p.y) <= 2 && q.x <= p.x + 12 && q.x + q.width >= p.x - 12)[0]; break; }
}
const p = e.player;
const same = landed && judged && landed === judged;
const pp = e.player; console.log("STATE", JSON.stringify({ x: +pp.x.toFixed(1), y: +pp.y.toFixed(1), vx: pp.vx, vy: pp.vy, grounded: pp.grounded, hanging: pp.hanging, climbing: pp.climbing, ledge: pp.ledge ?? pp.ledgeHang ?? pp.hang, state: pp.state, mantle: pp.mantling ?? pp.mantle }));
console.log(`${tag}\n  ${!left ? (up ? 'WALLED: steps up' : 'WALLED: he never leaves the end') : landed ? `OPEN: leaves the end, lands frame ${i} at x ${p.x.toFixed(0)} feet ${p.y.toFixed(0)} on ${landed.type} x ${Math.round(landed.x)}-${Math.round(landed.x + landed.width)} top ${Math.round(landed.y)}: ${same ? 'LANDED ON JUDGED' : 'NOT THE JUDGED PIECE'}` : `OPEN: leaves the end, not landed in 240 frames (x ${p.x.toFixed(0)} y ${p.y.toFixed(0)})`}`);
