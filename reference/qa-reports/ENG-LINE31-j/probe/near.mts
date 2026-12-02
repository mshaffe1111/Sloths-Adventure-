import '../../../../src/game/headlessDom.ts';
import { generateAllLevels } from '../../../../src/game/worldsData.ts';
import { buildGen2Stage } from '../../../../src/game/gen2/pipeline.ts';
import { LISTED } from '../../../../src/game/gen2/listed.ts';
const cfg = { ...generateAllLevels().find((c) => c.id === '3-1' && !c.secret)!, unlocked: true };
const [seed, x0, x1, y0, y1] = process.argv.slice(2).map(Number);
const st = buildGen2Stage({ config: cfg, kit: LISTED['3-1'].kit(), seed, difficulty: 'normal' });
for (const p of st.platforms.filter((q) => q.x < x1 && q.x + q.width > x0 && q.y > y0 && q.y < y1).sort((a, b) => a.y - b.y)) console.log(p.id, p.x, p.x + p.width, '@' + p.y, 'h' + p.height, p.style, p.pit ?? '');
