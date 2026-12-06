// ENG-LINE31-f: towerMend :69 (runon-n2): is the refused end (the catch 678-904 @1331, its left end) walled by the run-on 549-677 @1300
// at his body's height (tower.ts walledEnd, which handOn uses and openEnds does not)? usage: npx tsx probe/walledprobe.mts <tree root>
import path from 'node:path';
const root = path.resolve(process.argv[2]);
await import(path.join(root, 'src/game/headlessDom.ts'));
const T = await import(path.join(root, 'src/game/gen2/tower.ts'));
const P = (id: number, x: number, y: number, w: number) => ({ id, x, y, width: w, height: 24, type: 'solid' });
// (head's first lay of runon-n2 around the end: the run-on 549-677 @1300 (piece 53 grown), the catch 678-904 @1331, wood below)
const wood = [P(53, 549, 1300, 128), P(1, 678, 1331, 226), P(55, 675, 1581, 323), P(56, 547, 1651, 128)];
console.log('walledEnd(678, left, 1331):', T.walledEnd(wood, 678, -1, 1331));
console.log('openEnds of the catch:', JSON.stringify(T.openEnds(wood, 1871, 300, 1280).filter((o: any) => o.p.id === 1).map((o: any) => ({ x: o.x, drop: o.drop, run: o.run }))));
