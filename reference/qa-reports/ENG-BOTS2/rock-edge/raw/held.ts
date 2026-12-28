/** where he is when he is HELD in the rock (ENG-BOTS2): npx tsx tools/inspect/held.ts <level> <x of the end> <side> */
import '../../src/game/headlessDom.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
const [id, X, side] = [process.argv[2], Number(process.argv[3]), Number(process.argv[4])]; setDifficulty('normal'); const r = new RealPlay(id, 1); delete (r.e as { loseLife?: unknown }).loseLife; r.safe = false; for (let i = 0; i < 5; i++) r.frame({});
const q = r.platforms.find((o) => o.type === 'solid' && o.height >= 50 && Math.abs((side < 0 ? o.x : o.x + o.width) - X) < 2)!, p = r.p, e = r.e as any; console.log(id, 'rock', q.x, q.y, q.width, q.height, 'level', r.stage.config.levelWidth, r.stage.config.levelHeight); r.fly(X + side * 14, q.y - 60, side * 150, 900);
let was = ''; for (let i = 0; i < 40 * 30; i++) { r.frame(i % 60 < 40 ? (side < 0 ? { right: true } : { left: true }) : { press: i % 60 === 40, jump: true }); if (i % 45 === 0 || i < 4) { const now = `x ${Math.round(p.x)} y ${Math.round(p.y)} ${p.grounded ? 'stands' : p.swim ? 'swims' : 'air'} hp ${p.hp} lives ${e.lives} over ${e.isGameOver} in rock ${r.inRock(p.x, p.y)?.id ?? '-'} paused ${e.paused ?? ''}`; if (now !== was) console.log((i / 30).toFixed(1), now); was = now; } if (i > 600 && i % 300 !== 0) continue; }
