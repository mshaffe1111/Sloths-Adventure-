/**
 * 3-1's beat 2, the FIRST way down, is a CLIMB-typed descent of SHORT roots (the lead's third ruling, 11-30, KIT-W3a box ae: B withdrawn,
 * its cushion cap does not exist; A was a label lie): ARC_31's 'Dc1_' at beat 2 lays w3-two-roots or w3-root-down (w3.ts :203, :225), it
 * introduces the descent that beat 5's 'Dc1_' develops, and NOTHING bouncy lays before beat 7 ('Pb1<', the bounce's first beat): before
 * the ruling the untyped 'D_' let the deal type beat 2 a bounce and lay w3-cap-down's springy w3Cap (w3.ts :249) on 6 of 16 rolls, a
 * spring met before the bounce is shown. Judged on every roll of R1 (seeds 1-8, both settings) on the REAL row: the laid sections (the
 * pipeline's own record) AND the built stage (every bouncy platform on it belongs to a section at or after the Pb node).
 * PLANT (box ae, reference/qa-reports/KIT-W3a/boxae/): ARC_31's beat 2 back to 'D_' -> red (cap-down at beat 2).
 * INTRODUCE -> DEVELOP (the lead's ruling (b) 11-30 on box ae's finding, box af): beat 2 keeps w3-two-roots (the introduce) and beat 5,
 * the route's second descent, lays MORE: more roots (the laid brick's vines) AND a longer drop (its exit drop) than beat 2, on every roll,
 * both settings: 3-1's w3-31-three-roots (w3.ts). (Read from the laid record, gen2.sections, and its brick: a built section keeps only
 * x0/x1, not its entry and exit heights, and the tower's turn vines share its x span, so its own vines cannot be told apart on the built
 * stage.) PLANT (box af, reference/qa-reports/KIT-W3a/boxaf/): this test on a406a4462 (beat 5 one root on 12/16) -> red. The first
 * reading (beat 2 shrunk to one root) broke R1 11/16 on the tower and is parked (t-kit-w3a-af-beat5 09c9619be).
 */
import '../../headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildListed, listedEntries } from '../../../../tools/engine/libstage.ts';
import { LISTED } from '../listed.ts';
import { STAGE_31 } from './w3.ts';

/** the short-root climbs the ruling names for beat 2 */
const SHORT_ROOTS = new Set(['w3-two-roots', 'w3-root-down']);
const kit = LISTED[STAGE_31].kit();
const byId = new Map(kit.manifest.sections.map((t) => [t.id, t]));
/** the ruled introduce (the lead's ruling (b), box af): beat 2 keeps the two roots; beat 5 lays more */
const INTRO = 'w3-two-roots';
type Placed = { template: string; node: string };
/** a laid brick's roots (its vine pieces) and its drop (the exit it declares, laid by `walk`, never scaled by the tempo) */
const rootsOf = (id: string) => (byId.get(id)?.pieces ?? []).filter((p) => p.shape === 'vine').length;
const dropOf = (id: string) => byId.get(id)?.exitDy ?? 0;
/** a template's bouncy pieces (the shape the engine builds as a spring) */
const bouncyIn = (id: string) => (byId.get(id)?.pieces ?? []).filter((p) => p.shape === 'bouncy').length;

test("3-1's beat 2 lays the two roots (the introduce), beat 5 more roots and a longer drop, and nothing bouncy lays before beat 7 (the list's first 8 entries, both settings, built stage)", () => {
  const bad: string[] = [];
  const counts: string[] = [];
  let rolls = 0;
  // (KIT-W3a-am, the lead's ruling (A)(i): the rolls Play plays, the list's first 8 entries, both settings; was raw seeds 1-8; the bar unchanged)
  for (const { i, seed } of listedEntries(STAGE_31, 8)) for (const d of ['normal', 'easy'] as const) {
    rolls++;
    const st = buildListed(STAGE_31, i, d);
    const nodes = (st.gen2?.graph?.nodes ?? []) as { id: string; job: string; asked?: { content?: string } }[];
    const secs = (st.gen2?.sections ?? []) as Placed[];
    const jobOf = (s: { node: string }) => nodes.find((n) => n.id === s.node)?.job;
    // (the route's descents in order: the first is beat 2, the one straight after the teach)
    const teachAt = secs.findIndex((s) => jobOf(s) === 'teach');
    const beat2 = secs[teachAt + 1];
    if (teachAt < 0 || !beat2 || jobOf(beat2) !== 'descent') bad.push(`${d} ${seed}: no descent straight after the teach (${secs.map((s) => s.template).join(',')})`);
    else if (!SHORT_ROOTS.has(beat2.template)) bad.push(`${d} ${seed}: beat 2 lays ${beat2.template}, not a short-root climb`);
    // (introduce -> develop: beat 2 the two roots, the ruled introduce; beat 5, the second descent, more roots and a longer drop than beat 2's brick)
    const desc = secs.filter((s) => jobOf(s) === 'descent');
    if (desc.length !== 2) bad.push(`${d} ${seed}: ${desc.length} descents laid, the string asks 2`);
    else {
      const [b2, b5] = desc, drop = (s: Placed) => dropOf(s.template), roots = (s: Placed) => rootsOf(s.template);
      if (b2.template !== INTRO) bad.push(`${d} ${seed}: beat 2 lays ${b2.template}, not the ruled introduce (${INTRO})`);
      if (!(roots(b5) > roots(b2))) bad.push(`${d} ${seed}: beat 5 (${b5.template}) has ${roots(b5)} roots, beat 2 (${b2.template}) ${roots(b2)}: the develop is not more`);
      if (!(drop(b5) > drop(b2))) bad.push(`${d} ${seed}: beat 5 (${b5.template}) drops ${drop(b5)} px, beat 2 (${b2.template}) ${drop(b2)}: the develop is not longer`);
      counts.push(`${d} ${seed}: b2 ${b2.template} ${roots(b2)}v ${drop(b2)}px | b5 ${b5.template} ${roots(b5)}v ${drop(b5)}px`);
    }
    // (beat 7: the first section whose template carries a bouncy piece must be the Pb node's, and no section before it carries one)
    const pbAt = secs.findIndex((s) => jobOf(s) === 'practise' && bouncyIn(s.template) > 0);
    const early = secs.slice(0, pbAt < 0 ? secs.length : pbAt).filter((s) => bouncyIn(s.template) > 0);
    if (pbAt < 0) bad.push(`${d} ${seed}: no bouncy practise (beat 7) laid`);
    if (early.length) bad.push(`${d} ${seed}: bouncy before beat 7: ${early.map((s) => s.template).join(',')}`);
    // (the BUILT stage: its bouncy platforms are exactly the ones the sections from beat 7 on carry)
    const built = (st.platforms as { type: string }[]).filter((p) => p.type === 'bouncy').length;
    const fromPb = secs.slice(Math.max(0, pbAt)).reduce((a, s) => a + bouncyIn(s.template), 0);
    if (built !== fromPb) bad.push(`${d} ${seed}: ${built} bouncy platforms built, ${fromPb} laid from beat 7 on`);
  }
  console.log(`DESCENT31 counts: ${rolls} rolls\n${counts.join('\n')}`);
  assert.equal(rolls, 16, 'the list\'s first 8 entries x both settings');
  assert.deepEqual(bad, [], bad.join('\n'));
});
