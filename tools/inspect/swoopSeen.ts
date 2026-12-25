/**
 * WHAT CAN COST HIM SOMETHING IN 8-6, AND WAS IT IN THE PICTURE? (ENG-SWIM; the lead, 12-24: "is each one in the picture, sideways, a full second before?") The real piece lays its picture
 * (swoopPiece.ts layView) while the people of swoopPeople.ts fly; for each sleeper, each bed and each dip's bottom: how long it had been whole in the picture WITHOUT A BREAK when he let go over that wave, and
 * when he was lowest in it (or down on it). The shortest of all flights is printed.
 *   npx tsx tools/inspect/swoopSeen.ts [--runs 20] [--least 1.0]      (exit 1 if anything was seen for less than --least s before he was lowest)
 */
import '../../src/game/headlessDom.ts';
import { swoopRow } from '../../src/game/direct/swoopHarness.ts';
import { SwoopPiece } from '../../src/game/pieces/swoopPiece.ts';
import { bedsOn, dipOf, SWOOP_VIEW } from '../../src/game/swoop.ts';
import { ZOOM_RANGE } from '../../src/game/cameraFollow.ts';
import type { PieceHost } from '../../src/game/stagePiece.types.ts';
import { PEOPLE, person } from './swoopPeople.ts';

const arg = (k: string, d: number) => { const i = process.argv.indexOf(`--${k}`); return i > 0 ? Number(process.argv[i + 1]) : d; };
const RUNS = arg('runs', 20), LEAST = arg('least', 1), DT = 1 / 30;
export interface Seen { what: string; wave: number; fold: number; low: number }
/** `w`, `h`: the phone (css px). A crown he must come down on that lies under the picture is seen as its shadow on the mist along the foot (swoopArt.ts drawMistShadow), and who sleeps in the next dip too: `mist` counts that */
export function seen(w: number, h: number, runs = RUNS, mist = true): Seen[] {
  const land = w > h, zoom = Math.max(ZOOM_RANGE.min, land ? h / SWOOP_VIEW.land : w / SWOOP_VIEW.port), vh = h / zoom, vw = w / zoom, // (the engine draws nothing smaller than ZOOM_RANGE.min: asked for 900 px on a turned phone it shows 780)
    row = swoopRow('whole'), out = new Map<string, Seen>();
  for (const o of Object.values(PEOPLE)) for (const follows of [false, true]) for (let seed = 1; seed <= runs; seed++) {
    const q = new SwoopPiece(row), c = q.crests, view = { x: 0, y: 0, w: vw, h: vh, zoom: 1 }, host = { t: 0, player: {}, view, shake() {}, fell() {}, respawnAt() {}, thumbs() {} } as unknown as PieceHost & { t: number }, hand = person(o, seed, follows);
    // (each a box that has to be whole in the picture)
    const things = [
      ...q.asleep.map((s) => ({ what: s.dip >= 0 ? 'asleep in the dip' : 'asleep on the crown', wave: s.dip >= 0 ? s.dip : s.crown - 1, x0: s.x - 28, x1: s.x + 28, y0: s.y - 46, y1: s.y })),
      ...c.flatMap((k, i) => (k.land ? [{ what: 'the bed', wave: i - 1, ...((b) => ({ x0: k.x + (b[0] + b[1]) / 2 - 40, x1: k.x + (b[0] + b[1]) / 2 + 40 }))(bedsOn(k).reduce((a, b) => (b[1] - b[0] > a[1] - a[0] ? b : a))), y0: k.y - 20, y1: k.y }] : [])),
      // (the near shoulder of the crown he has to get over: how high, and how far)
      ...c.slice(1).map((k, i) => ({ what: 'the next top', wave: i, x0: k.x - k.flat[0] - 10, x1: k.x - k.flat[0] + 20, y0: k.y - 12, y1: k.y + 12 })),
      ...row.waves.map((_, i) => ({ what: "the dip's bottom", wave: i, ...((d) => ({ x0: d.x - 10, x1: d.x + 10, y0: d.y - 10, y1: d.y }))(dipOf(row, c, i)) })),
    ].map((z) => ({ ...z, since: NaN }));
    // (one drop at a time: where he let go, and what had been in the picture for how long then and at its lowest)
    let was = 'perch', drop: { i: number; x: number; fold: number[]; low: number[]; y: number } | null = null;
    while (host.t < 150 && !q.done) {
      if (hand(q, host.t)) q.thumb.down(1); else q.thumb.up(1);
      q.step(DT, host); host.t += DT; q.layView(host, view);
      let i0 = 0; c.forEach((k, n) => { if (q.f.x + 150 > k.x) i0 = n; });
      for (const z of things) { const on = z.x0 >= view.x && z.x1 <= view.x + vw && z.y0 >= view.y && (z.y1 <= view.y + vh || (mist && (z.what.includes('asleep in') ? i0 === z.wave : z.what.includes('dip') ? false : c.findIndex((k, n) => n > q.crest && (k.land || n === c.length - 1)) === z.wave + 1))); if (!on && z.x0 >= view.x) z.since = NaN; else if (on && Number.isNaN(z.since)) z.since = host.t; }
      let i = 0; c.forEach((k, n) => { if (q.f.x > k.x) i = n; }); i = Math.min(i, c.length - 2);
      const held = things.map((z) => (Number.isNaN(z.since) ? 0 : host.t - z.since));
      if (q.f.mode === 'dive' && was !== 'dive') drop = { i, x: q.f.x, fold: held, low: held, y: q.f.y };
      // (the leaf open over a bed he is still on his way down to it)
      const setDown = q.f.mode === 'settle' || (was === 'settle' && q.f.mode === 'perch');
      if ((q.f.mode === 'dive' || setDown) && drop && q.f.y > drop.y) { drop.y = q.f.y; drop.low = held; }
      if (drop && q.f.mode !== 'dive' && q.f.mode !== 'settle') {
        // (what this drop was about: the next crown if he came down over it, else the dip, if he let go before it and fell into it at all)
        const D = drop, next = c[D.i + 1], on = q.f.x > next.x - next.flat[0] - 40, dip = dipOf(row, c, D.i), into = !on && D.x < dip.x && D.y > Math.max(c[D.i].y, next.y) + 60;
        things.forEach((z, n) => { if (z.wave === D.i && (z.what.includes('dip') ? into : z.what.includes('top') ? into && D.x > c[D.i].x + c[D.i].flat[1] - 60 : on)) note(z.what, D.i, D.fold[n], D.low[n]); });
        drop = null;
      }
      was = q.f.mode;
    }
  }
  function note(what: string, wave: number, fold: number, lowest: number) { const k = `${what} ${wave}`, e = out.get(k) ?? { what, wave, fold: Infinity, low: Infinity }; e.fold = Math.min(e.fold, fold); e.low = Math.min(e.low, lowest); out.set(k, e); }
  return [...out.values()].sort((a, b) => a.wave - b.wave);
}
if (process.argv[1]?.endsWith('swoopSeen.ts')) {
  let bad = 0;
  for (const [name, w, h] of [['sideways 844 x 390', 844, 390], ['sideways 667 x 375', 667, 375], ['upright 390 x 844', 390, 844], ['upright 360 x 640', 360, 640]] as const) {
    const all = seen(w, h), short = all.filter((e) => e.low < LEAST); bad += short.length;
    const bare = seen(w, h, RUNS, false).filter((e) => e.low < LEAST);
    if (bare.length > short.length) console.log(`(${name}, the shadows on the mist not counted: ${bare.map((e) => `wave ${e.wave + 1} ${e.what} ${e.fold.toFixed(2)}/${e.low.toFixed(2)}`).join('; ')})`);
    console.log(`${name}: ${all.length} things; seen under ${LEAST} s before he was lowest: ${short.length}`);
    for (const e of short) console.log(`  wave ${e.wave + 1}, ${e.what}: ${e.fold.toFixed(2)} s when he let go, ${e.low.toFixed(2)} s when he was lowest`);
  }
  process.exit(bad ? 1 : 0);
}
