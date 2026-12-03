import '/home/user/wt/work/src/game/headlessDom.ts';
import { readyDraft } from '/home/user/wt/work/tools/engine/draft.ts';
import { generateAllLevels } from '/home/user/wt/work/src/game/worldsData.ts';
import { RealPlay } from '/home/user/wt/work/src/game/realPlay.ts';
readyDraft('3-1');
const r = new RealPlay('3-1', 1, { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true });
console.log(`start x ${Math.round(r.p.x)} feet ${Math.round(r.p.y + r.p.height)}`);
for (const z of (r.stage.zones ?? []).filter((q) => q.kind === 'dark').slice(0, 3)) console.log(`dark box x ${z.x0}-${z.x1} y ${z.top}-${z.bottom} lights ${z.lights?.length} asleep ${z.lights?.filter((l) => l.sleep).length}`);
