// DIRECT-48: the laid lines' spots, both settings (trace.py's spots.json): Dot's three lines, by the level file's own says
import { LEVEL_48 } from '../../../../src/game/direct/level48.ts';
const out: Array<{ setting: string; x: number; who: string; text: string }> = [];
for (const s of ['normal', 'easy'] as const) for (const b of LEVEL_48.layouts[0][s].beats) for (const q of b.says ?? []) out.push({ setting: s, x: q.x, who: q.teach ? 'teach' : 'story', text: q.text });
console.log(JSON.stringify(out));
