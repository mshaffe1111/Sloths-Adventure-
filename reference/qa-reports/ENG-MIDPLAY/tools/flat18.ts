import '../wt-head2/src/game/headlessDom.ts';
import { RealPlay } from '../wt-head2/src/game/realPlay.ts';
const e: any = new RealPlay('1-8', 1).e;
const sol = e.platforms.filter((q: any) => q.type === 'solid' && q.x > 3000 && q.x < 30000 && q.width >= 700).sort((a: any, b: any) => a.x - b.x);
for (const q of sol.slice(0, 15)) console.log('solid', q.x, '..', q.x + q.width, 'top', q.y, 'w', q.width);
console.log('nuts', JSON.stringify((e.currentStage.rolling ?? []).slice(0, 8).map((r: any) => r.dropX)));
