import '../tree/tools/engine/draft.ts';
import { RealPlay } from '../tree/src/game/realPlay.ts';
const [seed, x0, x1, y0, y1] = process.argv.slice(2).map(Number);
const st: any = new RealPlay('3-1', seed).stage;
for (const q of st.platforms as any[]) if (q.x + q.width >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1) console.log(`#${q.id} ${Math.round(q.x)}-${Math.round(q.x + q.width)}@${Math.round(q.y)} h${q.height} ${q.type}${q.pit ? ' pit:' + q.pit : ''}`);
const legs = st.gen2.tower.route.legs as any[]; for (const l of legs) if (l.entry.y <= y1 && l.exit.y >= y0) console.log('leg', l.uid, JSON.stringify(l.entry), JSON.stringify(l.exit));
for (const v of st.vines as any[]) if (v.x >= x0 && v.x <= x1 && v.bottomY >= y0 && v.topY <= y1) console.log('vine', v.x, v.topY, v.bottomY, v.vineType);
