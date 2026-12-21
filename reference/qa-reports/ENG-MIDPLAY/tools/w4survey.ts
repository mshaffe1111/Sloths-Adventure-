import '../wt-head2/src/game/headlessDom.ts';
import { RealPlay } from '../wt-head2/src/game/realPlay.ts';
for (const id of ['4-1','4-2','4-3','4-4','4-5','4-D','4-6','4-7','4-8','4-9','4-10']) {
  try { const e: any = new RealPlay(id, 1).e; const w = e.w4?.w4; console.log(id, 'knots', (w?.knots ?? []).filter((k: any) => !k.from).map((k: any) => k.mesh ? 'net' : 'ground').join(','), 'slits', (w?.slits ?? []).length); } catch (err) { console.log(id, 'ERR', String(err).slice(0, 80)); }
}
