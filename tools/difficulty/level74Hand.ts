/**
 * 7-4 PLAYED ON THE REAL ENGINE (DIRECT-58; direct/level74.ts), by the pad: his slide by its own practice hand (slideTape.ts), the ride by one that reads the lamps, the way back by one that climbs.
 *   npx tsx tools/difficulty/level74Hand.ts [normal|easy] [sure|late] [whole]
 */
import '../../src/game/headlessDom.ts';
import { pathToFileURL } from 'node:url';
import type { Pad, RealPlay } from '../../src/game/realPlay.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { LEVEL_74, level74Layout, MARKS_74 } from '../../src/game/direct/level74.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import type { HeadPiece } from '../../src/game/pieces/headPiece.ts';
import { HEAD } from '../../src/game/headRoll.ts';
import { slideTape } from '../../src/game/slideTape.ts';

type Eng = { pieces: Array<{ kind: string }>; exitOn: boolean; statHeartsLost: number };
export const open74 = (set: Setting, whole = false): RealPlay => chairToy(LEVEL_74, (q) => level74Layout(q, !whole), set);
export const headOf = (r: RealPlay): HeadPiece => (r.e as unknown as Eng).pieces.find((q) => q.kind === 'head') as unknown as HeadPiece;

export interface Ride74 { down: boolean; /** s of the whole run, and when each floor began */ s: number; floors: number[]; wrong: number; bars: number; hopped: number; lost: number; at: string }
/** `late`: he looks 0.9 s before he leans, else 0.3 (DIRECT-52's two) */
export function ride74(set: Setting, who: 'sure' | 'late', whole = false): Ride74 {
  const r = open74(set, whole), M = MARKS_74[set], k = headOf(r), e = r.e as unknown as Eng, floors: number[] = [];
  let n = 0, floor = -1, since = 0, pressed = 0;
  const frame = (p: Pad) => { r.frame(p); n++; };
  if (whole) { const f = r.frame.bind(r); let m = 0; r.frame = (p?: Pad) => { m++; f(p); }; slideTape(r, 'sure'); r.frame = f; n = m; }
  for (const end = n + 30 * 90; n < end && k.on !== 'done'; ) {
    if (k.on === 'waits') { frame({ right: true }); continue; }
    const b = k.ball, f = M.path[Math.min(b.k, M.path.length - 1)], next = M.path[Math.min(b.k + 1, M.path.length - 1)];
    if (b.k !== floor) { floor = b.k; since = 0; floors.push(n / 30); } since++;
    let to: number = b.look; if (b.asleep) to = f.way; else if (!b.air && since > (who === 'sure' ? 9 : 27)) to = next.way;
    const near = f.bar && !b.air && b.dir === f.way && b.stun <= 0 ? f.bar - (b.x - f.x) * f.way : 1e9, hop = near > 0 && near < Math.abs(b.vx) * 0.3 && Math.abs(b.vx) > 60;
    frame({ right: to > 0, left: to < 0, ...(hop ? { jump: true, press: pressed === 0 } : {}) }); pressed = hop ? pressed + 1 : 0;
  }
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

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const set = (process.argv[2] ?? 'normal') as Setting, q = ride74(set, (process.argv[3] ?? 'sure') as 'sure' | 'late', process.argv[4] === 'whole');
  console.log(`${process.argv.slice(2).join(' ')}: ${q.down ? 'on the first landing' : 'NOT DOWN'} after ${q.s.toFixed(1)} s, at ${q.at}; wrong ends ${q.wrong}, bars hopped ${q.hopped}, thrown off ${q.bars}, hearts lost ${q.lost}; floors at ${q.floors.map((f) => f.toFixed(0)).join(' ')}`);
  console.log(`back up by the vines (s): ${MARKS_74[set].vines.map((_, i) => climb74(set, i).toFixed(1)).join(' ')}`);
}
