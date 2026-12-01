/**
 * 3-1's glowworm SKY on the REAL row (reference/design/3-1.md beat 9; KIT-W3a box ah): every 3-1 signature brick names its lip in its
 * own data (gen2/dark.ts skyLip on one of its own pieces), 3-1's kit alone lists the lip prop (DARK_SKY_PROPS: no other kit's roll
 * moves), and on every roll of 3-1's draft row, both settings, the signature lays a named lip and a glow dark carries the sky over it.
 * PLANT (run before commit): take skyLip off every signature brick -> the first two tests red; leave the bricks and drop DARK_SKY_PROPS
 * from kitLib31 -> the second and third red ('no lip prop laid', 'no sky'). No stage id, seed or x in engine code: this is the kit's test.
 */
import '../../headlessDom.ts';
import { readied, readyDraft } from '../../../../tools/engine/draft.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildStage } from '../../../../tools/engine/libstage.ts';
import { DARK_SKY_PROP } from '../dark.ts';
import { STAGE_31, kitLib31, w3World } from './w3.ts';

if (readied !== STAGE_31) readyDraft(STAGE_31);
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const kit = kitLib31();
const SIGS = kit.manifest.sections.filter((t) => t.feel?.includes(STAGE_31) && (t.jobs ?? []).includes('signature'));

test("every 3-1 signature brick names exactly one sky lip, on one of its own pieces, kept on Easy", () => {
  assert.ok(SIGS.length >= 9, `3-1's pool holds ${SIGS.length} signature bricks (want the nine)`);
  for (const t of SIGS) {
    const lips = t.sockets.filter((s) => (s.allow ?? []).includes(DARK_SKY_PROP));
    assert.equal(lips.length, 1, `${t.id} names ${lips.length} sky lips (want 1)`);
    assert.ok(t.pieces.some((p) => p.key === lips[0].on), `${t.id}'s lip is on '${lips[0].on}', not one of its pieces`);
    assert.equal(lips[0].easy, 'keep', `${t.id}'s lip is dropped on Easy`);
  }
});

test("3-1's kit lists the lip prop; World 3's shared kit does not (no other kit's roll moves)", () => {
  assert.ok(kit.manifest.props.some((p) => p.id === DARK_SKY_PROP), "kitLib31 does not list DARK_SKY_PROPS");
  assert.ok(!w3World().manifest.props.some((p) => p.id === DARK_SKY_PROP), "World 3's shared kit lists the lip prop (3-2/3-3's rolls would move)");
});

test("on every roll of 3-1's real row, both settings, the signature lays a named lip and a glow dark carries the sky over it", () => {
  const misses: string[] = [], lines: string[] = [];
  const sigIds = new Set(SIGS.map((t) => t.id));
  for (const seed of SEEDS) for (const d of ['normal', 'easy'] as const) {
    let st: { gen2: { fills: Array<{ role: string; what?: string | null; section: string }>; sections: Array<{ uid: string; template: string }> }; zones: Array<{ kind: string; sky?: { lip: { x0: number; x1: number; y: number } } }>; platforms: Array<{ x: number; y: number; width: number }> };
    try { st = buildStage(STAGE_31, seed, d) as never; } catch (e) { misses.push(`${d} ${seed}: the roll threw: ${(e as Error).message.slice(0, 160)}`); continue; }
    const tpl = new Map(st.gen2.sections.map((s) => [s.uid, s.template]));
    const laid = st.gen2.fills.filter((f) => f.what === DARK_SKY_PROP && sigIds.has(tpl.get(f.section) ?? ''));
    const skies = st.zones.filter((z) => z.kind === 'dark' && z.sky);
    if (!laid.length) misses.push(`${d} ${seed}: no lip prop laid on the signature`);
    if (skies.length !== 1) misses.push(`${d} ${seed}: ${skies.length} skies (want 1)`);
    for (const z of skies) if (!st.platforms.some((p) => p.x === z.sky!.lip.x0 && p.x + p.width === z.sky!.lip.x1 && p.y === z.sky!.lip.y)) misses.push(`${d} ${seed}: the sky's lip is no laid floor`);
    lines.push(`${d} ${seed}: ${laid.length} lips laid, ${skies.length} sky${skies.map((z) => ` lip y${z.sky!.lip.y}`).join('')}`);
  }
  console.log(`SKY31 counts: ${SEEDS.length * 2} rolls, ${misses.length} misses\n  ${lines.join('\n  ')}`);
  assert.deepEqual(misses, []);
});
