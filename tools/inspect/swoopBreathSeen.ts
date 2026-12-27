/**
 * WHAT IS IN THE PICTURE ON A BREATH, 8-6 (ENG-SWIM; the lead, 12-24): "he and the next crown's edge must be in it together from letting go on", "the dead top must be in the picture while he is still
 * going up on the last breath, both ways up". The real piece lays its picture; people fly; the worst and the middle flight are printed.
 *   npx tsx tools/inspect/swoopBreathSeen.ts [--waves breath|whole] [--runs 20]
 */
import '../../src/game/headlessDom.ts';
import { ZOOM_RANGE } from '../../src/game/cameraFollow.ts';
import { swoopRow, type SwoopWay } from '../../src/game/direct/swoopHarness.ts';
import { SwoopPiece } from '../../src/game/pieces/swoopPiece.ts';
import type { PieceHost } from '../../src/game/stagePiece.types.ts';
import { SWOOP_VIEW } from '../../src/game/swoop.ts';
import { PEOPLE, person } from './swoopPeople.ts';

const DT = 1 / 30, BAR = 96; // (css px / zoom: the bar's foot, sideways 48 css px)
export interface OnBreath { tree: number; /** of the time from letting go to the next crown: he and its edge both in the picture (share) */ both: number; /** how long the dead top had been in it, without a break, when he let go (s); NaN: none there */ mast: number; /** how high he was then over the tree (px) */ high: number }
export function onBreath(w: number, h: number, runs = 20, way: SwoopWay = 'breath'): OnBreath[] {
  const land = w > h, zoom = Math.max(ZOOM_RANGE.min, land ? h / SWOOP_VIEW.land : w / SWOOP_VIEW.port), vh = h / zoom, vw = w / zoom, row = swoopRow(way), out: OnBreath[] = [];
  for (const o of Object.values(PEOPLE)) for (let seed = 1; seed <= runs; seed++) {
    const q = new SwoopPiece(row), c = q.crests, view = { x: 0, y: 0, w: vw, h: vh, zoom: 1 }, host = { t: 0, player: {}, view, shake() {}, fell() {}, respawnAt() {}, thumbs() {} } as unknown as PieceHost & { t: number }, hand = person(o, seed);
    let n = 0, both = 0, since = NaN, was = false;
    while (host.t < 200 && !q.done) {
      if (hand(q, host.t)) q.thumb.down(1); else q.thumb.up(1);
      q.step(DT, host); host.t += DT; q.layView(host, view);
      const i = q.crest, f = q.f, tree = c[i].breath ? i : -1, to = c[i + 1];
      const m = q.masts.find((k) => k.x > f.x), inIt = (x: number, y: number) => x > view.x + 10 && x < view.x + vw - 10 && y > view.y + (land ? BAR : 0) - 6 && y < view.y + vh;
      // (as it was up to the moment he let go)
      if (was && f.dropped && tree >= 0) out.push({ tree, both: NaN, mast: m && m.x < to.x + to.flat[1] ? (Number.isNaN(since) ? 0 : host.t - since) : NaN, high: c[i].y - f.y });
      if (m && inIt(m.x, m.y)) { if (Number.isNaN(since)) since = host.t; } else since = NaN;
      was = f.lifted && !f.dropped;
      if (tree >= 0 && f.dropped && f.lifted && f.x > c[i].x + c[i].flat[1] - 30 && f.x < to.x - to.flat[0] && (f.mode === 'dive' || f.mode === 'turn' || f.mode === 'rise')) { n++; if (inIt(to.x - to.flat[0], to.y) && f.y - 20 < view.y + vh && f.y - 90 > view.y) both++; } else if (n) { out.push({ tree: Math.max(tree, 0) || i - 1, both: both / n, mast: NaN, high: NaN }); n = both = 0; }
    }
  }
  return out;
}
if (process.argv[1]?.endsWith('swoopBreathSeen.ts')) {
  const arg = (k: string, d: string) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? process.argv[i + 1] : d; }, mid = (a: number[]) => [...a].sort((p, q) => p - q)[a.length >> 1];
  for (const [name, w, h] of [['sideways 844 x 390', 844, 390], ['sideways 667 x 375', 667, 375], ['upright 390 x 844', 390, 844], ['upright 360 x 640', 360, 640]] as const) {
    const all = onBreath(w, h, Number(arg('runs', '20')), arg('waves', 'breath') as SwoopWay), m = all.filter((e) => !Number.isNaN(e.mast)).map((e) => e.mast);
    if (w > h && w > 800) for (const t of new Set(all.map((e) => e.tree))) { const g = all.filter((e) => e.tree === t && !Number.isNaN(e.high)).map((e) => e.high); if (g.length) console.log(`  he lets go at crest ${t}: ${mid(g).toFixed(0)} px up in the middle, ${Math.min(...g).toFixed(0)} to ${Math.max(...g).toFixed(0)}`); }
    console.log(`${name}: the dead top in the picture ${mid(m).toFixed(2)} s before he lets go, at worst ${Math.min(...m).toFixed(2)}; he and the next crown's edge together after he lets go: ${[...new Set(all.filter((e) => !Number.isNaN(e.both)).map((e) => e.tree))].sort((a, b) => a - b).map((t) => { const b = all.filter((e) => e.tree === t && !Number.isNaN(e.both)).map((e) => e.both); return `tree at crest ${t} ${(100 * mid(b)).toFixed(0)} % of the time, at worst ${(100 * Math.min(...b)).toFixed(0)}`; }).join('; ')}`);
  }
}
