/** 8-3's find in the real engine (ENG-W5E): can he get to the snail, is it only on purpose, and does he come down again? npx tsx tools/difficulty/troopFind.ts */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { TROOP_TOY, troopPartLayout } from '../../src/game/direct/troopHarness.ts';
import type { TroopPiece } from '../../src/game/pieces/troopPiece.ts';
const L = troopPartLayout('normal', 3, true), i = L.beats[0].troop!.monkeys.findIndex((m) => m.lifts), up = L.beats[0].troop!.monkeys[i].lifts!, out: string[] = [];
for (let k = 0; k <= 20; k++) { // (he lets go k twentieths of the way from the middle of the swing to its top, every time)
  const r = chairToy(TROOP_TOY, (q) => troopPartLayout(q, 3, true), 'normal'), t = r.e.pieces.find((q: { kind: string }) => q.kind === 'troop') as unknown as TroopPiece; let was = 0, last = -1, end = '', cue = -1;
  for (let f = 0; f < 30 * 40 && !end; f++) {
    const m = t.by, ph = (t as unknown as { phase: number }).phase, mine = m === i - 1, at = (Math.PI / 2) * (k / 20), press = m >= 0 && f - last > 12 && (mine ? was < at && ph >= at && ph < Math.PI : m === i - 2 && cue >= 0 && f - cue === 11); if (press) last = f; if (m !== i - 2) cue = -1; else if (t.cue && cue < 0) cue = f; was = ph;
    const first = t.row.monkeys[i - 2]; r.frame({ press, right: m < 0 && !t.fly && r.p.x < first.x - 8, left: m < 0 && !t.fly && r.p.x > first.x + 8 });
    if (!t.fly && t.by < 0 && r.p.grounded && Math.abs(r.p.y - up.y) < 6) { end = `UP at ${r.p.x.toFixed(0)}`; let g = 0; while (g++ < 300 && !(r.p.grounded && r.p.y > up.y + 100)) r.frame({ right: true }); end += `, then walked right: at ${r.p.x.toFixed(0)}, ${(r.p.y - up.y).toFixed(0)} under it, hearts ${r.p.hp}`; }
    else if (!t.fly && t.by < 0 && r.p.grounded && t.log.some((l) => l.what === 'down' && l.who === i - 1)) end = `on the bough below`;
  }
  out.push(`${k}/20: ${end || 'nowhere'}; ${t.log.filter((l) => l.what === 'back').length} times back, ${t.log.filter((l) => l.what === 'set').length} lost | ${t.log.map((l) => `${l.t.toFixed(1)} ${l.what} ${l.who + 1}`).join(", ").slice(0, 200)}`);
}
console.log(out.join('\n'));
