// ENG-LINE31-h: towerMend :69 (runon-n2), the realPlay toy the lead's ruling asks for: on head's lay around the refused end (the run-on
// 549-677 @1300, the catch 678-904 @1331, the wood under it), stood on the catch at x 800 and walking LEFT, does he stop at 678 (walled)
// or step off it and fall 320 px? usage: npx tsx probe/walkleft.mts <tree root> [runonY]
import path from 'node:path';
const root = path.resolve(process.argv[2]);
await import(path.join(root, 'src/game/headlessDom.ts'));
const { RealPlay } = await import(path.join(root, 'src/game/realPlay.ts'));
const runY = Number(process.argv[3] ?? 1300), runH = Number(process.argv[4] ?? 24);
const P = (id: number, x: number, y: number, w: number, h = 24) => ({ id, x, y, width: w, height: h, type: 'solid' });
const wood = [P(53, 549, runY, 128, runH), P(1, 678, 1331, 226), P(55, 675, 1581, 323), P(56, 547, 1651, 128), P(99, 0, 1871, 1280)];
const r = new RealPlay('1-1', 1);
r.bare(wood as never);
r.stand(800, 1331);
let minX = Infinity, maxY = -Infinity;
for (let i = 0; i < 90; i++) { r.frame({ left: true }); const p = (r as any).e.player; minX = Math.min(minX, p.x); maxY = Math.max(maxY, p.y); }
const p = (r as any).e.player;
console.log(`runon y ${runY} h ${runH}: after 3 s walking left: x ${p.x.toFixed(1)} y ${p.y.toFixed(1)} w ${p.width} h ${p.height} grounded ${p.grounded}; min x ${minX.toFixed(1)} max y ${maxY.toFixed(1)}`);
