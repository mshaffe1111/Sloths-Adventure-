/**
 * ENG-CHIME2: walk Pokey toward every chimed gust lane on every BUILT stage (direct/registry.ts DIRECT_LEVELS, both settings) from the side
 * he comes from (his spawn's side of the lane), in the real engine (RealPlay, one 30 fps frame at each place), and note where its chime
 * first rings. At each place the clock is set to the lane's next warning (a gust whistling in), so the only thing that decides whether it
 * rings there is where he stands. The stages come from the builds, never a typed list.
 *
 *   npx tsx tools/engine/chimeWalk.ts      one line per chime: stage, setting, chime, pole x, lane, near edge, first ring x, entered x
 */
import '../../src/game/headlessDom.ts';
import { RealPlay } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { zoneState, type Zone } from '../../src/game/zones.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import { PHYS } from '../../src/game/physics.ts';

export interface ChimeWalk {
  stage: string;
  setting: Setting;
  chime: number;
  poleX: number;
  lane: [number, number];
  /** +1: he comes from the left (the lane's x0 is its near edge); -1: from the right (x1) */
  from: 1 | -1;
  nearEdge: number;
  /** the first place on his walk where the chime rang (undefined: it never rang before the edge) */
  firstRing?: number;
  /** where he enters the lane on this walk (its near edge, reached in STEP px strides) */
  entered: number;
  /** the least lead a warning needs (px): the lane's whole warning at his full run (z.warn s x PHYS.maxRun), so a gust that starts to warn
   *  as he first hears it has warned its whole length before he can be in it */
  needs: number;
}

/** how far back he starts, and his stride between places (px) */
export const WALK_FROM = 1600;
export const STEP = 20;

/** the next moment at or after t when the lane is warning (the gust whistling in): its chimes swing and ring */
function nextWarn(z: Zone, t: number): number {
  for (let u = t; u < t + z.period + 1; u += 1 / 30) if (zoneState(z, u).phase === 'warn') return u;
  throw new Error(`no warning in a whole cycle of the lane at ${z.x0}`);
}

const cfg = (id: string) => ({ ...generateAllLevels().find((l) => l.id === id)!, unlocked: true });

/** every chime on every built stage, walked toward its lane */
export function chimeWalks(): ChimeWalk[] {
  const out: ChimeWalk[] = [];
  try {
    for (const setting of ['normal', 'easy'] as const) {
      setDifficulty(setting);
      for (const id of Object.keys(DIRECT_LEVELS).sort()) {
        const probe = new RealPlay(id, 1, cfg(id));
        const chimes = probe.w4?.w4?.chimes ?? [];
        chimes.forEach((c: { x: number; y: number; zone: number }, i: number) => {
          // a fresh play for each chime: nothing another chime's walk did carries over
          const sim = new RealPlay(id, 1, cfg(id));
          const z: Zone = sim.stage.zones![c.zone];
          const from: 1 | -1 = sim.stage.spawnX <= z.x0 ? 1 : -1;
          const nearEdge = from === 1 ? z.x0 : z.x1;
          const rang: number[] = sim.w4!.chimeRang;
          let t = 1;
          let firstRing: number | undefined;
          for (let d = WALK_FROM; d > 0 && firstRing === undefined; d -= STEP) {
            const x = nearEdge - from * d;
            t = nextWarn(z, t + 0.7);
            sim.t = t;
            sim.fly(x, c.y - 60, 0, 0);
            const before = rang[i];
            sim.frame();
            if (rang[i] !== before) firstRing = x;
          }
          out.push({ stage: id, setting, chime: i, poleX: c.x, lane: [z.x0, z.x1], from, nearEdge, firstRing, entered: nearEdge, needs: Math.round(z.warn * PHYS.maxRun) });
        });
      }
    }
  } finally {
    setDifficulty('normal');
  }
  return out;
}

if (process.argv[1]?.endsWith('chimeWalk.ts')) {
  const rows = chimeWalks();
  for (const r of rows) {
    const lead = r.firstRing === undefined ? -1 : r.from * (r.nearEdge - r.firstRing);
    const before = lead < 0 ? 'NEVER before the edge' : `${lead} px before the edge, needs ${r.needs}: ${lead >= r.needs ? 'ok' : 'LATE'}`;
    console.log(`${r.stage} ${r.setting.padEnd(6)} chime ${r.chime}: pole x ${r.poleX}, lane ${r.lane[0]}..${r.lane[1]} from the ${r.from === 1 ? 'left' : 'right'}, near edge ${r.nearEdge}, first rings at x ${r.firstRing ?? '-'} (${before}), enters at x ${r.entered}`);
  }
  const lead = (r: ChimeWalk) => (r.firstRing === undefined ? -1 : r.from * (r.nearEdge - r.firstRing));
  const ok = rows.filter((r) => lead(r) >= r.needs).length;
  const never = rows.filter((r) => lead(r) < 0).length;
  console.log(`# chimes ${rows.length} in-time ${ok} late ${rows.length - ok - never} never ${never}`);
}
