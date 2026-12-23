/** how late may a thumb set out from the lip at 6-5's two long runs, and still be past the watch or in the next basket: the bots' own run, D s after the look is over */
import '../../src/game/headlessDom.ts';
import { RealPlay } from '../../src/game/realPlay.ts'; import { setDifficulty } from '../../src/game/difficulty.ts'; import { floorUnder } from '../../src/game/basketRow.ts';
for (const set of ['normal', 'easy'] as const) { setDifficulty(set); const sim = new RealPlay('6-5', 1); sim.safe = false; const p = sim.p as any, w = (sim.e as any).pieces.find((q: any) => q.kind === 'basket'), all = sim.platforms as any[];
  const rows = [w.rows.find((r: any) => r.row.free === 2.2 && !r.row.breaks || r.row.otters.length === 4), w.rows.at(-1)];
  for (const [i, r] of rows.entries()) { const b = w.baskets.filter((q: any) => w.rows[q.row] === r)[i === 0 ? 1 : 0], y = b.home.y, fl = all.find((f) => f.type === 'solid' && f.y === y && b.home.x > f.x && b.home.x < f.x + f.width), lip = fl.x + fl.width - 25, next = w.baskets.filter((q: any) => w.rows[q.row] === r && q.home.x > lip)[0], end = next && i === 1 ? next.home.x : r.row.x1;
    const out: string[] = [];
    for (let D = 0; D <= 3.4; D += 0.1) { w.respawn((sim.e as any).pieceHost); p.x = lip; p.y = y; p.vx = p.vy = 0; p.grounded = true; p.hp = 5; p.invincibleTimer = 0; w.caught = null; for (const q of w.baskets) { q.x = q.home.x; q.y = q.home.y; q.left = q.gone = false; } b.x = lip; w.worn = b; w.wornT = 1; r.done = false; r.clock = r.t.first + r.t.ears + r.t.look - 0.02;
      let t = 0, res = 'none'; for (let k = 0; k < 300; k++, t += 1 / 30) { const to = all.filter((q) => q.type === 'solid' && !q.broken && !q.bed && q.x + q.width > p.x + 8 && q.x < p.x + 300 && q.y > p.y - 190 && q.y < p.y + 200).sort((a, c) => a.x - c.x)[0], step = all.some((q) => q.type === 'solid' && q.x > p.x && q.x < p.x + 44 && q.y < p.y - 6 && q.y > p.y - 120);
        const go = t >= D, pad: any = !go ? {} : p.grounded ? (w.worn || !floorUnder(all, p.x + 22, p.y, 60) || step ? { right: true, jump: true, press: true } : { right: true }) : { right: true, jump: true, press: !!to && p.vy > 0 && p.y > to.y - 12 && p.x < to.x - 4 };
        const hp = p.hp; sim.frame(pad); if (w.caught) { res = 'caught'; break; } if (p.hp < hp || p.y > 1602) { res = 'gray'; break; } if ((w.worn && w.worn === next) || p.x > end + 4) { res = 'ok@' + (t - D).toFixed(1); break; } }
      out.push(`${D.toFixed(1)}:${res}`); }
    console.log(set, i ? 'THE LID' : 'ONE BREATH', 'lip', Math.round(lip), 'to', Math.round(end), '|', out.join(' ')); } }
