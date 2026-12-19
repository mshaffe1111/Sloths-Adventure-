// REL-44: a direct level's LAID lines (its says rows as the stage carries them: proto.hints) for both settings, as JSON, so a page play's
// card lines can be checked against them (each shown, and where). usage: npx tsx laidlines.ts 4-4 > laid-4-4.json
import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { generateStage } from '../../../../src/game/stageGenerator.ts';
const id = process.argv[2];
const c = generateAllLevels().find((l) => l.id === id)!;
const out: Record<string, unknown[]> = {};
for (const s of ['normal', 'easy'] as const) {
  const st: any = generateStage({ ...c, unlocked: true }, s);
  out[s] = (st.proto?.hints ?? []).map((h: any) => ({ x: h.x, beforeX: h.beforeX, band: h.band, teach: h.teach, thing: h.thing, story: h.story, text: h.text, pad: h.pad }));
}
console.log(JSON.stringify(out));
// (and the stage's chimes and its wind zones, for the page plays' chime check)
const st2: any = generateStage({ ...c, unlocked: true }, 'normal');
console.error(JSON.stringify({ chimes: st2.proto?.w4?.chimes ?? [], zones: (st2.zones ?? []).map((z: any, i: number) => ({ i, kind: z.kind, x0: z.x0, x1: z.x1, dir: z.dir })) }));
