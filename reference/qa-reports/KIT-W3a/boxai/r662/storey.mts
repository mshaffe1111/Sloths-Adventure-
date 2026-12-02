import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { RealPlay } from '/home/user/Sloths-Adventure-/src/game/realPlay.ts';
import { loadSeedList } from '/home/user/Sloths-Adventure-/src/game/gen2/seedList.ts';
await loadSeedList('3-1');
const v = Number(process.argv[2]), y0 = Number(process.argv[3]), y1 = Number(process.argv[4]);
const rp = new RealPlay('3-1', v);
const st = rp.stage as any;
console.log('seed', st.gen2?.seed, 'levelWidth', st.config.levelWidth);
for (const p of (rp.platforms as any[]).filter((p) => p.y >= y0 && p.y <= y1).sort((a, b) => a.y - b.y || a.x - b.x))
  console.log(JSON.stringify(Object.fromEntries(Object.entries(p).filter(([, x]) => x === null || typeof x !== 'object').map(([k, x]) => [k, typeof x === 'number' ? Math.round(x) : x]))).slice(0, 260));
for (const vn of (rp.vines as any[]).filter((q) => q.bottomY >= y0 && q.topY <= y1)) console.log('vine', Math.round(vn.x), Math.round(vn.topY), Math.round(vn.bottomY), vn.vineType);
console.log('ropes', (rp.ropes as any[]).filter((r: any) => (r.y ?? r.topY ?? 0) >= y0 - 400 && (r.y ?? r.topY ?? 0) <= y1).length);
