/**
 * 7-6's LAST FLOOR PLAYED BY A HUMAN HAND (DIRECT-58), on the real engine, in its gray toy (direct/palmHarness.ts); the shared hand's three (tools/difficulty/hand.ts HANDS).
 * It says which WAYS of playing the row get him out and how often: spending his tiles one by one, and the ways that must not do (running straight on), or may (a jump, the leaf).
 *   npx tsx tools/difficulty/palmHand.ts [--n 100]
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { DT, type Pad } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { PALM, PALM_ROW, PALM_TOY, palmToyLayout, type PalmDials } from '../../src/game/direct/palmHarness.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { FacePiece } from '../../src/game/pieces/facePiece.ts';
import type { CrackPiece } from '../../src/game/pieces/crackPiece.ts';
import { CRACK } from '../../src/game/crackTile.ts';
import { HANDS, type Who } from './hand.ts';

/** panic: runs straight on, and as the floor goes he jumps twice and opens his leaf; both: spends, and then that. spend: he leaves each tile as late as he dares; run: straight on to the wall; stay: he stands on the finger; still: he stops on the first tile; hops: runs, then hops at the wall; leaf: runs, jumps twice off the last tile and opens his leaf */
export type Way = 'spend' | 'run' | 'stay' | 'still' | 'hops' | 'leaf' | 'panic' | 'both';
export interface Palmed { out: boolean; /** s from his foot on the finger to the palm under him, or to the miss */ t: number; /** s he had no floor under him before the palm took him */ air: number; /** s left on his last tile when it came (under 0: none) */ hp: number; seconds: number; trace?: string[] }

export function playPalm(setting: Setting, way: Way, who: Who, seed: number, dials: PalmDials = PALM[setting], trace = false): Palmed {
  const sim = chairToy(PALM_TOY, (s) => palmToyLayout(s, s === setting ? dials : PALM[s]), setting), of = (k: string) => (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === k);
  const face = of('face') as unknown as FacePiece, crack = of('crack') as unknown as CrackPiece, late = HANDS[who].late, T = PALM_ROW, lines: string[] = [];
  let r = seed * 7919 + 13; const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
  const p = sim.p, palm = sim.platforms.find((q) => q.id === face.rows[0].stone)!, tiles = crack.rows.map((c) => sim.platforms.find((q) => q.id === c.tile)!), b = T.bank + dials.finger, end = b + dials.tiles * dials.tile;
  sim.stand(T.bank - 90, T.floor - T.sill);
  const hp0 = p.hp; let trod = NaN, air = 0, off = 0, over = 0, at = -1, since = 0, go = 0, press = 0, jumps = 0, flick = 0;
  // when he means to leave a tile: the ones he has to spend, less a margin he feels for, and his lateness on top
  const leave = () => CRACK.hold * 0.62 + rnd() * late;
  for (let k = 0; k < 14 / DT; k++) {
    const on = sim.e.standingOnId, i = tiles.findIndex((q) => q.id === on), pad: Pad = {}, t = sim.t - trod;
    if (Number.isNaN(trod) && on === face.rows[0].ask) trod = sim.t;
    if (on === palm.id) { if (!off) { off = sim.t; } }
    if (off) { const y = sim.t; if (p.x > end + 40 && p.grounded && p.y < T.floor - T.up + 2) return { out: true, t: off - trod, air, hp: p.hp - hp0, seconds: y - trod, ...(trace ? { trace: lines } : {}) }; if (p.y < T.floor - T.up + 4) pad.right = true; }
    else {
      if (!p.grounded && !Number.isNaN(trod)) air += DT;
      if (i >= 0 && i !== at) { at = i; since = sim.t; go = leave(); over = rnd() * late * 0.5 * 285; }
      // (he means to stop on its middle, and his thumb comes up late: he slides on, on to the next one if it is that late)
      const last = dials.tiles - 1, far = (n: number) => Math.min(end - 24, b + (n + 0.5) * dials.tile + over - 14);
      if (Number.isNaN(trod)) pad.right = p.x < T.bank + (dials.finger - T.wall) / 2;
      else if (way === 'stay') { if (p.x < T.bank + dials.finger / 2) pad.right = true; }
      else if (way === 'still') { if (p.x < b + 40) pad.right = true; }
      else if (way === 'spend' || way === 'both') {
        // (off the finger as he feels it go; then to each tile's far side, and over when he dares no longer)
        if (at < 0) { if (t > 0.1 + rnd() * late * 0.5 || p.x > T.bank + dials.finger - 20) pad.right = true; }
        else if (sim.t - since > go && at < last) pad.right = true;
        else if (p.x < far(at)) pad.right = true;
      } else pad.right = p.x < end - 24;
      if (way === 'hops' && p.x > end - 60) { if (p.grounded && flick <= 0) { pad.press = pad.jump = true; flick = 0.1 + rnd() * late; press = 0.28; } else if (press > 0) pad.jump = true; press -= DT; flick -= DT; }
      if (way === 'leaf' && at === last && p.x > end - 60) { flick += DT; if (jumps === 0 && sim.t - since > 0.5 + rnd() * late) { pad.press = pad.jump = true; jumps = 1; flick = 0; } else if (jumps === 1 && flick > 0.3) { pad.press = pad.jump = true; jumps = 2; flick = 0; } else if (jumps) pad.jump = true; }
      // (the floor is going, or gone: up, up again, and the leaf held)
      if ((way === 'panic' || way === 'both') && at === last) { flick += DT; if (jumps === 0 && sim.t - since > CRACK.hold - 0.05 - 0.25 + rnd() * late) { pad.press = pad.jump = true; jumps = 1; flick = 0; } else if (jumps === 1 && flick > 0.3) { pad.press = pad.jump = true; jumps = 2; flick = 0; } else if (jumps) pad.jump = true; }
    }
    sim.frame(pad);
    if (trace && k % 4 === 0) lines.push(`${(Number.isNaN(trod) ? -1 : sim.t - trod).toFixed(2)} x ${Math.round(p.x)} y ${Math.round(p.y)} hp ${p.hp} on ${on === palm.id ? 'palm' : i >= 0 ? `tile ${i + 1}` : on} face ${face.runs[0].phase} palm ${Math.round(palm.y)}`);
    // (a miss: he is back on the bank)
    if (!Number.isNaN(trod) && !off && sim.t - trod > 0.5 && p.x < T.bank + 5 && p.y < T.floor) return { out: false, t: sim.t - trod, air, hp: p.hp - hp0, seconds: sim.t - trod, ...(trace ? { trace: lines } : {}) };
  }
  return { out: false, t: NaN, air, hp: p.hp - hp0, seconds: 14, ...(trace ? { trace: lines } : {}) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : undefined; }, n = Number(arg('n') ?? 100);
  if (arg('trace')) { const [s, w, h] = arg('trace')!.split(',') as [Setting, Way, Who]; console.log(playPalm(s, w, h, Number(arg('seed') ?? 1), PALM[s], true)); process.exit(0); }
  for (const s of ['normal', 'easy'] as const) {
    const d: PalmDials = { ...PALM[s], ...JSON.parse(arg(s) ?? '{}') };
    console.log(s, JSON.stringify(d));
    for (const way of ['spend', 'both', 'run', 'stay', 'still', 'hops', 'leaf', 'panic'] as const) for (const who of ['sure', 'ordinary', 'child'] as const) {
      if (who !== 'ordinary' && (way === 'run' || way === 'stay' || way === 'still')) continue;
      const all = Array.from({ length: way === 'run' || way === 'stay' || way === 'still' ? 5 : n }, (_, k) => playPalm(s, way, who, k + 1, d)), t = all.filter((q) => q.out).map((q) => q.t).sort((a, b) => a - b);
      console.log(`  ${way.padEnd(6)} ${who.padEnd(9)} out ${all.filter((q) => q.out).length} of ${all.length}; the palm has him ${t[t.length >> 1]?.toFixed(2) ?? '-'} s after the finger; in the air ${(all.reduce((a, q) => a + q.air, 0) / all.length).toFixed(2)} s; hp ${Math.min(...all.map((q) => q.hp))}`);
    }
  }
}
