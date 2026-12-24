// DIRECT-56: the laid lines' spots, both settings (trace.py's spots.json), by the level file's own says
import { LEVEL_56 } from '../../../../src/game/direct/level56.ts';
const out: Array<{ setting: string; x: number; who: string; text: string }> = [];
for (const s of ['normal', 'easy'] as const) for (const b of LEVEL_56.layouts[0][s].beats) for (const q of b.says ?? []) out.push({ setting: s, x: q.x, who: q.story ?? 'teach', text: q.text });
console.log(JSON.stringify(out));
