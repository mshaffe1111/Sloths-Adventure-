import '../src/game/headlessDom.ts';
import { readyDraft } from '../tools/engine/draft.ts';
readyDraft('3-1');
const { RealPlay } = await import('../src/game/realPlay.ts');
const [seed, x, y] = process.argv.slice(2).map(Number);
const st: any = new RealPlay('3-1', seed).stage;
for (const v of st.vines ?? []) if (v.bottomY > y - 200 && v.topY < y + 500) console.log('V', JSON.stringify(v).slice(0, 220));
console.log('turns', JSON.stringify(st.gen2.tower.turns.filter((t: any) => t.to > y - 200 && t.from < y + 500)));
console.log('route', JSON.stringify((st.gen2.tower.route ?? []).filter((p: any) => p.y > y - 100 && p.y < y + 450)).slice(0, 900));
