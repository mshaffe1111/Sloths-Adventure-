/** the HELD ones: he stands in the rock; he turns round and walks out the way he came: does he get out? (ENG-BOTS2) */
import '../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
setDifficulty('normal'); for (const f of [1, 2, 3, 4]) for (const l of fs.readFileSync(`${process.argv[2]}/ef-${f}.jsonl`, 'utf8').trim().split('\n')) { const row = JSON.parse(l); for (const b of row.bad ?? []) if (b.how === 'HELD') {
  const r = new RealPlay(row.id, 1); delete (r.e as { loseLife?: unknown }).loseLife; r.safe = false; for (let i = 0; i < 5; i++) r.frame({}); const p = r.p, q = r.platforms.find((o) => o.id === b.rock)!, inn = b.side < 0 ? { right: true } : { left: true }, out = b.side < 0 ? { left: true } : { right: true }; r.fly(b.x + b.side * 14, q.y - 60, b.side * 150, 900);
  for (let i = 0; i < 90; i++) r.frame(inn); const at = `x ${Math.round(p.x)} y ${Math.round(p.y)}`, was = !!r.inRock(p.x, p.y); let n = 0; for (; n < 300 && r.inRock(p.x, p.y); n++) r.frame(out); console.log(row.id, 'x', b.x, 'after 3 s pressing in:', at, was ? 'in rock' : 'clear', '| turned round:', r.inRock(p.x, p.y) ? 'STILL IN' : `out after ${(n / 30).toFixed(1)} s at x ${Math.round(p.x)} y ${Math.round(p.y)}`, 'hp', p.hp, 'lives', (r.e as { lives?: number }).lives); } }
