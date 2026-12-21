import '../wt-head2/src/game/headlessDom.ts';
import { generateAllLevels } from '../wt-head2/src/game/worldsData.ts';
import { RealPlay } from '../wt-head2/src/game/realPlay.ts';
import { chaseSpan } from '../wt-head2/src/game/cameraFollow.ts';
const out: string[] = [];
for (const l of generateAllLevels() as any[]) {
  const id = l.id ?? l.config?.id;
  for (const seed of [1, 2, 3]) {
    try {
      const e: any = new RealPlay(id, seed).e;
      const live = !!(e.w5 || e.mc || e.currentStage?.gaits?.length);
      const span = chaseSpan(e.currentStage);
      if (span) out.push(`${id} seed ${seed}: chase span ${span.x0}..${span.x1}; camera live in RealPlay: ${live}`);
    } catch (err) { out.push(`${id} ERR ${String(err).slice(0, 60)}`); }
  }
}
console.log(out.join('\n'));
