import '../src/game/headlessDom.ts';
import { readyDraft } from '../tools/engine/draft.ts';
readyDraft('3-1');
const { RealPlay } = await import('../src/game/realPlay.ts');
const [seed, x, y, r] = process.argv.slice(2).map(Number);
const st: any = new RealPlay('3-1', seed).stage;
for (const p of st.platforms) if (p.y > y - 250 && p.y < y + (r||450) && p.x < x + 700 && p.x + p.width > x - 700) console.log('P', p.id, p.x, p.y, p.width, p.height, p.type, p.style ?? '', p.hurt ? 'HURT' : '', p.crumble ? 'crumble' : '');
for (const v of st.vines ?? []) if (v.y + (v.length ?? v.height ?? 0) > y - 250 && v.y < y + 450 && Math.abs(v.x - x) < 700) console.log('V', JSON.stringify(v).slice(0, 160));
for (const z of st.zones ?? []) { const s = JSON.stringify(z); if (s.includes('"y"') && Math.abs((z.y ?? z.y0 ?? 0) - y) < 500) console.log('Z', s.slice(0, 200)); }
for (const f of st.gen2.falls) if (f.y > y - 250 && f.y < y + 450) console.log('F', JSON.stringify(f));
for (const f of st.gen2.drops) if (f.lipY > y - 250 && f.lipY < y + 450) console.log('D', JSON.stringify(f));
for (const f of st.gen2.fills) if (f.y > y - 250 && f.y < y + 450) console.log('fill', JSON.stringify(f).slice(0,160));
