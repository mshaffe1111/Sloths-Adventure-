/**
 * A judged stage credits a drop's extra air (ENG-DROP-a, 12-03; REL-0106's find): pipeline.ts gapFor on a JUDGED stage gave every landing
 * no more than 20 px up the flown LEVEL band's top (reach.ts gapEnvelope: Easy 114, Normal 143), and verdicts.ts classify judged every
 * landing lower than that as a level single gap on the same band. Neither credited a drop's extra air, so 3-1's ledge leap (w3Sig31Ledge.ts
 * piece d: a single DOWN 160-180 px over gapPx 104-120) threw on Easy (pipeline.ts layLocal: "past the jump's reach 114") and, laid, would
 * be refused by band.out. 3-1 is the first judged DOWN stage; every down tower after it asks the same.
 * RED on 519b26859 (the base): the first two tests fail there.
 * THE FIX (reach.ts dropArc): one FLOWN figure per drop row (dropArcs.data.ts, tools/engine/droptable.ts) read by the builder's gapPx and
 * by the judge; gapFor's value (every share and seam join) is untouched, so nothing a share lays moves. The verdict path stays free of the
 * closed form (ADR-001 s3, verdicts.test.ts): pipeline.ts maxGap credits more than every flick lands on Normal at help 0 at most drops.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import '../headlessDom.ts';
import { gapFor, layLocal, planBudget, rngFor } from './pipeline.ts';
import { LISTED } from './listed.ts';
import { dropArc, gapEnvelope, JUDGED, LEVEL_DROP, SPARE } from './reach.ts';
import { DROP_FLOWN } from './dropArcs.data.ts';
import { MARGIN } from './types.ts';
import { everyBoth, firstMiss, widestEvery } from '../../../tools/engine/dropFlights.ts';
import { askVerdicts, classify, TAUGHT } from './verdicts.ts';
import { w3SigLedgeLeap31 } from './worlds/w3Sig31Ledge.ts';
import { generateAllLevels } from '../worldsData.ts';

const SETTINGS = ['easy', 'normal'] as const;
const STREAMS = 24;
/** the judged stage whose own kit carries the brick (its row's kit; the brick's `feel` names it) */
const HOME = w3SigLedgeLeap31.feel![0];
const leap = w3SigLedgeLeap31.pieces.find((p) => p.key === 'd')!;
const place = leap.place as { dyPx: [number, number]; gapPx: [number, number] };

test("a judged stage lays a single DOWN a drop to the drop's reach: 3-1's ledge leap (gapPx 104-120 down 160-180) lays on every stream, both settings", () => {
  assert.ok(JUDGED[HOME], `${HOME} is judged (stageTable.ts judged)`);
  const c = generateAllLevels().find((l) => l.id === HOME && !l.secret)!;
  const M = LISTED[HOME].kit().manifest;
  const fails: string[] = [];
  for (const d of SETTINGS) {
    const budget = planBudget(c, M, d);
    for (let k = 0; k < STREAMS; k++) {
      try {
        const L = layLocal(w3SigLedgeLeap31, budget, rngFor(31, k), false, { pitDepth: M.pitDepth });
        const [cP, dP] = ['c', 'd'].map((key) => L.pieces.find((p) => p.key === key)!);
        const gap = Math.round(dP.x - (cP.x + cP.w)), drop = Math.round(dP.y - cP.y);
        if (gap < place.gapPx[0] || gap > place.gapPx[1] || drop < place.dyPx[0] || drop > place.dyPx[1]) fails.push(`${d} stream ${k}: laid gap ${gap} down ${drop}`);
      } catch (e) {
        fails.push(`${d} stream ${k}: ${(e as Error).message}`);
      }
    }
  }
  assert.deepEqual(fails, [], `${fails.length} of ${2 * STREAMS} lays failed:\n${fails.slice(0, 6).join('\n')}`);
});

test("the judge accepts a single the drop's reach allows on every judged stage: 120 px down 160 and 180, never as a level gap's band.out", () => {
  const fails: string[] = [];
  for (const id of Object.keys(JUDGED)) for (const d of SETTINGS) for (const drop of [place.dyPx[0], place.dyPx[1]]) {
    const v = judge(id, d, place.gapPx[1], drop);
    if (v.length) fails.push(`${id} ${d} down ${drop}: ${v.join('; ')}`);
  }
  assert.deepEqual(fails, [], `${fails.length} refused:\n${fails.slice(0, 6).join('\n')}`);
});

/** the judge's arc verdicts on one single gap, `gap` px wide, its landing `drop` px under the take-off (an ask as judged11 hands it over) */
function judge(id: string, d: (typeof SETTINGS)[number], gap: number, drop: number): string[] {
  const ask = { x0: 1000, x1: 1000 + gap, yTake: 500, yLand: 500 + drop, move: 'single' as const, thin: false, key: 'p', section: w3SigLedgeLeap31.id };
  const q = classify(ask, false, d);
  const row = { section: ask.section, kind: q.kind, x0: ask.x0, x1: ask.x1, figure: q.figure, move: TAUGHT[q.kind], headroom: 9999, ...(q.kind === 'single-gap' && drop > LEVEL_DROP.px ? { drop } : {}) };
  return askVerdicts(row, d, id).filter((x) => x.name === 'band.out' || x.name === 'arc.single-gap-over').map((x) => `${x.name} ${x.line}`);
}

test("never more than he can do: at 160 and 180 px down, the widest the rule allows is landed EVERY TIME (30 and 25 fps, Normal at help 0); the first width past it that is not is named, more than SPARE past", (t) => {
  for (const d of SETTINGS) for (const drop of [160, 180]) {
    const a = dropArc(d, drop)!;
    assert.ok(a, `${d} ${drop} px down has a flown row`);
    assert.ok(a.ask >= place.gapPx[1], `${d} ${drop} px down: the rule allows ${a.ask}, the ledge leap asks ${place.gapPx[1]}`);
    assert.ok(everyBoth(d, drop, a.ask), `${d} ${drop} px down: ${a.ask} (the rule's widest) is not landed every time`);
    const miss = firstMiss(d, drop, a.ask + 1);
    assert.ok(miss, `${d} ${drop} px down: no width up to ${a.ask + 151} fails`);
    t.diagnostic(`${d} ${drop} px down: the rule allows ${a.ask}; every flick lands it; the first width that fails is ${miss!.width} (${miss!.misses} of ${miss!.tries} tries miss at ${miss!.fps} fps)`);
    assert.ok(miss!.width > a.ask + SPARE.px, `${d} ${drop} px down: ${miss!.width} fails, within SPARE of the rule's ${a.ask}`);
  }
});

test("the drop table is the engine's: each row's least drop, flown again, gives its figure (tools/engine/droptable.ts --check flies every drop)", () => {
  const off: string[] = [];
  for (const d of SETTINGS) for (const r of [DROP_FLOWN[d].level, ...DROP_FLOWN[d].rows]) {
    const w = widestEvery(d, r.at);
    if (w !== r.flick) off.push(`${d} (${r.from}, ${r.to}] at ${r.at}: flown ${w}, table ${r.flick}`);
  }
  assert.deepEqual(off, []);
});

test("the judge: a single down a drop is refused one px past the drop's ask, and a gap within LEVEL_DROP of level keeps the level band", () => {
  for (const id of Object.keys(JUDGED)) for (const d of SETTINGS) {
    const a = dropArc(d, 170)!;
    assert.deepEqual(judge(id, d, a.ask, 170), [], `${id} ${d}: ${a.ask} down 170 accepted`);
    assert.ok(judge(id, d, a.ask + 1, 170).some((x) => x.startsWith('band.out')), `${id} ${d}: ${a.ask + 1} down 170 refused (band.out)`);
    const hi = gapEnvelope(false, d, id);
    assert.deepEqual(judge(id, d, hi, LEVEL_DROP.px), [], `${id} ${d}: the band's ${hi} at ${LEVEL_DROP.px} px down accepted`);
    assert.ok(judge(id, d, hi + 1, LEVEL_DROP.px).some((x) => x.startsWith('band.out')), `${id} ${d}: ${hi + 1} at ${LEVEL_DROP.px} px down is judged on the level band`);
  }
});

test("nothing a share or a seam join lays moves: gapFor's value on a judged stage is the level band at every drop, as before", () => {
  for (const id of Object.keys(JUDGED)) for (const d of SETTINGS) {
    const budget = { id, margin: MARGIN[d], difficulty: d };
    for (const drop of [0, LEVEL_DROP.px + 1, 80, 170, 300, 590]) assert.equal(gapFor(-drop, false, budget), gapEnvelope(false, d, id), `${id} ${d} ${drop} px down`);
  }
});
