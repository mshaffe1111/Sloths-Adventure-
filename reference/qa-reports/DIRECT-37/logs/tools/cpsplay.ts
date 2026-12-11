import '../../../../../src/game/headlessDom.ts';
import { RealPlay } from '../../../../../src/game/realPlay.ts';
const sim = new RealPlay('3-7', 1);
console.log(JSON.stringify((sim.e.currentStage.checkpoints ?? []).map((c: any) => [c.x, c.y])));
sim.stand(13900 - 60, 1300); for (let i = 0; i < 60; i++) sim.frame({ right: true });
console.log('after walking past 13900:', JSON.stringify((sim.e.currentStage.checkpoints ?? []).filter((c: any) => c.x > 12000).map((c: any) => [c.x, c.reached])), Math.round(sim.p.x));
