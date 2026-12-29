/** one part of 8-3's level by an ordinary hand in the real engine, every catch written out (ENG-W5E): npx tsx tools/difficulty/troopPart.ts <2..8> [react s] */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { TROOP_TOY, troopPartLayout } from '../../src/game/direct/troopHarness.ts';
import type { TroopPiece } from '../../src/game/pieces/troopPiece.ts';
const part = Number(process.argv[2]), react = Number(process.argv[3] ?? 0.3);
for (let n = 1; n <= 5; n++) { let s = n * 7919; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const r = chairToy(TROOP_TOY, (q) => troopPartLayout(q, part, true), 'normal'), t = r.e.pieces.find((q: { kind: string }) => q.kind === 'troop') as unknown as TroopPiece, rows = t.row.monkeys; let lean = false, due = 0, was = false, key = '', since = 0, press = 0, hp0 = r.p.hp;
for (let f = 0; f < 30 * 40; f++) { const now = r.t, id = t.by >= 0 ? `m${t.log.filter((q) => q.what === 'catch').length}` : ''; if (id !== key) { key = id; since = now; due = 0; was = false; lean = false; }
 let right = false, left = false; if (id) { if (t.cue && !was && !due) due = now + react + 0.07 + (rnd() - 0.5) * 0.12; was = t.cue; if (due && now >= due) { press = 2; due = 0; was = true; } if (now - since > 1.5 && !t.cue && !rows[t.by].back) lean = true; right = lean; }
 else if (!t.fly && r.p.grounded) { const first = rows.filter((m) => m.first && m.y < r.p.y && m.y > r.p.y - 420).sort((a, b) => Math.abs(a.x - r.p.x) - Math.abs(b.x - r.p.x))[0]; const to = first?.x ?? 1e9; right = r.p.x < to - 10; left = r.p.x > to + 10; if (!first || (t.log.at(-1)?.what === 'down' && rows[t.log.at(-1)!.who + 2]?.sits)) break; }
 const jump = press === 2; if (press) press--; r.frame({ right, left, press: jump }); }
console.log(n, r.t.toFixed(1), 'hp', hp0, r.p.hp, t.log.map((l) => `${l.t.toFixed(1)} ${l.what} ${l.who + 1}`).join(', ')); }
