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
