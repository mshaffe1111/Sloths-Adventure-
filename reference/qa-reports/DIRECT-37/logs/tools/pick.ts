import '../../../../../src/game/headlessDom.ts';
import { generateStage } from '../../../../../src/game/stageGenerator.ts';
import { generateAllLevels } from '../../../../../src/game/worldsData.ts';
import { pickupCheck } from '../../../../../src/game/petalPass.ts';
const cfg = { ...generateAllLevels().find((l) => l.id === '3-7')!, unlocked: true };
for (const s of ['normal', 'easy'] as const) { const st = generateStage(cfg, s); const e = pickupCheck(st); console.log(s, e); for (const c of st.collectibles) if (e.some((m) => m.includes(`#${c.id} `) || m.endsWith(`#${c.id}`))) console.log(c.type, c.id, c.x, c.y); }
import { validateStage } from '../../../../../src/game/levelCheck.ts';
for (const s of ['normal', 'easy'] as const) { const st = generateStage(cfg, s); const e = validateStage(st as never, { rooms: false }).errors; console.log(s, e); const ids = [...e.join(' ').matchAll(/#(\d+)/g)].map((m) => +m[1]); for (const c of st.collectibles) if (ids.includes(c.id)) console.log(c.type, c.id, c.x, c.y); }
