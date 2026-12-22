// DIRECT-51: what must be read on the page, both settings (trace.py's spots.json): the laid lines' spots, by the level file's own says; and the
// pieces' lessons (`by`: his x by which it must be up, the first of that thing on the only road: the lead, 12-22, a missing one goes red)
import { LEVEL_51, MARKS_51 } from '../../../../src/game/direct/level51.ts';
import { W5_TEACH } from '../../../../src/game/w5Kit.ts';
const out: Array<{ setting: string; x: number; who: string; text: string; by?: number }> = [];
for (const s of ['normal', 'easy'] as const) {
  for (const b of LEVEL_51.layouts[0][s].beats) for (const q of b.says ?? []) out.push({ setting: s, x: q.x, who: q.story ?? 'teach', text: q.text });
  const M = MARKS_51[s];
  for (const [text, by] of [[W5_TEACH.stump, M.stumps.road.x], [W5_TEACH.bloom, M.ponds[0].x0], [W5_TEACH.trolley, M.trolleys[0].x0]] as const) out.push({ setting: s, x: by, by, who: 'lesson', text });
}
console.log(JSON.stringify(out));
