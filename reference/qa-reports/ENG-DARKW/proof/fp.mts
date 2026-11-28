// the 3-1 draft's rolls 1-6 x both settings, fingerprinted; with --toy, played on darkHarness's toy row
import '../kit/src/game/headlessDom.ts';
const root = process.argv[2];
const { readyDraft, readied } = await import(`${root}/tools/engine/draft.ts`);
if (readied !== '3-1') readyDraft('3-1');
const { generateAllLevels } = await import(`${root}/src/game/worldsData.ts`);
const { generateStage, setLayoutVariant } = await import(`${root}/src/game/stageGenerator.ts`);
const on = process.argv.includes('--toy') ? (await import(`${root}/src/game/gen2/darkHarness.ts`)).onDarkToy : async (f: () => unknown) => f();
const { createHash } = await import('node:crypto');
for (let seed = 1; seed <= 6; seed++) for (const d of ['normal', 'easy']) {
  const s = await on(() => { setLayoutVariant(seed); try { const st = generateStage({ ...generateAllLevels().find((c: any) => c.id === '3-1' && !c.secret)!, unlocked: true }, d); return JSON.stringify({ p: st.platforms.map((q: any) => [q.x, q.y, q.width, q.height]), z: st.zones ?? [] }); } finally { setLayoutVariant(null); } });
  console.log(seed, d, createHash('sha1').update(s as string).digest('hex').slice(0, 10));
}
