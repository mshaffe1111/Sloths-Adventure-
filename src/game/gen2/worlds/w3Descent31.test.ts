/**
 * 3-1's beat 2, the FIRST way down, is a CLIMB-typed descent of SHORT roots (the lead's third ruling, 11-30, KIT-W3a box ae: B withdrawn,
 * its cushion cap does not exist; A was a label lie): ARC_31's 'Dc1_' at beat 2 lays w3-two-roots or w3-root-down (w3.ts :203, :225), it
 * introduces the descent that beat 5's 'Dc1_' develops, and NOTHING bouncy lays before beat 7 ('Pb1<', the bounce's first beat): before
 * the ruling the untyped 'D_' let the deal type beat 2 a bounce and lay w3-cap-down's springy w3Cap (w3.ts :249) on 6 of 16 rolls, a
 * spring met before the bounce is shown. Judged on every roll of R1 (seeds 1-8, both settings) on the REAL row: the laid sections (the
 * pipeline's own record) AND the built stage (every bouncy platform on it belongs to a section at or after the Pb node).
 * PLANT (box ae, reference/qa-reports/KIT-W3a/boxae/): ARC_31's beat 2 back to 'D_' -> red (cap-down at beat 2).
 */
import '../../headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { LISTED } from '../listed.ts';
import { STAGE_31 } from './w3.ts';

if (readied !== STAGE_31) readyDraft(STAGE_31);
/** the short-root climbs the ruling names for beat 2 */
const SHORT_ROOTS = new Set(['w3-two-roots', 'w3-root-down']);
const kit = LISTED[STAGE_31].kit();
const byId = new Map(kit.manifest.sections.map((t) => [t.id, t]));
/** a template's bouncy pieces (the shape the engine builds as a spring) */
const bouncyIn = (id: string) => (byId.get(id)?.pieces ?? []).filter((p) => p.shape === 'bouncy').length;

test("3-1's beat 2 lays a short-root climb, and nothing bouncy lays before beat 7 (every R1 roll, both settings, built stage)", () => {
  const bad: string[] = [];
  let rolls = 0;
  for (let seed = 1; seed <= 8; seed++) for (const d of ['normal', 'easy'] as const) {
    rolls++;
    const st = buildStage(STAGE_31, seed, d);
    const nodes = (st.gen2?.graph?.nodes ?? []) as { id: string; job: string; asked?: { content?: string } }[];
    const secs = (st.gen2?.sections ?? []) as { template: string; node: string }[];
    const jobOf = (s: { node: string }) => nodes.find((n) => n.id === s.node)?.job;
    // (the route's descents in order: the first is beat 2, the one straight after the teach)
    const teachAt = secs.findIndex((s) => jobOf(s) === 'teach');
    const beat2 = secs[teachAt + 1];
    if (teachAt < 0 || !beat2 || jobOf(beat2) !== 'descent') bad.push(`${d} ${seed}: no descent straight after the teach (${secs.map((s) => s.template).join(',')})`);
    else if (!SHORT_ROOTS.has(beat2.template)) bad.push(`${d} ${seed}: beat 2 lays ${beat2.template}, not a short-root climb`);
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
  assert.equal(rolls, 16, 'R1: 8 seeds x both settings');
  assert.deepEqual(bad, [], bad.join('\n'));
});
