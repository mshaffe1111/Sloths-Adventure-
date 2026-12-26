// DIRECT-51: the laid lines' spots, both settings (trace.py's spots.json), by the level file's own says
import { LEVEL_51 } from '../../../../src/game/direct/level51.ts';
const out: Array<{ setting: string; x: number; who: string; text: string }> = [];
for (const s of ['normal', 'easy'] as const) for (const b of LEVEL_51.layouts[0][s].beats) for (const q of b.says ?? []) out.push({ setting: s, x: q.x, who: q.story ?? 'teach', text: q.text });
console.log(JSON.stringify(out));
