// KIT-W3b box 7: what lies between 3-2.teach.glow's said point and C's first lit patch (enemies, hurt hollows), seed 2 Normal
import '../../../../src/game/headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { STAGE_32 } from '../../../../src/game/gen2/worlds/w3.ts';
if (readied !== STAGE_32) readyDraft(STAGE_32);
const st: any = buildStage(STAGE_32, Number(process.env.SEED ?? 2), (process.env.D ?? 'normal') as 'normal');
const tip = st.gen2.fills.find((f: any) => f.what === '3-2.teach.glow');
console.log('spawn', st.spawnX, 'glow tip x', tip?.x, tip?.section);
for (const f of st.gen2.fills) if (f.role === 'enemy' && f.x > tip.x - 50 && f.x < tip.x + 2500) console.log(' enemy fill', f.what, f.section, f.socket, Math.round(f.x), Math.round(f.y));
for (const p of st.platforms) if (p.pit === 'hurt' && p.x > tip.x - 500 && p.x < tip.x + 2500) console.log(' hurt pit', p.x, p.width, p.y);
for (const r of st.ropes) if (r.look === 'root' && r.x1 > tip.x && r.x0 < tip.x + 3000) console.log(' root', r.x0, r.x1);
for (const z of st.zones) for (const l of z.lights ?? []) if (!l.sleep && l.x > tip.x && l.x < tip.x + 2500) console.log(' awake light', l.x, l.r);
