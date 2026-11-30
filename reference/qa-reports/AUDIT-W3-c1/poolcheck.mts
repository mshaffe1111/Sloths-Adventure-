// AUDIT-W3-c1 check (b): every exported SectionTemplate in src/game/gen2/worlds/w3*.ts is in some World 3 pool (w3Manifest + every w3 kitLib)
import { readdirSync } from 'node:fs';
const root = process.argv[2];
const dir = `${root}/src/game/gen2/worlds`;
const files = readdirSync(dir).filter((f) => /^w3.*\.ts$/.test(f) && !f.endsWith('.test.ts'));
const pools = new Map<string, Set<string>>();
const tmpl: { file: string; name: string; id: string }[] = [];
const isT = (v: any) => v && typeof v === 'object' && typeof v.id === 'string' && Array.isArray(v.pieces) && v.entry;
for (const f of files) {
  const m: any = await import(`${dir}/${f}`);
  for (const [k, v] of Object.entries(m)) { if (isT(v)) tmpl.push({ file: f, name: k, id: (v as any).id }); else if (Array.isArray(v)) (v as any[]).forEach((x, i) => { if (isT(x)) tmpl.push({ file: f, name: `${k}[${i}]`, id: x.id }); }); }
  for (const [k, v] of Object.entries(m)) if (typeof v === 'function' && /^kitLib|^w3World$/.test(k)) {
    try { const kit = (v as any)(); pools.set(`${f}:${k}`, new Set(kit.manifest.sections.map((s: any) => s.id))); } catch (e) { console.log(`kit ${k} threw ${(e as Error).message}`); }
  }
}
console.log(`pools: ${[...pools].map(([k, s]) => `${k}(${s.size})`).join(', ')}`);
const seen = new Set<string>(); const uniq = tmpl.filter((t) => !seen.has(t.id) && seen.add(t.id)); tmpl.length = 0; tmpl.push(...uniq);
let miss = 0;
for (const t of tmpl) { const inP = [...pools].filter(([, s]) => s.has(t.id)).map(([k]) => k.split(':')[1]); if (!inP.length) { miss++; console.log(`NO POOL: ${t.file} ${t.name} (id '${t.id}')`); } }
console.log(`COUNTS: ${tmpl.length} exported templates in ${files.length} files, ${tmpl.length - miss} in a pool, ${miss} in none`);
