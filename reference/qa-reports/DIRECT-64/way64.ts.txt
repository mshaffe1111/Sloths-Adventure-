import '../src/game/headlessDom.ts';
import { layDirect } from '../src/game/direct/lay.ts';
import { build64, Y64 } from '../src/game/direct/level64.ts';
import { levelConfig } from '../src/game/realPlay.ts';
import { tideWay } from './inspect/tideWay.ts';
for (const s of ['normal', 'easy'] as const) { const w = tideWay(layDirect(levelConfig('6-4'), build64(s), s) as any); console.log(s, 'no way:', w.bad.join(' | ') || 'none', 'points', w.pts.length, 'end', w.pts.slice(-6).map((p) => `${Math.round(p.x)},${Math.round(Y64.bed - p.y)}`).join(' ')); }
