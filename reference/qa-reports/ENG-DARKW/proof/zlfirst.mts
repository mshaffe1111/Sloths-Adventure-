// does 3-1's dark fallback fire on his first frames (the zone loop's x-only "close", engine.ts:2005)? the real engine, draft 3-1 seed 1
import '../../../../src/game/headlessDom.ts';
import { readyDraft } from '../../../../tools/engine/draft.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { RealPlay } from '../../../../src/game/realPlay.ts';
readyDraft('3-1');
const r = new RealPlay('3-1', 1, { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true });
const e = r.e as unknown as { guide: (t: string, ...a: unknown[]) => unknown; gameTime: number };
const said: string[] = [];
const g = e.guide.bind(e);
e.guide = (t: string, ...a: unknown[]) => { said.push(`${e.gameTime.toFixed(2)} s x ${Math.round(r.p.x)} y ${Math.round(r.p.y)}: ${t}`); return g(t, ...a); };
for (let i = 0; i < 90; i++) r.frame();
console.log(said.join('\n') || 'nothing said in 3 s');
