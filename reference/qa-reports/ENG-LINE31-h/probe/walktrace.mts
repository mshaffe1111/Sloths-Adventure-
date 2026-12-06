// ENG-LINE31-h: walkleft.mts traced frame by frame (where he leaves y 1331, and at what x). usage: npx tsx probe/walktrace.mts <root> [runonY]
import path from 'node:path';
const root = path.resolve(process.argv[2]);
await import(path.join(root, 'src/game/headlessDom.ts'));
const { RealPlay } = await import(path.join(root, 'src/game/realPlay.ts'));
const runY = Number(process.argv[3] ?? 1300);
const P = (id: number, x: number, y: number, w: number, h = 24) => ({ id, x, y, width: w, height: h, type: 'solid' });
const wood = [P(53, 549, runY, 128), P(1, 678, 1331, 226), P(55, 675, 1581, 323), P(56, 547, 1651, 128), P(99, 0, 1871, 1280)];
const r = new RealPlay('1-1', 1);
r.bare(wood as never);
r.stand(800, 1331);
for (let i = 0; i < 15; i++) r.frame({});
const p0 = (r as any).e.player;
console.log(`stood 0.5 s: x ${p0.x.toFixed(1)} y ${p0.y.toFixed(1)} grounded ${p0.grounded}`);
let last = '';
for (let i = 0; i < 90; i++) {
  r.frame({ left: true });
  const p = (r as any).e.player;
  const s = `y ${p.y.toFixed(0)} g ${p.grounded}`;
  if (s !== last || i % 15 === 0) console.log(`f${i} x ${p.x.toFixed(1)} ${s} vx ${p.vx.toFixed(1)}`);
  last = s;
  if (p.y > 1400) break;
}
