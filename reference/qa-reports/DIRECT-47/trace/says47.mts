// Usage: npx tsx says47.mts <repoOrWorktree> -> each laid line (setting, x, who, text) of LEVEL_47 (4-7), and World 4's wayside line for
// 4-7 at its halfway spot (MARKS_47.half: the bar's 'half', directLevel47.test.ts) in the words the page shows (DIRECT-46's says46.mts, pointed at 4-7)
const root = process.argv[2];
const m = await import(root + '/src/game/direct/level47.ts');
const w = await import(root + '/src/game/wayside.ts');
const dl = await import(root + '/src/game/dotLinesData.ts');
const out: any[] = [];
for (const setting of ['normal', 'easy'] as const) {
  for (const b of m.LEVEL_47.layouts[0][setting].beats) for (const s of b.says ?? []) out.push({ setting, x: s.x, who: s.story ?? (s.teach ? 'teach' : '?'), text: s.text });
  const way = w.stageLine(4, 7);
  // (the page shows the row's phone text, dotLinesData.ts 'way.4-7' column 5, when it has one)
  const shown = dl.DOT_LINES.find((r: any) => r[0] === 'way.4-7')?.[5] ?? way.text;
  out.push({ setting, x: m.MARKS_47[setting].half.x, who: way.who, text: shown });
}
console.log(JSON.stringify(out));
