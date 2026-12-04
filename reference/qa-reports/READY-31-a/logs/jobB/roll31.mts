// trace: the roll JSON darkHarness.test.ts hashes, for seeds given, on a tree (draft mode on the landing base, toy mode on a listed head)
import { createHash } from 'node:crypto';
import fs from 'node:fs';
const [tree, mode, out, ...seeds] = process.argv.slice(2);
await import(`${tree}/src/game/headlessDom.ts`);
if (mode === 'draft') { const d = await import(`${tree}/tools/engine/draft.ts`); d.readyDraft('3-1'); }
const H = await import(`${tree}/src/game/gen2/darkHarness.ts`);
const { generateAllLevels } = await import(`${tree}/src/game/worldsData.ts`);
const { generateStage, setLayoutVariant } = await import(`${tree}/src/game/stageGenerator.ts`);
const roll = (seed: number, d: 'normal' | 'easy') => {
  setLayoutVariant(seed);
  try {
    const st = generateStage({ ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true }, d);
    return JSON.stringify({ p: st.platforms.map((q: any) => [q.x, q.y, q.width, q.height]), z: st.zones ?? [], s: [st.spawnX, st.spawnY, st.exitTotemX, st.exitTotemY] });
  } finally { setLayoutVariant(null); }
};
const res: Record<string, string> = {};
for (const k of seeds) { const [s, d] = k.split(':'); const j = mode === 'real' ? roll(+s, d as any) : await H.onDarkToy(() => roll(+s, d as any)); res[k] = j; console.log(k, createHash('sha256').update(j).digest('hex').slice(0, 16), j.length); }
fs.writeFileSync(out, JSON.stringify(res));
