// KIT-W3a box u (R4): every piece 3-1's REAL row lays (buildStage, seeds 1-2 x both): platform styles and the kinds of the other laid
// things, each matched to its W3 inventory rows (engine_slot) with pokey_scale and scale_ok (Pokey 89.1 px, w3.json pokey_units).
import '../../../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_31 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_31) readyDraft(STAGE_31);
const inv = JSON.parse(fs.readFileSync('src/game/art/inventory/w3.json', 'utf8'));
const C = (n: string) => inv.cols.indexOf(n);
const styles = new Map<string, number>(), other = new Map<string, number>();
for (const seed of [1, 2]) for (const d of ['normal', 'easy'] as const) {
  const st: any = buildStage(STAGE_31, seed, d);
  for (const p of st.platforms) styles.set(`${p.type}/${p.style}`, (styles.get(`${p.type}/${p.style}`) ?? 0) + 1);
  for (const [k, v] of Object.entries(st)) if (Array.isArray(v) && k !== 'platforms' && v.length && typeof v[0] === 'object') {
    for (const o of v as any[]) { const key = `${k}:${o.kind ?? o.type ?? o.style ?? o.id ?? '?'}`; other.set(key, (other.get(key) ?? 0) + 1); }
  }
}
console.log(`PLATFORM STYLES (seeds 1-2 x both): ${[...styles].map(([k, n]) => `${k} x${n}`).join(', ')}`);
console.log(`OTHER LAID THINGS: ${[...other].map(([k, n]) => `${k} x${n}`).join(', ')}`);
let rows = 0, ok = 0, bad = 0;
for (const s of new Set([...styles.keys()].map((k) => k.split('/')[1]))) {
  const rs = inv.rows.filter((r: any[]) => String(r[C('engine_slot')] ?? '').split(/\s+/).includes(s));
  const sc = rs.map((r: any[]) => r[C('pokey_scale')]).filter((x: any) => typeof x === 'number');
  rows += rs.length; ok += rs.filter((r: any[]) => r[C('scale_ok')] !== false).length; bad += rs.filter((r: any[]) => r[C('scale_ok')] === false).length;
  console.log(`style ${s}: ${rs.length} W3 inventory rows; pokey_scale ${sc.length ? `${Math.min(...sc)}-${Math.max(...sc)}` : 'none'}; scale_ok false ${rs.filter((r: any[]) => r[C('scale_ok')] === false).length}; e.g. ${rs.slice(0, 3).map((r: any[]) => `${r[0]} (${r[C('layer')]}, ${r[C('pokey_scale')]})`).join('; ')}`);
}
console.log(`ART31 counts: ${rows} rows matched; scale_ok not false ${ok}, false ${bad}`);
