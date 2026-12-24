// npx tsx says54.mts <repo>: each laid line (setting, x, who, text) of LEVEL_54, for trace.py. A line that waits on a moment has `on`: its x is only the floor
const m = await import(process.argv[2] + '/src/game/direct/level54.ts');
const out: unknown[] = [];
for (const setting of ['normal', 'easy'] as const) for (const b of m.LEVEL_54.layouts[0][setting].beats) for (const s of b.says ?? []) out.push({ setting, x: s.x, who: s.story ?? 'teach', text: s.text, ...(s.on ? { on: s.on } : {}) });
console.log(JSON.stringify(out));
