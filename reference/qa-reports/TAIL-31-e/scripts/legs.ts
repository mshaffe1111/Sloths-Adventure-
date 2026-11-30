import '/tmp/claude-0/-home-user-Sloths-Adventure-/19ff624a-c77f-5a2f-8282-4f4d252d54af/scratchpad/tree/tools/engine/draft.ts';
import { RealPlay } from '/tmp/claude-0/-home-user-Sloths-Adventure-/19ff624a-c77f-5a2f-8282-4f4d252d54af/scratchpad/tree/src/game/realPlay.ts';
const [seed, y0, y1] = process.argv.slice(2).map(Number);
const st: any = new RealPlay('3-1', seed).stage; const g = st.gen2;
for (const l of g.tower.route.legs) if (Math.max(l.entry.y, l.exit.y) >= y0 && Math.min(l.entry.y, l.exit.y) <= y1) { const s = g.sections.find((q: any) => q.uid === l.uid); console.log(l.uid, s?.template, JSON.stringify(l.entry), JSON.stringify(l.exit), JSON.stringify(Object.fromEntries(Object.entries(l).filter(([k]) => !['entry','exit','uid','x0','x1','s0','len'].includes(k))))); }
console.log('drops', JSON.stringify((g.drops ?? []).filter((d: any) => JSON.stringify(d).match(/"y\d?":(\d+)/) && (d.y ?? d.y0 ?? d.from ?? 0) >= y0 && (d.y ?? d.y0 ?? d.from ?? 0) <= y1)).slice(0, 500));
