/** WHICH STORY PICTURES A PLAYER SEES WITH NO PAINTING OF THEIR OWN behind them (DIRECT-62, 12-24), by world, upright and sideways, counted with the step the story player itself takes (storyDirect.ts directedScene,
 * plateData.ts withWorldPlate). A tool that draws scenePanels alone shows pictures nobody sees.   npx tsx tools/story-delivery/unpainted.ts */
import '../../src/game/headlessDom.ts';
const G = '../../src/game/'; const m = await import(G+'sceneList.ts'), d = await import(G+'storyDirect.ts'); const { FINDS } = await import(G+'finds.ts');
const ctx: any = { bossName: () => 'Stone Idol Golem', finds: (FINDS as any[]).map((f) => f.id), thornHeart: true }; const n: any = {}; let all = 0;
for (const s of m.sceneList()) { const P = m.scenePanels(s as any, ctx), dirs = d.directScene(P); P.forEach((p: any, i: number) => { all++; for (const wide of [false, true]) { const z = d.directedScene(p.scene, dirs[i], wide, p.speaker); if (!z.plate && !z.card) ((n[`w${z.world} ${wide ? 'sideways' : 'upright'}`] ??= {})[s.id] ??= []).push(i); } }); }
console.log('pictures', all); for (const k of Object.keys(n).sort()) console.log(k, Object.entries(n[k]).map(([a, b]) => `${a}: ${(b as number[]).join(',')}`).join(' | '));
