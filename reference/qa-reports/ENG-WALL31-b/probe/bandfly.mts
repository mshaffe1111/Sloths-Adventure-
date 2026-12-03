// ENG-WALL31-b (R-165.684 show first): fly a band end on the real engine (RealPlay, the stage as Play builds it) on the setting given:
// stand him on the run 120 px in from the end, walk toward it, and print whether he stops (and where) or falls off, next to the pieces
// past the end and walledEnd's two readings (HANG.fall, HANG.off).
// usage: npx tsx probe/bandfly.mts <tree> <stage> <layout> <normal|easy|after-easy> <end x> <run y> <dir -1|1>
import path from 'node:path';
const [rootA, id, lay, diff, ex, ey, dr] = process.argv.slice(2);
const root = path.resolve(rootA), end = +ex, y = +ey, dir = +dr as -1 | 1;
await import(path.join(root, 'src/game/headlessDom.ts'));
const { setDifficulty, switchDifficulty } = await import(path.join(root, 'src/game/difficulty.ts'));
// ('after-easy': Normal right after a switch from Easy in the menu (switchDifficulty), easeInShare 1 on the first stage after it)
if (diff === 'after-easy') { setDifficulty('easy'); switchDifficulty('normal'); } else setDifficulty(diff as 'easy' | 'normal');
const { RealPlay } = await import(path.join(root, 'src/game/realPlay.ts'));
const { walledEnd, HANG } = await import(path.join(root, 'src/game/gen2/tower.ts'));
const r = new RealPlay(id, +lay);
const e = (r as any).e;
const P = e.platforms as Array<{ x: number; y: number; width: number; height: number; type: string; broken?: boolean; decorative?: boolean }>;
const near = P.filter((q) => !q.decorative && q.y > y - 140 && q.y < y + 60 && (dir < 0 ? q.x < end + 10 && q.x + q.width > end - 120 : q.x + q.width > end - 10 && q.x < end + 120));
console.log(`${id} L${lay} ${diff} seed ${e.currentStage?.gen2?.seed} easy=${e.easy}: end x ${end} y ${y} dir ${dir}; walledEnd fall=${walledEnd(P, end, dir, y)} off=${walledEnd(P, end, dir, y, HANG.off)} (HANG fall ${HANG.fall.toFixed(1)} off ${HANG.off.toFixed(1)})`);
for (const q of near) console.log(`  piece ${q.type} x ${q.x}-${q.x + q.width} top ${q.y} h ${q.height}${q.broken ? ' broken' : ''} (face ${(dir < 0 ? end - (q.x + q.width) : q.x - end).toFixed(1)} px past the end, top ${(y - q.y).toFixed(1)} px over his feet)`);
r.stand(end - dir * 120, y);
let fell = false, up = false, ext = dir < 0 ? Infinity : -Infinity;
for (let i = 0; i < 150 && !fell && !up; i++) { r.frame(dir < 0 ? { left: true } : { right: true }); const p = e.player; ext = dir < 0 ? Math.min(ext, p.x) : Math.max(ext, p.x); if (p.y > y + 9) fell = true; if (p.y < y - 1) up = true; }
const p = e.player;
console.log(fell ? `ENGINE OPEN: he falls off (x ${p.x.toFixed(1)}, feet ${(p.y - y).toFixed(1)} px under the run; middle reached ${(dir * (ext - end)).toFixed(1)} px past the end)`
  : up ? `ENGINE WALLED: he steps up onto it (x ${p.x.toFixed(1)} y ${p.y.toFixed(1)})` : `ENGINE WALLED: he stops, his middle ${(dir * (ext - end)).toFixed(1)} px past the end (x ${p.x.toFixed(1)}), 150 frames`);
