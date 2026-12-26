/**
 * WHAT HANGS IN THE AIR, level by level (hang.ts has the rule): npx tsx tools/engine/hangcheck.ts [--stages 7-1,7-2 | --world 7] [--json file]
 * Every direct level on both settings, as it is built; a generated one on its first layout. Prints each stone that rests on nothing, the largest first: where, how big, how far under it the next thing is.
 * A list for the eye, no gate yet (the lead, 12-24: the gate comes after World 7, with Worlds 1 to 6 on a known list).
 */
import '../../src/game/headlessDom.ts';
import fs from 'node:fs';
(globalThis as Record<string, unknown>).Image = class {
  onload: null | (() => void) = null; onerror: null | (() => void) = null; width = 1; height = 1; naturalWidth = 1; naturalHeight = 1; complete = true;
  set src(_u: string) { this.onload?.(); } decode() { return { then: (ok: () => void) => ok() }; }
};
const { generateAllLevels } = await import('../../src/game/worldsData.ts'), { generateStage, setLayoutVariant } = await import('../../src/game/stageGenerator.ts'), { easyStage } = await import('../../src/game/easyMode.ts'), { withGoals } = await import('../../src/game/goals.ts');
const { stagePaintInput } = await import('./paintStage.ts'), { groundBanks, groundCeilings, groundSoil } = await import('../../src/game/protoArt.ts'), { unwalled } = await import('../../src/game/courtWall.ts');
const { boxesOf, hanging } = await import('./hang.ts'), { climbLook } = await import('../../src/game/climbStone.ts');
const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; }, only = arg('--stages')?.split(','), world = arg('--world');
const levels = generateAllLevels().filter((c) => !c.secret && (only ? only.includes(c.id) : !world || c.id.startsWith(`${world}-`)));
if (!levels.length) { console.log('hangcheck: no such level'); process.exit(1); }
const all: Array<Record<string, unknown>> = [];
for (const c of levels) {
  const seen = new Map<string, { q: ReturnType<typeof hanging>[number]; on: string[] }>(); let note = '';
  for (const setting of ['normal', 'easy'] as const) {
    setLayoutVariant(1); let st; try { st = withGoals(generateStage({ ...c, unlocked: true }, setting)); if (setting === 'easy') st = easyStage(st); } finally { setLayoutVariant(null); }
    // (what the painter runs on down out of sight, as the screen has it: a bank hung over open space ends at its own foot)
    const runs = new Set<number>(); if (stagePaintInput(st, c)) { const P = unwalled(st.platforms); for (const { p, pts } of groundSoil(groundBanks(P), undefined, groundCeilings(P))) if (Math.max(...pts.map((q) => q[1])) >= p.y + p.height + 60) runs.add(p.id); }
    const { boxes, rooms } = boxesOf(st as unknown as Parameters<typeof boxesOf>[0], runs, (v) => climbLook(v, Number(c.id.split('-')[0])) === 'column');
    note = `${boxes.filter((b) => b.look).length} stones, ${boxes.filter((b) => b.held === 'ground').length} go down as ground${rooms.length ? `; not judged, inside a room its own piece paints: ${rooms.join(', ')}` : ''}${st.platforms.length && !boxes.length ? '; ALL its boxes are drawn by a piece: judged by the eye alone' : ''}`;
    for (const q of hanging(boxes)) { const k = `${q.name} ${q.x} ${q.y}`, had = seen.get(k); if (had) had.on.push(setting); else seen.set(k, { q, on: [setting] }); }
  }
  console.log(`${c.id}: ${seen.size ? `${seen.size} hang` : 'nothing hangs'} (${note})`);
  for (const { q, on } of [...seen.values()].sort((a, b) => b.q.w * b.q.h - a.q.w * a.q.h)) {
    console.log(`   ${q.look.padEnd(10)} ${q.name}, ${q.w} x ${q.h}, at x ${q.x} to ${q.x + q.w}, y ${q.y} to ${q.y + q.h}; ${q.over ? `its foot stands over air from x ${q.over[0]} to ${q.over[1]}; ` : ''}${q.thin ? 'stands only on stone too thin for it; ' : ''}${q.gap === Infinity ? 'nothing under it at all' : `${q.gap} px of air down to ${q.under}`}${on.length < 2 ? ` (${on[0]} only)` : ''}`);
    all.push({ stage: c.id, on, ...q });
  }
}
if (arg('--json')) fs.writeFileSync(arg('--json')!, JSON.stringify(all, null, 1));
