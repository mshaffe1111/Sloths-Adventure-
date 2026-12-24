/**
 * 8-5's MOTH PLAYED BY A HUMAN HAND (ENG-W5F), on the real engine, in its gray toy (direct/mothHarness.ts). `wait`: he kicks, opens his leaf and comes down where she comes up, his thumb `late` s behind what
 * he sees; and the ways that must not do: `mash` (flicks as fast as he can, on and on), `run` (thumb held right, the leaf held, a flick the moment he hangs).
 *   npx tsx tools/difficulty/mothHand.ts [--n 40] [--trace way late seed]
 */
import '../../src/game/headlessDom.ts';
import { DT, type Pad } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { MOTH_GAP, MOTH_TOY, mothGapLayout } from '../../src/game/direct/mothHarness.ts';
import type { MothPiece } from '../../src/game/pieces/mothPiece.ts';

export type Way = 'wait' | 'mash' | 'run' | 'mashleaf';
export function playMoth(way: Way, late: number, seed: number, cap = 90, trace = false) {
  const sim = chairToy(MOTH_TOY, mothGapLayout, 'normal'), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'moth') as unknown as MothPiece, p = sim.p, m = piece.moths[0];
  let r = seed * 7919 + 13; const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
  const G = MOTH_GAP, edge = G.bank, far = edge + G.gap;
  sim.stand(edge - 200, 1000);
  // what he sees is `late` old
  const seen: Array<{ x: number; y: number; mx: number; my: number; mvx: number; mode: string; on: boolean }> = [], lag = Math.max(1, Math.round(late / DT));
  // (his place under the leaf: his hands a little over her as she comes up)
  let hung = 0, wish = 0.4 + rnd() * 0.5, hold = false, flick = 0, t0 = 0, err = (rnd() - 0.5) * 40, idle = 0;
  for (let k = 0; k < cap / DT; k++) {
    seen.push({ x: p.x, y: p.y, mx: m.x, my: m.y, mvx: m.vx, mode: m.mode, on: !!piece.on });
    if (p.grounded) p.hp = 5; // (his hearts are not what is asked here)
    const s = seen[Math.max(0, seen.length - 1 - lag)], pad: Pad = {};
    flick -= DT;
    const flickNow = () => { pad.press = pad.jump = true; hold = true; flick = 0.18 + rnd() * 0.05; };
    if (p.grounded && p.x > far) { const n = piece.log; return { over: true, t: sim.t - t0, misses: n.filter((l) => l.what === 'miss').length, takes: n.filter((l) => l.what === 'take').length, log: n }; }
    if (p.grounded) {
      hold = false; hung = 0; wish = 0.35 + rnd() * 0.5; err = (rnd() - 0.5) * 40;
      const ready = s.mode === 'wait';
      if (ready || p.x < edge - 60) pad.right = true;
      if (ready && p.x > edge - 34 - rnd() * 14) flickNow();
      if (!t0 && p.x > edge - 190) t0 = sim.t;
    } else if (piece.on) {
      hung += DT;
      pad.right = true; hold = false;
      if (way === 'mash' || way === 'mashleaf') { if (flick <= 0) flickNow(); }
      else if (hung > (way === 'run' ? late : Math.max(late, wish))) { flickNow(); hung = 0; }
    } else {
      hung = 0; wish = 0.35 + rnd() * 0.5;
      if (way === 'mash') { pad.right = true; if (flick <= 0) flickNow(); }
      else if (way === 'mashleaf') { pad.right = true; if (flick <= 0) flickNow(); else pad.jump = true; }
      else {
        pad.jump = hold;
        if (way === 'run') pad.right = true;
        else if (s.x > far - 210) pad.right = true;
        else { const lead = s.mx + s.mvx * (late + 0.15) + err - s.x - p.vx * 0.12; if (lead > 14) pad.right = true; else if (lead < -34) pad.left = true; }
      }
    }
    sim.frame(pad);
    if (trace && k % 3 === 0) console.log(`${sim.t.toFixed(2)} he ${Math.round(p.x)},${Math.round(p.y)} v ${Math.round(p.vx)},${Math.round(p.vy)} ${piece.on ? 'ON' : p.grounded ? 'floor' : 'air'} she ${m.mode} ${Math.round(m.x)},${Math.round(m.y)} ${pad.right ? 'R' : pad.left ? 'L' : '.'}${pad.press ? '!' : pad.jump ? '^' : ''} hp ${p.hp}`);
    idle++;
  }
  const n = piece.log;
  return { over: false, t: cap, misses: n.filter((l) => l.what === 'miss').length, takes: n.filter((l) => l.what === 'take').length, log: n };
}
if (process.argv[1]?.endsWith('mothHand.ts')) {
  const i = process.argv.indexOf('--trace');
  if (i > 0) { const q = playMoth(process.argv[i + 1] as Way, Number(process.argv[i + 2]), Number(process.argv[i + 3]), 14, true); console.log(q.over, q.log.map((l) => `${l.what} ${l.t.toFixed(1)} ${Math.round(l.x)},${Math.round(l.y)}`).join(' | ')); }
  else {
    const n = Number(process.argv[process.argv.indexOf('--n') + 1]) || 20, mid = (a: number[]) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
    for (const [way, late] of [['wait', 0.3], ['wait', 0.5], ['mash', 0.3], ['mashleaf', 0.3], ['run', 0.3]] as const) {
      const q = Array.from({ length: n }, (_, k) => playMoth(way, late, k + 1));
      console.log(`${way} ${late}: over ${q.filter((z) => z.over).length} of ${n}, first go ${q.filter((z) => z.over && !z.misses).length}, misses middle ${mid(q.map((z) => z.misses))} most ${Math.max(...q.map((z) => z.misses))}, s middle ${mid(q.map((z) => z.t)).toFixed(1)}, takes on the way over ${mid(q.filter((z) => z.over).map((z) => { const l = z.log.map((y) => y.what).lastIndexOf('miss'); return z.log.slice(l + 1).filter((y) => y.what === 'take').length; })) ?? '-'}`);
    }
  }
}
