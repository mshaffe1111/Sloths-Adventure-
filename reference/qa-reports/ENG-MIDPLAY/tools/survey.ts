// which stages have an animal, a cage or a boss (layout 1, Normal and Easy), and heart falls / tip bands
import '../wt-head/src/game/headlessDom.ts';
import { generateAllLevels } from '../wt-head/src/game/worldsData.ts';
import { RealPlay } from '../wt-head/src/game/realPlay.ts';
const ids = generateAllLevels().map((l: any) => l.id ?? l.config?.id);
const kick: string[] = [], hf: string[] = [], band: string[] = [];
for (const id of ids) {
  try {
    const r = new RealPlay(id, 1);
    const e: any = r.e;
    const k = (e.enemies?.length ?? 0) > 0 || !!e.boss || (e.collectibles ?? []).some((c: any) => c.type === 'cage');
    if (k) kick.push(id);
    if (e.currentStage.heartFalls?.length) hf.push(id);
    if ((e.proto?.hints ?? []).some((h: any) => h.band)) band.push(id);
  } catch (err) { console.log('ERR', id, String(err).slice(0, 80)); }
}
console.log('all', ids.length, ids.join(' '));
console.log('kick', kick.length, kick.join(' '));
console.log('heartFalls', hf.length, hf.join(' '));
console.log('band', band.length, band.join(' '));
