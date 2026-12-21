import '../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
const r = new RealPlay('4-9', 1);
for (const p of (r.e.platforms as any[]).filter((q) => q.x < 34600 && q.x + q.width > 33900).sort((a, b) => a.x - b.x)) console.log(`plat ${p.id} x ${p.x}..${p.x + p.width} y ${p.y}..${p.y + p.height} ${p.type}`);
console.log('doors', JSON.stringify(r.e.currentStage.spire!.doors));
