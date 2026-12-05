// ENG-31FIX probe: on a dumped tower lay, the catches the BASE lay (the head-room rule off) lays closer than his body under a tall
// piece's underside (or inside its body), and the miss the rule leaves
import fs from 'node:fs';
import '../../../../src/game/headlessDom.ts';
import { towerCatches } from '../../../../src/game/gen2/tower.ts';
for (const file of process.argv.slice(2)) {
  const d = JSON.parse(fs.readFileSync(file, 'utf8'));
  const lv = new Map(d.platforms.map((p: any, k: number) => [p.id, d.levels[k]]));
  const sealed = new Set(d.sealed);
  const lay = () => towerCatches(d.flow, d.platforms, d.vines, d.floorY, d.width, d.gaps, (p: any) => (lv.get(p.id) as number) ?? 0, (p: any) => sealed.has(p.id), d.keepOut, d.turns, d.setting);
  (globalThis as any).__noUnder = true;
  const base = lay();
  const tall = d.platforms.filter((p: any) => p.type === 'solid' && p.height > 24);
  const bad = base.flatMap((c) => tall.filter((p: any) => p.x < c.x + c.w && p.x + p.width > c.x && c.y > p.y + 1 && c.y - (p.y + p.height) < 60).map((p: any) => `${c.x}-${c.x + c.w}@${c.y} under #${p.id} ${p.x}-${p.x + p.width}@${p.y}+${p.height} (${c.y - (p.y + p.height)} px under its underside)`));
  (globalThis as any).__noUnder = false; (globalThis as any).__crack = process.env.CRACK === 'broad' ? 'broad' : !!process.env.CRACK; (globalThis as any).__no1a = !!process.env.NO1A; (globalThis as any).__no1b = !!process.env.NO1B;
  let miss = 'builds';
  try { lay(); } catch (e) { miss = String((e as Error).message).replace('tower: unmendable miss: tower: ', ''); }
  console.log(`${file.split('/').pop()}: base lays ${base.length} catches, ${bad.length} under a tall piece: ${bad.join('; ')}\n    with the rule: ${miss}`);
}
