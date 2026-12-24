/**
 * 7-4 PLAYED ON THE REAL ENGINE (DIRECT-58; direct/level74.ts), by the pad: his slide by its own practice hand (as slideTape.ts's), the ride by one that reads the lamps, the way back by one that climbs.
 *   npx tsx tools/difficulty/level74Hand.ts [normal|easy] [sure|late|child] [whole|ride] [seed]
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { LEVEL_74, level74Layout, MARKS_74 } from '../../src/game/direct/level74.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { HeadPiece } from '../../src/game/pieces/headPiece.ts';
import { HEAD } from '../../src/game/headRoll.ts';
import type { TwoBodiesPiece } from '../../src/game/pieces/twoBodiesPiece.ts';
import { KINDS, SLIDE } from '../../src/game/w7Slide.ts';

type Eng = { pieces: Array<{ kind: string }>; exitOn: boolean; statHeartsLost: number };
export const open74 = (set: Setting, whole = false): RealPlay => chairToy(LEVEL_74, (q) => level74Layout(q, !whole), set);
export const headOf = (r: RealPlay): HeadPiece => (r.e as unknown as Eng).pieces.find((q) => q.kind === 'head') as unknown as HeadPiece;

/** what a hand looks at: the headless play, or the running game on the page (tools/testlink/level74play.mjs) */
export interface Seen74 { e: unknown; p: { x: number; y: number; grounded: boolean; climbing?: boolean }; t: number; platforms: ReadonlyArray<{ id: number; x: number; y: number; width: number }> }
/** `sure` looks 0.3 s before he leans, `late` 0.9 (DIRECT-52's two); a child leans a moment late too, and one time in three the way of the floor he is ON, and misses one bar in five */
export type Who74 = 'sure' | 'late' | 'child';
interface SlideNow { phase: string; sim: { z: number; x: number; c: { speed: number }; sorted: ReadonlyArray<{ z: number; len: number; kind: keyof typeof KINDS; lanes: readonly number[] }> } }

/** THE HAND, asked once a step for its pad: the hall, his slide, the ride down */
export function hand74(r: Seen74, set: Setting, who: Who74, seed = 1): { pad(): Pad } {
  const e = r.e as Eng & { slideRun?: SlideNow | null }, k = e.pieces.find((q) => q.kind === 'head') as unknown as HeadPiece, M = MARKS_74[set];
  let rs = seed * 7919 + 13; const rnd = () => (rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0) / 4294967296;
  const two = e.pieces.find((q) => q.kind === 'twoBodies') as unknown as TwoBodiesPiece | undefined, B = M.bottom, after = who === 'sure' ? 9 : 27;
  let n = 0, wait = 0, floor = -1, since = 0, pressed = 0, plan = 0, sees = true, look = 9;
  const slide = (run: SlideNow): Pad => {
    // (slideTape.ts's sure one)
    const s = run.sim, v = s.c.speed, ahead = s.sorted.filter((o) => o.z + o.len > s.z && o.z < s.z + v * 1.3), block = ahead.find((o) => o.kind === 'head' || o.kind === 'column');
    let want = Math.round(s.x / SLIDE.lane) + 1;
    if (block?.lanes.includes(want)) want = [0, 1, 2].filter((l) => !block.lanes.includes(l)).sort((p, q) => Math.abs(p - want) - Math.abs(q - want))[0];
    const tx = (want - 1) * SLIDE.lane, pad: Pad = { left: tx < s.x - 0.1, right: tx > s.x + 0.1 };
    for (const o of ahead) {
      const dz = o.z - s.z;
      if ((KINDS[o.kind].beat === 'jump' || (o.kind === 'column' && o.lanes.includes(want))) && dz > 0 && dz < v * 0.2) pad.press = true;
      if (o.kind === 'beam' && dz < v * 0.35) pad.down = true;
    }
    return pad;
  };
  /** AT THE BOTTOM (after ENG-STEPFOOT's twoBodiesHand.ts): both home, on to the low palm, from there to the other, up on to the vine, and out along the edge */
  const up = (): Pad => {
    const pair = two!.pair, walk = (x: number, near = 6): Pad => (Math.abs(x - r.p.x) < near ? {} : x > r.p.x ? { right: true } : { left: true });
    if (r.p.climbing) return { up: true };
    if (r.p.y <= B.edge + 2) return { right: true };
    const palms = two!.row.palms.map((id) => r.platforms.find((q) => q.id === id)!), at = r.p.grounded ? palms.findIndex((q) => Math.abs(r.p.y - q.y) < 4 && Math.abs(r.p.x - q.x - q.width / 2) < q.width / 2 + 12) : -1;
    if (!r.p.grounded) return wait < 0 ? { ...walk(palms[-wait - 1].x + palms[-wait - 1].width / 2, 12), jump: true } : { up: true, jump: true };
    const hop = (k: number): Pad => { const q = palms[k], c = q.x + q.width / 2, d = c - r.p.x; wait = -k - 1; return { ...(d > 0 ? { right: true } : { left: true }), press: true, jump: true }; };
    if (wait < 0) wait = 0;
    if (pair.phase !== 'holds') return walk(B.x);
    if (at < 0) { const c = palms[0].x + palms[0].width / 2; if (pair.palms[0].phase !== 'low') return {}; return Math.abs(c - r.p.x) > 100 ? walk(c) : hop(0); }
    if (pair.palms[at].phase !== 'up' || (at && pair.vine < 1)) { wait = 0; return {}; }
    if (wait++ < after) return {};
    if (!at) return hop(1);
    wait = 1; return { up: true, press: true, jump: true };
  };
  const pad = (): Pad => {
    n++;
    if (two && r.p.y > M.all[M.all.length - 1].y + 200) return up();
    const run = e.slideRun;
    if (run && run.phase === 'slide') return slide(run);
    if (run && run.phase === 'hall' && r.p.x < 3300) return { right: true, press: n % 36 === 0, jump: n % 36 < 12 };
    if (run && (run.phase === 'crack' || run.phase === 'fall')) return {};
    if (k.on === 'waits') return { right: true };
    if (k.on === 'done') return {};
    const b = k.ball, f = M.path[Math.min(b.k, M.path.length - 1)], next = M.path[Math.min(b.k + 1, M.path.length - 1)];
    if (b.k !== floor) { floor = b.k; since = 0; sees = who !== 'child' || rnd() > 0.2; plan = who === 'child' && rnd() < 0.33 ? f.way : next.way; look = who === 'sure' ? 9 : 27 + (who === 'child' ? Math.round(rnd() * 18) : 0); }
    since++;
    let to: number = b.look; if (b.asleep) to = f.way; else if (!b.air && since > look) to = plan;
    const near = f.bar && !b.air && b.dir === f.way && b.stun <= 0 ? f.bar - (b.x - f.x) * f.way : 1e9, hop = sees && near > 0 && near < Math.abs(b.vx) * 0.3 && Math.abs(b.vx) > 60;
    pressed = hop ? pressed + 1 : 0;
    return { right: to > 0, left: to < 0, ...(hop ? { jump: true, press: pressed === 1 } : {}) };
  };
  return { pad };
}

export interface Ride74 { down: boolean; /** s of the whole run, and when each floor began */ s: number; floors: number[]; wrong: number; bars: number; hopped: number; lost: number; at: string }
export function ride74(set: Setting, who: Who74, whole = false, seed = 1, cap = 260): Ride74 {
  const r = open74(set, whole), k = headOf(r), h = hand74(r, set, who, seed), e = r.e as unknown as Eng, floors: number[] = [];
  let n = 0;
  for (; n < cap * 30 && k.on !== 'done'; n++) { r.frame(h.pad()); if (k.on !== 'waits' && k.ball.k >= floors.length) floors.push(n / 30); }
  const c = (w: string) => k.log.filter((q) => q.what === w).length;
  return { down: k.on === 'done', s: n / 30, floors, wrong: c('bump'), bars: c('bar'), hopped: c('over'), lost: e.statHeartsLost, at: `${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}` };
}

/** from the floor under this vine's opening up to the floor the head left: seconds, or NaN */
export function climb74(set: Setting, vine: number): number {
  const r = open74(set), M = MARKS_74[set], v = M.vines[vine], f = M.all[v.from], low = M.all[v.from + 1], k = headOf(r), way = f.way as 1 | -1;
  // (the first floor's stopper is out once a head has rolled)
  const plug = r.platforms.find((q) => q.id === k.row.plug); if (plug) plug.broken = true;
  r.stand(low.x - (low.way || 1) * 120, low.y);
  let off = 0;
  for (let t = 0; t < 15 * 30; t++) {
    const p = r.p as unknown as { x: number; y: number; grounded: boolean; climbing: boolean; isVineSwinging: boolean };
    if (p.grounded && Math.abs(p.y - f.y) < 4) return t / 30;
    const back: Pad = way > 0 ? { left: true } : { right: true }, d = v.x - p.x;
    let pad: Pad;
    if (p.climbing || p.isVineSwinging) pad = p.y > f.y - 40 ? { up: true } : { ...back, press: off++ === 0, jump: true };
    else if (p.grounded) { off = 0; pad = Math.abs(d) < 22 ? { up: true, jump: true, press: t % 20 === 0 } : d > 0 ? { right: true } : { left: true }; }
    else pad = off ? ((p.x - f.x) * way < HEAD.open - 30 ? {} : { ...back, jump: true }) : { up: true }; // (over the floor he lets go: held on, his leaf carries him to the next vine, and up another floor)
    r.frame(pad);
  }
  return NaN;
}

/** both heads home by stand-ins (pieces/standInHeadsPiece.ts), he stands on the bottom floor: seconds till he is out along the edge, or NaN */
export function out74(set: Setting, who: Who74, seed = 1): number {
  const r = chairToy(LEVEL_74, (q) => { const L = level74Layout(q, true), B = MARKS_74[q].bottom; L.beats[1].standInHeads = [{ n: 0, x: B.x - 200, home: B.x - 330, floor: B.y }, { n: 1, x: B.x + 200, home: B.x + 330, floor: B.y }]; return L; }, set);
  const B = MARKS_74[set].bottom, two = (r.e as unknown as Eng).pieces.find((q) => q.kind === 'twoBodies') as unknown as TwoBodiesPiece, h = hand74(r, set, who, seed);
  r.stand(B.x, B.y);
  for (let t = 0; t < 60 * 30; t++) {
    if ((r.e as unknown as Eng).exitOn) return t / 30;
    r.frame(!two.pair.home(0) ? { left: true } : !two.pair.home(1) ? { right: true } : h.pad());
  }
  console.log(`not out: ${r.p.x.toFixed(0)}, ${r.p.y.toFixed(0)}, ${two.pair.phase} ${two.pair.palms.map((q) => q.phase).join(' ')}`);
  return NaN;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const set = (process.argv[2] ?? 'normal') as Setting, q = ride74(set, (process.argv[3] ?? 'sure') as Who74, process.argv[4] === 'whole', Number(process.argv[5] ?? 1));
  console.log(`${process.argv.slice(2).join(' ')}: ${q.down ? 'on the first landing' : 'NOT DOWN'} after ${q.s.toFixed(1)} s, at ${q.at}; wrong ends ${q.wrong}, bars hopped ${q.hopped}, thrown off ${q.bars}, hearts lost ${q.lost}; floors at ${q.floors.map((f) => f.toFixed(0)).join(' ')}`);
  console.log(`back up by the vines (s): ${MARKS_74[set].vines.map((_, i) => climb74(set, i).toFixed(1)).join(' ')}`);
}
