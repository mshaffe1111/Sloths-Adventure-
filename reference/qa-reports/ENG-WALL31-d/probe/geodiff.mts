// ENG-WALL31-b (R-165.684 next step a): which rolls the band mend moves, by geometry: build each listed layout x both settings on tree A
// and tree B (as Play builds it) and print every piece that differs (added, gone, or moved: x, width, y). usage:
// npx tsx probe/geodiff.mts <tree A> <tree B> <stage> <layouts: n, or a comma list>
import path from 'node:path';
const [ra, rb, id, ls] = process.argv.slice(2);
const A = path.resolve(ra), B = path.resolve(rb);
await import(path.join(A, 'src/game/headlessDom.ts'));
const load = async (r: string) => ({ W: await import(path.join(r, 'src/game/worldsData.ts')), G: await import(path.join(r, 'src/game/stageGenerator.ts')) });
const ta = await load(A), tb = await load(B);
const layouts = ls.includes(',') ? ls.split(',').map(Number) : Array.from({ length: Number(ls) }, (_, i) => i + 1);
const build = (t: Awaited<ReturnType<typeof load>>, v: number, d: 'normal' | 'easy') => {
  const cfg = t.W.generateAllLevels().find((c: { id: string; secret?: boolean }) => c.id === id && !c.secret);
  t.G.setLayoutVariant(v);
  try { return (t.G.generateStage({ ...cfg, unlocked: true }, d).platforms as Array<{ x: number; y: number; width: number; height: number; type: string }>); } catch (e) { return `REFUSED ${String((e as Error).message).slice(0, 160)}`; } finally { t.G.setLayoutVariant(null); }
};
const key = (p: { x: number; y: number; width: number; height: number; type: string }) => `${p.type} x ${Math.round(p.x)}-${Math.round(p.x + p.width)} @${Math.round(p.y)} h ${p.height}`;
let moved = 0, rolls = 0;
for (const v of layouts) for (const d of ['normal', 'easy'] as const) {
  rolls++;
  const a = build(ta, v, d), b = build(tb, v, d);
  if (typeof a === 'string' || typeof b === 'string') { if (a !== b) { moved++; console.log(`L${v} ${d}: A ${typeof a === 'string' ? a : 'built'} | B ${typeof b === 'string' ? b : 'built'}`); } continue; }
  const ka = new Set(a.map(key)), kb = new Set(b.map(key));
  const gone = [...ka].filter((k) => !kb.has(k)), added = [...kb].filter((k) => !ka.has(k));
  if (gone.length || added.length) { moved++; console.log(`L${v} ${d}: A only [${gone.join('; ')}] | B only [${added.join('; ')}]`); }
}
console.log(`${id}: ${rolls} rolls, ${moved} differ (A ${A} vs B ${B})`);
