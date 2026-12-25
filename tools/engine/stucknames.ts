/**
 * THE NAMES stuckcheck GIVES, TRIED AS A CHILD WOULD (DIRECT-64): from each end of the place and from its middle, one way and the other, a double jump again and again for 30 s, in a fresh game each
 * time; then the same with the thumb down first (under what he stands on, a thorn root's way). Out: he stands more than 60 px higher, lower or 100 px beside it, or a flag has him back.
 *   npx tsx tools/engine/stucknames.ts <folder of stuckcheck's json files> [level]
 * It prints one line for each place, and HELD where some start has no way out by any of them: those are to be stood in on the page.
 */
import fs from 'node:fs';
import path from 'node:path';
import type { StuckReport } from './stuckcheck.ts';
const { openLevel } = await import('./stuckcheck.ts');
const dir = process.argv[2], only = process.argv[3];
let held = 0, all = 0;
for (const f of fs.readdirSync(dir).filter((q) => q.endsWith('.json') && (!only || q.startsWith(`${only}-`))).sort()) for (const r of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as StuckReport[]) {
  const seen = new Set<string>(), places = [...r.suspects.filter((q) => !(q.places === 1 && [q.lived, q.fresh].every((t) => t.out * 2 >= t.runs))).map((q) => ({ x0: q.x0, x1: q.x1, y: q.y1 })), ...r.hard];
  for (const q of places) {
    const k = `${Math.round(q.x0 / 60)},${Math.round(q.x1 / 60)},${Math.round(q.y / 30)}`;
    if (seen.has(k)) continue;
    seen.add(k); all++;
    const rows: string[] = []; let bad = false;
    for (const [name, X] of [['left end', q.x0], ['middle', (q.x0 + q.x1) / 2], ['right end', q.x1]] as const) {
      let best = Infinity, how = '';
      for (const under of [false, true]) for (const d of [-1, 1]) {
        const sim = openLevel(r.id, r.setting, 1); sim.safe = false; sim.stand(X, q.y);
        for (let n = 0; n < 900 && n / 30 < best; n++) {
          const c = n % 45, { x, y } = sim.p; sim.p.hp = sim.p.maxHp;
          sim.frame(under && n < 32 ? { down: true } : { left: d < 0, right: d > 0, ...(under ? {} : { jump: c < 40, press: c === 0 || c === 12 }) });
          const back = sim.died || Math.abs(sim.p.x - x) > 130 || Math.abs(sim.p.y - y) > 130;
          if (back || (n > 5 && sim.p.grounded && (Math.abs(sim.p.y - q.y) > 60 || sim.p.x < q.x0 - 100 || sim.p.x > q.x1 + 100))) { best = n / 30; how = `${best.toFixed(1)} s ${d < 0 ? 'left' : 'right'}${under ? ', under' : ''}${back ? ' (put back)' : ''}`; break; }
        }
      }
      if (best === Infinity) bad = true;
      rows.push(`${name} ${how || 'NO WAY'}`);
    }
    if (bad) held++;
    console.log(`${bad ? 'HELD ' : 'out  '}${r.id} ${r.setting} x ${q.x0} to ${q.x1}, y ${q.y}: ${rows.join('; ')}`);
  }
}
console.log(`${all} places, ${held} held`);
process.exit(0);
