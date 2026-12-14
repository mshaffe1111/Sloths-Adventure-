/**
 * paintcheck's own judge (tools/engine/paintcheck.ts: paintFalls, sideWalls, soilOvers) on 4-2's toy rows (ENG-42A), both settings, every
 * sheet "loaded" as paintcheck loads them: every breach printed, then the unpainted styles and sizes, then EXIT n.
 *   npx tsx tools/inspect/toyPaint42.ts
 */
import '../../src/game/headlessDom.ts';
(globalThis as Record<string, unknown>).Image = class {
  onload: null | (() => void) = null; onerror: null | (() => void) = null;
  width = 1; height = 1; naturalWidth = 1; naturalHeight = 1; complete = true;
  set src(_u: string) { this.onload?.(); }
  decode() { return { then: (ok: () => void) => ok() }; }
};
const { layDirect } = await import('../../src/game/direct/lay.ts');
const { threadFixtureLevel } = await import('../../src/game/threadFixtureStage.ts');
const { setDifficulty } = await import('../../src/game/difficulty.ts');
const { stagePaintInput } = await import('../engine/paintStage.ts');
const { paintFalls, soilOvers } = await import('../engine/paintFall.ts');
const { sideWalls } = await import('../engine/sideWall.ts');
const { TOYS_42 } = await import('./toys42.ts');
let bad = 0;
for (const [id, lay] of TOYS_42) for (const s of ['normal', 'easy'] as const) {
  setDifficulty(s);
  const cfg = threadFixtureLevel(id);
  const st = layDirect(cfg, lay(s), s);
  const inp = stagePaintInput(st, cfg);
  if (!inp) { console.log(`${id} ${s}: no painted kit`); bad++; continue; }
  const r = paintFalls(st.platforms, inp.f, new Map());
  const lines = [
    ...r.breaches.map((b) => `x ${b.x}: '${b.style}' ${b.type} ${b.w}x${b.h} draws as code '${b.drawn}'; its painter draws h ${b.painter}`),
    ...sideWalls(st.platforms, inp.f).map((w) => `x ${w.x} y ${w.y}: SIDE-ON WALL '${w.style}' ${w.w}x${w.h}: ${w.why}`),
    ...soilOvers(st.platforms).map((o) => `x ${o.under.x}: SOIL OVER A TOP, bank #${o.over.id} over #${o.under.id}`),
  ];
  if (lines.length) bad++;
  console.log(`${id} ${s}: ${lines.length} breaches${lines.length ? '\n  ' + lines.join('\n  ') : ''}`);
  for (const u of r.unpainted) console.log(`  unpainted (not a breach): '${u.style}' h${u.h} -> ${u.drawn} at x ${u.x}`);
}
console.log(`EXIT ${bad ? 1 : 0}`);
