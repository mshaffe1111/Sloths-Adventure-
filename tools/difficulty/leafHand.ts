/**
 * A HUMAN HAND ON THE ROOF LEAF (ENG-W6LEAF): the shared hand (hand.ts, version 1.1, its habits untouched and read from there) says it cannot cross by liana,
 * so this is its reader for one: he hangs on a leaf's vine, sees it is open, goes a little late, flicks to the next vine and keeps his thumb up (the leaf
 * under his feet), or does not. In the real engine, `--n` times a hand and a leap, each leaf from shut.
 *   npx tsx tools/difficulty/leafHand.ts 6-82 [--setting normal|easy] [--hands sure,ordinary,child] [--n 300] [--chain]
 * WHAT IT COUNTS, in 100: `on` he has the next vine; `stood` he came down dry on a root or the far bank; `swam` he missed, came down in the light and swam out, nothing lost; `gray` the
 * dark had him, a heart (Easy: put back). `--chain`: from the first vine to the far bank, back on from wherever he swims out; how many times the gray has him.
 * READ IT AS ROUGH: the habits are guesses. KEEPS, how often a hand remembers to keep its thumb up, is mine and a guess too.
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import { HABITS, HANDS, VERSION, type Who } from './hand.ts';
import { RealPlay, withFixtureConfig, type Pad } from '../../src/game/realPlay.ts';
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts';
import { threadFixtureLevel } from '../../src/game/threadFixtureStage.ts';
import { ROOF_TOYS } from '../../src/game/direct/roofLeafHarness.ts';
import type { DirectLayout } from '../../src/game/direct/lay.ts';
import type { RoofLeafRow } from '../../src/game/roofLeaf.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { waysOut, type OpenWaterRow } from '../../src/game/openWater.ts';
import type { RoofLeafPiece } from '../../src/game/pieces/roofLeafPiece.ts';

export type Setting = 'normal' | 'easy';
export const KEEPS: Record<Who, number> = { sure: 0.98, ordinary: 0.88, child: 0.7 };
const DT = 1 / 30;
export interface LeapRead { on: number; stood: number; swam: number; gray: number; secs: number }
type E = { pieces: Array<{ kind: string }>; pieceHost: never; pricedFall(...a: unknown[]): boolean; swungOff?: number; vineCooldownTimer: number };

/** one toy or level with roof leaves in it, open for a hand */
export function opened<T>(id: string, setting: Setting, fn: (r: RealPlay, piece: RoofLeafPiece) => T, lay?: (s: Setting) => DirectLayout): T {
  setDifficulty(setting);
  const toy = lay ? ([id, lay] as const) : ROOF_TOYS.find(([i]) => i === id), go = () => { const r = new RealPlay(id, 1); r.safe = false; return fn(r, (r.e as unknown as E).pieces.find((q) => q.kind === 'roofLeaf') as unknown as RoofLeafPiece); };
  if (!toy) return go();
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: toy[1]('normal'), easy: toy[1]('easy') }] };
  try { return withFixtureConfig(threadFixtureLevel(id), go); } finally { delete DIRECT_LEVELS[id]; }
}
const rng = (seed: number) => { let r = seed; return () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296; };

/** him on leaf i's vine, every leaf as at a flag, by the engine's own catch */
function hang(r: RealPlay, piece: RoofLeafPiece, i: number): void {
  const e = r.e as unknown as E, L = piece.leaves[i], p = r.p;
  piece.respawn(e.pieceHost);
  Object.assign(p, { x: L.vine.x - 20, y: L.vine.foot + 6, vx: 100, vy: 0, grounded: false, climbing: false, hanging: false, isVineSwinging: false, swim: undefined, leapt: undefined, invincibleTimer: 0, hp: p.maxHp ?? p.hp });
  e.swungOff = undefined; e.vineCooldownTimer = 0; r.died = false;
  r.frame({ right: true });
  if (!p.isVineSwinging) throw new Error(`leaf ${i}: its vine did not take him`);
}
/** `chain`: he goes on till the far bank; otherwise one leap, off leaf `from` */
export function leaps(r: RealPlay, piece: RoofLeafPiece, from: number, who: Who, n: number, seed = 58, chain = false): LeapRead {
  const H = HANDS[who], rnd = rng(seed + from * 977), out: LeapRead = { on: 0, stood: 0, swam: 0, gray: 0, secs: 0 }, e = r.e as unknown as E, p = r.p, own = e.pricedFall;
  const bankX = (r.stage as unknown as { openWater: OpenWaterRow[] }).openWater.find((w) => piece.leaves[from].light.x > w.x0 && piece.leaves[from].light.x < w.x1)!;
  let gray = false;
  e.pricedFall = (...a: unknown[]) => { gray = true; return own.apply(e, a); };
  try {
    for (let c = 0; c < n; c++) {
      gray = false;
      hang(r, piece, from);
      const dir = 1;
      let on = from, t = 0, wait = NaN, press = -1, keep = false, again = NaN, wet = false, swim = NaN, tries = 0, end = '', way: 1 | -1 = 1, turn = 0;
      const fresh = () => { wait = NaN; press = -1; again = NaN; };
      let blind = rnd() < 1 / H.early ? 0.1 + rnd() * 0.8 : NaN, held = 0;
      for (let k = 0; k < 90 / DT && !end; k++, t += DT) {
        const pad: Pad = {};
        if (p.isVineSwinging) {
          const i = piece.leaves.findIndex((q) => q.vineId === p.swingVineId);
          if (i !== on) { on = i; if (!chain) { end = 'on'; break; } fresh(); held = 0; blind = rnd() < 1 / H.early ? 0.1 + rnd() * 0.8 : NaN; }
          held += DT;
          if (piece.now[i].k >= 0.98 && Number.isNaN(wait)) wait = held + HABITS.see + rnd() * H.late;
          if (held >= wait || held >= blind) { if (!(held >= wait)) blind = NaN; pad.right = pad.press = pad.jump = true; press = 0; keep = rnd() < KEEPS[who]; again = NaN; }
        } else if (p.swim) {
          if (!wet) { wet = true; swim = 0; }
          swim += DT;
          // (he sees where the light goes, late, and swims for the wood there; gone under it he goes on, and comes back to it from its far side)
          const L = piece.leaves[on], off = (o: { x: number; width: number }) => Math.max(0, o.x - L.last, L.last - o.x - o.width), o = [...waysOut(bankX, r.platforms)].sort((a, b) => off(a) - off(b))[0];
          const side = p.x < o.x ? 1 : p.x > o.x + o.width ? -1 : way;
          if (side !== way) turn = turn || swim + rnd() * H.late;
          if (swim > HABITS.see && (side === way || swim >= turn)) { way = side; turn = 0; }
          if (swim > HABITS.see) pad[way > 0 ? 'right' : 'left'] = true;
        } else if (p.grounded) {
          if (p.x > bankX.x1 - 4) { end = wet ? 'swam' : chain ? 'on' : 'stood'; break; }
          if (!chain || p.x < bankX.x0 + 4) { end = chain ? 'back' : wet ? 'swam' : 'stood'; break; }
          // (on a root in the chain: under the next vine, and up)
          const L = piece.leaves.find((q) => q.vine.x > p.x - 130 && Math.abs(q.vine.x - p.x) < 200);
          press += DT;
          if (L && Math.abs(L.vine.x - p.x) < 40 && press > 0.4 + rnd() * H.late) { pad.press = pad.jump = pad.up = true; press = 0; }
          else if (L) pad[L.vine.x > p.x ? 'right' : 'left'] = Math.abs(L.vine.x - p.x) > 20;
        } else {
          // (in the air: the thumb the way he goes, and up if he remembers; if he let it go and sees he is falling short, he flicks again and keeps it)
          press += DT;
          pad.right = dir > 0;
          pad.jump = keep || press < HABITS.hold;
          const to = piece.leaves.filter((q) => q.vine.x > p.x + 30).sort((a, b) => a.vine.x - b.vine.x)[0];
          if (!keep && p.vy > 0 && Number.isNaN(again)) again = press + HABITS.again + rnd() * H.late * 0.5;
          if (!keep && press >= again && to && p.y < to.vine.foot + 60) { pad.press = pad.jump = true; keep = true; }
        }
        r.frame(pad);
        if (gray) { if (!chain) { end = 'gray'; break; } out.gray++; if (++tries > 12) { end = 'lost'; break; } gray = false; hang(r, piece, from); on = from; wet = false; fresh(); held = 0; blind = NaN; }
        if (wet && !p.swim && p.grounded) wet = !chain;
        if (k > 60 / DT) end = 'lost';
      }
      if (chain) { if (end === 'back') { out.swam++; } else if (end !== 'lost') out.on++; } else out[end === 'on' || end === 'swam' || end === 'stood' ? end : 'gray']++;
      out.secs += t / n;
    }
  } finally { e.pricedFall = own; }
  return out;
}

/** two heavy leaves over gray, `gap` px from vine to vine, the second's foot `drop` px under the first's: a leap the sweep lays and reads */
export function pairLayout(gap: number, drop: number): DirectLayout {
  const LAND = 770, TOP = 784, x0 = 1000, foot = 610, x1 = x0 + gap + 900, r = Math.min(320, gap + 40), leaf = (x: number, f: number, last: number): RoofLeafRow => ({ vine: { x, top: f - 290, foot: f }, light: { x: x + gap / 2, r, last }, kind: 'heavy' });
  const v = x0 + 60, root = v + gap + 60;
  return { width: x1 + 900, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: x1 + 500, floor: LAND }, beats: [{ name: 'a pair', x0: 0, x1: x1 + 900,
    floors: [{ x0: 0, x1: x0 - 120, y: LAND }, { x0: x0 - 120, x1: x0, y: 720 }, { x0, x1, y: TOP + 260 }, { x0: x1, x1: x1 + 900, y: LAND }], flags: [{ x: 400, floor: LAND }],
    water: [{ kind: 'gray', x0, x1, y: TOP, bed: TOP + 260, roots: [{ x0: root, x1: root + 160, up: 22 }] }], roofLeaves: [leaf(v, foot, Math.min(root + 80, v + gap / 2 + r)), { ...leaf(v + gap, foot + drop, root + 80), fresh: true }] }] };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; };
  const id = process.argv[2], setting = arg('setting', 'normal') as Setting, n = Number(arg('n', '300')), hands = arg('hands', 'sure,ordinary,child').split(',') as Who[], chain = process.argv.includes('--chain');
  if (process.argv.includes('--sweep')) {
    // (how far apart, and how much lower the next one hangs: in 100, who has it)
    console.log(`TWO HEAVY LEAVES, ${setting}, ${n} leaps a hand: in 100, who has the next vine (${hands.join(' / ')}); '-': the rows refuse it`);
    const drops = arg('drops', '20,40,60,80,100').split(',').map(Number);
    console.log(`apart   ${drops.map((d) => `${d} lower`.padEnd(16)).join('')}`);
    for (const gap of arg('gaps', '240,260,280,300,320,340,360,380').split(',').map(Number)) {
      const row = drops.map((drop) => { try { return opened('6-81', setting, (r, piece) => hands.map((who) => Math.round((100 * leaps(r, piece, 0, who, n).on) / n)).join(' / '), () => pairLayout(gap, drop)); } catch (e) { if (!/cannot|can take|under|past|within/.test((e as Error).message)) throw e; return '-'; } });
      console.log(`${gap} px  ${row.map((q) => q.padEnd(16)).join('')}`);
    }
    process.exit(0);
  }
  console.log(`THE HAND ON THE ROOF LEAVES OF ${id}, ${setting}, ${n} ${chain ? 'chains' : 'leaps'} a hand (habits: hand.ts ${VERSION}). Rough: guesses`);
  opened(id, setting, (r, piece) => {
    const of = piece.leaves.map((_, i) => i).filter((i) => piece.leaves[i].kind !== 'stuck' && (!chain || i === 0));
    for (const i of of) for (const who of hands) {
      const q = leaps(r, piece, i, who, n, 58, chain), pc = (v: number) => `${Math.round((100 * v) / n)}`;
      console.log(chain ? `chain from leaf ${i} ${who.padEnd(8)} over ${pc(q.on)} in 100, back on the near bank ${pc(q.swam)}; the gray had him ${(q.gray / n).toFixed(2)} times a crossing; ${q.secs.toFixed(1)} s`
        : `leaf ${i} at x ${piece.leaves[i].vine.x} (${piece.leaves[i].kind}) ${who.padEnd(8)} on ${pc(q.on)}, stood ${pc(q.stood)}, swam ${pc(q.swam)}, gray ${pc(q.gray)}; ${q.secs.toFixed(1)} s`);
    }
  });
}
