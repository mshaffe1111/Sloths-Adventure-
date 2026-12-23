import '../src/game/headlessDom.ts';
import { layDirect } from '../src/game/direct/lay.ts';
import { build64, Y64, DOOR_64 } from '../src/game/direct/level64.ts';
import { levelConfig } from '../src/game/realPlay.ts';
import { tideLeg } from './inspect/tideWay.ts';
import { stageAt } from '../src/game/tide.ts';
for (const s of ['normal', 'easy'] as const) { const st = layDirect(levelConfig('6-4'), build64(s), s) as any, v = stageAt(st, () => true) as any, all = new Set<string>(['first', 'spoon', 'crab', 'stern', 'root', 'low', 'high', 'sea']);
  const P: Record<string, [number, number]> = { wall: [15405, 170], far: [15000, 600], preRoot: [8000, 600], postRoot: [7300, 600], preStern: [3250, 600], gap: [2835, 600], preFirst: [1850, 600], barrel2: [1280, 774], barrel1: [1100, 774], log: [700, 765], step: [430, 765], nest: [840, 900], ledge: [600, DOOR_64.up], door: [DOOR_64.x, DOOR_64.up] };
  const out = ([['wall', 'far'], ['far', 'preRoot'], ['preRoot', 'postRoot'], ['postRoot', 'preStern'], ['preStern', 'gap'], ['gap', 'preFirst'], ['preFirst', 'barrel2'], ['barrel2', 'barrel1'], ['barrel1', 'nest'], ['log', 'nest'], ['step', 'log'], ['nest', 'ledge'], ['ledge', 'door']] as const).map(([a, b]) => { const p = tideLeg(v, { x: P[a][0], y: Y64.bed - P[a][1] }, { x: P[b][0], y: Y64.bed - P[b][1] }, all); return `${a}>${b} ${p ? 'ok' : 'NO'}`; });
  console.log(s, out.join(', ')); }
