// Usage: npx tsx says.mts <repoOrWorktree> -> prints each laid line (setting, x, who, text) of LEVEL_36 (3-6)
const root = process.argv[2];
const m = await import(root + '/src/game/direct/level36.ts');
const out: any[] = [];
const walk = (o: any, setting: string) => {
  if (!o || typeof o !== 'object') return;
  if (Array.isArray(o.says)) for (const s of o.says) out.push({ setting, x: s.x, who: s.story ?? (s.teach ? 'teach' : '?'), text: s.text });
  for (const k of Object.keys(o)) if (k !== 'says') walk(o[k], setting);
};
for (const L of m.LEVEL_36.layouts) { walk(L.normal, 'normal'); walk(L.easy, 'easy'); }
console.log(JSON.stringify(out));
