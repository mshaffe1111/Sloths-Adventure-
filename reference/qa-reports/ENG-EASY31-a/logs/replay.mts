import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { readFileSync } from 'node:fs';
import { towerCatches } from '/home/user/Sloths-Adventure-/src/game/gen2/tower.ts';
const lines = readFileSync(process.argv[2], 'utf8').trim().split('\n');
lines.forEach((l, i) => {
  const d = JSON.parse(l);
  const lv = new Map<number, number>(d.platforms.map((p: any, k: number) => [p.id, d.levels[k]]));
  const sealed = new Set<number>(d.sealed);
  try { const cs = towerCatches('down', d.platforms, d.vines, d.floorY, d.width, d.gaps, (p) => lv.get(p.id) ?? 0, (p) => sealed.has(p.id), d.keepOut, d.turns); console.log(i, 'ok', cs.length, 'W', d.width); }
  catch (e) { console.log(i, 'THREW', (e as Error).message.slice(0, 200), 'W', d.width); }
});
