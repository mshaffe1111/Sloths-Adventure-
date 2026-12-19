// Usage: npx tsx says46.mts <repoOrWorktree> -> each laid line (setting, x, who, text) of LEVEL_46 (4-6), and World 4's wayside line for
// 4-6 at its halfway spot, in the words the page shows (X.half: the bar's 'half', directLevel46.test.ts) as Pokey's (DIRECT-45's says45.mts, pointed at 4-6)
const root = process.argv[2];
const m = await import(root + '/src/game/direct/level46.ts');
const w = await import(root + '/src/game/wayside.ts');
const dl = await import(root + '/src/game/dotLinesData.ts');
const out: any[] = [];
const walk = (o: any, setting: string) => {
  if (!o || typeof o !== 'object') return;
  if (Array.isArray(o.says)) for (const s of o.says) out.push({ setting, x: s.x, who: s.story ?? (s.teach ? 'teach' : '?'), text: s.text });
  for (const k of Object.keys(o)) if (k !== 'says') walk(o[k], setting);
};
for (const L of m.LEVEL_46.layouts) { walk(L.normal, 'normal'); walk(L.easy, 'easy'); }
const way = w.stageLine(4, 6);
// (the page shows the row's phone text, dotLinesData.ts 'way.4-6' column 5, when it has one)
const shown = dl.DOT_LINES.find((r: any) => r[0] === 'way.4-6')?.[5] ?? way.text;
for (const setting of ['normal', 'easy']) out.push({ setting, x: m.X.half, who: way.who, text: shown });
console.log(JSON.stringify(out));
