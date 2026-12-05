import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import fs from 'node:fs';
import { setDifficulty } from '/home/user/Sloths-Adventure-/src/game/difficulty.ts';
import { RealPlay } from '/home/user/Sloths-Adventure-/src/game/realPlay.ts';
import { findRoute } from '/home/user/Sloths-Adventure-/tools/inspect/route.ts';
import { findBeats, sampleRoute } from '/home/user/Sloths-Adventure-/tools/inspect/beats.ts';
import { piecesUsed, MOVE_CHANNEL } from '/home/user/Sloths-Adventure-/tools/difficulty/score.ts';
import { gatesOpened } from '/home/user/Sloths-Adventure-/src/game/vineField.ts';
const table = JSON.parse(fs.readFileSync('/home/user/Sloths-Adventure-/reference/design/meter-coverage.json', 'utf8'));
const id = process.argv[2] ?? '3-1';
const all = new Map<string, Set<string>>();
for (const setting of ['normal', 'easy'] as const) for (const seed of [1, 2, 3]) {
  setDifficulty(setting);
  const rp = new RealPlay(id, seed);
  const st = gatesOpened(rp.stage as any) as any;
  const route = findRoute(st, [], { steps: true });
  const samples = sampleRoute(route);
  const br = findBeats(st, route, samples);
  for (const p of piecesUsed(st, route, br.beats, !!(rp.e as any).follow)) (all.get(p) ?? all.set(p, new Set()).get(p)!).add(`${setting[0]}${seed}`);
  const z = br.beats.filter((b) => b.letter === 'Z' || b.letter === 'V' || b.letter === 'C');
  const sum = new Map<string, number>();
  for (const b of z) { const key = `${b.letter} ${b.fam} | ${b.what.replace(/[\d.]+/g, '#')}`; sum.set(key, (sum.get(key) ?? 0) + 1); }
  console.log(`${id} ${setting} ${seed}: moves ${[...new Set(route.segs.map((s) => s.kind))].filter((k) => !(MOVE_CHANNEL as any)[k]).join(',') || '-'} unchannelled; zones ${(st.zones ?? []).map((q: any) => `${q.kind}${q.glow ? '(glow)' : ''}[${q.x0},${q.x1}] lights ${q.lights?.length ?? 0} clock ${(q.lights ?? []).filter((l: any) => l.clock).length}`).join(' ')}`);
  for (const [k2, n] of sum) console.log(`   ${n} x ${k2}`);
  console.log(`   enemies ${[...new Set((st.enemies ?? []).map((e: any) => e.type))].join(',')} cast ${((rp.e as any).cast?.members ?? []).map((m: any) => m.def?.id ?? m.def?.name).join(',')}`);
}
for (const [p, s] of [...all].sort()) console.log(`${p}: ${[...s].join(' ')}  bot=${table.pieces[p]?.bot ? 'Y' : '-'} channel=${table.pieces[p]?.channel ? 'Y' : '-'}`);
