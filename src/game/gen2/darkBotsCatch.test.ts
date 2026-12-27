/**
 * THE BOTS' SKILL FOR THE DARK, second part: the way down off a WALLED CATCH. Cut out of darkBots.test.ts (REL-52, 12-24) by whole tests, not a word of one changed:
 * that file alone took 47 minutes on GitHub and held every run and every publish. What it is about and how it is built: darkBots.test.ts.
 */
import '../headlessDom.ts';
// (3-1 is LISTED: built ROLL BY NUMBER, as the game builds a listed stage off its list and as its draft was built: tools/engine/byNumber.ts,
//  the one helper every listed-3-1 test uses; READY-31-a, R-165.649's release: the draft row is gone, so readyDraft threw)
import { rollByNumber } from '../../../tools/engine/byNumber.ts';
// (the dark's toy row: World 3's manifest frozen, so a test that pins a roll, an x or a y keeps it while 3-1's build grows; darkHarness.ts)
import { onDarkToy } from './darkHarness.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const DRAFT = '3-1';

/** (ENG-DARK box 17's rule; re-pinned BY SHAPE, ENG-LINE31-e, D151) a vine whose foot stops on a catch with ONE end walled (tower.ts
 *  walledEnd: other wood's body inside his just past it), where the way on lies past that walled end: the way down must still step off
 *  the OPEN end. Its first case was the drafted 3-1 Normal 22 (turn 17's vine at x 833 onto catch #193, its left end walled by log #51),
 *  where the kid, the middle and the adult stood at the walled end turning until rescued. The merge moved roll 22 (#193 is gone, vine 17
 *  now stops on #124, both ends open), so the case is FOUND by its shape over Normal rolls 1-40: every route corner at a vine's foot on
 *  a run of wood (pieces level within 4 px, joined) with exactly one end walled, left past an end, with a later corner at the landing's
 *  height beyond the walled end (the way on turns back under it: towerRoute's dropTo reads toward it first). On 2c2cacaf4 that is roll
 *  32 alone (vine 18, x 1055, onto 211-1143 at y 8232, its left end walled by #176). Planted: towerRoute's dropTo without walledEnd */
/** the walled runs the last walledCatches() left out of the OPEN-END rule because their other end is at the tower's side (no open end
 *  to judge); the kid still walks every one of them (walledKid) */
const sided: Array<{ roll: number; vine: number; top: number; lo: number; hi: number; y: number; walled: -1 | 1; off: { x: number; y: number } }> = [];
async function walledCatches() {
  rollByNumber(DRAFT);
  const { generateAllLevels } = await import('../worldsData.ts');
  const { generateStage, setLayoutVariant } = await import('../stageGenerator.ts');
  const { towerCorners } = await import('../../../tools/inspect/towerRoute.ts');
  const { offEnd, walledEnd } = await import('./tower.ts');
  const out: Array<{ roll: number; vine: number; top: number; lo: number; hi: number; y: number; walled: -1 | 1; off: { x: number; y: number } }> = [];
  sided.length = 0;
  for (let roll = 1; roll <= 40; roll++) {
    setLayoutVariant(roll);
    const st = generateStage({ ...generateAllLevels().find((c) => c.id === DRAFT && !c.secret)!, unlocked: true }, 'normal');
    setLayoutVariant(null);
    const c = towerCorners(st as never, { x: st.spawnX, y: st.spawnY });
    if (!c) continue;
    const wood = st.platforms;
    c.forEach((q, k) => {
      const v = st.vines.find((w) => Math.abs(w.x - q.x) <= 2 && Math.abs(w.bottomY - q.y) <= 2);
      const on = wood.filter((p) => Math.abs(p.y - q.y) <= 4 && p.x <= q.x && p.x + p.width >= q.x);
      if (!v || !on.length) return;
      let lo = Math.min(...on.map((p) => p.x)), hi = Math.max(...on.map((p) => p.x + p.width));
      for (let grew = true; grew; ) {
        grew = false;
        for (const p of wood) if (Math.abs(p.y - q.y) <= 4 && p.x <= hi + 2 && p.x + p.width >= lo - 2 && (p.x < lo || p.x + p.width > hi)) { lo = Math.min(lo, p.x); hi = Math.max(hi, p.x + p.width); grew = true; }
      }
      const wl = walledEnd(wood, lo, -1, q.y), wr = walledEnd(wood, hi, 1, q.y);
      if (wl === wr) return;
      const walled: -1 | 1 = wl ? -1 : 1;
      // (ENG-31FIX 12-05: and its OTHER end is a way off. A run that reaches the tower's side has no end there (tower.ts offEnd: he
      //  stands at the wall), so it is no "one end walled, one open": the route can only leave by the end that is left. The thorn lay
      //  (fa4c9269e on) made one: Normal roll 36's catch x 959-1208 at y 7407 run on to the right wall (1208-1280), its left end read
      //  walled by the bough x 764-938 64 px over it (1 px inside his half-width); the kid leaves it by himself, the test below)
      const atSide = offEnd(walled < 0 ? hi : lo, walled < 0 ? 1 : -1, st.config.levelWidth) === null;
      const j = c.findIndex((z, i) => i > k && z.y > q.y + 2);
      if (j < 0 || (c[j].x >= lo && c[j].x <= hi)) return;
      const past = (x: number) => (walled < 0 ? x < lo : x > hi);
      if (!c.slice(j + 1).some((z) => Math.abs(z.y - c[j].y) <= 4 && past(z.x))) return;
      (atSide ? sided : out).push({ roll, vine: v.id, top: v.topY, lo, hi, y: q.y, walled, off: c[j] });
    });
  }
  return out;
}

test("the way down off a walled catch goes off its OPEN end: every vine foot on a catch with one end walled and the way on past it, Normal rolls 1-40, is left by the open end (GREEN; planted: dropTo without walledEnd)", () => onDarkToy(async () => {
  const w = await walledCatches();
  console.log(`WALLED counts: Normal rolls 1-40: ${w.length} catch(es) with one end walled, the other open and the way on past the walled end (${w.map((s) => `roll ${s.roll} vine ${s.vine}`).join(', ') || 'none'}); ${sided.length} more whose other end is at the tower's side (${sided.map((s) => `roll ${s.roll} vine ${s.vine} run ${s.lo}-${s.hi} y ${s.y}`).join('; ') || 'none'})`);
  assert.ok(w.length >= 1, 'Normal rolls 1-40 lay a vine onto a catch with one end walled and the way on past that end');
  const bad = w.filter((s) => (s.walled < 0 ? s.off.x < s.lo : s.off.x > s.hi));
  assert.deepEqual(bad.map((s) => `roll ${s.roll} vine ${s.vine} run ${s.lo}-${s.hi} y ${s.y} walled ${s.walled < 0 ? 'left' : 'right'}: off at ${s.off.x},${s.off.y}`), [], 'the route steps off the open end, never the walled one');
}));

/** (ENG-DARK box 17's kid case; re-pinned BY SHAPE, ENG-LINE31-g, D151) the kid on every walled catch walledCatches() finds (on this head
 *  roll 32's vine 18, x 1055, 8059 down to the catch at 8232, off at 1173, 8406): his run from the vine's top to the way off is never
 *  rescued and never still standing in it when the cap ends. Its first case was roll 22's turn at x 833 (y 8311-8658), gone with the merge.
 *  On roll 32 the kid first stood turning at the vine's TOP until rescued (977, 8059, 20 s): downEnd's seam rule read the vine's foot as a
 *  point under his run and sent him to its far end (noVineDown, the plant below) */
async function walledKid(o: { noVineDown?: boolean } = {}) {
  // (and the runs the open-end rule leaves out, their other end at the tower's side: he must leave those by himself too, ENG-31FIX)
  const w = [...(await walledCatches()), ...sided];
  const { firstTimer } = await import('../../../tools/inspect/firsttimer.ts');
  const { CAST_BOTS } = await import('../../../tools/inspect/castBots.ts');
  return w.map((s) => {
    const r = firstTimer(DRAFT, s.roll, { ...CAST_BOTS.kid.normal!, ...o }, { cap: 135 });
    const lo = Math.min(s.lo, s.off.x) - 60, hi = Math.max(s.hi, s.off.x) + 60;
    const inIt = (q: { x: number; y: number }) => q.y >= s.top - 4 && q.y <= s.off.y + 4 && q.x >= lo && q.x <= hi;
    return { s, rescued: r.stuck.filter((q) => q.rescued && inIt(q)), standing: r.stuck.filter((q) => inIt(q) && q.t + q.dur >= 134) };
  });
}

test("no rescue at the walled catch: the kid on every walled catch found by its shape (on this head roll 32, vine 18) goes from the vine's top past the catch by himself (GREEN; planted: noVineDown)", () => onDarkToy(async () => {
  const runs = await walledKid();
  assert.ok(runs.length >= 1, 'a walled catch is found');
  assert.deepEqual(runs.flatMap(({ s, rescued }) => rescued.map((q) => `roll ${s.roll} vine ${s.vine}: ${q.x},${q.y} ${q.what}`)), [], 'no rescue at the walled catch');
  assert.deepEqual(runs.flatMap(({ s, standing }) => standing.map((q) => `roll ${s.roll} vine ${s.vine}: ${q.x},${q.y} t ${q.t}`)), [], 'not still standing at it when the cap ends');
}));

test("the climb vine down read through the seam rule (noVineDown, the plant): the kid on the walled catch's roll stands turning at the vine's top until rescued (RED)", () => onDarkToy(async () => {
  const runs = await walledKid({ noVineDown: true });
  assert.ok(runs.some(({ s, rescued }) => rescued.some((q) => q.y <= s.top + 4)), `rescued at a vine's top: ${JSON.stringify(runs.map(({ s, rescued }) => [s.roll, s.vine, rescued]))}`);
}));
