// what stands round a place: id setting x0 x1 y0 y1
import type { Setting } from '../../../../../src/game/direct/lay.ts';
await import('../../../../../src/game/headlessDom.ts');
const { chairToy } = await import('../../../../../src/game/direct/chairsToy.ts'); const { toyLayoutOf } = await import('../../../../../src/game/threadFixtureStage.ts'); const { RealPlay } = await import('../../../../../src/game/realPlay.ts'); const { setDifficulty } = await import('../../../../../src/game/difficulty.ts');
const [id, s, a, b, c, d] = process.argv.slice(2), lay = toyLayoutOf(id); setDifficulty(s as Setting);
const sim = lay ? chairToy(id, lay as never, s as Setting) : new RealPlay(id, 1), [x0, x1, y0, y1] = [a, b, c, d].map(Number), R = Math.round;
for (const q of sim.platforms) if (q.x < x1 && q.x + q.width > x0 && q.y < y1 && q.y + q.height > y0) console.log(`${q.type} ${R(q.x)}-${R(q.x + q.width)} y${R(q.y)} h${R(q.height)}`);
for (const v of sim.vines) if (v.x > x0 && v.x < x1 && v.topY < y1 && v.bottomY > y0) console.log(`vine ${v.vineType} x${R(v.x)} ${R(v.topY)}..${R(v.bottomY)}`);
const st = sim.stage as never as { checkpoints?: Array<{ x: number; y: number }>; exitTotemX: number; exitTotemY: number }; console.log('flags', st.checkpoints?.map((q) => `${R(q.x)},${R(q.y)}`).join(' '), 'exit', st.exitTotemX, st.exitTotemY);
process.exit(0);
